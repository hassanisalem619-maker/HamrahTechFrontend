
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Sent Messages | HamrahTech</title>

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

        .message-avatar {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background: #dbeafe;
            color: #2563eb;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 20px;
            flex-shrink: 0;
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

<!-- Navbar -->
<nav class="navbar navbar-expand-lg navbar-dark">
    <div class="container">

        <a class="navbar-brand" href="{{ route('dashboard') }}">
            HamrahTech
        </a>

        <div class="ms-auto d-flex gap-3 align-items-center">

            <a href="{{ route('developer-messages.index') }}"
               class="nav-link text-white">
                Inbox
            </a>

            <a href="{{ route('developer-messages.sent') }}"
               class="nav-link text-white">
                Sent
            </a>

            <a href="{{ route('dashboard') }}"
               class="nav-link text-white">
                Dashboard
            </a>

        </div>
    </div>
</nav>

<!-- Page Header -->
<section class="page-header">
    <div class="container">

        <h1 class="fw-bold">
            <i class="bi bi-send"></i>
            Sent Messages
        </h1>

        <p class="mb-0">
            Manage all messages you have sent.
        </p>

    </div>
</section>

<!-- Main Content -->
<div class="container py-5">

    @if (session('success'))
        <div class="alert alert-success">
            {{ session('success') }}
        </div>
    @endif

    @if ($errors->any())
        <div class="alert alert-danger">
            @foreach ($errors->all() as $error)
                <p class="mb-1">{{ $error }}</p>
            @endforeach
        </div>
    @endif

    <!-- Page Title -->
    <div class="row mb-4">

        <div class="col-md-8">
            <h3 class="fw-bold">
                My Sent Messages
            </h3>

            <p class="text-muted">
                {{ $messages->total() }} messages sent
            </p>
        </div>

    </div>

    <!-- Messages List -->
    @forelse ($messages as $message)

        <div class="card message-card shadow-sm mb-3">

            <div class="card-body p-4">

                <div class="d-flex align-items-start gap-3">

                    <div class="message-avatar">
                        {{ strtoupper(substr($message->receiver->name ?? 'U', 0, 1)) }}
                    </div>

                    <div class="flex-grow-1">

                        <div class="d-flex justify-content-between flex-wrap">

                            <h5 class="fw-bold mb-1">
                                To: {{ $message->receiver->name ?? 'Unknown User' }}
                            </h5>

                            <small class="text-muted">
                                {{ $message->created_at->format('M d, Y - H:i') }}
                            </small>

                        </div>

                        <h6 class="text-primary">
                            {{ $message->subject ?? 'No Subject' }}
                        </h6>

                        <p class="text-muted mb-3">
                            {{ \Illuminate\Support\Str::limit($message->body, 120) }}
                        </p>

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
                                    class="btn btn-outline-danger btn-sm ms-1">
                                <i class="bi bi-trash"></i>
                                Delete
                            </button>

                        </form>

                    </div>

                </div>

            </div>
        </div>

    @empty

        <div class="text-center bg-white rounded-4 p-5 shadow-sm">

            <i class="bi bi-send display-1 text-muted"></i>

            <h4 class="fw-bold mt-3">
                No Sent Messages
            </h4>

            <p class="text-muted">
                You haven't sent any messages yet.
            </p>

        </div>

    @endforelse

    <!-- Pagination -->
    <div class="mt-4">
        {{ $messages->links() }}
    </div>

</div>

<!-- Footer -->
<footer class="footer text-center">

    <div class="container">

        <h5 class="fw-bold text-white">
            HamrahTech
        </h5>

        <p class="mb-0">
            Connecting talented developers with opportunities.
        </p>

        <small>
            &copy; {{ date('Y') }} HamrahTech. All rights reserved.
        </small>

    </div>

</footer>

</body>
</html>
