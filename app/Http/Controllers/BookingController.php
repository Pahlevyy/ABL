<?php

namespace App\Http\Controllers;

use App\Models\BookedSlot;
use App\Models\Court;
use App\Support\WhatsappHelper;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BookingController extends Controller
{
    private const CATEGORY_LABELS = [
        'futsal' => 'Futsal',
        'padel' => 'Padel',
        'badminton' => 'Badminton',
    ];

    /**
     * Store a new booking slot safely inside a transaction and return WhatsApp URL.
     *
     * @throws ValidationException
     */
    public function store(Request $request): JsonResponse
    {
        $request->merge([
            'customer_whatsapp' => preg_replace('/[\s-]+/', '', (string) $request->input('customer_whatsapp')),
        ]);

        $validated = $request->validate([
            'court_id' => ['required', 'integer', 'exists:courts,id'],
            'booking_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_whatsapp' => ['required', 'string', 'max:20', 'regex:/^(\+?62|0)[0-9]{8,15}$/'],
            'notes' => ['nullable', 'string', 'max:500'],
        ], [
            'booking_date.after_or_equal' => 'Tanggal booking tidak boleh di masa lalu.',
            'end_time.after' => 'Jam selesai harus lebih besar dari jam mulai.',
            'customer_whatsapp.regex' => 'Format nomor WhatsApp tidak valid (contoh: 081234567890 atau 6281234567890).',
        ]);

        $startCarbon = Carbon::createFromFormat('H:i', $validated['start_time']);
        $endCarbon = Carbon::createFromFormat('H:i', $validated['end_time']);

        if (
            ! $startCarbon ||
            ! $endCarbon ||
            $startCarbon->minute !== 0 ||
            $endCarbon->minute !== 0 ||
            $validated['start_time'] < '08:00' ||
            $validated['end_time'] > '23:00'
        ) {
            throw ValidationException::withMessages([
                'start_time' => ['Slot jam harus berada pada jam operasional 08:00 – 23:00 dengan kelipatan 1 jam.'],
            ]);
        }

        $durationHours = (int) ($startCarbon->diffInMinutes($endCarbon) / 60);
        if ($durationHours < 1) {
            throw ValidationException::withMessages([
                'end_time' => ['Durasi minimal booking adalah 1 jam.'],
            ]);
        }

        $startTimeDb = $validated['start_time'].':00';
        $endTimeDb = $validated['end_time'].':00';

        /** @var array{slot: BookedSlot, court: Court} $result */
        $result = DB::transaction(function () use ($validated, $startTimeDb, $endTimeDb, $durationHours) {
            $court = Court::query()
                ->whereKey($validated['court_id'])
                ->lockForUpdate()
                ->first();

            if (! $court || ! $court->is_active) {
                throw ValidationException::withMessages([
                    'court_id' => ['Lapangan yang dipilih sedang tidak aktif.'],
                ]);
            }

            $hasOverlap = BookedSlot::query()
                ->where('court_id', $court->id)
                ->whereDate('booking_date', $validated['booking_date'])
                ->whereIn('status', ['pending', 'confirmed'])
                ->where('start_time', '<', $endTimeDb)
                ->where('end_time', '>', $startTimeDb)
                ->lockForUpdate()
                ->exists();

            if ($hasOverlap) {
                throw ValidationException::withMessages([
                    'slot' => ['Maaf, slot jam tersebut sudah dipesan atau bentrok dengan jadwal lain. Silakan pilih jam lain.'],
                ]);
            }

            $totalPrice = (int) ($court->price_per_hour * $durationHours);
            $notes = isset($validated['notes']) && trim($validated['notes']) !== ''
                ? trim($validated['notes'])
                : null;

            $slot = BookedSlot::create([
                'court_id' => $court->id,
                'booking_date' => $validated['booking_date'],
                'start_time' => $startTimeDb,
                'end_time' => $endTimeDb,
                'customer_name' => trim($validated['customer_name']),
                'customer_whatsapp' => $validated['customer_whatsapp'],
                'notes' => $notes,
                'total_price' => $totalPrice,
                'status' => 'pending',
            ]);

            return [
                'slot' => $slot,
                'court' => $court,
            ];
        });

        $slot = $result['slot'];
        $court = $result['court'];
        $whatsappUrl = $this->buildWhatsappUrl($court, $slot, $validated['start_time'], $validated['end_time']);

        return response()->json([
            'message' => 'Booking berhasil disimpan. Silakan lanjutkan konfirmasi via WhatsApp.',
            'booking_ids' => [$slot->id],
            'total_price' => $slot->total_price,
            'whatsapp_url' => $whatsappUrl,
        ], 201);
    }

    /**
     * Build the pre-filled WhatsApp click-to-chat URL targeting the admin's number.
     */
    private function buildWhatsappUrl(Court $court, BookedSlot $slot, string $startTime, string $endTime): string
    {
        $sportLabel = self::CATEGORY_LABELS[$court->category] ?? ucfirst((string) $court->category);
        $formattedDate = $slot->booking_date->format('d/m/Y');
        $formattedPrice = 'Rp '.number_format($slot->total_price, 0, ',', '.');

        $lines = [
            'Halo Admin, saya ingin booking lapangan:',
            "- Olahraga: {$sportLabel}",
            "- Lapangan: {$court->name}",
            "- Tanggal: {$formattedDate}",
            "- Jam: {$startTime} - {$endTime}",
            "- Total: {$formattedPrice}",
            "- Atas Nama: {$slot->customer_name}",
            "- No. WA: {$slot->customer_whatsapp}",
        ];

        if ($slot->notes) {
            $lines[] = "- Catatan: {$slot->notes}";
        }

        $lines[] = 'Mohon konfirmasi ketersediaannya. Terima kasih!';

        $adminWhatsapp = WhatsappHelper::adminWhatsapp();

        return 'https://wa.me/'.$adminWhatsapp.'?text='.rawurlencode(implode("\n", $lines));
    }
}
