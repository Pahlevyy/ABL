<?php

namespace App\Http\Controllers;

use App\Models\BookedSlot;
use App\Models\Court;
use App\Models\SiteSetting;
use App\Support\WhatsappHelper;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Display the landing page with active courts and booked slots for the selected date.
     */
    public function index(Request $request): Response
    {
        $selectedDate = $this->resolveDate($request->query('date'));

        $courts = Court::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get(['id', 'name', 'category', 'description', 'price_per_hour', 'image_url', 'is_active']);

        $siteLogo = Schema::hasTable('site_settings')
            ? SiteSetting::current()->logo_path
            : '/images/logo-abl.png';

        return Inertia::render('Welcome', [
            'courts' => $courts,
            'bookedSlots' => $this->getBookedSlotsForDate($selectedDate),
            'selectedDate' => $selectedDate,
            'adminWhatsapp' => WhatsappHelper::adminWhatsapp(),
            'siteLogo' => $siteLogo,
            'canLogin' => Route::has('login'),
            'canRegister' => Route::has('register'),
        ]);
    }

    /**
     * Return booked slots for a given date (and optional court) as JSON.
     */
    public function slots(Request $request): JsonResponse
    {
        $selectedDate = $this->resolveDate($request->query('date'));
        $courtId = $request->integer('court_id') ?: null;

        return response()->json([
            'date' => $selectedDate,
            'bookedSlots' => $this->getBookedSlotsForDate($selectedDate, $courtId),
        ]);
    }

    /**
     * Parse and normalize a query date string, defaulting to today.
     */
    private function resolveDate(mixed $rawDate): string
    {
        if (! is_string($rawDate) || $rawDate === '') {
            return now()->toDateString();
        }

        try {
            $parsed = Carbon::createFromFormat('Y-m-d', $rawDate);

            if ($parsed && $parsed->format('Y-m-d') === $rawDate) {
                return $parsed->toDateString();
            }
        } catch (\Throwable) {
            // Fall back to today when query string date is malformed.
        }

        return now()->toDateString();
    }

    /**
     * Fetch formatted active booked slots (pending/confirmed) for a specific date.
     *
     * @return Collection<int, array<string, mixed>>
     */
    private function getBookedSlotsForDate(string $date, ?int $courtId = null): Collection
    {
        return BookedSlot::query()
            ->whereDate('booking_date', $date)
            ->whereIn('status', ['pending', 'confirmed'])
            ->when($courtId, fn ($query) => $query->where('court_id', $courtId))
            ->orderBy('start_time')
            ->get(['id', 'court_id', 'booking_date', 'start_time', 'end_time', 'status'])
            ->map(fn (BookedSlot $slot) => [
                'id' => $slot->id,
                'court_id' => $slot->court_id,
                'booking_date' => $slot->booking_date?->format('Y-m-d') ?? $date,
                'start_time' => substr((string) $slot->start_time, 0, 5),
                'end_time' => substr((string) $slot->end_time, 0, 5),
                'status' => $slot->status ?? 'pending',
            ])
            ->values();
    }
}
