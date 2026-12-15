<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DeveloperDirectoryController;
use App\Http\Controllers\DeveloperMessageController;
use App\Http\Controllers\DeveloperProfileController;
use App\Http\Controllers\DeveloperProjectController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\RoleController;
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Http\Controllers\CsrfCookieController;

Route::get('/sanctum/csrf-cookie', [CsrfCookieController::class, 'show'])
    ->middleware('web')
    ->name('sanctum.csrf-cookie');

// ========================================
// Home Route
// ========================================

Route::get('/', function () {
    return redirect()->route('login');
});

// ========================================
// Language Switch Route
// ========================================

Route::post('/language', function (Request $request) {

    $validated = $request->validate([
        'locale' => ['required', 'in:en,fa,ps'],
    ]);

    $locale = $validated['locale'];

    // Save language in the session.
    $request->session()->put('locale', $locale);

    // Save language in the database for authenticated users.
    if ($request->user()) {
        $request->user()->update([
            'locale' => $locale,
        ]);
    }

    return redirect()->back();

})->name('language.switch');

// ========================================
// Guest Routes
// ========================================

Route::middleware('guest')->group(function () {

    Route::get('/register', [AuthController::class, 'showRegister'])
        ->name('register');

    Route::post('/register', [AuthController::class, 'register'])
        ->name('register.store');

    Route::get('/login', [AuthController::class, 'showLogin'])
        ->name('login');

    Route::post('/login', [AuthController::class, 'login'])
        ->name('login.store');

});

// ========================================
// Authenticated Routes
// ========================================

Route::middleware('auth')->group(function () {

    // Email Verification Notice
    Route::get('/email/verify', function () {
        return view('auth.verify-email');
    })->name('verification.notice');

    // Verify Email
    Route::get('/email/verify/{id}/{hash}', function (EmailVerificationRequest $request) {

        $request->fulfill();

        return redirect()->route('dashboard')
            ->with('success', 'Your email has been verified successfully.');

    })->middleware(['signed', 'throttle:6,1'])
        ->name('verification.verify');

    // Resend Verification Email
    Route::post('/email/verification-notification', function (Request $request) {

        if ($request->user()->hasVerifiedEmail()) {
            return redirect()->route('dashboard');
        }

        $request->user()->sendEmailVerificationNotification();

        return back()->with(
            'success',
            'A new verification link has been sent to your email.'
        );

    })->middleware('throttle:6,1')
        ->name('verification.send');

    // Logout
    Route::post('/logout', [AuthController::class, 'logout'])
        ->name('logout');

    // ========================================
    // Verified User Routes
    // ========================================

    Route::middleware('verified')->group(function () {

        // Dashboard
        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->name('dashboard');

        // Notification routes
        Route::get('/notifications', [
            NotificationController::class,
            'index',
        ])->name('notifications.index');

        Route::post('/notifications/read-all', [
            NotificationController::class,
            'markAllAsRead',
        ])->name('notifications.read-all');

        Route::delete('/notifications/{notification}', [
            NotificationController::class,
            'destroy',
        ])->name('notifications.destroy');

        // Change Password
        Route::get('/change-password', [AuthController::class, 'showChangePassword'])
            ->name('password.change');

        Route::post('/change-password', [AuthController::class, 'changePassword'])
            ->name('password.update');

        // ========================================
        // Notification Routes
        // ========================================

        Route::post('/notifications/{notification}/read', [
            NotificationController::class,
            'markAsRead',
        ])->name('notifications.read');

        // ========================================
        // Developer Profile
        // ========================================

        Route::get('/developer-profile/edit', [DeveloperProfileController::class, 'edit'])
            ->name('developer-profile.edit');

        Route::put('/developer-profile', [DeveloperProfileController::class, 'update'])
            ->name('developer-profile.update');

        // ========================================
        // Developer Projects CRUD
        // ========================================

        Route::resource(
            'developer-projects',
            DeveloperProjectController::class
        );

        // ========================================
        // Developer Messages
        // ========================================

        Route::prefix('developer-messages')
            ->name('developer-messages.')
            ->controller(DeveloperMessageController::class)
            ->group(function () {

                Route::get('/', 'index')
                    ->name('index');

                Route::get('/sent', 'sent')
                    ->name('sent');

                Route::post('/', 'store')
                    ->name('store');

                Route::get('/{message}', 'show')
                    ->whereNumber('message')
                    ->name('show');

                Route::post('/{message}/reply', 'reply')
                    ->whereNumber('message')
                    ->name('reply');

                Route::delete('/{message}', 'destroy')
                    ->whereNumber('message')
                    ->name('destroy');

            });

    });

});

// ========================================
// Admin Routes
// ========================================

Route::middleware(['auth', 'verified', 'role:admin,super_admin'])->group(function () {

    Route::get('/admin/test', function () {
        return 'Welcome to Admin Dashboard!';
    })->name('admin.test');

    Route::get('/admin/roles', [RoleController::class, 'index'])
        ->name('admin.roles.index');

    Route::put('/admin/users/{user}/role', [RoleController::class, 'update'])
        ->name('admin.roles.update');

});

// ========================================
// Developer Directory
// ========================================

Route::get('/developers', [DeveloperDirectoryController::class, 'index'])
    ->name('developers.index');

Route::get('/developers/{user}', [DeveloperProfileController::class, 'show'])
    ->whereNumber('user')
    ->name('developers.show');
