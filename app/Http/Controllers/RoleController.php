<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class RoleController extends Controller
{
    // Display all users and their roles
    public function index()
    {
        $users = User::with('roles')->latest()->paginate(10);

        $roles = Role::all();

        return view('admin.roles.index', compact('users', 'roles'));
    }

    // Update user role
    public function update(Request $request, User $user)
    {
        // Only Super Admin can update roles
        abort_unless($request->user()->hasRole('super_admin'), 403);

        $validated = $request->validate([
            'role_id' => [
                'required',
                'integer',
                Rule::exists('roles', 'id'),
            ],
        ]);

        DB::transaction(function () use ($user, $validated) {

            // Lock the Super Admin role
            $superAdminRole = Role::where('slug', 'super_admin')
                ->lockForUpdate()
                ->firstOrFail();

            // Lock the target user
            $targetUser = User::whereKey($user->id)
                ->lockForUpdate()
                ->firstOrFail();

            $newRole = Role::findOrFail($validated['role_id']);

            $isCurrentlySuperAdmin = $targetUser->roles()
                ->where('roles.id', $superAdminRole->id)
                ->exists();

            // Protect the last Super Admin
            if (
                $isCurrentlySuperAdmin &&
                $newRole->id !== $superAdminRole->id
            ) {
                $superAdminCount = $superAdminRole->users()->count();

                if ($superAdminCount <= 1) {
                    throw ValidationException::withMessages([
                        'role_id' => 'The last Super Admin cannot be removed.',
                    ]);
                }
            }

            // Update user role
            $targetUser->roles()->sync([$newRole->id]);

        });

        return back()->with(
            'success',
            'User role updated successfully.'
        );
    }
}
