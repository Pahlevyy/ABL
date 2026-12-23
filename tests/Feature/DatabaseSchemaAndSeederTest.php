<?php

namespace Tests\Feature;

use App\Models\BookedSlot;
use App\Models\Court;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class DatabaseSchemaAndSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_required_columns_exist_for_users_courts_and_booked_slots(): void
    {
        $this->assertTrue(Schema::hasColumns('users', [
            'id',
            'name',
            'email',
            'whatsapp_number',
            'role',
            'password',
        ]));

        $this->assertTrue(Schema::hasColumns('courts', [
            'id',
            'name',
            'category',
            'description',
            'price_per_hour',
            'image_url',
            'is_active',
        ]));

        $this->assertTrue(Schema::hasColumns('booked_slots', [
            'id',
            'court_id',
            'booking_date',
            'start_time',
            'end_time',
            'customer_name',
            'customer_whatsapp',
            'notes',
            'total_price',
            'status',
        ]));

        $this->assertTrue(Schema::hasColumns('site_settings', [
            'id',
            'logo_path',
        ]));
    }

    public function test_database_seeder_populates_users_courts_and_booked_slots_idempotently(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('users', 3);
        $this->assertDatabaseCount('courts', 6);
        $this->assertDatabaseCount('booked_slots', 8);

        $admin = User::where('email', 'admin@arenaplay.id')->firstOrFail();
        $member = User::where('email', 'budi@arenaplay.id')->firstOrFail();

        $this->assertTrue($admin->isAdmin());
        $this->assertFalse($member->isAdmin());
        $this->assertSame('6285790559912', $admin->whatsapp_number);
        $this->assertSame('6281298765432', $member->whatsapp_number);

        $this->assertSame(2, Court::where('category', 'futsal')->count());
        $this->assertSame(2, Court::where('category', 'padel')->count());
        $this->assertSame(2, Court::where('category', 'badminton')->count());

        $slot = BookedSlot::with('court')->firstOrFail();
        $this->assertInstanceOf(Court::class, $slot->court);
        $this->assertGreaterThanOrEqual(1, $slot->court->bookedSlots()->count());
    }
}
