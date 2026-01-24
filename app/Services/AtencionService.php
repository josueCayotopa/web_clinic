<?php

namespace App\Services;

use App\Models\Atenciones;
use App\Models\Pacientes;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class AtencionService
{
    /**
     * Obtener todas las atenciones con paginación
     */
    public function getAllPaginated(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = Atenciones::with(['paciente', 'medico.user']);

        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['estado'])) {
            $query->where('estado', $filters['estado']);
        }

        if (isset($filters['search']) && !empty($filters['search'])) {
            $search = $filters['search'];
            $query->whereHas('paciente', function($q) use ($search) {
                $q->where('nombres', 'like', "%{$search}%")
                  ->orWhere('apellido_paterno', 'like', "%{$search}%")
                  ->orWhere('documento_identidad', 'like', "%{$search}%");
            })->orWhere('numero_atencion', 'like', "%{$search}%");
        }

        if (isset($filters['medico_id']) && !empty($filters['medico_id'])) {
            $query->where('medico_id', $filters['medico_id']);
        }

        if (isset($filters['especialidad_id']) && !empty($filters['especialidad_id'])) {
            $query->whereHas('medico', function($q) use ($filters) {
                $q->where('especialidad_id', $filters['especialidad_id']);
            });
        }

        if (isset($filters['fecha_desde']) && isset($filters['fecha_hasta'])) {
            $query->whereBetween('fecha_atencion', [$filters['fecha_desde'], $filters['fecha_hasta']]);
        } elseif (isset($filters['fecha_desde'])) {
            $query->whereDate('fecha_atencion', '>=', $filters['fecha_desde']);
        } elseif (isset($filters['fecha'])) {
            $query->whereDate('fecha_atencion', $filters['fecha']);
        }

        $sortField = $filters['sort_by'] ?? 'fecha_atencion';
        $sortOrder = $filters['sort_order'] ?? 'desc';
        $query->orderBy($sortField, $sortOrder);

        return $query->paginate($perPage);
    }

    /**
     * Crear nueva atención
     */
    public function create(array $data): Atenciones
    {
        DB::beginTransaction();
        try {
            // Generar número de atención si no viene
            if (empty($data['numero_atencion'])) {
                $data['numero_atencion'] = $this->generateNumeroAtencion();
            }

            // Validar que el paciente exista
            $paciente = Pacientes::findOrFail($data['paciente_id']);

            $atencion = Atenciones::create($data);

            DB::commit();
            
            Log::info('Atención creada', ['id' => $atencion->id, 'numero' => $atencion->numero_atencion]);
            
            return $atencion;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error al crear atención', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    /**
     * Obtener por ID
     */
    public function getById(int $id): Atenciones
    {
        return Atenciones::with(['paciente', 'medico.user'])->findOrFail($id);
    }

    /**
     * Actualizar
     */
    public function update(int $id, array $data): Atenciones
    {
        $atencion = $this->getById($id);
        $atencion->update($data);
        return $atencion;
    }

    /**
     * Eliminar (soft delete)
     */
    public function delete(int $id): bool
    {
        $atencion = $this->getById($id);
        return $atencion->delete();
    }
    
    /**
     * Restaurar
     */
    public function restore(int $id): Atenciones
    {
        $atencion = Atenciones::withTrashed()->findOrFail($id);
        $atencion->restore();
        return $atencion;
    }

    /**
     * Generar número de atención único: AT-YYYYMMDD-XXXX
     */
    public function generateNumeroAtencion(): string
    {
        $prefix = 'AT-' . date('Ymd') . '-';
        
        // Buscar el último número generado hoy
        $last = Atenciones::where('numero_atencion', 'like', $prefix . '%')
                          ->orderBy('id', 'desc')
                          ->first();

        if ($last) {
            $sequence = intval(substr($last->numero_atencion, -4)) + 1;
        } else {
            $sequence = 1;
        }

        return $prefix . str_pad($sequence, 4, '0', STR_PAD_LEFT);
    }
    
    /**
     * Obtener Atenciones de hoy
     */
    public function getAtencionesHoy($medicoId = null)
    {
        $query = Atenciones::with(['paciente', 'medico.user'])
                    ->whereDate('fecha_atencion', now());
        
        if ($medicoId) {
            $query->where('medico_id', $medicoId);
        }
        
        return $query->orderBy('hora_ingreso', 'asc')->get();
    }
    
    public function getEstadisticas($filters = []) {
        $query = Atenciones::query();
        if(isset($filters['fecha_desde'])) $query->whereDate('fecha_atencion', '>=', $filters['fecha_desde']);
        
        return [
            'total' => $query->count(),
            'programadas' => $query->where('estado', 'Programada')->count(),
            'atendidas' => $query->where('estado', 'Atendida')->count(),
            'canceladas' => $query->where('estado', 'Cancelada')->count(),
        ];
    }
}
