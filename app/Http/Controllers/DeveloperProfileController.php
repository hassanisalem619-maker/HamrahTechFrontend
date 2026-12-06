<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\View\View;
use Illuminate\Http\RedirectResponse;

class DeveloperProfileController extends Controller
{
    /**
     * Show the authenticated user's profile editor.
     */
    public function edit(Request $request): View
    {
        $user = $request->user();

        abort_unless($user instanceof User, 401);

        $profile = $user->developerProfile()->firstOrCreate(
            [],
            [
                'experience_years' => 0,
                'availability' => true,
            ]
        );

        return view('developer-profile.edit', compact('profile'));
    }

    /**
     * Update the authenticated user's developer profile.
     */
    public function update(Request $request): RedirectResponse
    {
        $user = $request->user();

        abort_unless($user instanceof User, 401);

        $validated = $request->validate([
            'job_title' => ['nullable', 'string', 'max:100'],
            'bio' => ['nullable', 'string', 'max:2000'],
            'location' => ['nullable', 'string', 'max:150'],
            'experience_years' => ['required', 'integer', 'min:0', 'max:60'],
            'github_url' => ['nullable', 'url', 'max:255'],
            'linkedin_url' => ['nullable', 'url', 'max:255'],
            'website_url' => ['nullable', 'url', 'max:255'],
            'availability' => ['required', 'boolean'],
        ]);

        $user->developerProfile()->updateOrCreate(
            [],
            $validated
        );

        return redirect()
            ->route('developer-profile.edit')
            ->with('success', 'Developer profile updated successfully.');
    }

    /**
     * Display a public developer profile.
     */
    public function show(User $user): View
    {
        // Load the developer profile.
        $profile = $user->developerProfile;

        // Return 404 if the user has no developer profile.
        abort_if(!$profile, 404);

        // Get published projects only.
        $projects = $user->developerProjects()
            ->where('status', 'published')
            ->latest()
            ->get();

        return view('developer-profile.show', compact(
            'user',
            'profile',
            'projects'
        ));
    }
}
