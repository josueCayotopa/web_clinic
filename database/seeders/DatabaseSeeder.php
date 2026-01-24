<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RolesSeeder::class,
            AdminUserSeeder::class,
            EspecialidadSeeder::class,
            MedicoSeeder::class,
            PacienteSeeder::class,
            AtencionSeeder::class,
        ]);
        
        // User::factory(10)->create();
    }
}
