<?php

namespace App\Http\Controllers;

use App\Models\DeveloperProfile;
use Illuminate\Http\Request;

class DeveloperDirectoryController extends Controller
{
    /**
     * Display developers with search and filters.
     */
    public function index(Request $request)
    {
        // Validate search filters.
        $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'skill' => ['nullable', 'string', 'max:100'],
            'location' => ['nullable', 'string', 'max:150'],
            'experience' => ['nullable', 'integer', 'min:0', 'max:60'],
        ]);

        // Start developer query.
        $query = DeveloperProfile::query()
            ->with('user');

        // Search by developer name or job title.
        if ($request->filled('search')) {
            $search = $request->input('search');

            $query->where(function ($q) use ($search) {

                $q->where('job_title', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search) {
                        $userQuery->where('name', 'like', "%{$search}%");
                    });

            });
        }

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

        // Filter by minimum experience.
        if ($request->filled('experience')) {
            $query->where(
                'experience_years',
                '>=',
                $request->input('experience')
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

        return view('developer-directory.index', [
            'developers' => $developers,
            'locations' => $locations,
            'skills' => $skills,
            'filters' => $request->only([
                'search',
                'skill',
                'location',
                'experience',
            ]),
        ]);
    }
}
