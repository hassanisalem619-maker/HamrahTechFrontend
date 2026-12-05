<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Admin\UserController;

// ========================================
// Authentication Routes
// ========================================

// API Login
Route::post('/login', [AuthController::class, 'apiLogin'])
    ->middleware('throttle:5,1')
    ->name('api.login');

// API Logout
Route::post('/logout', [AuthController::class, 'apiLogout'])
    ->middleware('auth:sanctum')
    ->name('api.logout');


// ========================================
// Authenticated User
// ========================================

Route::middleware('auth:sanctum')->group(function () {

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
    'auth:sanctum',
    'role:admin,super_admin'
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
    'auth:sanctum',
    'role:super_admin'
])->prefix('admin')->name('api.admin.')->group(function () {

    Route::put('/users/{id}/role', [UserController::class, 'updateRole'])
        ->name('users.role');

});
