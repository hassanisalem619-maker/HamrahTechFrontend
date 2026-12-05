<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $availableLocales = ['en', 'fa', 'ps'];

        // Get the authenticated user.
        $user = $request->user();

        // Authenticated users use their database language.
        // Guests use their session language.
        $locale = $user?->locale
            ?? $request->session()->get('locale')
            ?? config('app.locale', 'en');

        // Validate the selected language.
        if (!in_array($locale, $availableLocales, true)) {
            $locale = 'en';
        }

        // Apply the selected language.
        App::setLocale($locale);

        return $next($request);
    }
}
