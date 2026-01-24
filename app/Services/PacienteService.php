<?php

namespace App\Services;

use App\Models\Pacientes;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PacienteService
{
    /**
     * Obtener todos los pacientes con paginación
     */
    public function getAllPaginated(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = Pacientes::query();

        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['search']) && !empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function($q) use ($search) {
                $q->where('nombres', 'like', "%{$search}%")
                  ->orWhere('apellido_paterno', 'like', "%{$search}%")
                  ->orWhere('apellido_materno', 'like', "%{$search}%")
                  ->orWhere('documento_identidad', 'like', "%{$search}%")
                  ->orWhere('numero_historia', 'like', "%{$search}%");
            });
        }

        if (isset($filters['tipo_documento'])) {
            $query->where('tipo_documento', $filters['tipo_documento']);
        }
        
        if (isset($filters['genero'])) {
            $query->where('genero', $filters['genero']);
        }

        if (isset($filters['tipo_seguro'])) {
            $query->where('tipo_seguro', $filters['tipo_seguro']);
        }

        $sortField = $filters['sort_by'] ?? 'created_at';
        $sortOrder = $filters['sort_order'] ?? 'desc';
        $query->orderBy($sortField, $sortOrder);

        return $query->paginate($perPage);
    }

    /**
     * Obtener todos los pacientes activos
     */
    public function getAllActive(): Collection
    {
        return Pacientes::activos()->orderBy('apellido_paterno')->get();
    }

    /**
     * Obtener paciente por ID
     */
    public function getById(int $id): Pacientes
    {
        return Pacientes::with(['atenciones'])->findOrFail($id);
    }

    /**
     * Crear nuevo paciente
     */
    public function create(array $data): Pacientes
    {
        DB::beginTransaction();
        try {
            // Generar número de historia si no viene
            if (empty($data['numero_historia'])) {
                $data['numero_historia'] = Pacientes::generarNumeroHistoria();
            }

            // Validar unicidad de documento
            if ($this->documentoExists($data['documento_identidad'])) {
                throw new \Exception("El documento de identidad {$data['documento_identidad']} ya está registrado.");
            }

            $paciente = Pacientes::create($data);

            DB::commit();
            Log::info('Paciente creado', ['id' => $paciente->id, 'hc' => $paciente->numero_historia]);

            return $paciente;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error al crear paciente', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    /**
     * Actualizar paciente
     */
    public function update(int $id, array $data): Pacientes
    {
        $paciente = $this->getById($id);

        if (isset($data['documento_identidad']) && 
            $data['documento_identidad'] !== $paciente->documento_identidad &&
            $this->documentoExists($data['documento_identidad'], $id)) {
            throw new \Exception("El documento de identidad {$data['documento_identidad']} ya está registrado.");
        }

        $paciente->update($data);
        Log::info('Paciente actualizado', ['id' => $paciente->id]);

        return $paciente;
    }

    /**
     * Eliminar paciente (soft delete)
     */
    public function delete(int $id): bool
    {
        $paciente = $this->getById($id);
        
        // Validar si tiene atenciones activas? 
        // Por ahora permitimos eliminar, soft delete lo maneja.
        
        $paciente->delete();
        Log::info('Paciente eliminado', ['id' => $id]);

        return true;
    }

    /**
     * Cambiar estado
     */
    public function toggleStatus(int $id, bool $status): Pacientes
    {
        $paciente = $this->getById($id);
        $paciente->update(['status' => $status]);
        return $paciente;
    }

    /**
     * Estadísticas
     */
    public function getEstadisticas(): array
    {
        return [
            'total' => Pacientes::count(),
            'activos' => Pacientes::activos()->count(),
            'hombres' => Pacientes::where('genero', 'Masculino')->count(),
            'mujeres' => Pacientes::where('genero', 'Femenino')->count(),
            'nuevos_mes' => Pacientes::whereMonth('created_at', now()->month)->count(),
        ];
    }

    /**
     * Buscar
     */
    public function search(string $term, int $limit = 10): Collection
    {
        return Pacientes::buscarPorNombre($term)
            ->orWhere('documento_identidad', 'like', "%{$term}%")
            ->orWhere('numero_historia', 'like', "%{$term}%")
            ->limit($limit)
            ->get();
    }

    public function getByDocumento(string $documento): ?Pacientes
    {
        return Pacientes::porDocumento($documento)->first();
    }

    public function getByNumeroNumeroHistoria(string $numero): ?Pacientes
    {
        return Pacientes::porNumeroHistoria($numero)->first();
    }

    public function restore(int $id): Pacientes
    {
        $paciente = Pacientes::withTrashed()->findOrFail($id);
        $paciente->restore();
        return $paciente;
    }

    public function getTrashed(): Collection
    {
        return Pacientes::onlyTrashed()->get();
    }

    public function getHistorialAtenciones(int $id)
    {
        $paciente = $this->getById($id);
        return $paciente->atenciones()->with(['medico.user'])->orderBy('fecha_atencion', 'desc')->get();
    }

    private function documentoExists(string $documento, ?int $exceptId = null): bool
    {
        $query = Pacientes::where('documento_identidad', $documento);
        if ($exceptId) {
            $query->where('id', '!=', $exceptId);
        }
        return $query->exists();
    }
}
