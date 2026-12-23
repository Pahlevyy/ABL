<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $hasCustomerName = Schema::hasColumn('booked_slots', 'customer_name');
        $hasCustomerWhatsapp = Schema::hasColumn('booked_slots', 'customer_whatsapp');
        $hasNotes = Schema::hasColumn('booked_slots', 'notes');
        $hasTotalPrice = Schema::hasColumn('booked_slots', 'total_price');
        $hasStatus = Schema::hasColumn('booked_slots', 'status');

        $existingIndexes = collect(Schema::getIndexes('booked_slots'))->pluck('name');

        Schema::table('booked_slots', function (Blueprint $table) use (
            $hasCustomerName,
            $hasCustomerWhatsapp,
            $hasNotes,
            $hasTotalPrice,
            $hasStatus,
            $existingIndexes
        ) {
            if (! $hasCustomerName) {
                $table->string('customer_name')->after('end_time');
            }

            if (! $hasCustomerWhatsapp) {
                $table->string('customer_whatsapp', 20)->after('customer_name');
            }

            if (! $hasNotes) {
                $table->text('notes')->nullable()->after('customer_whatsapp');
            }

            if (! $hasTotalPrice) {
                $table->unsignedInteger('total_price')->default(0)->after('notes');
            }

            if (! $hasStatus) {
                $table->enum('status', ['pending', 'confirmed', 'cancelled'])
                    ->default('pending')
                    ->after('total_price');
            }

            if (! $existingIndexes->contains('booked_slots_availability_idx')) {
                $table->index(
                    ['court_id', 'booking_date', 'start_time', 'end_time'],
                    'booked_slots_availability_idx'
                );
            }

            if ($existingIndexes->contains('booked_slots_court_id_booking_date_start_time_unique')) {
                $table->dropUnique(['court_id', 'booking_date', 'start_time']);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $existingIndexes = collect(Schema::getIndexes('booked_slots'))->pluck('name');

        Schema::table('booked_slots', function (Blueprint $table) use ($existingIndexes) {
            if ($existingIndexes->contains('booked_slots_availability_idx')) {
                $table->dropIndex('booked_slots_availability_idx');
            }

            $columnsToDrop = array_values(array_filter([
                Schema::hasColumn('booked_slots', 'notes') ? 'notes' : null,
                Schema::hasColumn('booked_slots', 'total_price') ? 'total_price' : null,
                Schema::hasColumn('booked_slots', 'status') ? 'status' : null,
            ]));

            if ($columnsToDrop !== []) {
                $table->dropColumn($columnsToDrop);
            }
        });
    }
};
