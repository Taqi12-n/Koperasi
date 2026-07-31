<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cooperative_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key', 80)->unique();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->string('action', 100);
            $table->foreignId('member_id')->nullable()->constrained('members')->nullOnDelete();
            $table->string('transaction_type', 50)->nullable();
            $table->unsignedBigInteger('amount')->nullable();
            $table->text('description')->nullable();
            $table->string('recorded_by', 100)->nullable()->default('admin');
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();

            $table->index('action');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('cooperative_settings');
    }
};
