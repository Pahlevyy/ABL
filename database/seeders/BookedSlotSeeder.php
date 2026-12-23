<?php

namespace Database\Seeders;

use App\Models\BookedSlot;
use App\Models\Court;
use Illuminate\Database\Seeder;

class BookedSlotSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $courts = Court::query()->get()->keyBy('name');
        $today = now()->toDateString();
        $tomorrow = now()->addDay()->toDateString();

        $slots = [
            [
                'court_name' => 'Court A - Vinyl Pro',
                'booking_date' => $today,
                'start_time' => '18:00:00',
                'end_time' => '19:00:00',
                'customer_name' => 'Tim Garuda FC',
                'customer_whatsapp' => '6281234001122',
            ],
            [
                'court_name' => 'Court A - Vinyl Pro',
                'booking_date' => $today,
                'start_time' => '19:00:00',
                'end_time' => '20:00:00',
                'customer_name' => 'Budi Santoso',
                'customer_whatsapp' => '6281298765432',
            ],
            [
                'court_name' => 'Court B - Rumput Sintetis',
                'booking_date' => $today,
                'start_time' => '20:00:00',
                'end_time' => '21:00:00',
                'customer_name' => 'Komunitas Futsal Malam',
                'customer_whatsapp' => '6281355667788',
            ],
            [
                'court_name' => 'Padel Glass Arena 1',
                'booking_date' => $today,
                'start_time' => '09:00:00',
                'end_time' => '10:00:00',
                'customer_name' => 'Andi Pratama',
                'customer_whatsapp' => '6281122334455',
            ],
            [
                'court_name' => 'Padel Glass Arena 1',
                'booking_date' => $today,
                'start_time' => '17:00:00',
                'end_time' => '18:00:00',
                'customer_name' => 'Rina & Friends',
                'customer_whatsapp' => '6281788990011',
            ],
            [
                'court_name' => 'Padel Sky Court 2',
                'booking_date' => $tomorrow,
                'start_time' => '19:00:00',
                'end_time' => '20:00:00',
                'customer_name' => 'Dimas Wijaya',
                'customer_whatsapp' => '6281911223344',
            ],
            [
                'court_name' => 'Badminton Hall 1',
                'booking_date' => $today,
                'start_time' => '18:00:00',
                'end_time' => '19:00:00',
                'customer_name' => 'PB Jaya Raya',
                'customer_whatsapp' => '6281223344556',
            ],
            [
                'court_name' => 'Badminton Hall 2',
                'booking_date' => $tomorrow,
                'start_time' => '10:00:00',
                'end_time' => '11:00:00',
                'customer_name' => 'Siti Nurhaliza',
                'customer_whatsapp' => '6281566778899',
            ],
        ];

        foreach ($slots as $slot) {
            $court = $courts->get($slot['court_name']);

            if (! $court) {
                continue;
            }

            $existing = BookedSlot::query()
                ->where('court_id', $court->id)
                ->whereDate('booking_date', $slot['booking_date'])
                ->where('start_time', $slot['start_time'])
                ->first();

            $payload = [
                'court_id' => $court->id,
                'booking_date' => $slot['booking_date'],
                'start_time' => $slot['start_time'],
                'end_time' => $slot['end_time'],
                'customer_name' => $slot['customer_name'],
                'customer_whatsapp' => $slot['customer_whatsapp'],
                'total_price' => $court->price_per_hour,
                'status' => 'confirmed',
            ];

            if ($existing) {
                $existing->update($payload);
            } else {
                BookedSlot::create($payload);
            }
        }
    }
}
