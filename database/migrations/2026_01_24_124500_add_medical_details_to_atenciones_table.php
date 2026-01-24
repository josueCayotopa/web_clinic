<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('atenciones', function (Blueprint $table) {
            // Anamnesis
            $table->string('tiempo_enfermedad')->nullable();
            $table->text('funciones_biologicas')->nullable();
            
            // Examen Físico
            $table->string('presion_arterial')->nullable();
            $table->string('frecuencia_cardiaca')->nullable();
            $table->string('frecuencia_respiratoria')->nullable();
            $table->decimal('temperatura', 5, 2)->nullable();
            $table->decimal('peso', 6, 2)->nullable();
            $table->decimal('talla', 4, 2)->nullable();
            $table->decimal('imc', 5, 2)->nullable();
            $table->text('examen_regional')->nullable();
            
            // Diagnóstico y Tratamiento
            $table->text('diagnostico')->nullable();
            $table->string('cie10')->nullable();
            $table->text('tratamiento')->nullable();
            $table->text('examenes_auxiliares')->nullable();
            
            // Cita
            $table->dateTime('proxima_cita')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('atenciones', function (Blueprint $table) {
            $table->dropColumn([
                'tiempo_enfermedad',
                'funciones_biologicas',
                'presion_arterial',
                'frecuencia_cardiaca',
                'frecuencia_respiratoria',
                'temperatura',
                'peso',
                'talla',
                'imc',
                'examen_regional',
                'diagnostico',
                'cie10',
                'tratamiento',
                'examenes_auxiliares',
                'proxima_cita'
            ]);
        });
    }
};
