<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Inbox | HamrahTech</title>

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

        .page-header {
            background: linear-gradient(135deg, #172554, #2563eb);
            color: white;
            padding: 45px 20px;
        }

        .message-card {
            background: white;
            border: none;
            border-radius: 14px;
            transition: .2s;
        }

        .message-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 25px rgba(0,0,0,.08);
        }

        .unread {
            border-left: 4px solid #2563eb;
        }

        .message-avatar {
            width: 55px;
            height: 55px;
            min-width: 55px;
            border-radius: 50%;
            background: #dbeafe;
            color: #2563eb;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 21px;
            overflow: hidden;
        }

        .message-avatar img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        .message-subject {
            color: #2563eb;
            font-weight: 600;
        }

        .footer {
            background: #111827;
            color: #cbd5e1;
            padding: 25px;
            margin-top: 70px;
        }

        .empty-state {
            background: white;
            border-radius: 16px;
            padding: 60px 20px;
        }

        @media (max-width: 576px) {
            .page-header {
                padding: 35px 15px;
            }

            .message-card .card-body {
                padding: 18px !important;
            }

            .message-actions {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
            }

            .message-actions .btn {
                margin: 0 !important;
            }
        }
    </style>
</head>

<body>

{{-- Navigation --}}
<nav class="navbar navbar-expand-lg navbar-dark">
    <div class="container">

        <a class="navbar-brand" href="{{ route('dashboard') }}">
            HamrahTech
        </a>

        <button class="navbar-toggler" type="button"
                data-bs-toggle="collapse" data-bs-target="#mainNav">
            <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="mainNav">

            <div class="navbar-nav ms-auto align-items-lg-center">

                <a href="{{ route('developer-messages.index') }}"
                   class="nav-link text-white active">
                    <i class="bi bi-inbox"></i> Inbox
                </a>

                <a href="{{ route('developer-messages.sent') }}"
                   class="nav-link text-white">
                    <i class="bi bi-send"></i> Sent
                </a>

                <a href="{{ route('dashboard') }}"
                   class="nav-link text-white">
                    <i class="bi bi-speedometer2"></i> Dashboard
                </a>

            </div>
        </div>
    </div>
</nav>

{{-- Page Header --}}
<section class="page-header">
    <div class="container">

        <h1 class="fw-bold">
            <i class="bi bi-envelope"></i>
            My Inbox
        </h1>

        <p class="mb-0">
            Manage your received messages and communicate with developers.
        </p>

    </div>
</section>

<div class="container py-5">

    {{-- Success Message --}}
    @if (session('success'))
        <div class="alert alert-success alert-dismissible fade show">
            <i class="bi bi-check-circle-fill me-2"></i>
            {{ session('success') }}

            <button type="button" class="btn-close"
                    data-bs-dismiss="alert"></button>
        </div>
    @endif

    {{-- Error Messages --}}
    @if ($errors->any())
        <div class="alert alert-danger alert-dismissible fade show">

            @foreach ($errors->all() as $error)
                <p class="mb-1">{{ $error }}</p>
            @endforeach

            <button type="button" class="btn-close"
                    data-bs-dismiss="alert"></button>
        </div>
    @endif

    {{-- Statistics --}}
    <div class="row align-items-center mb-4">

        <div class="col-md-6">
            <h3 class="fw-bold mb-1">
                Received Messages
            </h3>

            <p class="text-muted mb-0">
                {{ $messages->total() }} messages received
            </p>
        </div>

        <div class="col-md-6 text-md-end mt-3 mt-md-0">

            <span class="badge bg-primary fs-6 p-2">
                <i class="bi bi-envelope"></i>
                {{ $unreadCount }} Unread
            </span>

        </div>

    </div>

    {{-- Messages List --}}
    @forelse ($messages as $message)

        <div class="card message-card shadow-sm mb-3
            {{ $message->read_at === null ? 'unread' : '' }}">

            <div class="card-body p-4">

                <div class="d-flex align-items-start gap-3">

                    {{-- Sender Avatar --}}
                    <div class="message-avatar">

                        @if ($message->sender && $message->sender->avatar)
                            <img
                                src="{{ asset('storage/' . $message->sender->avatar) }}"
                                alt="Sender Avatar">
                        @else
                            {{ strtoupper(substr($message->sender->name ?? 'U', 0, 1)) }}
                        @endif

                    </div>

                    <div class="flex-grow-1">

                        {{-- Sender and Date --}}
                        <div class="d-flex justify-content-between flex-wrap mb-2">

                            <h5 class="fw-bold mb-1">
                                {{ $message->sender->name ?? 'Unknown User' }}
                            </h5>

                            <small class="text-muted">
                                <i class="bi bi-clock"></i>
                                {{ $message->created_at->format('M d, Y - H:i') }}
                            </small>

                        </div>

                        {{-- Subject --}}
                        <h6 class="message-subject mb-2">
                            {{ $message->subject ?? 'No Subject' }}
                        </h6>

                        {{-- Message Preview --}}
                        <p class="text-muted mb-3">
                            {{ \Illuminate\Support\Str::limit($message->body, 150) }}
                        </p>

                        {{-- Message Status --}}
                        <div class="mb-3">

                            @if ($message->read_at === null)
                                <span class="badge bg-primary">
                                    <i class="bi bi-envelope"></i>
                                    Unread
                                </span>
                            @else
                                <span class="badge bg-success">
                                    <i class="bi bi-envelope-open"></i>
                                    Read
                                </span>
                            @endif

                        </div>

                        {{-- Actions --}}
                        <div class="message-actions">

                            <a href="{{ route('developer-messages.show', $message) }}"
                               class="btn btn-outline-primary btn-sm">
                                <i class="bi bi-eye"></i>
                                View Message
                            </a>

                            <form action="{{ route('developer-messages.destroy', $message) }}"
                                  method="POST"
                                  class="d-inline"
                                  onsubmit="return confirm('Are you sure you want to delete this message?')">

                                @csrf
                                @method('DELETE')

                                <button type="submit"
                                        class="btn btn-outline-danger btn-sm">
                                    <i class="bi bi-trash"></i>
                                    Delete
                                </button>

                            </form>

                        </div>

                    </div>

                </div>

            </div>
        </div>

    @empty

        {{-- Empty Inbox --}}
        <div class="empty-state text-center shadow-sm">

            <i class="bi bi-envelope-open display-1 text-muted"></i>

            <h4 class="fw-bold mt-3">
                Your Inbox Is Empty
            </h4>

            <p class="text-muted mb-4">
                You don't have any messages yet.
                When someone sends you a message, it will appear here.
            </p>

            <a href="{{ route('dashboard') }}"
               class="btn btn-primary">
                <i class="bi bi-speedometer2"></i>
                Back to Dashboard
            </a>

        </div>

    @endforelse

    {{-- Pagination --}}
    @if ($messages->hasPages())
        <div class="mt-4">
            {{ $messages->links() }}
        </div>
    @endif

</div>

{{-- Footer --}}
<footer class="footer text-center">
    <div class="container">

        <h5 class="fw-bold text-white">
            HamrahTech
        </h5>

        <p class="mb-2">
            Connecting talented developers with opportunities.
        </p>

        <small>
            &copy; {{ date('Y') }} HamrahTech. All rights reserved.
        </small>

    </div>
</footer>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

</body>
</html>
