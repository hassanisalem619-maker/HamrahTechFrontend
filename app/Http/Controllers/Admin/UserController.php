<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    // Check whether the user is a Super Admin
    private function isSuperAdmin(User $user): bool
    {
        return $user->roles()
            ->where('slug', 'super_admin')
            ->exists();
    }

    // Check whether the target has an elevated role
    private function hasElevatedRole(User $user): bool
    {
        return $user->roles()
            ->whereIn('slug', ['admin', 'super_admin'])
            ->exists();
    }

    // Restrict Admin access to elevated accounts
    private function authorizeTarget(Request $request, User $user): void
    {
        if (
            !$this->isSuperAdmin($request->user()) &&
            $this->hasElevatedRole($user)
        ) {
            abort(403, 'You cannot manage Admin or Super Admin accounts.');
        }
    }

    // Get users
    public function index(Request $request)
    {
        $actor = $request->user();

        $query = User::with('roles');

        if (!$this->isSuperAdmin($actor)) {
            $query->whereDoesntHave('roles', function ($q) {
                $q->whereIn('slug', ['admin', 'super_admin']);
            });
        }

        if ($request->filled('search')) {
            $search = $request->input('search');

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($request->filled('role')) {
            $query->whereHas('roles', function ($q) use ($request) {
                $q->where('slug', $request->input('role'));
            });
        }

        $users = $query->latest()->paginate(10);

        return response()->json([
            'success' => true,
            'message' => 'Users retrieved successfully.',
            'data' => $users,
        ]);
    }

    // Get one user
    public function show(Request $request, string $id)
    {
        $user = User::with('roles')->findOrFail($id);

        $this->authorizeTarget($request, $user);

        return response()->json([
            'success' => true,
            'message' => 'User details retrieved successfully.',
            'data' => $user,
        ]);
    }

    // Create a user
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => [
                'sometimes',
                'required',
                'string',
                Rule::exists('roles', 'slug'),
            ],
        ]);

        $actor = $request->user();

        if (
            isset($validated['role']) &&
            !$this->isSuperAdmin($actor)
        ) {
            abort(403, 'Only Super Admin can assign roles.');
        }

        $roleSlug = $validated['role'] ?? null;

        unset($validated['role']);

        $user = DB::transaction(function () use ($validated, $roleSlug) {

            $user = User::create($validated);

            if ($roleSlug !== null) {
                $role = Role::where('slug', $roleSlug)->firstOrFail();

                $user->roles()->sync([$role->id]);
            }

            return $user;
        });

        return response()->json([
            'success' => true,
            'message' => 'User created successfully.',
            'data' => $user->load('roles'),
        ], 201);
    }

    // Update a user
    public function update(Request $request, string $id)
    {
        $user = User::findOrFail($id);

        $this->authorizeTarget($request, $user);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'min:2', 'max:100'],
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'password' => ['sometimes', 'nullable', 'string', 'min:8'],
        ]);

        if (empty($validated['password'])) {
            unset($validated['password']);
        }

        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully.',
            'data' => $user->fresh()->load('roles'),
        ]);
    }

    // Delete a user
    public function destroy(Request $request, string $id)
    {
        $actor = $request->user();

        DB::transaction(function () use ($actor, $request, $id) {

            $user = User::whereKey($id)
                ->lockForUpdate()
                ->firstOrFail();

            $this->authorizeTarget($request, $user);

            if ((int) $actor->id === (int) $user->id) {
                abort(403, 'You cannot delete your own account.');
            }

            if ($this->isSuperAdmin($user)) {

                $count = User::whereHas('roles', function ($q) {
                    $q->where('slug', 'super_admin');
                })->count();

                if ($count <= 1) {
                    abort(403, 'The last Super Admin cannot be deleted.');
                }
            }

            $user->delete();
        });

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully.',
        ]);
    }

    // Change user role - Super Admin only
    public function updateRole(Request $request, string $id)
    {
        $actor = $request->user();

        if (!$this->isSuperAdmin($actor)) {
            abort(403, 'Only Super Admin can change user roles.');
        }

        if ((int) $actor->id === (int) $id) {
            abort(403, 'You cannot change your own role.');
        }

        $validated = $request->validate([
            'role' => [
                'required',
                'string',
                Rule::exists('roles', 'slug'),
            ],
        ]);

        $updatedUser = DB::transaction(function () use ($id, $validated) {

            $user = User::whereKey($id)
                ->lockForUpdate()
                ->firstOrFail();

            $role = Role::where('slug', $validated['role'])
                ->firstOrFail();

            if (
                $this->isSuperAdmin($user) &&
                $validated['role'] !== 'super_admin'
            ) {
                $count = User::whereHas('roles', function ($q) {
                    $q->where('slug', 'super_admin');
                })->count();

                if ($count <= 1) {
                    abort(403, 'The last Super Admin role cannot be removed.');
                }
            }

            $user->roles()->sync([$role->id]);

            return $user;
        });

        return response()->json([
            'success' => true,
            'message' => 'User role updated successfully.',
            'data' => $updatedUser->load('roles'),
        ]);
    }
}
