
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;

// Guest Routes
Route::middleware('guest')->group(function () {

    // Registration page
    Route::get('/register', [AuthController::class, 'showRegister'])
        ->name('register');

    // Registration processing
    Route::post('/register', [AuthController::class, 'register'])
        ->name('register.store');

    // Login page
    Route::get('/login', [AuthController::class, 'showLogin'])
        ->name('login');

    // Login processing
    Route::post('/login', [AuthController::class, 'login'])
        ->name('login.store');

});

// Authenticated Routes
Route::middleware('auth')->group(function () {

    // Dashboard page
    Route::view('/dashboard', 'dashboard')
        ->name('dashboard');
    // Change Password
    Route::get('/change-password', [AuthController::class, 'showChangePassword'])
        ->name('password.change');

    Route::post('/change-password', [AuthController::class, 'changePassword'])
        ->name('password.update');
    // Logout account
    Route::post('/logout', [AuthController::class, 'logout'])
        ->name('logout');

});
