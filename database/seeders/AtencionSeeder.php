<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Atenciones;
use App\Models\Pacientes;
use App\Models\Medicos;
use Faker\Factory as Faker;
use Carbon\Carbon;

class AtencionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faker = Faker::create('es_PE');
        $limit = 50;

        $pacientes = Pacientes::pluck('id')->toArray();
        $medicos = Medicos::pluck('id')->toArray();

        if (empty($pacientes) || empty($medicos)) {
            $this->command->warn('No hay pacientes o médicos creados. No se pueden generar atenciones.');
            return;
        }

        for ($i = 0; $i < $limit; $i++) {
            $fecha = $faker->dateTimeBetween('-1 month', '+1 month');
            
            // Randomly format hour H:i typically for business hours 08:00 to 18:00
            $hour = $faker->numberBetween(8, 18);
            $minute = $faker->randomElement(['00', '15', '30', '45']);
            $horaIngreso = sprintf("%02d:%s", $hour, $minute);

            Atenciones::create([
                'paciente_id' => $faker->randomElement($pacientes),
                'medico_id' => $faker->randomElement($medicos),
                'numero_atencion' => 'AT-' . $faker->unique()->numerify('########'),
                'fecha_atencion' => $fecha->format('Y-m-d'),
                'hora_ingreso' => $horaIngreso,
                'tipo_atencion' => $faker->randomElement(['Consulta Externa', 'Procedimiento', 'Emergencia']),
                'tipo_cobertura' => $faker->randomElement(['Particular', 'SIS', 'EsSalud']),
                'estado' => $faker->randomElement(['Programada', 'En Espera', 'Atendida', 'Cancelada']),
                'motivo_consulta' => 'Consulta generada automáticamente',
                'monto_total' => $faker->randomElement([50, 80, 100, 150]),
                'monto_copago' => 0,
                'status' => true
            ]);
        }

        $this->command->info("$limit atenciones creadas exitosamente.");
    }
}
