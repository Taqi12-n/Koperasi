<?php

namespace App\Services;

use Closure;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Menjalankan perubahan data keuangan satu per satu, agar pemeriksaan saldo
 * dan penyimpanannya tidak disela oleh permintaan lain.
 */
class LedgerLock
{
    /**
     * @template T
     * @param  Closure(): T  $callback
     * @return T
     */
    public static function run(Closure $callback): mixed
    {
        return Cache::lock('ledger-write', 10)->block(5, fn () => DB::transaction($callback));
    }
}
