
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Developer Directory | HamrahTech</title>

    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">

    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">

    <style>
        body {
            background: #f5f7fb;
            font-family: Arial, sans-serif;
        }

        .navbar {
            background: #111827;
        }

        .navbar-brand {
            color: white;
            font-size: 24px;
            font-weight: bold;
        }

        .hero {
            background: linear-gradient(135deg, #172554, #2563eb);
            color: white;
            padding: 65px 20px;
            text-align: center;
        }

        .search-box {
            background: white;
            padding: 25px;
            border-radius: 15px;
            box-shadow: 0 5px 25px rgba(0,0,0,.06);
            margin-top: -35px;
            position: relative;
        }

        .developer-card {
            border: none;
            border-radius: 16px;
            transition: .3s;
            height: 100%;
        }

        .developer-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 12px 30px rgba(0,0,0,.10);
        }

        .avatar {
            width: 75px;
            height: 75px;
            object-fit: cover;
            border-radius: 50%;
        }

        .avatar-placeholder {
            width: 75px;
            height: 75px;
            border-radius: 50%;
            background: #dbeafe;
            color: #2563eb;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
            font-weight: bold;
        }

        .skill {
            display: inline-block;
            background: #eff6ff;
            color: #1d4ed8;
            padding: 5px 10px;
            border-radius: 20px;
            font-size: 12px;
            margin: 3px;
        }

        .footer {
            background: #111827;
            color: #cbd5e1;
            padding: 25px;
            margin-top: 70px;
        }
    </style>
</head>

<body>

{{-- Navigation --}}
<nav class="navbar navbar-expand-lg navbar-dark">
    <div class="container">

        <a class="navbar-brand" href="/">
            HamrahTech
        </a>

        <button class="navbar-toggler" type="button"
                data-bs-toggle="collapse" data-bs-target="#mainNav">
            <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="mainNav">

            <ul class="navbar-nav ms-auto align-items-lg-center">

                <li class="nav-item">
                    <a class="nav-link active" href="{{ route('developers.index') }}">
                        Developers
                    </a>
                </li>

                @auth
                    <li class="nav-item">
                        <a class="nav-link" href="{{ route('dashboard') }}">
                            Dashboard
                        </a>
                    </li>

                    <li class="nav-item">
                        <form action="{{ route('logout') }}" method="POST">
                            @csrf
                            <button class="btn btn-outline-light btn-sm ms-lg-3">
                                Logout
                            </button>
                        </form>
                    </li>
                @else
                    <li class="nav-item">
                        <a class="nav-link" href="{{ route('login') }}">
                            Login
                        </a>
                    </li>

                    <li class="nav-item">
                        <a class="btn btn-primary btn-sm ms-lg-2"
                           href="{{ route('register') }}">
                            Join Us
                        </a>
                    </li>
                @endauth

            </ul>
        </div>
    </div>
</nav>

{{-- Hero --}}
<section class="hero">
    <div class="container">

        <h1 class="display-5 fw-bold">
            Discover Talented Developers
        </h1>

        <p class="lead mt-3">
            Find skilled developers and build amazing projects together.
        </p>

    </div>
</section>

<div class="container">

    {{-- Search --}}
    <div class="search-box mb-5">

        <form method="GET" action="{{ route('developers.index') }}">

            <div class="row g-3">

                <div class="col-md-5">
                    <input type="text"
                           name="search"
                           class="form-control form-control-lg"
                           placeholder="Search developers..."
                           value="{{ request('search') }}">
                </div>

                <div class="col-md-3">
                    <input type="text"
                           name="skill"
                           class="form-control form-control-lg"
                           placeholder="Skill"
                           value="{{ request('skill') }}">
                </div>

                <div class="col-md-2">
                    <input type="text"
                           name="location"
                           class="form-control form-control-lg"
                           placeholder="Location"
                           value="{{ request('location') }}">
                </div>

                <div class="col-md-2">
                    <button class="btn btn-primary btn-lg w-100">
                        <i class="bi bi-search"></i> Search
                    </button>
                </div>

            </div>

        </form>

    </div>

    {{-- Results --}}
    <div class="d-flex justify-content-between align-items-center mb-4">

        <div>
            <h3 class="fw-bold mb-1">Our Developers</h3>
            <p class="text-muted">
                {{ $developers->total() }} developers found
            </p>
        </div>

        <a href="{{ route('developers.index') }}"
           class="btn btn-outline-secondary">
            Clear Filters
        </a>

    </div>

    {{-- Developer Cards --}}
    <div class="row g-4">

        @forelse ($developers as $developer)

            <div class="col-md-6 col-lg-4">

                <div class="card developer-card shadow-sm">

                    <div class="card-body p-4">

                        <div class="d-flex align-items-center mb-3">

                            @if ($developer->avatar)
                                <img
                                    src="{{ asset('storage/' . $developer->avatar) }}"
                                    class="avatar me-3"
                                    alt="Developer Avatar">
                            @else
                                <div class="avatar-placeholder me-3">
                                    {{ strtoupper(substr($developer->user->name, 0, 1)) }}
                                </div>
                            @endif

                            <div>
                                <h5 class="fw-bold mb-1">
                                    {{ $developer->user->name }}
                                </h5>

                                <p class="text-primary mb-0">
                                    {{ $developer->job_title ?? 'Developer' }}
                                </p>
                            </div>

                        </div>

                        <p class="text-muted">
                            {{ Str::limit($developer->bio ?? 'No biography available.', 110) }}
                        </p>

                        <hr>

                        <h6 class="fw-bold">Skills</h6>

                        <div class="mb-3">

                            @forelse ($developer->skills ?? [] as $skill)
                                <span class="skill">{{ $skill }}</span>
                            @empty
                                <span class="text-muted small">
                                    No skills added.
                                </span>
                            @endforelse

                        </div>

                        <div class="text-muted small mb-3">

                            <p class="mb-2">
                                <i class="bi bi-geo-alt"></i>
                                {{ $developer->location ?? 'Location not specified' }}
                            </p>

                            <p class="mb-2">
                                <i class="bi bi-briefcase"></i>
                                {{ $developer->experience_years }} years experience
                            </p>

                            <p class="mb-0">
                                <i class="bi bi-circle-fill
                                {{ $developer->availability ? 'text-success' : 'text-secondary' }}"
                                   style="font-size: 9px;"></i>

                                {{ $developer->availability
                                    ? 'Available for work'
                                    : 'Not available' }}
                            </p>

                        </div>

                        <a href="#"
                           class="btn btn-outline-primary w-100">
                            View Profile
                        </a>

                    </div>

                </div>

            </div>

        @empty

            <div class="col-12 text-center py-5">

                <i class="bi bi-people display-3 text-muted"></i>

                <h4 class="fw-bold mt-3">
                    No Developers Found
                </h4>

                <p class="text-muted">
                    Try another search or filter.
                </p>

            </div>

        @endforelse

    </div>

    {{-- Pagination --}}
    <div class="mt-5">
        {{ $developers->withQueryString()->links() }}
    </div>

</div>

{{-- Footer --}}
<footer class="footer text-center">
    <div class="container">
        <h5 class="fw-bold text-white">HamrahTech</h5>

        <p class="mb-0">
            Connecting talented developers with opportunities.
        </p>

        <small>
            © {{ date('Y') }} HamrahTech. All rights reserved.
        </small>
    </div>
</footer>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

</body>
</html>
