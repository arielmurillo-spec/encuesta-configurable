<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class AdminSeeder extends Seeder
{
    /**
     * Crea la cuenta de demostración. Si ya existe, no toca su contraseña.
     */
    public function run(): void
    {
        $email = config('encuesta.admin.email');
        $password = config('encuesta.admin.password');

        if (! $email || ! $password) {
            throw new RuntimeException('Define ADMIN_EMAIL y ADMIN_PASSWORD en backend/.env (ver .env.example).');
        }

        User::firstOrCreate(['email' => $email], [
            'name' => 'Administración',
            'password' => $password,
        ]);
    }
}
