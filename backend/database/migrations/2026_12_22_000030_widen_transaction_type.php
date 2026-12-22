<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Daftar jenis transaksi kini hanya dijaga oleh Transaction::ALL_TYPES,
 * sehingga jenis baru (infaq, penarikan simpanan) tidak lagi ditolak database.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'pgsql') {
            DB::statement('ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_transaction_type_check');
        }

        Schema::table('transactions', function (Blueprint $table) {
            $table->string('transaction_type', 40)->change();
        });
    }

    public function down(): void
    {
        // Sengaja tidak dikembalikan: data dengan jenis baru akan melanggar enum lama.
    }
};
