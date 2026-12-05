
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verify Email - HamrahTech</title>
</head>
<body>

    <h1>Verify Your Email</h1>

    <p>
        Thank you for registering with HamrahTech.
        Please verify your email address by clicking the link sent to your email.
    </p>

    @if (session('success'))
        <p style="color: green;">
            {{ session('success') }}
        </p>
    @endif

    <form action="{{ route('verification.send') }}" method="POST">
        @csrf

        <button type="submit">
            Resend Verification Email
        </button>
    </form>

    <form action="{{ route('logout') }}" method="POST">
        @csrf

        <button type="submit">
            Logout
        </button>
    </form>

</body>
</html>
