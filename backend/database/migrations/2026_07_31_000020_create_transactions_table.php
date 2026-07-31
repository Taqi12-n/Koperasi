<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->foreignId('member_id')->nullable()->constrained('members')->nullOnDelete();
            $table->enum('transaction_type', [
                'savings_deposit',
                'mandatory_savings',
                'principal_savings',
                'voluntary_savings',
                'loan_disbursement',
                'loan_installment',
                'cash_in',
                'cash_out',
            ]);
            $table->unsignedBigInteger('amount');
            $table->text('description')->nullable();
            $table->string('recorded_by', 100)->nullable()->default('admin');
            $table->timestamps();
            $table->softDeletes();

            $table->index('date');
            $table->index('transaction_type');
            $table->index('member_id');
            $table->index(['date', 'transaction_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
