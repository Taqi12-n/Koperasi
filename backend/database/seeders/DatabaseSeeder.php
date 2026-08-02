<?php

namespace Database\Seeders;

use App\Models\CooperativeSetting;
use App\Models\Member;
use App\Models\Transaction;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ─── Cooperative Settings ─────────────────────────────────────
        $settings = [
            ['key' => 'name',                'value' => 'Koperasi Al-Islam'],
            ['key' => 'address',             'value' => 'Jl. Koperasi No. 1, Jakarta Pusat 10110'],
            ['key' => 'phone',               'value' => '021-1234-5678'],
            ['key' => 'email',               'value' => 'admin@koperasibersama.co.id'],
            ['key' => 'registration_number', 'value' => '1234/KOP/2024'],
            ['key' => 'fiscal_year_start',   'value' => '1'],
        ];

        foreach ($settings as $setting) {
            CooperativeSetting::updateOrCreate(['key' => $setting['key']], ['value' => $setting['value']]);
        }
    }
}

