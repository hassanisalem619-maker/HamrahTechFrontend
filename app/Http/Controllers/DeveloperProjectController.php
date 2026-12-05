<?php

namespace App\Http\Controllers;

use App\Models\DeveloperProject;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class DeveloperProjectController extends Controller
{
    /**
     * Display the authenticated user's projects.
     */
    public function index(Request $request)
    {
        $user = $this->authenticatedUser($request);

        $developerProjects = $user->developerProjects()
            ->latest()
            ->paginate(10);

        return view(
            'developer-projects.index',
            compact('developerProjects')
        );
    }

    /**
     * Display the project creation form.
     */
    public function create()
    {
        return view('developer-projects.create');
    }

    /**
     * Store a new developer project.
     */
    public function store(Request $request)
    {
        $user = $this->authenticatedUser($request);

        $validated = $request->validate([
            'title' => ['required', 'string', 'min:3', 'max:255'],
            'description' => ['required', 'string', 'max:5000'],

            'image' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],

            'github_url' => ['nullable', 'url', 'max:255'],
            'live_url' => ['nullable', 'url', 'max:255'],

            'technologies' => ['nullable', 'array'],
            'technologies.*' => ['string', 'max:50'],

            'status' => ['required', 'in:draft,published'],
        ]);

        $validated['slug'] = Str::slug($validated['title'])
            . '-' . Str::uuid();

        $validated['technologies'] = $validated['technologies'] ?? [];

        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')
                ->store('developer-projects', 'public');

            if (!$imagePath) {
                return back()
                    ->withInput()
                    ->withErrors([
                        'image' => 'Image upload failed.',
                    ]);
            }

            $validated['image'] = $imagePath;
        }

        $user->developerProjects()->create($validated);

        return redirect()
            ->route('developer-projects.index')
            ->with('success', 'Project created successfully.');
    }

    /**
     * Display a project.
     */
    public function show(
        Request $request,
        DeveloperProject $developerProject
    ) {
        $user = $this->authenticatedUser($request);

        abort_unless(
            $developerProject->status === 'published'
            || (int) $developerProject->user_id === (int) $user->id,
            403,
            'You are not authorized to view this project.'
        );

        return view(
            'developer-projects.show',
            compact('developerProject')
        );
    }

    /**
     * Display the project editing form.
     */
    public function edit(
        Request $request,
        DeveloperProject $developerProject
    ) {
        $user = $this->authenticatedUser($request);

        $this->authorizeProject($developerProject, $user);

        return view(
            'developer-projects.edit',
            compact('developerProject')
        );
    }

    /**
     * Update an existing developer project.
     */
    public function update(
        Request $request,
        DeveloperProject $developerProject
    ) {
        $user = $this->authenticatedUser($request);

        $this->authorizeProject($developerProject, $user);

        $validated = $request->validate([
            'title' => ['required', 'string', 'min:3', 'max:255'],
            'description' => ['required', 'string', 'max:5000'],

            'image' => [
                'nullable',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],

            'github_url' => ['nullable', 'url', 'max:255'],
            'live_url' => ['nullable', 'url', 'max:255'],

            'technologies' => ['nullable', 'array'],
            'technologies.*' => ['string', 'max:50'],

            'status' => ['required', 'in:draft,published'],
        ]);

        $validated['technologies'] = $validated['technologies'] ?? [];

        $oldImage = $developerProject->image;
        $newImage = null;

        if ($request->hasFile('image')) {
            $newImage = $request->file('image')
                ->store('developer-projects', 'public');

            if (!$newImage) {
                return back()
                    ->withInput()
                    ->withErrors([
                        'image' => 'Image upload failed.',
                    ]);
            }

            $validated['image'] = $newImage;
        }

        $developerProject->update($validated);

        if ($newImage && $oldImage) {
            Storage::disk('public')->delete($oldImage);
        }

        return redirect()
            ->route('developer-projects.index')
            ->with('success', 'Project updated successfully.');
    }

    /**
     * Delete a developer project.
     */
    public function destroy(
        Request $request,
        DeveloperProject $developerProject
    ) {
        $user = $this->authenticatedUser($request);

        $this->authorizeProject($developerProject, $user);

        $imagePath = $developerProject->image;

        $developerProject->delete();

        if ($imagePath) {
            Storage::disk('public')->delete($imagePath);
        }

        return redirect()
            ->route('developer-projects.index')
            ->with('success', 'Project deleted successfully.');
    }

    /**
     * Get the authenticated user.
     */
    private function authenticatedUser(Request $request): User
    {
        $user = $request->user();

        abort_unless(
            $user instanceof User,
            401,
            'You must be logged in.'
        );

        return $user;
    }

    /**
     * Verify that the authenticated user owns the project.
     */
    private function authorizeProject(
        DeveloperProject $developerProject,
        User $user
    ): void {
        abort_unless(
            (int) $developerProject->user_id === (int) $user->id,
            403,
            'You are not authorized to access this project.'
        );
    }
}
