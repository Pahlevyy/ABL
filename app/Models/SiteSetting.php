<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'logo_path',
    ];

    /**
     * Retrieve the current site settings record, creating default settings if absent.
     */
    public static function current(): self
    {
        return static::query()->first() ?? static::query()->create([
            'logo_path' => '/images/logo-abl.png',
        ]);
    }
}
