<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Transaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class TransactionRulesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-15 10:00:00');
        $this->signIn();
    }

    public function test_infaq_is_accepted_without_a_member(): void
    {
        $this->postTransaction('infaq', 50000)->assertCreated();
    }

    public function test_transaction_records_who_created_it(): void
    {
        $this->postTransaction('infaq', 50000)->assertJsonPath('data.recorded_by', 'bendahara');

        $this->assertSame('bendahara', ActivityLog::sole()->recorded_by);
    }

    public function test_loan_cannot_exceed_cash(): void
    {
        $this->record('cash_in', 1000);

        $this->postTransaction('loan_disbursement', 1001, $this->member())->assertJsonValidationErrors('amount');
    }

    public function test_loan_up_to_available_cash_is_accepted(): void
    {
        $this->record('cash_in', 1000);

        $this->postTransaction('loan_disbursement', 1000, $this->member())->assertCreated();
    }

    public function test_cash_out_cannot_exceed_cash(): void
    {
        $this->postTransaction('cash_out', 1)->assertJsonValidationErrors('amount');
    }

    public function test_installment_without_a_loan_is_rejected(): void
    {
        $this->record('loan_disbursement', 1000, $this->member());

        $this->postTransaction('loan_installment', 1, $this->member())->assertJsonValidationErrors('amount');
    }

    public function test_installment_cannot_exceed_the_remaining_loan(): void
    {
        $member = $this->member();
        $this->record('loan_disbursement', 1000, $member);
        $this->record('loan_installment', 400, $member);

        $this->postTransaction('loan_installment', 601, $member)->assertJsonValidationErrors('amount');
        $this->postTransaction('loan_installment', 600, $member)->assertCreated();
    }

    public function test_active_member_can_only_withdraw_voluntary_savings(): void
    {
        $member = $this->member();
        $this->record('mandatory_savings', 1000, $member);
        $this->record('voluntary_savings', 300, $member);

        $this->postTransaction('savings_withdrawal', 301, $member)->assertJsonValidationErrors('amount');
        $this->postTransaction('savings_withdrawal', 300, $member)->assertCreated();
        $this->getJson("/api/members/{$member->id}")->assertJsonPath('data.total_savings', 1000);
    }

    public function test_inactive_member_can_withdraw_all_savings(): void
    {
        $member = $this->member(['status' => 'inactive']);
        $this->record('mandatory_savings', 1000, $member);

        $this->postTransaction('savings_withdrawal', 1000, $member)->assertCreated();
    }

    public function test_withdrawal_cannot_exceed_cash(): void
    {
        $member = $this->member();
        $this->record('voluntary_savings', 1000, $member);
        $this->record('loan_disbursement', 800, $this->member());

        $this->postTransaction('savings_withdrawal', 201, $member)->assertJsonValidationErrors('amount');
    }

    public function test_inactive_member_cannot_save_or_borrow_but_can_pay_a_loan(): void
    {
        $member = $this->member(['status' => 'inactive']);
        $this->record('cash_in', 5000);
        $this->record('loan_disbursement', 1000, $member);

        $this->postTransaction('mandatory_savings', 10, $member)->assertJsonValidationErrors('member_id');
        $this->postTransaction('loan_disbursement', 10, $member)->assertJsonValidationErrors('member_id');
        $this->postTransaction('loan_installment', 1000, $member)->assertCreated();
    }

    public function test_deleted_member_is_rejected(): void
    {
        $member = $this->member();
        $member->delete();

        $this->postTransaction('mandatory_savings', 10, $member)->assertJsonValidationErrors('member_id');
    }

    public function test_future_date_is_rejected_and_today_is_accepted(): void
    {
        $this->postTransaction('infaq', 10, null, '2026-12-16')->assertJsonValidationErrors('date');
        $this->postTransaction('infaq', 10, null, '2026-12-15')->assertCreated();
    }

    public function test_today_follows_indonesian_time(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-12-15 23:30:00', 'UTC')); // 06.30 WIB, 16 Desember

        $this->postTransaction('infaq', 10, null, '2026-12-16')->assertCreated();
    }

    public function test_deposit_that_funds_a_loan_cannot_be_deleted(): void
    {
        $deposit = $this->record('cash_in', 1000);
        $this->record('loan_disbursement', 1000, $this->member());

        $this->deleteJson("/api/transactions/{$deposit->id}")->assertUnprocessable();

        $this->assertNotSoftDeleted($deposit);
    }

    public function test_loan_with_installments_cannot_be_deleted(): void
    {
        $member = $this->member();
        $loan = $this->record('loan_disbursement', 1000, $member);
        $this->record('loan_installment', 500, $member);

        $this->deleteJson("/api/transactions/{$loan->id}")->assertUnprocessable();
    }

    public function test_savings_already_withdrawn_cannot_be_deleted(): void
    {
        $member = $this->member();
        $this->record('cash_in', 5000);
        $deposit = $this->record('voluntary_savings', 1000, $member);
        $this->record('savings_withdrawal', 1000, $member);

        $this->deleteJson("/api/transactions/{$deposit->id}")->assertUnprocessable();
    }

    public function test_ordinary_transaction_can_be_deleted(): void
    {
        $infaq = $this->record('infaq', 1000);

        $this->deleteJson("/api/transactions/{$infaq->id}")->assertOk();

        $this->assertSame(0, Transaction::count());
    }
}
