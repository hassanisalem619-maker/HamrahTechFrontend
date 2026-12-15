<?php

use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// ========================================
// Authentication Routes
// ========================================

// API Login
Route::post('/login', [AuthController::class, 'apiLogin'])
    ->middleware(['web', 'throttle:5,1'])
    ->name('api.login');

// API Logout
Route::post('/logout', [AuthController::class, 'apiLogout'])
    ->middleware(['web', 'auth'])
    ->name('api.logout');

// ========================================
// Authenticated User
// ========================================

Route::middleware(['web', 'auth'])->group(function () {

    Route::get('/user', function (Request $request) {
        return response()->json([
            'user' => $request->user()->load('roles'),
        ]);
    })->name('api.user');

});

// ========================================
// Admin User Management
// ========================================

Route::middleware([
    'web',
    'auth',
    'role:admin,super_admin',
])->prefix('admin')->name('api.admin.')->group(function () {

    Route::get('/users', [UserController::class, 'index'])
        ->name('users.index');

    Route::post('/users', [UserController::class, 'store'])
        ->name('users.store');

    Route::get('/users/{id}', [UserController::class, 'show'])
        ->name('users.show');

    Route::put('/users/{id}', [UserController::class, 'update'])
        ->name('users.update');

    Route::delete('/users/{id}', [UserController::class, 'destroy'])
        ->name('users.destroy');

});

// ========================================
// Super Admin Only
// ========================================

Route::middleware([
    'web',
    'auth',
    'role:super_admin',
])->prefix('admin')->name('api.admin.')->group(function () {

    Route::put('/users/{id}/role', [UserController::class, 'updateRole'])
        ->name('users.role');

});
