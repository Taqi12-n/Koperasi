<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KoperasiApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
        $this->signIn();
    }

    public function test_dashboard_returns_successful_data(): void
    {
        $response = $this->getJson('/api/dashboard');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'stats' => [
                        'total_members',
                        'active_members',
                        'total_savings',
                        'total_loans_out',
                        'total_installments_received',
                        'remaining_loan_balance',
                        'cooperative_cash',
                    ],
                    'monthly_data',
                    'recent_transactions',
                ]
            ]);
    }

    public function test_members_list_returns_members(): void
    {
        $response = $this->getJson('/api/members');

        $response->assertStatus(200)
            ->assertJsonStructure(['data']);
    }

    public function test_can_create_transaction_atomically(): void
    {
        $member = $this->member();

        $response = $this->postJson('/api/transactions', [
            'date'             => '2026-07-31',
            'member_id'        => $member->id,
            'transaction_type' => 'savings_deposit',
            'amount'           => 250000,
            'description'      => 'Test setoran',
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.amount', 250000);
    }
}
