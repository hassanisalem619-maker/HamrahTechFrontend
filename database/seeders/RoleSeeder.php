<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'name' => 'Super Admin',
                'slug' => 'super_admin',
                'description' => 'Full access to all system features.',
            ],
            [
                'name' => 'Admin',
                'slug' => 'admin',
                'description' => 'Manage users and website content.',
            ],
            [
                'name' => 'Moderator',
                'slug' => 'moderator',
                'description' => 'Review and moderate published projects.',
            ],
            [
                'name' => 'Developer',
                'slug' => 'developer',
                'description' => 'Create profile and manage own projects.',
            ],
            [
                'name' => 'Client',
                'slug' => 'client',
                'description' => 'Browse developers and send project requests.',
            ],
        ];

        foreach ($roles as $role) {
            Role::updateOrCreate(
                ['slug' => $role['slug']],
                $role
            );
        }
    }
}
