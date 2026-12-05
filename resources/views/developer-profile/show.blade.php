
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>{{ $user->name }} - Developer Profile | HamrahTech</title>

    <style>
        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            font-family: Arial, sans-serif;
            background: #f4f6fa;
            color: #1e293b;
        }

        a {
            text-decoration: none;
            color: inherit;
        }

        .container {
            max-width: 1050px;
            margin: 40px auto;
            padding: 20px;
        }

        .header {
            background: #ffffff;
            border-radius: 16px;
            padding: 35px;
            display: flex;
            align-items: center;
            gap: 25px;
            box-shadow: 0 4px 20px rgba(0,0,0,.05);
        }

        .avatar {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            object-fit: cover;
            background: #e2e8f0;
        }

        .avatar-placeholder {
            width: 120px;
            height: 120px;
            border-radius: 50%;
            background: #2563eb;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 42px;
            font-weight: bold;
        }

        .job-title {
            color: #64748b;
            margin-top: 8px;
        }

        .availability {
            display: inline-block;
            margin-top: 12px;
            padding: 7px 13px;
            border-radius: 20px;
            font-size: 13px;
        }

        .available {
            background: #dcfce7;
            color: #166534;
        }

        .unavailable {
            background: #fee2e2;
            color: #991b1b;
        }

        .section {
            background: white;
            padding: 28px;
            border-radius: 14px;
            margin-top: 22px;
            box-shadow: 0 4px 20px rgba(0,0,0,.04);
        }

        .section h2 {
            margin-top: 0;
            margin-bottom: 20px;
        }

        .bio {
            line-height: 1.9;
            color: #475569;
            white-space: pre-line;
        }

        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
        }

        .info-item {
            padding: 15px;
            background: #f8fafc;
            border-radius: 10px;
        }

        .info-item strong {
            display: block;
            margin-bottom: 8px;
        }

        .skills {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
        }

        .skill {
            padding: 9px 15px;
            background: #eff6ff;
            color: #1d4ed8;
            border-radius: 20px;
            font-size: 14px;
        }

        .projects {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
        }

        .project {
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            overflow: hidden;
        }

        .project img {
            width: 100%;
            height: 180px;
            object-fit: cover;
        }

        .project-content {
            padding: 18px;
        }

        .project-content p {
            color: #64748b;
            line-height: 1.7;
        }

        .technologies {
            display: flex;
            flex-wrap: wrap;
            gap: 7px;
        }

        .technology {
            background: #f1f5f9;
            padding: 5px 9px;
            border-radius: 6px;
            font-size: 12px;
        }

        .links {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
        }

        .links a,
        .project-link {
            display: inline-block;
            background: #2563eb;
            color: white;
            padding: 10px 16px;
            border-radius: 8px;
        }

        .project-link {
            margin-top: 12px;
            margin-right: 5px;
        }

        .empty {
            color: #64748b;
            text-align: center;
            padding: 25px;
        }

        @media (max-width: 600px) {
            .header {
                flex-direction: column;
                text-align: center;
            }

            .container {
                margin-top: 15px;
                padding: 12px;
            }
        }
    </style>
</head>

<body>

<div class="container">

    <!-- Developer Header -->
    <div class="header">

        @if($profile->avatar)
            <img
                class="avatar"
                src="{{ asset('storage/' . $profile->avatar) }}"
                alt="{{ $user->name }}"
            >
        @else
            <div class="avatar-placeholder">
                {{ strtoupper(substr($user->name, 0, 1)) }}
            </div>
        @endif

        <div>
            <h1>{{ $user->name }}</h1>

            <div class="job-title">
                {{ $profile->job_title ?: 'Software Developer' }}
            </div>

            @if($profile->location)
                <p>Location: {{ $profile->location }}</p>
            @endif

            <span class="availability {{ $profile->availability ? 'available' : 'unavailable' }}">
                {{ $profile->availability ? 'Available for Work' : 'Not Available' }}
            </span>
        </div>

    </div>


    <!-- About -->
    <div class="section">

        <h2>About Me</h2>

        <div class="bio">
            {{ $profile->bio ?: 'No biography has been added yet.' }}
        </div>

    </div>


    <!-- Information -->
    <div class="section">

        <h2>Professional Information</h2>

        <div class="info-grid">

            <div class="info-item">
                <strong>Experience</strong>
                {{ $profile->experience_years }} Years
            </div>

            <div class="info-item">
                <strong>Location</strong>
                {{ $profile->location ?: 'Not specified' }}
            </div>

            <div class="info-item">
                <strong>Job Title</strong>
                {{ $profile->job_title ?: 'Not specified' }}
            </div>

        </div>

    </div>


    <!-- Skills -->
    <div class="section">

        <h2>Technical Skills</h2>

        @if(!empty($profile->skills))

            <div class="skills">

                @foreach($profile->skills as $skill)
                    <span class="skill">
                        {{ $skill }}
                    </span>
                @endforeach

            </div>

        @else

            <p class="empty">No skills added yet.</p>

        @endif

    </div>


    <!-- Projects -->
    <div class="section">

        <h2>Portfolio & Projects</h2>

        @if($projects->isNotEmpty())

            <div class="projects">

                @foreach($projects as $project)

                    <div class="project">

                        @if($project->image)
                            <img
                                src="{{ asset('storage/' . $project->image) }}"
                                alt="{{ $project->title }}"
                            >
                        @endif

                        <div class="project-content">

                            <h3>{{ $project->title }}</h3>

                            <p>
                                {{ $project->description }}
                            </p>

                            @if($project->technologies)
                                <div class="technologies">

                                    @foreach($project->technologies as $technology)
                                        <span class="technology">
                                            {{ $technology }}
                                        </span>
                                    @endforeach

                                </div>
                            @endif

                            @if($project->github_url)
                                <a
                                    class="project-link"
                                    href="{{ $project->github_url }}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    GitHub
                                </a>
                            @endif

                            @if($project->live_url)
                                <a
                                    class="project-link"
                                    href="{{ $project->live_url }}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Live Demo
                                </a>
                            @endif

                        </div>

                    </div>

                @endforeach

            </div>

        @else

            <p class="empty">
                This developer has not published any projects yet.
            </p>

        @endif

    </div>


    <!-- Social Links -->
    <div class="section">

        <h2>Contact & Social Links</h2>

        <div class="links">

            @if($profile->github_url)
                <a href="{{ $profile->github_url }}" target="_blank" rel="noopener noreferrer">
                    GitHub
                </a>
            @endif

            @if($profile->linkedin_url)
                <a href="{{ $profile->linkedin_url }}" target="_blank" rel="noopener noreferrer">
                    LinkedIn
                </a>
            @endif

            @if($profile->website_url)
                <a href="{{ $profile->website_url }}" target="_blank" rel="noopener noreferrer">
                    Personal Website
                </a>
            @endif

        </div>

    </div>

    <p class="empty">
        © {{ date('Y') }} HamrahTech. All rights reserved.
    </p>

</div>

</body>
</html>
