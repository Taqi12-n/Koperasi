<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Member;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class MemberApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->signIn();
    }

    public function test_options_lists_every_member(): void
    {
        foreach (range(1, 25) as $i) {
            $this->member(['name' => "Anggota $i"]);
        }

        $this->getJson('/api/members/options')->assertOk()->assertJsonCount(25, 'data')
            ->assertJsonStructure(['data' => [['id', 'member_number', 'name', 'status']]]);
    }

    public function test_second_page_contains_the_remaining_members(): void
    {
        foreach (range(1, 25) as $i) {
            $this->member(['name' => "Anggota $i"]);
        }

        $this->getJson('/api/members?page=2')->assertJsonCount(5, 'data')->assertJsonPath('meta.total', 25);
    }

    public function test_list_uses_a_constant_number_of_queries(): void
    {
        foreach (range(1, 20) as $i) {
            $this->record('mandatory_savings', $i, $this->member());
        }
        DB::enableQueryLog();

        $this->getJson('/api/members')->assertJsonPath('data.4.total_savings', 5);

        $this->assertLessThanOrEqual(5, count(DB::getQueryLog()));
    }

    public function test_out_of_range_page_size_is_rejected(): void
    {
        $this->getJson('/api/members?per_page=-1')->assertUnprocessable();
        $this->getJson('/api/members?per_page=101')->assertUnprocessable();
        $this->getJson('/api/transactions?per_page=-1')->assertUnprocessable();
    }

    public function test_member_with_outstanding_loan_cannot_be_deleted(): void
    {
        $member = $this->member();
        $this->record('loan_disbursement', 500000, $member);

        $this->deleteJson("/api/members/{$member->id}")->assertUnprocessable();

        $this->assertNotSoftDeleted($member);
    }

    public function test_member_with_savings_cannot_be_deleted(): void
    {
        $member = $this->member();
        $this->record('mandatory_savings', 500000, $member);

        $this->deleteJson("/api/members/{$member->id}")->assertUnprocessable();

        $this->assertNotSoftDeleted($member);
    }

    public function test_settled_member_can_be_deleted_and_it_is_logged(): void
    {
        $member = $this->member();

        $this->deleteJson("/api/members/{$member->id}")->assertOk();

        $this->assertSoftDeleted($member);
        $log = ActivityLog::where('action', 'member.deleted')->sole();
        $this->assertSame([$member->id, 'bendahara'], [$log->member_id, $log->recorded_by]);
    }

    public function test_creating_and_updating_a_member_is_logged(): void
    {
        $id = $this->postJson('/api/members', ['name' => 'Siti', 'join_date' => '2026-01-01', 'status' => 'active'])
            ->assertCreated()->json('data.id');
        $this->putJson("/api/members/$id", ['status' => 'inactive'])->assertOk();

        $this->assertSame(['member.created', 'member.updated'], ActivityLog::orderBy('id')->pluck('action')->all());
    }

    public function test_member_number_stays_unique_after_permanent_deletion(): void
    {
        $first = $this->member();
        $second = $this->member();
        $first->forceDelete();

        $this->assertNotSame($second->member_number, $this->member()->member_number);
        $this->assertSame(2, Member::count());
    }

    public function test_search_ignores_letter_case_everywhere(): void
    {
        $member = $this->member(['name' => 'Siti Aminah']);
        $this->record('mandatory_savings', 1000, $member);

        $this->getJson('/api/members?search=siti')->assertJsonCount(1, 'data');
        $this->getJson('/api/transactions?search=AMINAH')->assertJsonCount(1, 'data');
        $this->getJson('/api/ledger?search=siti')->assertJsonCount(1, 'data');
    }
}
