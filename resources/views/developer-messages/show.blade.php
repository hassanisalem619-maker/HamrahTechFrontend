
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>View Message | HamrahTech</title>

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
            padding: 40px 20px;
        }

        .message-card,
        .reply-card {
            background: white;
            border: none;
            border-radius: 14px;
        }

        .message-avatar {
            width: 55px;
            height: 55px;
            border-radius: 50%;
            background: #dbeafe;
            color: #2563eb;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 22px;
            flex-shrink: 0;
        }

        .message-body {
            background: #f8fafc;
            border-radius: 10px;
            padding: 25px;
            line-height: 1.8;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            min-height: 120px;
        }

        .footer {
            background: #111827;
            color: #cbd5e1;
            padding: 25px;
            margin-top: 70px;
        }

        textarea {
            resize: vertical;
        }

        @media (max-width: 576px) {
            .navbar .container {
                flex-wrap: wrap;
                gap: 10px;
            }

            .page-header {
                padding: 30px 15px;
            }

            .message-card .card-body,
            .reply-card .card-body {
                padding: 20px !important;
            }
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
                <i class="bi bi-inbox"></i>
                Inbox
            </a>

            <a href="{{ route('developer-messages.sent') }}"
               class="nav-link text-white">
                <i class="bi bi-send"></i>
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
            <i class="bi bi-envelope-open"></i>
            View Message
        </h1>

        <p class="mb-0">
            Read the message and communicate with developers.
        </p>

    </div>
</section>


<!-- Main Content -->
<div class="container py-5">

    <!-- Success Message -->
    @if (session('success'))
        <div class="alert alert-success alert-dismissible fade show">
            <i class="bi bi-check-circle"></i>
            {{ session('success') }}

            <button type="button"
                    class="btn-close"
                    data-bs-dismiss="alert">
            </button>
        </div>
    @endif


    <!-- Validation Errors -->
    @if ($errors->any())
        <div class="alert alert-danger">
            <strong>Please fix the following errors:</strong>

            @foreach ($errors->all() as $error)
                <p class="mb-1">{{ $error }}</p>
            @endforeach
        </div>
    @endif


    <!-- Back Button -->
    <div class="mb-4">

        <a href="{{ $canReply
            ? route('developer-messages.index')
            : route('developer-messages.sent') }}"
           class="btn btn-outline-primary">

            <i class="bi bi-arrow-left"></i>
            Back to Messages

        </a>

    </div>


    <!-- Message Details -->
    <div class="card message-card shadow-sm mb-4">

        <div class="card-body p-4">

            <!-- Sender Information -->
            <div class="d-flex align-items-center gap-3 mb-4">

                <div class="message-avatar">
                    {{ strtoupper(substr($message->sender->name ?? 'U', 0, 1)) }}
                </div>

                <div>

                    <h5 class="fw-bold mb-1">
                        {{ $message->sender->name ?? 'Unknown User' }}
                    </h5>

                    <small class="text-muted">
                        {{ $message->created_at->format('M d, Y - H:i') }}
                    </small>

                </div>

            </div>

            <hr>

            <!-- Message Subject -->
            <h4 class="fw-bold mb-3">
                {{ $message->subject ?? 'No Subject' }}
            </h4>


            <!-- Message Body -->
            <div class="message-body">
                {{ $message->body }}
            </div>


            <!-- Message Information -->
            <div class="mt-4 d-flex flex-wrap gap-2">

                @if ($canReply)

                    <span class="badge bg-success">
                        <i class="bi bi-check-circle"></i>
                        Received Message
                    </span>

                    <span class="badge bg-primary">
                        <i class="bi bi-reply"></i>
                        Reply Available
                    </span>

                @else

                    <span class="badge bg-info text-dark">
                        <i class="bi bi-send"></i>
                        Sent Message
                    </span>

                @endif

            </div>

        </div>
    </div>


    <!-- Reply Form -->
    @if ($canReply)

        <div class="card reply-card shadow-sm">

            <div class="card-body p-4">

                <h4 class="fw-bold mb-2">
                    <i class="bi bi-reply text-primary"></i>
                    Reply to Message
                </h4>

                <p class="text-muted">
                    Send a reply to
                    {{ $message->sender->name ?? 'the sender' }}.
                </p>


                <form action="{{ route('developer-messages.reply', $message) }}"
                      method="POST">

                    @csrf

                    <div class="mb-3">

                        <label for="body" class="form-label fw-bold">
                            Your Reply
                        </label>

                        <textarea
                            name="body"
                            id="body"
                            rows="6"
                            maxlength="5000"
                            class="form-control @error('body') is-invalid @enderror"
                            placeholder="Write your reply here..."
                            required>{{ old('body') }}</textarea>

                        @error('body')
                            <div class="invalid-feedback">
                                {{ $message }}
                            </div>
                        @enderror

                        <small class="text-muted">
                            Maximum 5000 characters.
                        </small>

                    </div>


                    <button type="submit" class="btn btn-primary px-4">

                        <i class="bi bi-send"></i>
                        Send Reply

                    </button>

                </form>

            </div>
        </div>

    @else

        <!-- Sent Message Information -->
        <div class="alert alert-info">

            <i class="bi bi-info-circle"></i>

            This is a message you sent.
            You cannot reply to your own message.

        </div>

    @endif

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


<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

</body>
</html>
