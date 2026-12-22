<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ReportingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-12-31 10:00:00');
        $this->signIn();
    }

    public function test_monthly_labels_are_correct_on_the_31st(): void
    {
        $months = $this->getJson('/api/dashboard')->json('data.monthly_data');

        $this->assertSame(['Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'], array_column($months, 'month'));
    }

    public function test_monthly_figures_include_first_and_last_day(): void
    {
        $member = $this->member();
        $this->record('mandatory_savings', 1, $member, '2026-10-31');
        $this->record('mandatory_savings', 10, $member, '2026-11-01');
        $this->record('mandatory_savings', 100, $member, '2026-11-30');

        $this->getJson('/api/dashboard')->assertJsonPath('data.monthly_data.4.savings', 110);
    }

    public function test_monthly_report_range_is_bounded_and_uses_few_queries(): void
    {
        $this->getJson('/api/reports/monthly?months=600')->assertUnprocessable();
        DB::enableQueryLog();

        $this->getJson('/api/reports/monthly?months=12')->assertJsonCount(12, 'data');

        $this->assertCount(1, DB::getQueryLog());
    }

    public function test_dashboard_and_loan_report_agree_on_remaining_loans(): void
    {
        $this->record('loan_disbursement', 1000, $this->member());
        $this->record('loan_installment', 1000, $this->member()); // data lama yang salah input

        $this->getJson('/api/dashboard')->assertJsonPath('data.stats.remaining_loan_balance', 1000);
        $this->getJson('/api/reports/loans')->assertJsonPath('meta.total_remaining', 1000);
    }

    public function test_infaq_and_withdrawals_are_reflected_in_cash(): void
    {
        $member = $this->member();
        $this->record('voluntary_savings', 1000, $member);
        $this->record('infaq', 50, null, '2026-12-01');
        $this->record('savings_withdrawal', 300, $member, '2026-12-01');

        $this->getJson('/api/dashboard')
            ->assertJsonPath('data.stats.cooperative_cash', 750)
            ->assertJsonPath('data.stats.total_savings', 700)
            ->assertJsonPath('data.stats.total_infaq', 50)
            ->assertJsonPath('data.monthly_data.5.infaq', 50)
            ->assertJsonPath('data.monthly_data.5.withdrawals', 300);
        $this->getJson('/api/ledger')->assertJsonPath('meta.final_balance', 750);
        $this->getJson('/api/reports/savings')->assertJsonPath('meta.total', 700);
        $this->getJson('/api/reports/cash')->assertJsonPath('meta.total_in', 50);
    }

    public function test_filtered_ledger_still_shows_the_real_cash_balance(): void
    {
        $budi = $this->member();
        $this->record('mandatory_savings', 1000, $this->member());
        $this->record('mandatory_savings', 500, $budi);

        $this->getJson("/api/ledger?member_id={$budi->id}")
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.balance', 1500)
            ->assertJsonPath('meta.total_credit', 500)
            ->assertJsonPath('meta.final_balance', 1500);
    }

    public function test_ledger_can_be_filtered_by_date_and_type(): void
    {
        $this->record('infaq', 1, null, '2026-07-01');
        $this->record('infaq', 10, null, '2026-08-01');
        $this->record('cash_in', 100, null, '2026-08-01');
        $this->record('infaq', 1000, null, '2026-09-01');

        $this->getJson('/api/ledger?type=infaq&date_from=2026-08-01&date_to=2026-08-31')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.credit', 10)
            ->assertJsonPath('meta.final_balance', 111);
    }

    public function test_invalid_ledger_date_is_rejected(): void
    {
        $this->getJson('/api/ledger?date_from=kemarin')->assertUnprocessable();
    }

    public function test_installment_reminders_are_due_one_month_after_last_activity(): void
    {
        $late = $this->member(['name' => 'Telat']);
        $this->record('loan_disbursement', 1000, $late, '2026-10-31');
        $soon = $this->member(['name' => 'Segera']);
        $this->record('loan_disbursement', 1000, $soon, '2026-10-01');
        $this->record('loan_installment', 100, $soon, '2026-12-10');
        $paid = $this->member(['name' => 'Lunas']);
        $this->record('loan_disbursement', 1000, $paid, '2026-10-01');
        $this->record('loan_installment', 1000, $paid, '2026-11-01');

        $this->getJson('/api/dashboard')->assertJsonPath('data.upcoming_installments', [
            ['member_id' => $late->id, 'member_number' => $late->member_number, 'member_name' => 'Telat', 'remaining_loan' => 1000, 'due_date' => '2026-11-30', 'overdue' => true],
            ['member_id' => $soon->id, 'member_number' => $soon->member_number, 'member_name' => 'Segera', 'remaining_loan' => 900, 'due_date' => '2027-01-10', 'overdue' => false],
        ]);
    }

    public function test_optional_settings_can_be_cleared_but_name_cannot(): void
    {
        $this->putJson('/api/settings', ['address' => ''])->assertOk()->assertJsonPath('data.address', '');
        $this->putJson('/api/settings', ['name' => ''])->assertUnprocessable();
    }
}
