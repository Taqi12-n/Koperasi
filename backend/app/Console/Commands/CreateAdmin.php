<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class CreateAdmin extends Command
{
    private const MIN_PASSWORD_LENGTH = 10;

    protected $signature = 'admin:create {username : Nama pengguna untuk login}';

    protected $description = 'Membuat akun admin, atau mengganti password akun yang sudah ada';

    public function handle(): int
    {
        $username = $this->argument('username');
        $password = (string) $this->secret('Password (minimal '.self::MIN_PASSWORD_LENGTH.' karakter)');

        if (mb_strlen($password) < self::MIN_PASSWORD_LENGTH) {
            $this->error('Password terlalu pendek.');

            return self::FAILURE;
        }

        $user = User::firstOrNew(['username' => $username]);
        $user->name ??= $username;
        $user->password = $password;
        $user->save();
        $user->tokens()->delete();

        $this->info("Akun {$username} siap digunakan.");

        return self::SUCCESS;
    }
}
