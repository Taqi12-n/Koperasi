<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public static function protectedEndpoints(): array
    {
        return [
            'dashboard' => ['GET', '/api/dashboard'],
            'daftar anggota' => ['GET', '/api/members'],
            'pilihan anggota' => ['GET', '/api/members/options'],
            'tambah anggota' => ['POST', '/api/members'],
            'hapus anggota' => ['DELETE', '/api/members/1'],
            'daftar transaksi' => ['GET', '/api/transactions'],
            'tambah transaksi' => ['POST', '/api/transactions'],
            'hapus transaksi' => ['DELETE', '/api/transactions/1'],
            'buku kas' => ['GET', '/api/ledger'],
            'laporan' => ['GET', '/api/reports/members'],
            'baca pengaturan' => ['GET', '/api/settings'],
            'ubah pengaturan' => ['PUT', '/api/settings'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_endpoint_requires_login(string $method, string $uri): void
    {
        $this->json($method, $uri)->assertUnauthorized();
    }

    public function test_plain_browser_request_gets_401_instead_of_a_server_error(): void
    {
        $this->get('/api/dashboard')->assertUnauthorized();
    }

    public function test_login_returns_a_working_token(): void
    {
        User::factory()->create(['username' => 'bendahara', 'password' => 'rahasia-kuat']);

        $token = $this->postJson('/api/auth/login', ['username' => 'bendahara', 'password' => 'rahasia-kuat'])
            ->assertOk()->json('data.token');

        $this->withToken($token)->getJson('/api/auth/me')
            ->assertOk()->assertJsonPath('data.username', 'bendahara');
    }

    public function test_wrong_password_is_rejected(): void
    {
        User::factory()->create(['username' => 'bendahara', 'password' => 'rahasia-kuat']);

        $this->postJson('/api/auth/login', ['username' => 'bendahara', 'password' => 'salah'])
            ->assertUnprocessable()->assertJsonPath('message', 'Username atau password salah.');
    }

    public function test_repeated_login_attempts_are_throttled(): void
    {
        foreach (range(1, 5) as $_) {
            $this->postJson('/api/auth/login', ['username' => 'x', 'password' => 'y'])->assertUnprocessable();
        }

        $this->postJson('/api/auth/login', ['username' => 'x', 'password' => 'y'])->assertTooManyRequests();
    }

    public function test_logout_revokes_the_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('web')->plainTextToken;

        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();

        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_tokens_expire(): void
    {
        $token = User::factory()->create()->createToken('web')->plainTextToken;

        $this->travel(13)->hours();

        $this->withToken($token)->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_admin_command_creates_a_user_with_hashed_password(): void
    {
        $this->artisan('admin:create', ['username' => 'ketua'])
            ->expectsQuestion('Password (minimal 10 karakter)', 'password-panjang')
            ->assertSuccessful();

        $this->assertTrue(Hash::check('password-panjang', User::where('username', 'ketua')->sole()->password));
    }

    public function test_admin_command_rejects_a_short_password(): void
    {
        $this->artisan('admin:create', ['username' => 'ketua'])
            ->expectsQuestion('Password (minimal 10 karakter)', 'pendek')
            ->assertFailed();

        $this->assertSame(0, User::count());
    }

    public function test_admin_command_resets_password_and_ends_old_sessions(): void
    {
        $user = User::factory()->create(['username' => 'ketua']);
        $user->createToken('web');

        $this->artisan('admin:create', ['username' => 'ketua'])
            ->expectsQuestion('Password (minimal 10 karakter)', 'password-baru-1')
            ->assertSuccessful();

        $this->assertTrue(Hash::check('password-baru-1', $user->fresh()->password));
        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_cors_only_allows_the_configured_frontend(): void
    {
        config(['cors.allowed_origins' => ['http://localhost:3000']]);

        $this->withHeader('Origin', 'https://evil.example')->getJson('/api/members')
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    }

    public function test_cors_default_is_not_a_wildcard(): void
    {
        $this->assertNotContains('*', config('cors.allowed_origins'));
    }

    public function test_login_limit_is_per_visitor_behind_a_trusted_proxy(): void
    {
        config(['trustedproxy.proxies' => '*']);
        $attempt = fn (string $ip) => $this->withHeader('X-Forwarded-For', $ip)
            ->postJson('/api/auth/login', ['username' => 'x', 'password' => 'y']);

        foreach (range(1, 5) as $_) {
            $attempt('203.0.113.1');
        }

        $attempt('203.0.113.1')->assertTooManyRequests();
        $attempt('203.0.113.2')->assertUnprocessable();
    }

    public function test_forwarded_address_is_ignored_by_default(): void
    {
        foreach (range(1, 5) as $i) {
            $this->withHeader('X-Forwarded-For', "203.0.113.$i")->postJson('/api/auth/login', ['username' => 'x', 'password' => 'y']);
        }

        $this->withHeader('X-Forwarded-For', '203.0.113.9')
            ->postJson('/api/auth/login', ['username' => 'x', 'password' => 'y'])->assertTooManyRequests();
    }
}
