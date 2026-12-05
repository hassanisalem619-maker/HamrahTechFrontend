
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Edit Developer Profile - HamrahTech</title>
</head>
<body>

    <h1>Edit Developer Profile</h1>

    <p>Complete your professional developer information.</p>

    <a href="{{ route('dashboard') }}">Back to Dashboard</a>

    <hr>

    {{-- Success Message --}}
    @if (session('success'))
        <p style="color: green;">
            {{ session('success') }}
        </p>
    @endif

    {{-- Validation Errors --}}
    @if ($errors->any())
        <div style="color: red;">
            <h3>Please fix the following errors:</h3>

            <ul>
                @foreach ($errors->all() as $error)
                    <li>{{ $error }}</li>
                @endforeach
            </ul>
        </div>
    @endif

    {{-- Developer Profile Form --}}
    <form action="{{ route('developer-profile.update') }}" method="POST">

        @csrf
        @method('PUT')

        <div>
            <label for="job_title">Job Title</label>
            <input
                type="text"
                id="job_title"
                name="job_title"
                value="{{ old('job_title', $profile->job_title) }}"
                maxlength="100"
            >
        </div>

        <br>

        <div>
            <label for="bio">Biography</label>
            <textarea
                id="bio"
                name="bio"
                rows="5"
                maxlength="2000"
            >{{ old('bio', $profile->bio) }}</textarea>
        </div>

        <br>

        <div>
            <label for="location">Location</label>
            <input
                type="text"
                id="location"
                name="location"
                value="{{ old('location', $profile->location) }}"
                maxlength="150"
            >
        </div>

        <br>

        <div>
            <label for="experience_years">Years of Experience</label>
            <input
                type="number"
                id="experience_years"
                name="experience_years"
                value="{{ old('experience_years', $profile->experience_years) }}"
                min="0"
                max="60"
                required
            >
        </div>

        <br>

        <div>
            <label for="github_url">GitHub URL</label>
            <input
                type="url"
                id="github_url"
                name="github_url"
                value="{{ old('github_url', $profile->github_url) }}"
                placeholder="https://github.com/username"
            >
        </div>

        <br>

        <div>
            <label for="linkedin_url">LinkedIn URL</label>
            <input
                type="url"
                id="linkedin_url"
                name="linkedin_url"
                value="{{ old('linkedin_url', $profile->linkedin_url) }}"
                placeholder="https://linkedin.com/in/username"
            >
        </div>

        <br>

        <div>
            <label for="website_url">Personal Website</label>
            <input
                type="url"
                id="website_url"
                name="website_url"
                value="{{ old('website_url', $profile->website_url) }}"
                placeholder="https://example.com"
            >
        </div>

        <br>

        <div>
            <label for="availability">Availability</label>

            <select id="availability" name="availability" required>
                <option value="1"
                    {{ (string) old('availability', (int) $profile->availability) === '1' ? 'selected' : '' }}>
                    Available for Work
                </option>

                <option value="0"
                    {{ (string) old('availability', (int) $profile->availability) === '0' ? 'selected' : '' }}>
                    Not Available
                </option>
            </select>
        </div>

        <br>

        <button type="submit">
            Save Profile
        </button>

    </form>

</body>
</html>
