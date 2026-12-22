<?php

namespace Tests;

use App\Models\Member;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Testing\TestResponse;
use Laravel\Sanctum\Sanctum;

abstract class TestCase extends BaseTestCase
{
    protected function signIn(): User
    {
        $user = User::factory()->create(['username' => 'bendahara']);
        Sanctum::actingAs($user);

        return $user;
    }

    protected function member(array $attributes = []): Member
    {
        return Member::create([
            'name' => 'Budi', 'join_date' => '2026-01-01', 'status' => 'active', ...$attributes,
        ]);
    }

    /** Simpan transaksi langsung ke database, tanpa melewati aturan API. */
    protected function record(string $type, int $amount, ?Member $member = null, string $date = '2026-07-15'): Transaction
    {
        return Transaction::create([
            'date' => $date, 'member_id' => $member?->id, 'transaction_type' => $type, 'amount' => $amount,
        ]);
    }

    protected function postTransaction(string $type, int $amount, ?Member $member = null, string $date = '2026-07-15'): TestResponse
    {
        return $this->postJson('/api/transactions', [
            'date' => $date, 'member_id' => $member?->id, 'transaction_type' => $type, 'amount' => $amount,
        ]);
    }
}
