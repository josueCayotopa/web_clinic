<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Medicos;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Faker\Factory as Faker;

class MedicoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faker = Faker::create('es_PE');
        $limit = 10;

        // Ensure Doctor Role exists
        $roleName = 'Doctor';
        $role = DB::table('roles')->where('name', $roleName)->first();
        if (!$role) {
            $roleId = DB::table('roles')->insertGetId(['name' => $roleName, 'created_at' => now(), 'updated_at' => now()]);
        } else {
            $roleId = $role->id;
        }

        // Get Specialties or create dummy list if empty
        $specialties = DB::table('especialidades')->pluck('id')->toArray();
        if (empty($specialties)) {
             // Fallback if no specialties exist (though EspecialidadSeeder should run first)
             $specialties = [1]; 
        }

        for ($i = 0; $i < $limit; $i++) {
            $gender = $faker->randomElement(['M', 'F']);
            $firstName = $gender == 'M' ? $faker->firstNameMale : $faker->firstNameFemale;
            $lastName = $faker->lastName;
            $fullName = "Dr. $firstName $lastName";
            $email = $faker->unique()->safeEmail;
            
            // 1. Create User
            $user = User::create([
                'name' => $fullName,
                'email' => $email,
                'username' => 'dr.' . strtolower($firstName) . '.' . $i,
                'password' => Hash::make('password123'),
                'status' => 1,
                'email_verified_at' => now(),
            ]);

            // Assign Role
            DB::table('roles_users')->insert([
                'id_user' => $user->id,
                'id_role' => $roleId,
                'created_at' => now(),
                'updated_at' => now()
            ]);

            // 2. Create Medico Profile
            Medicos::create([
                'user_id' => $user->id,
                'especialidad_id' => $faker->randomElement($specialties),
                'numero_colegiatura' => 'CMP-' . $faker->unique()->numerify('#####'),
                'rne' => 'RNE-' . $faker->unique()->numerify('#####'),
                'documento_identidad' => $faker->unique()->numerify('########'),
                'fecha_nacimiento' => $faker->date('Y-m-d', '1985-01-01'),
                'genero' => $gender,
                'telefono' => '9' . $faker->numerify('########'),
                'direccion' => $faker->address,
                'status' => true
            ]);
        }

        $this->command->info("$limit médicos creados exitosamente.");
    }
}
