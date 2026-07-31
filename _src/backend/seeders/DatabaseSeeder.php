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
            ['key' => 'name',                'value' => 'Koperasi Simpan Pinjam Bersama'],
            ['key' => 'address',             'value' => 'Jl. Koperasi No. 1, Jakarta Pusat 10110'],
            ['key' => 'phone',               'value' => '021-1234-5678'],
            ['key' => 'email',               'value' => 'admin@koperasibersama.co.id'],
            ['key' => 'registration_number', 'value' => '1234/KOP/2024'],
            ['key' => 'fiscal_year_start',   'value' => '1'],
        ];

        foreach ($settings as $setting) {
            CooperativeSetting::updateOrCreate(['key' => $setting['key']], ['value' => $setting['value']]);
        }

        // ─── Members ──────────────────────────────────────────────────
        $membersData = [
            ['name' => 'Budi Santoso',   'phone' => '0812-3456-7890', 'address' => 'Jl. Merdeka No. 12, Jakarta Pusat',     'join_date' => '2024-01-15', 'status' => 'active'],
            ['name' => 'Siti Rahayu',    'phone' => '0878-2345-6789', 'address' => 'Jl. Sudirman No. 45, Jakarta Selatan',  'join_date' => '2024-02-01', 'status' => 'active'],
            ['name' => 'Ahmad Fauzi',    'phone' => '0856-3456-7891', 'address' => 'Jl. Gatot Subroto No. 78, Bekasi',      'join_date' => '2024-03-10', 'status' => 'active'],
            ['name' => 'Dewi Kusuma',    'phone' => '0821-4567-8902', 'address' => 'Jl. Ahmad Yani No. 23, Depok',          'join_date' => '2024-04-05', 'status' => 'active'],
            ['name' => 'Rudi Hartono',   'phone' => '0813-5678-9013', 'address' => 'Jl. Cendrawasih No. 56, Tangerang',     'join_date' => '2024-05-20', 'status' => 'active'],
            ['name' => 'Nurul Hidayah',  'phone' => '0895-6789-0124', 'address' => 'Jl. Flamboyan No. 89, Bogor',           'join_date' => '2024-06-12', 'status' => 'active'],
            ['name' => 'Hendra Wijaya',  'phone' => '0812-7890-1235', 'address' => 'Jl. Anggrek No. 34, Jakarta Barat',     'join_date' => '2024-07-08', 'status' => 'inactive'],
            ['name' => 'Rina Marlina',   'phone' => '0877-8901-2346', 'address' => 'Jl. Melati No. 67, Jakarta Timur',      'join_date' => '2024-08-15', 'status' => 'active'],
        ];

        $members = [];
        foreach ($membersData as $data) {
            $members[] = Member::create($data);
        }

        [$budi, $siti, $ahmad, $dewi, $rudi, $nurul, $hendra, $rina] = $members;

        // ─── Principal savings (one-time) ─────────────────────────────
        foreach ($members as $m) {
            Transaction::create(['date' => $m->join_date->toDateString(), 'member_id' => $m->id, 'transaction_type' => 'principal_savings', 'amount' => 500000, 'description' => 'Simpanan pokok anggota baru']);
        }

        // ─── Monthly mandatory savings (Jan–Jul 2026) ─────────────────
        $months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07'];
        $activeSavingsMembers = [$budi, $siti, $ahmad, $dewi, $rudi, $nurul, $rina];
        $monthDays = ['05', '07', '10', '08', '12', '14', '18'];
        $monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli'];

        foreach ($activeSavingsMembers as $idx => $member) {
            $day = $monthDays[$idx] ?? '05';
            foreach ($months as $mi => $month) {
                Transaction::create([
                    'date'             => "{$month}-{$day}",
                    'member_id'        => $member->id,
                    'transaction_type' => 'mandatory_savings',
                    'amount'           => 100000,
                    'description'      => "Simpanan wajib {$monthNames[$mi]} 2026",
                ]);
            }
        }

        // ─── Voluntary savings ────────────────────────────────────────
        Transaction::create(['date' => '2026-03-15', 'member_id' => $budi->id, 'transaction_type' => 'voluntary_savings', 'amount' => 1000000, 'description' => 'Tabungan sukarela Maret']);
        Transaction::create(['date' => '2026-05-20', 'member_id' => $siti->id, 'transaction_type' => 'voluntary_savings', 'amount' => 750000,  'description' => 'Tabungan sukarela Mei']);
        Transaction::create(['date' => '2026-06-25', 'member_id' => $dewi->id, 'transaction_type' => 'voluntary_savings', 'amount' => 500000,  'description' => 'Tabungan sukarela Juni']);
        Transaction::create(['date' => '2026-07-10', 'member_id' => $budi->id, 'transaction_type' => 'voluntary_savings', 'amount' => 500000,  'description' => 'Tabungan sukarela Juli']);
        Transaction::create(['date' => '2026-07-20', 'member_id' => $ahmad->id, 'transaction_type' => 'voluntary_savings', 'amount' => 300000, 'description' => 'Tabungan sukarela Juli']);

        // ─── Savings deposits ─────────────────────────────────────────
        Transaction::create(['date' => '2026-07-28', 'member_id' => $budi->id,  'transaction_type' => 'savings_deposit', 'amount' => 500000, 'description' => 'Setoran simpanan Juli']);
        Transaction::create(['date' => '2026-07-29', 'member_id' => $siti->id,  'transaction_type' => 'savings_deposit', 'amount' => 300000, 'description' => 'Setoran simpanan Juli']);
        Transaction::create(['date' => '2026-07-30', 'member_id' => $nurul->id, 'transaction_type' => 'savings_deposit', 'amount' => 750000, 'description' => 'Setoran simpanan ekstra']);
        Transaction::create(['date' => '2026-07-31', 'member_id' => $rina->id,  'transaction_type' => 'savings_deposit', 'amount' => 200000, 'description' => 'Setoran simpanan Juli']);

        // ─── Loan disbursements ───────────────────────────────────────
        Transaction::create(['date' => '2026-02-15', 'member_id' => $budi->id,  'transaction_type' => 'loan_disbursement', 'amount' => 5000000, 'description' => 'Pinjaman modal usaha']);
        Transaction::create(['date' => '2026-03-20', 'member_id' => $ahmad->id, 'transaction_type' => 'loan_disbursement', 'amount' => 3000000, 'description' => 'Pinjaman kebutuhan rumah tangga']);
        Transaction::create(['date' => '2026-05-10', 'member_id' => $rudi->id,  'transaction_type' => 'loan_disbursement', 'amount' => 4000000, 'description' => 'Pinjaman pendidikan anak']);
        Transaction::create(['date' => '2026-06-01', 'member_id' => $siti->id,  'transaction_type' => 'loan_disbursement', 'amount' => 2000000, 'description' => 'Pinjaman modal usaha kecil']);
        Transaction::create(['date' => '2026-07-15', 'member_id' => $dewi->id,  'transaction_type' => 'loan_disbursement', 'amount' => 3500000, 'description' => 'Pinjaman renovasi rumah']);

        // ─── Installments ─────────────────────────────────────────────
        foreach (['2026-03-15', '2026-04-15', '2026-05-15', '2026-06-15', '2026-07-15'] as $i => $d) {
            Transaction::create(['date' => $d, 'member_id' => $budi->id, 'transaction_type' => 'loan_installment', 'amount' => 500000, 'description' => 'Angsuran ke-' . ($i + 1) . ' pinjaman modal usaha']);
        }
        foreach (['2026-04-20', '2026-05-20', '2026-06-20', '2026-07-20'] as $i => $d) {
            Transaction::create(['date' => $d, 'member_id' => $ahmad->id, 'transaction_type' => 'loan_installment', 'amount' => 300000, 'description' => 'Angsuran ke-' . ($i + 1) . ' kebutuhan RT']);
        }
        Transaction::create(['date' => '2026-06-10', 'member_id' => $rudi->id, 'transaction_type' => 'loan_installment', 'amount' => 400000, 'description' => 'Angsuran ke-1 pendidikan anak']);
        Transaction::create(['date' => '2026-07-10', 'member_id' => $rudi->id, 'transaction_type' => 'loan_installment', 'amount' => 400000, 'description' => 'Angsuran ke-2 pendidikan anak']);
        Transaction::create(['date' => '2026-07-01', 'member_id' => $siti->id, 'transaction_type' => 'loan_installment', 'amount' => 250000, 'description' => 'Angsuran ke-1 modal usaha kecil']);

        // ─── Cash in/out ──────────────────────────────────────────────
        Transaction::create(['date' => '2026-01-02', 'member_id' => null, 'transaction_type' => 'cash_in',  'amount' => 2000000, 'description' => 'Modal awal koperasi tahun 2026']);
        foreach (['2026-02-28', '2026-03-31', '2026-04-30', '2026-05-31', '2026-06-30', '2026-07-31'] as $d) {
            Transaction::create(['date' => $d, 'member_id' => null, 'transaction_type' => 'cash_out', 'amount' => 150000, 'description' => 'Biaya operasional kantor ' . date('F', strtotime($d))]);
        }
    }
}
