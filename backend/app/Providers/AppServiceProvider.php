<?php

namespace App\Providers;

use App\Models\Member;
use App\Models\Transaction;
use App\Models\ActivityLog;
use App\Repositories\ActivityLogRepository;
use App\Repositories\DashboardRepository;
use App\Repositories\MemberRepository;
use App\Repositories\TransactionRepository;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->bind(MemberRepository::class, fn () => new MemberRepository(new Member()));
        $this->app->bind(TransactionRepository::class, fn () => new TransactionRepository(new Transaction()));
        $this->app->bind(ActivityLogRepository::class, fn () => new ActivityLogRepository(new ActivityLog()));
        $this->app->bind(DashboardRepository::class, fn () => new DashboardRepository(new Transaction()));
    }

    public function boot(): void
    {
        //
    }
}
