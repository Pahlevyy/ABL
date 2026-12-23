<?php

namespace Tests\Feature;

use App\Models\BookedSlot;
use App\Models\Court;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_renders_active_courts_and_date_filtered_booked_slots(): void
    {
        User::factory()->admin()->create([
            'whatsapp_number' => '081234567890',
        ]);

        $activeCourt = Court::create([
            'name' => 'Court A - Vinyl Pro',
            'category' => 'futsal',
            'description' => 'Lapangan futsal indoor',
            'price_per_hour' => 180000,
            'is_active' => true,
        ]);

        Court::create([
            'name' => 'Inactive Court',
            'category' => 'padel',
            'description' => 'Maintenance',
            'price_per_hour' => 300000,
            'is_active' => false,
        ]);

        $today = now()->toDateString();
        $tomorrow = now()->addDay()->toDateString();

        BookedSlot::create([
            'court_id' => $activeCourt->id,
            'booking_date' => $today,
            'start_time' => '18:00:00',
            'end_time' => '19:00:00',
            'customer_name' => 'Hari Ini',
            'customer_whatsapp' => '081234567890',
        ]);

        BookedSlot::create([
            'court_id' => $activeCourt->id,
            'booking_date' => $tomorrow,
            'start_time' => '20:00:00',
            'end_time' => '21:00:00',
            'customer_name' => 'Besok',
            'customer_whatsapp' => '081234567891',
            'total_price' => 180000,
            'status' => 'confirmed',
        ]);

        BookedSlot::create([
            'court_id' => $activeCourt->id,
            'booking_date' => $tomorrow,
            'start_time' => '21:00:00',
            'end_time' => '22:00:00',
            'customer_name' => 'Dibatalkan',
            'customer_whatsapp' => '081234567892',
            'total_price' => 180000,
            'status' => 'cancelled',
        ]);

        $this->get('/?date='.$tomorrow)
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Welcome')
                ->where('selectedDate', $tomorrow)
                ->where('adminWhatsapp', '6281234567890')
                ->where('siteLogo', '/images/logo-abl.png')
                ->has('courts', 1)
                ->where('courts.0.name', 'Court A - Vinyl Pro')
                ->has('bookedSlots', 1)
                ->where('bookedSlots.0.start_time', '20:00')
                ->where('bookedSlots.0.end_time', '21:00')
            );
    }

    public function test_slots_endpoint_returns_booked_slots_for_selected_date(): void
    {
        $court = Court::create([
            'name' => 'Padel Glass Arena 1',
            'category' => 'padel',
            'description' => 'Padel indoor',
            'price_per_hour' => 320000,
            'is_active' => true,
        ]);

        $targetDate = now()->addDays(2)->toDateString();

        BookedSlot::create([
            'court_id' => $court->id,
            'booking_date' => $targetDate,
            'start_time' => '09:00:00',
            'end_time' => '10:00:00',
            'customer_name' => 'Andi',
            'customer_whatsapp' => '081122334455',
        ]);

        $this->getJson('/slots?date='.$targetDate)
            ->assertOk()
            ->assertJson([
                'date' => $targetDate,
                'bookedSlots' => [
                    [
                        'court_id' => $court->id,
                        'booking_date' => $targetDate,
                        'start_time' => '09:00',
                        'end_time' => '10:00',
                    ],
                ],
            ]);
    }
}
