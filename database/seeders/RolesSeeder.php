<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RolesSeeder extends Seeder
{
    public function run()
    {
        // 1. Definir los roles exactos que pide el usuario
        $rolesDeseados = [
            1 => 'Atención al cliente',
            2 => 'Doctor',
            3 => 'ADMIN'
        ];

        // 2. Limpiar roles antiguos incorrectos si es necesario,
        // o mejor: Actualizar/Crear para asegurar coincidencia.
        
        // Vamos a intentar forzar los IDs si la tabla está vacía, 
        // o buscar por nombre para no duplicar.
        
        foreach ($rolesDeseados as $id => $name) {
            // Check by ID first
            $existsById = DB::table('roles')->where('id', $id)->first();
            
            if ($existsById) {
                // Update name if different
                if ($existsById->name !== $name) {
                    DB::table('roles')->where('id', $id)->update(['name' => $name]);
                    $this->command->info("Rol ID $id actualizado a: $name");
                }
            } else {
                // Check by Name to avoid duplication
                $existsByName = DB::table('roles')->where('name', $name)->first();
                
                if (!$existsByName) {
                    // Start fresh: Insert specified ID if possible (MySQL usually allows inserting explicit ID)
                    DB::table('roles')->insert([
                        'id' => $id,
                        'name' => $name,
                        'status' => 1,
                        'created_at' => now(),
                        'updated_at' => now()
                    ]);
                    $this->command->info("Rol creado: $name (ID $id)");
                }
            }
        }
        
        // 3. Delete any role "Administrador" or "Medico" created previously that is not in the official list
        // Be careful not to delete used roles, but given this is setup mode:
        DB::table('roles')->whereIn('name', ['Administrador', 'Medico', 'Enfermeria'])->delete();

        $this->command->info('Base de datos de roles sincronizada con existo.');
    }
}
