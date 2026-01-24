<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Atenciones extends Model
{
    protected $fillable = [
        'paciente_id',
        'medico_id',
        'numero_atencion',
        'fecha_atencion',
        'hora_ingreso',
        'hora_salida',
        'tipo_atencion',
        'tipo_cobertura',
        'numero_autorizacion',
        'estado',
        'motivo_consulta',
        'observaciones',
        'monto_total',
        'monto_cobertura',
        'monto_copago',
        'status',
        // Medical Details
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
    ];

    public function paciente()
    {
        return $this->belongsTo(Pacientes::class, 'paciente_id');
    }

    public function medico()
    {
        return $this->belongsTo(Medicos::class, 'medico_id');
    }
}
