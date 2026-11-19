<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Change Password - HamrahTech</title>
</head>
<body>

    <h1>Change Password</h1>

    {{-- Success Message --}}
    @if (session('success'))
        <p style="color: green; font-weight: bold;">
            {{ session('success') }}
        </p>
    @endif

    <form action="{{ route('password.update') }}" method="POST">

        @csrf

        <div>
            <label>Current Password</label>
            <input type="password" name="current_password">

            @error('current_password')
                <p style="color: red;">{{ $message }}</p>
            @enderror
        </div>

        <div>
            <label>New Password</label>
            <input type="password" name="password">

            @error('password')
                <p style="color: red;">{{ $message }}</p>
            @enderror
        </div>

        <div>
            <label>Confirm New Password</label>
            <input type="password" name="password_confirmation">
        </div>

        <button type="submit">Change Password</button>

    </form>

    <p>
        <a href="{{ route('dashboard') }}">Back to Dashboard</a>
    </p>

</body>
</html>
