<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'category', 'description', 'price_per_hour', 'image_url', 'is_active'])]
class Court extends Model
{
    use HasFactory;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price_per_hour' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the booked slots for the court.
     *
     * @return HasMany<BookedSlot, $this>
     */
    public function bookedSlots(): HasMany
    {
        return $this->hasMany(BookedSlot::class);
    }
}
