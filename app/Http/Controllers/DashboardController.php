<?php

namespace App\Http\Controllers;

use App\Models\DeveloperProfile;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Display the developer dashboard.
     */
    public function index(Request $request)
    {
        // Get the authenticated user's developer profile.
        $developer = DeveloperProfile::where(
            'user_id',
            $request->user()->id
        )->first();

        // Start developer query.
        $query = DeveloperProfile::query()
            ->with('user');

        // Filter by skill.
        if ($request->filled('skill')) {
            $query->whereJsonContains(
                'skills',
                $request->input('skill')
            );
        }

        // Filter by location.
        if ($request->filled('location')) {
            $query->where(
                'location',
                'like',
                '%' . $request->input('location') . '%'
            );
        }

        // Get developers.
        $developers = $query
            ->latest()
            ->paginate(12)
            ->withQueryString();

        // Get available locations.
        $locations = DeveloperProfile::query()
            ->whereNotNull('location')
            ->where('location', '!=', '')
            ->distinct()
            ->orderBy('location')
            ->pluck('location');

        // Get available skills.
        $skills = DeveloperProfile::query()
            ->whereNotNull('skills')
            ->get(['skills'])
            ->flatMap(function ($profile) {
                return $profile->skills ?? [];
            })
            ->filter()
            ->unique()
            ->sort()
            ->values();

        // Get selected filters.
        $skill = $request->input('skill', '');
        $location = $request->input('location', '');

        // Get the latest notifications.
        $notifications = $request->user()
            ->notifications()
            ->latest()
            ->take(5)
            ->get();

        // Count unread notifications.
        $unreadNotificationsCount = $request->user()
            ->unreadNotifications()
            ->count();

        return view('dashboard', compact(
            'developer',
            'developers',
            'locations',
            'skills',
            'skill',
            'location',
            'notifications',
            'unreadNotificationsCount'
        ));
    }
}
