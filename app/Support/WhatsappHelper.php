<?php

namespace App\Support;

use App\Models\User;

class WhatsappHelper
{
    /**
     * Normalize a phone number into clean international WhatsApp digits (62...).
     */
    public static function normalizeForLink(?string $raw, string $fallback = '6285790559912'): string
    {
        $digits = preg_replace('/\D+/', '', (string) $raw);

        if ($digits === '') {
            $digits = preg_replace('/\D+/', '', $fallback);
        }

        if (str_starts_with($digits, '0')) {
            return '62'.substr($digits, 1);
        }

        return $digits;
    }

    /**
     * Get the normalized WhatsApp number of the admin user from the database.
     */
    public static function adminWhatsapp(): string
    {
        $adminNumber = User::query()
            ->where('role', 'admin')
            ->whereNotNull('whatsapp_number')
            ->orderBy('id')
            ->value('whatsapp_number');

        return static::normalizeForLink($adminNumber);
    }
}
