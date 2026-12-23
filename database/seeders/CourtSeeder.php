<?php

namespace Database\Seeders;

use App\Models\Court;
use Illuminate\Database\Seeder;

class CourtSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $courts = [
            [
                'name' => 'Court A - Vinyl Pro',
                'category' => 'futsal',
                'description' => 'Lapangan futsal indoor dengan lantai vinyl standar internasional, pencahayaan LED terang, dan jaring pengaman keliling.',
                'price_per_hour' => 180000,
                'image_url' => '/images/futsal1.jpg',
                'is_active' => true,
            ],
            [
                'name' => 'Court B - Rumput Sintetis',
                'category' => 'futsal',
                'description' => 'Lapangan futsal indoor rumput sintetis premium dengan bantalan empuk untuk meminimalisir risiko cedera.',
                'price_per_hour' => 160000,
                'image_url' => './images/lapangan.jpg',
                'is_active' => true,
            ],
            [
                'name' => 'Padel Glass Arena 1',
                'category' => 'padel',
                'description' => 'Lapangan padel indoor berstandar internasional dengan dinding kaca tempered dan karpet biru monofilament.',
                'price_per_hour' => 320000,
                'image_url' => './images/padel1.jpg',
                'is_active' => true,
            ],
            [
                'name' => 'Padel Sky Court 2',
                'category' => 'padel',
                'description' => 'Lapangan padel semi-outdoor beratap tinggi dengan sirkulasi udara sejuk dan pencahayaan malam optimal.',
                'price_per_hour' => 280000,
                'image_url' => './images/padel2.jpg',
                'is_active' => true,
            ],
            [
                'name' => 'Badminton Hall 1',
                'category' => 'badminton',
                'description' => 'Lapangan bulutangkis indoor menggunakan karpet hijau standar BWF dan lampu anti-silau.',
                'price_per_hour' => 85000,
                'image_url' => './images/badminton1.jpg',
                'is_active' => true,
            ],
            [
                'name' => 'Badminton Hall 2',
                'category' => 'badminton',
                'description' => 'Lapangan bulutangkis indoor nyaman untuk latihan maupun sparing komunitas, lengkap dengan papan skor.',
                'price_per_hour' => 85000,
                'image_url' => './images/badminton2.jpg',
                'is_active' => true,
            ],
        ];

        foreach ($courts as $court) {
            Court::updateOrCreate(
                ['name' => $court['name']],
                $court
            );
        }
    }
}
