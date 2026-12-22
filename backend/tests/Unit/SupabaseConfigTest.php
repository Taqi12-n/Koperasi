<?php

namespace Tests\Unit;

use Illuminate\Support\Env;
use PDO;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class SupabaseConfigTest extends TestCase
{
    private function pgsqlConfig(array $env): array
    {
        foreach ($env as $key => $value) {
            Env::getRepository()->set($key, $value);
        }

        try {
            return (require config_path('database.php'))['connections']['pgsql'];
        } finally {
            foreach (array_keys($env) as $key) {
                Env::getRepository()->clear($key);
            }
        }
    }

    public function test_tables_can_live_outside_the_public_schema(): void
    {
        $this->assertSame('koperasi', $this->pgsqlConfig(['DB_SCHEMA' => 'koperasi'])['search_path']);
    }

    public static function emulation(): array
    {
        return ['aktif untuk transaction pooler' => ['true', true], 'mati' => ['false', false]];
    }

    #[DataProvider('emulation')]
    public function test_prepared_statements_can_be_emulated(string $value, bool $expected): void
    {
        $options = $this->pgsqlConfig(['DB_EMULATE_PREPARES' => $value])['options'];

        $this->assertSame($expected, $options[PDO::ATTR_EMULATE_PREPARES]);
    }
}
