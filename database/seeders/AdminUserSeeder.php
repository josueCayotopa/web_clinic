<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Roles; // Assuming Roles model exists based on file list
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class AdminUserSeeder extends Seeder
{
    public function run()
    {
        // 1. Ensure Role Exists
        $roleName = 'Administrador';
        // Check if DB has roles table or if we need to insert it
        // Based on previous file list, roles table exists
        
        $adminRole = DB::table('roles')->where('name', $roleName)->first();
        
        if (!$adminRole) {
            $roleId = DB::table('roles')->insertGetId([
                'name' => $roleName,
                'created_at' => now(),
                'updated_at' => now()
            ]);
        } else {
            $roleId = $adminRole->id;
        }

        // 2. Create or Update User
        $user = User::updateOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'Administrador',
                'password' => Hash::make('12345678'),
                'status' => 1,
                'email_verified_at' => now(),
            ]
        );

        // 3. Assign Role (using pivot table roles_users)
        // Check if already assigned
        $exists = DB::table('roles_users')
                    ->where('id_user', $user->id)
                    ->where('id_role', $roleId)
                    ->exists();

        if (!$exists) {
            DB::table('roles_users')->insert([
                'id_user' => $user->id,
                'id_role' => $roleId,
                'created_at' => now(),
                'updated_at' => now()
            ]);
        }

        $this->command->info('Usuario admin@gmail.com creado y asignado como Administrador.');
    }
}
