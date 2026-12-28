<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Se puede ejecutar varias veces: no duplica ni sobrescribe datos.
     */
    public function run(): void
    {
        $this->call([AdminSeeder::class, PreguntaSeeder::class]);
    }
}
