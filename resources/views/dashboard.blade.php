
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - HamrahTech</title>
</head>
<body>

    <h1>Welcome to HamrahTech</h1>

    @if (session('success'))
        <p style="color: green; font-weight: bold;">
            {{ session('success') }}
        </p>
    @endif

    <h2>Hello, {{ auth()->user()->name }}</h2>

    <p>You are successfully logged in.</p>

    {{-- Change Password Link --}}
    <p>
        <a href="{{ route('password.change') }}">
            Change Password
        </a>
    </p>

    {{-- Logout Form --}}
    <form action="{{ route('logout') }}" method="POST">
        @csrf

        <button type="submit">Logout</button>
    </form>

</body>

</html>
