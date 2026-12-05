
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Developer Directory - HamrahTech</title>

    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: Arial, sans-serif;
            background: #f4f7fb;
            color: #1e293b;
        }

        .header {
            background: #101827;
            color: white;
            padding: 22px 7%;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .logo {
            font-size: 25px;
            font-weight: bold;
            color: #38bdf8;
        }

        .header a {
            color: white;
            text-decoration: none;
        }

        .header nav {
            display: flex;
            align-items: center;
            gap: 22px;
        }

        .header-notifications {
            display: inline-flex;
            align-items: center;
            gap: 7px;
        }

        .header-count {
            background: #ef4444;
            color: white;
            padding: 3px 8px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
        }

        .hero {
            text-align: center;
            padding: 65px 20px 45px;
            background: #172554;
            color: white;
        }

        .hero h1 {
            font-size: 36px;
            margin-bottom: 15px;
        }

        .hero p {
            color: #cbd5e1;
            font-size: 16px;
        }

        .container {
            max-width: 1200px;
            margin: 40px auto;
            padding: 0 20px;
        }

        .filter-box,
        .notifications-box {
            background: white;
            padding: 25px;
            border-radius: 12px;
            box-shadow: 0 3px 15px rgba(0,0,0,0.05);
            margin-bottom: 35px;
        }

        .filter-box h2 {
            margin-bottom: 20px;
            font-size: 21px;
        }

        .filter-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
        }

        input, select {
            width: 100%;
            padding: 13px;
            border: 1px solid #dbe2ea;
            border-radius: 7px;
            outline: none;
            background: white;
            font-size: 14px;
        }

        input:focus, select:focus {
            border-color: #0284c7;
        }

        .buttons {
            display: flex;
            gap: 10px;
            margin-top: 18px;
        }

        button, .reset-btn {
            padding: 12px 22px;
            border: none;
            border-radius: 7px;
            cursor: pointer;
            text-decoration: none;
            font-size: 14px;
        }

        .search-btn {
            background: #0284c7;
            color: white;
        }

        .search-btn:hover {
            background: #0369a1;
        }

        .reset-btn {
            background: #e2e8f0;
            color: #334155;
        }

        /* Notifications */

        .notifications-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
            margin-bottom: 20px;
        }

        .notifications-header h2 {
            font-size: 21px;
        }

        .notification-count {
            background: #fee2e2;
            color: #b91c1c;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 13px;
        }

        .view-all-notifications {
            display: inline-block;
            padding: 9px 15px;
            background: #0284c7;
            color: white;
            text-decoration: none;
            border-radius: 7px;
            font-size: 13px;
            transition: 0.2s;
        }

        .view-all-notifications:hover {
            background: #0369a1;
        }

        .notification-item {
            padding: 16px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            margin-bottom: 12px;
        }

        .notification-item.unread {
            background: #eff6ff;
            border-left: 4px solid #0284c7;
        }

        .notification-item h3 {
            font-size: 16px;
            margin-bottom: 8px;
        }

        .notification-item p {
            color: #64748b;
            font-size: 14px;
            line-height: 1.6;
            margin-bottom: 8px;
            overflow-wrap: anywhere;
        }

        .notification-item small {
            color: #94a3b8;
        }

        .notification-item form {
            margin-top: 10px;
        }

        .no-notifications {
            color: #64748b;
            text-align: center;
            padding: 25px;
        }

        /* Developer Results */

        .results-title {
            margin-bottom: 20px;
            font-size: 22px;
        }

        .developer-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 22px;
        }

        .developer-card {
            background: white;
            padding: 25px;
            border-radius: 12px;
            box-shadow: 0 3px 15px rgba(0,0,0,0.05);
            transition: 0.2s;
        }

        .developer-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 25px rgba(0,0,0,0.09);
        }

        .profile-header {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-bottom: 20px;
        }

        .avatar {
            width: 75px;
            height: 75px;
            border-radius: 50%;
            object-fit: cover;
            background: #e2e8f0;
        }

        .avatar-placeholder {
            width: 75px;
            height: 75px;
            border-radius: 50%;
            background: #dbeafe;
            color: #1d4ed8;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 28px;
            font-weight: bold;
        }

        .developer-name {
            font-size: 18px;
            margin-bottom: 6px;
        }

        .job-title {
            color: #0284c7;
            font-size: 14px;
        }

        .bio {
            color: #64748b;
            font-size: 14px;
            line-height: 1.7;
            margin-bottom: 18px;
            overflow-wrap: anywhere;
        }

        .info {
            font-size: 14px;
            color: #475569;
            margin-bottom: 10px;
        }

        .skills {
            display: flex;
            flex-wrap: wrap;
            gap: 7px;
            margin: 15px 0;
        }

        .skill {
            background: #e0f2fe;
            color: #0369a1;
            padding: 6px 10px;
            border-radius: 5px;
            font-size: 12px;
        }

        .availability {
            display: inline-block;
            padding: 6px 10px;
            border-radius: 5px;
            font-size: 12px;
            margin: 8px 0;
        }

        .available {
            background: #dcfce7;
            color: #15803d;
        }

        .unavailable {
            background: #fee2e2;
            color: #b91c1c;
        }

        .social-links {
            display: flex;
            flex-wrap: wrap;
            gap: 15px;
            margin-top: 18px;
            border-top: 1px solid #e2e8f0;
            padding-top: 15px;
        }

        .social-links a {
            color: #0284c7;
            text-decoration: none;
            font-size: 13px;
            font-weight: bold;
        }

        .project-count {
            margin-top: 12px;
            font-size: 13px;
            color: #475569;
        }

        .empty {
            background: white;
            padding: 50px 20px;
            text-align: center;
            border-radius: 12px;
            color: #64748b;
        }

        .pagination {
            margin-top: 35px;
        }

        footer {
            text-align: center;
            padding: 25px;
            background: #101827;
            color: #cbd5e1;
            margin-top: 60px;
        }

        @media (max-width: 900px) {
            .developer-grid {
                grid-template-columns: repeat(2, 1fr);
            }

            .filter-grid {
                grid-template-columns: repeat(2, 1fr);
            }
        }

        @media (max-width: 600px) {
            .developer-grid,
            .filter-grid {
                grid-template-columns: 1fr;
            }

            .hero h1 {
                font-size: 27px;
            }

            .header {
                padding: 18px 5%;
                flex-wrap: wrap;
                gap: 15px;
            }

            .header nav {
                gap: 12px;
            }

            .notifications-header {
                align-items: flex-start;
                flex-direction: column;
            }
        }
    </style>
</head>

<body>

    <!-- Header -->
    <header class="header">
        <div class="logo">HamrahTech</div>

        <nav>
            <a href="/">Home</a>

            <a href="{{ route('notifications.index') }}" class="header-notifications">
                Notifications

                @if ($unreadNotificationsCount > 0)
                    <span class="header-count">
                        {{ $unreadNotificationsCount }}
                    </span>
                @endif
            </a>
        </nav>
    </header>

    <!-- Hero Section -->
    <section class="hero">
        <h1>Find Your Developer</h1>

        <p>
            Discover talented developers and find the right person
            for your next project.
        </p>
    </section>

    <main class="container">

        <!-- Notifications Section -->
        <section class="notifications-box">

            <div class="notifications-header">

                <h2>Notifications</h2>

                <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">

                    @if ($unreadNotificationsCount > 0)
                        <span class="notification-count">
                            {{ $unreadNotificationsCount }} Unread
                        </span>
                    @else
                        <span class="notification-count">
                            No Unread Notifications
                        </span>
                    @endif

                    <a href="{{ route('notifications.index') }}"
                       class="view-all-notifications">
                        View All Notifications
                    </a>

                </div>

            </div>

            @forelse ($notifications as $notification)

                <div class="notification-item {{ $notification->read_at ? '' : 'unread' }}">

                    <h3>
                        {{ $notification->data['subject'] ?? 'New Message' }}
                    </h3>

                    <p>
                        <strong>From:</strong>
                        {{ $notification->data['sender_name'] ?? 'Unknown Sender' }}
                    </p>

                    <p>
                        {{ $notification->data['body_preview'] ?? '' }}
                    </p>

                    <small>
                        {{ $notification->created_at->diffForHumans() }}
                    </small>

                    @if (!empty($notification->data['message_id']))

                        <form
                            action="{{ route('notifications.read', $notification->id) }}"
                            method="POST"
                        >
                            @csrf

                            <button type="submit" class="search-btn">
                                View Message →
                            </button>

                        </form>

                    @endif

                </div>

            @empty

                <div class="no-notifications">
                    <p>You have no notifications yet.</p>
                </div>

            @endforelse

        </section>

        <!-- Search and Filters -->
        <section class="filter-box">

            <h2>Search Developers</h2>

            <form action="{{ route('developers.index') }}" method="GET">

                <div class="filter-grid">

                    <input
                        type="text"
                        name="search"
                        placeholder="Search by name or job title"
                        value="{{ request('search') }}"
                    >

                    <select name="skill">
                        <option value="">All Skills</option>

                        @foreach ($skills as $skill)
                            <option
                                value="{{ $skill }}"
                                @selected(request('skill') === $skill)
                            >
                                {{ $skill }}
                            </option>
                        @endforeach
                    </select>

                    <select name="location">
                        <option value="">All Locations</option>

                        @foreach ($locations as $location)
                            <option
                                value="{{ $location }}"
                                @selected(request('location') === $location)
                            >
                                {{ $location }}
                            </option>
                        @endforeach
                    </select>

                    <select name="experience">
                        <option value="">Any Experience</option>
                        <option value="1" @selected(request('experience') === '1')>
                            1+ Years
                        </option>
                        <option value="2" @selected(request('experience') === '2')>
                            2+ Years
                        </option>
                        <option value="3" @selected(request('experience') === '3')>
                            3+ Years
                        </option>
                        <option value="5" @selected(request('experience') === '5')>
                            5+ Years
                        </option>
                        <option value="10" @selected(request('experience') === '10')>
                            10+ Years
                        </option>
                    </select>

                </div>

                <div class="buttons">

                    <button type="submit" class="search-btn">
                        Search Developers
                    </button>

                    <a href="{{ route('developers.index') }}" class="reset-btn">
                        Reset Filters
                    </a>

                </div>

            </form>

        </section>

        <!-- Developer Results -->
        <section>

            <h2 class="results-title">
                Developers ({{ $developers->total() }})
            </h2>

            @if ($developers->count() > 0)

                <div class="developer-grid">

                    @foreach ($developers as $developer)

                        <article class="developer-card">

                            <!-- Profile Header -->
                            <div class="profile-header">

                                @if ($developer->avatar)
                                    <img
                                        src="{{ asset('storage/' . $developer->avatar) }}"
                                        alt="Developer Avatar"
                                        class="avatar"
                                    >
                                @else
                                    <div class="avatar-placeholder">
                                        {{ strtoupper(substr($developer->user?->name ?? 'D', 0, 1)) }}
                                    </div>
                                @endif

                                <div>

                                    <h3 class="developer-name">
                                        {{ $developer->user?->name ?? 'Developer' }}
                                    </h3>

                                    <p class="job-title">
                                        {{ $developer->job_title ?? 'Software Developer' }}
                                    </p>

                                </div>

                            </div>

                            <!-- Developer Bio -->
                            <p class="bio">
                                {{ $developer->bio ?: 'No biography available.' }}
                            </p>

                            <!-- Developer Information -->
                            <p class="info">
                                <strong>Location:</strong>
                                {{ $developer->location ?: 'Not specified' }}
                            </p>

                            <p class="info">
                                <strong>Experience:</strong>
                                {{ $developer->experience_years }} Years
                            </p>

                            <!-- Availability -->
                            @if ($developer->availability)
                                <span class="availability available">
                                    Available
                                </span>
                            @else
                                <span class="availability unavailable">
                                    Not Available
                                </span>
                            @endif

                            <!-- Skills -->
                            @if (!empty($developer->skills))

                                <div class="skills">

                                    @foreach ($developer->skills as $skill)
                                        <span class="skill">
                                            {{ $skill }}
                                        </span>
                                    @endforeach

                                </div>

                            @endif

                            <!-- Published Projects Count -->
                            <p class="project-count">
                                <strong>Published Projects:</strong>
                                {{ $developer->user?->developerProjects?->count() ?? 0 }}
                            </p>

                            <!-- Social Links -->
                            <div class="social-links">

                                @if ($developer->github_url)
                                    <a
                                        href="{{ $developer->github_url }}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        GitHub
                                    </a>
                                @endif

                                @if ($developer->linkedin_url)
                                    <a
                                        href="{{ $developer->linkedin_url }}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        LinkedIn
                                    </a>
                                @endif

                                @if ($developer->website_url)
                                    <a
                                        href="{{ $developer->website_url }}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Website
                                    </a>
                                @endif

                            </div>

                        </article>

                    @endforeach

                </div>

                <!-- Pagination -->
                <div class="pagination">
                    {{ $developers->links() }}
                </div>

            @else

                <div class="empty">
                    <h3>No Developers Found</h3>

                    <p>
                        Try changing your search or filter options.
                    </p>
                </div>

            @endif

        </section>

    </main>

    <!-- Footer -->
    <footer>
        <p>&copy; {{ date('Y') }} HamrahTech. All Rights Reserved.</p>
    </footer>

</body>
</html>
