<?php

namespace Tests\Feature;

use App\Models\BookedSlot;
use App\Models\Court;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BookingAndAdminTest extends TestCase
{
    use RefreshDatabase;

    /** @var list<string> */
    private array $createdFiles = [];

    protected function tearDown(): void
    {
        foreach ($this->createdFiles as $relativePath) {
            $fullPath = public_path(ltrim($relativePath, '/'));
            if (File::exists($fullPath)) {
                File::delete($fullPath);
            }
        }

        parent::tearDown();
    }

    public function test_guest_can_create_booking_and_prevent_overlapping_slots(): void
    {
        User::factory()->admin()->create([
            'whatsapp_number' => '081299998888',
        ]);

        $court = Court::create([
            'name' => 'Padel Arena 1',
            'category' => 'padel',
            'description' => 'Lapangan padel indoor',
            'price_per_hour' => 300000,
            'is_active' => true,
        ]);

        $date = now()->addDay()->toDateString();

        $response = $this->postJson('/bookings', [
            'court_id' => $court->id,
            'booking_date' => $date,
            'start_time' => '18:00',
            'end_time' => '20:00',
            'customer_name' => 'Andi Wijaya',
            'customer_whatsapp' => '0812-3456-7890',
            'notes' => 'Sewa 2 raket',
        ]);

        $response
            ->assertCreated()
            ->assertJsonStructure(['message', 'booking_ids', 'total_price', 'whatsapp_url'])
            ->assertJson([
                'total_price' => 600000,
            ]);

        $whatsappUrl = $response->json('whatsapp_url');
        $this->assertStringStartsWith('https://wa.me/6281299998888?text=', $whatsappUrl);

        $this->assertDatabaseHas('booked_slots', [
            'court_id' => $court->id,
            'customer_name' => 'Andi Wijaya',
            'customer_whatsapp' => '081234567890',
            'notes' => 'Sewa 2 raket',
            'total_price' => 600000,
            'status' => 'pending',
        ]);

        // Overlapping booking (19:00 - 21:00) must be rejected with 422
        $conflictResponse = $this->postJson('/bookings', [
            'court_id' => $court->id,
            'booking_date' => $date,
            'start_time' => '19:00',
            'end_time' => '21:00',
            'customer_name' => 'Budi',
            'customer_whatsapp' => '081311112222',
        ]);

        $conflictResponse->assertStatus(422)->assertJsonValidationErrors('slot');
    }

    public function test_cancelled_booking_slot_can_be_rebooked(): void
    {
        $court = Court::create([
            'name' => 'Court Futsal 1',
            'category' => 'futsal',
            'description' => 'Vinyl',
            'price_per_hour' => 150000,
            'is_active' => true,
        ]);

        $date = now()->addDay()->toDateString();

        BookedSlot::create([
            'court_id' => $court->id,
            'booking_date' => $date,
            'start_time' => '10:00:00',
            'end_time' => '11:00:00',
            'customer_name' => 'Lama',
            'customer_whatsapp' => '081200001111',
            'total_price' => 150000,
            'status' => 'cancelled',
        ]);

        $this->postJson('/bookings', [
            'court_id' => $court->id,
            'booking_date' => $date,
            'start_time' => '10:00',
            'end_time' => '11:00',
            'customer_name' => 'Baru',
            'customer_whatsapp' => '081200002222',
        ])->assertCreated();
    }

    public function test_admin_middleware_and_dashboard_redirect(): void
    {
        $member = User::factory()->create(['role' => 'user']);
        $admin = User::factory()->admin()->create();

        $this->actingAs($member)->get('/admin')->assertForbidden();
        $this->actingAs($member)->get('/dashboard')->assertOk();

        $this->actingAs($admin)->get('/dashboard')->assertRedirect(route('admin.dashboard'));
        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Admin/Dashboard'));
    }

    public function test_admin_can_update_status_manage_courts_and_upload_branding(): void
    {
        $admin = User::factory()->admin()->create([
            'whatsapp_number' => '628111111111',
        ]);

        $court = Court::create([
            'name' => 'Badminton Hall 1',
            'category' => 'badminton',
            'description' => 'Karpet BWF',
            'price_per_hour' => 85000,
            'is_active' => true,
        ]);

        $booking = BookedSlot::create([
            'court_id' => $court->id,
            'booking_date' => now()->addDay()->toDateString(),
            'start_time' => '14:00:00',
            'end_time' => '15:00:00',
            'customer_name' => 'Rudi',
            'customer_whatsapp' => '081277778888',
            'total_price' => 85000,
            'status' => 'pending',
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.bookings.status', $booking), ['status' => 'confirmed'])
            ->assertRedirect();

        $this->assertSame('confirmed', $booking->fresh()->status);

        // Create court with uploaded image
        $courtImage = UploadedFile::fake()->image('court-new.png', 400, 300);

        $this->actingAs($admin)
            ->post(route('admin.courts.store'), [
                'name' => 'Futsal VIP',
                'category' => 'futsal',
                'price_per_hour' => 220000,
                'description' => 'Lantai vinyl premium',
                'is_active' => true,
                'image' => $courtImage,
            ])
            ->assertRedirect();

        $createdCourt = Court::where('name', 'Futsal VIP')->firstOrFail();
        $this->assertStringStartsWith('/images/courts/', (string) $createdCourt->image_url);
        $this->assertFileExists(public_path(ltrim($createdCourt->image_url, '/')));
        $this->createdFiles[] = $createdCourt->image_url;

        // Update court via POST + FormData
        $updatedImage = UploadedFile::fake()->image('court-updated.jpg', 400, 300);
        $oldImagePath = $createdCourt->image_url;

        $this->actingAs($admin)
            ->post(route('admin.courts.update', $createdCourt), [
                'name' => 'Futsal VIP Updated',
                'category' => 'futsal',
                'price_per_hour' => 250000,
                'description' => 'Renovasi baru',
                'is_active' => false,
                'image' => $updatedImage,
            ])
            ->assertRedirect();

        $createdCourt->refresh();
        $this->assertSame('Futsal VIP Updated', $createdCourt->name);
        $this->assertFalse($createdCourt->is_active);
        $this->assertNotSame($oldImagePath, $createdCourt->image_url);
        $this->assertFileDoesNotExist(public_path(ltrim($oldImagePath, '/')));
        $this->assertFileExists(public_path(ltrim($createdCourt->image_url, '/')));
        $this->createdFiles[] = $createdCourt->image_url;

        // Update admin WhatsApp & brand logo
        $logoFile = UploadedFile::fake()->image('brand-logo.png', 200, 200);

        $this->actingAs($admin)
            ->post(route('admin.settings.update'), [
                'whatsapp_number' => '6289988776655',
                'logo' => $logoFile,
            ])
            ->assertRedirect();

        $this->assertSame('6289988776655', $admin->fresh()->whatsapp_number);
        $logoPath = SiteSetting::current()->logo_path;
        $this->assertStringStartsWith('/images/branding/', $logoPath);
        $this->assertFileExists(public_path(ltrim($logoPath, '/')));
        $this->createdFiles[] = $logoPath;
    }
}
