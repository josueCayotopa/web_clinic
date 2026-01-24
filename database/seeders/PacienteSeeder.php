<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Pacientes;
use Faker\Factory as Faker;

class PacienteSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faker = Faker::create('es_PE');

        $limit = 20;

        for ($i = 0; $i < $limit; $i++) {
            $gender = $faker->randomElement(['M', 'F']);
            $dni = $faker->unique()->numerify('########');
            
            Pacientes::create([
                'nombres' => $gender == 'M' ? $faker->firstNameMale : $faker->firstNameFemale,
                'apellido_paterno' => $faker->lastName,
                'apellido_materno' => $faker->lastName,
                'tipo_documento' => 'DNI',
                'documento_identidad' => $dni,
                'numero_historia' => 'HC-' . $dni,
                'fecha_nacimiento' => $faker->date('Y-m-d', '2005-01-01'),
                'genero' => $gender,
                'grupo_sanguineo' => $faker->randomElement(['A+', 'O+', 'B+', 'O-']),
                'telefono' => $faker->phoneNumber,
                'celular' => '9' . $faker->numerify('########'),
                'email' => $faker->unique()->safeEmail,
                'direccion' => $faker->address,
                'departamento' => 'Lima',
                'provincia' => 'Lima',
                'distrito' => $faker->city,
                'lugar_nacimiento' => 'Lima',
                'ocupacion' => $faker->jobTitle,
                'tipo_seguro' => $faker->randomElement(['Particular', 'SIS', 'EsSalud']),
                'alergias' => $faker->boolean(20) ? 'Polvo, Acaros' : null,
                'status' => true
            ]);
        }
        
        $this->command->info("$limit pacientes creados exitosamente.");
    }
}
