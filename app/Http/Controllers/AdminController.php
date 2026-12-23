<?php

namespace App\Http\Controllers;

use App\Models\BookedSlot;
use App\Models\Court;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    /**
     * Display the admin management dashboard.
     */
    public function index(Request $request): Response
    {
        $bookings = BookedSlot::query()
            ->with('court:id,name,category,price_per_hour')
            ->orderByDesc('booking_date')
            ->orderByDesc('id')
            ->get()
            ->map(fn (BookedSlot $slot) => [
                'id' => $slot->id,
                'court_id' => $slot->court_id,
                'court_name' => $slot->court?->name ?? '-',
                'court_category' => $slot->court?->category ?? 'futsal',
                'booking_date' => $slot->booking_date?->format('Y-m-d') ?? '',
                'start_time' => substr((string) $slot->start_time, 0, 5),
                'end_time' => substr((string) $slot->end_time, 0, 5),
                'customer_name' => $slot->customer_name,
                'customer_whatsapp' => $slot->customer_whatsapp,
                'notes' => $slot->notes,
                'total_price' => (int) ($slot->total_price ?? 0),
                'status' => $slot->status ?? 'pending',
                'created_at' => $slot->created_at?->format('d/m/Y H:i'),
            ])
            ->values();

        $courts = Court::query()
            ->orderBy('id')
            ->get(['id', 'name', 'category', 'description', 'price_per_hour', 'image_url', 'is_active']);

        return Inertia::render('Admin/Dashboard', [
            'bookings' => $bookings,
            'courts' => $courts,
            'adminWhatsapp' => $request->user()?->whatsapp_number ?? '',
            'siteLogo' => SiteSetting::current()->logo_path,
            'status' => session('status'),
        ]);
    }

    /**
     * Update the status of a booked slot while preventing overlapping reactivation.
     *
     * @throws ValidationException
     */
    public function updateBookingStatus(Request $request, BookedSlot $bookedSlot): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['pending', 'confirmed', 'cancelled'])],
        ]);

        $newStatus = $validated['status'];

        DB::transaction(function () use ($bookedSlot, $newStatus): void {
            $slot = BookedSlot::query()->whereKey($bookedSlot->id)->lockForUpdate()->firstOrFail();

            if (in_array($newStatus, ['pending', 'confirmed'], true) && $slot->status === 'cancelled') {
                $bookingDate = $slot->booking_date?->format('Y-m-d');
                $hasConflict = BookedSlot::query()
                    ->where('id', '!=', $slot->id)
                    ->where('court_id', $slot->court_id)
                    ->whereDate('booking_date', $bookingDate)
                    ->whereIn('status', ['pending', 'confirmed'])
                    ->where('start_time', '<', $slot->end_time)
                    ->where('end_time', '>', $slot->start_time)
                    ->lockForUpdate()
                    ->exists();

                if ($hasConflict) {
                    throw ValidationException::withMessages([
                        'status' => ['Tidak dapat mengaktifkan kembali booking ini karena slot jam sudah terisi pesanan lain.'],
                    ]);
                }
            }

            $slot->update(['status' => $newStatus]);
        });

        return back()->with('status', 'Status booking berhasil diperbarui.');
    }

    /**
     * Store a new court with optional direct public image upload.
     */
    public function storeCourt(Request $request): RedirectResponse
    {
        $validated = $this->validateCourt($request);

        $imageUrl = null;
        if ($request->hasFile('image')) {
            $imageUrl = $this->moveUploadedImage(
                $request->file('image'),
                'images/courts',
                $validated['name']
            );
        }

        Court::create([
            'name' => $validated['name'],
            'category' => $validated['category'],
            'description' => $validated['description'] ?? null,
            'price_per_hour' => (int) $validated['price_per_hour'],
            'image_url' => $imageUrl,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return back()->with('status', 'Lapangan baru berhasil ditambahkan.');
    }

    /**
     * Update an existing court (via POST + FormData) with optional image replacement.
     */
    public function updateCourt(Request $request, Court $court): RedirectResponse
    {
        $validated = $this->validateCourt($request);

        $imageUrl = $court->image_url;
        if ($request->hasFile('image')) {
            $newImageUrl = $this->moveUploadedImage(
                $request->file('image'),
                'images/courts',
                $validated['name']
            );

            $this->deleteManagedPublicFile($court->image_url, 'images/courts/');
            $imageUrl = $newImageUrl;
        }

        $court->update([
            'name' => $validated['name'],
            'category' => $validated['category'],
            'description' => $validated['description'] ?? null,
            'price_per_hour' => (int) $validated['price_per_hour'],
            'image_url' => $imageUrl,
            'is_active' => $request->boolean('is_active'),
        ]);

        return back()->with('status', 'Data lapangan berhasil diperbarui.');
    }

    /**
     * Update admin WhatsApp number and brand logo directly in public/images/branding/.
     */
    public function updateSettings(Request $request): RedirectResponse
    {
        $request->merge([
            'whatsapp_number' => preg_replace('/[\s-]+/', '', (string) $request->input('whatsapp_number')),
        ]);

        $validated = $request->validate([
            'whatsapp_number' => ['required', 'string', 'max:20', 'regex:/^(\+?62|0)[0-9]{8,15}$/'],
            'logo' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'whatsapp_number.required' => 'Nomor WhatsApp admin wajib diisi.',
            'whatsapp_number.regex' => 'Format nomor WhatsApp tidak valid (contoh: 6281234567890 atau 081234567890).',
            'logo.mimes' => 'Logo harus berformat jpg, jpeg, png, atau webp.',
            'logo.max' => 'Ukuran logo maksimal 2 MB.',
        ]);

        $request->user()->update([
            'whatsapp_number' => $validated['whatsapp_number'],
        ]);

        if ($request->hasFile('logo')) {
            $settings = SiteSetting::current();
            $newLogoPath = $this->moveUploadedImage(
                $request->file('logo'),
                'images/branding',
                'logo-abl'
            );

            $this->deleteManagedPublicFile($settings->logo_path, 'images/branding/');
            $settings->update(['logo_path' => $newLogoPath]);
        }

        return back()->with('status', 'Pengaturan WhatsApp admin & logo brand berhasil disimpan.');
    }

    /**
     * Validate court create/update payload.
     *
     * @return array<string, mixed>
     */
    private function validateCourt(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'category' => ['required', Rule::in(['futsal', 'padel', 'badminton'])],
            'description' => ['nullable', 'string', 'max:2000'],
            'price_per_hour' => ['required', 'integer', 'min:1000'],
            'is_active' => ['sometimes', 'boolean'],
            'image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'image.mimes' => 'Foto lapangan harus berformat jpg, jpeg, png, atau webp.',
            'image.max' => 'Ukuran foto lapangan maksimal 2 MB.',
        ]);
    }

    /**
     * Move an uploaded image directly into a subdirectory of public/ for shared hosting compatibility.
     */
    private function moveUploadedImage(UploadedFile $file, string $subDirectory, string $prefix): string
    {
        $directory = public_path($subDirectory);
        File::ensureDirectoryExists($directory);

        $extension = strtolower($file->getClientOriginalExtension() ?: 'png');
        $slug = Str::slug($prefix) ?: 'upload';
        $filename = $slug.'-'.now()->format('YmdHis').'-'.Str::lower(Str::random(6)).'.'.$extension;

        $file->move($directory, $filename);

        return '/'.trim($subDirectory, '/').'/'.$filename;
    }

    /**
     * Delete a previously uploaded file only if it lives inside the managed public upload folder.
     */
    private function deleteManagedPublicFile(?string $publicPath, string $allowedPrefix): void
    {
        if (! $publicPath) {
            return;
        }

        $normalized = ltrim($publicPath, '/');
        if (! str_starts_with($normalized, $allowedPrefix)) {
            return;
        }

        $fullPath = public_path($normalized);
        if (File::exists($fullPath)) {
            File::delete($fullPath);
        }
    }
}
