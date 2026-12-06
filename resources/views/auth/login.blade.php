<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}"
      dir="{{ in_array(app()->getLocale(), ['fa', 'ps']) ? 'rtl' : 'ltr' }}">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>{{ __('messages.login') }} - HamrahTech</title>

    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 40px;
            text-align: start;
            direction: inherit;
        }

        .language-container {
            margin-bottom: 25px;
        }

        .login-form div {
            margin-bottom: 15px;
        }

        .login-form input {
            padding: 9px;
            width: 250px;
            max-width: 100%;
            display: block;
            margin-top: 5px;
        }

        button {
            padding: 9px 20px;
            cursor: pointer;
        }

        .success {
            color: green;
        }

        .error {
            color: red;
        }
    </style>
</head>

<body>

    <div class="language-container">
        @include('partials.language-switcher')
    </div>

    <h1>{{ __('messages.welcome_back') }}</h1>

    {{-- Success Message --}}
    @if (session('success'))
        <p class="success">
            {{ session('success') }}
        </p>
    @endif

    <form action="{{ route('login.store') }}" method="POST" class="login-form">

        @csrf

        <div>
            <label for="email">{{ __('messages.email') }}</label>

            <input
                type="email"
                id="email"
                name="email"
                value="{{ old('email') }}"
                autocomplete="email"
            >

            @error('email')
                <p class="error">{{ $message }}</p>
            @enderror
        </div>

        <div>
            <label for="password">{{ __('messages.password') }}</label>

            <input
                type="password"
                id="password"
                name="password"
                autocomplete="current-password"
            >

            @error('password')
                <p class="error">{{ $message }}</p>
            @enderror
        </div>

        <button type="submit">
            {{ __('messages.login') }}
        </button>

    </form>

    <p>
        {{ __('messages.no_account') }}
        <a href="{{ route('register') }}">
            {{ __('messages.register') }}
        </a>
    </p>

</body>
</html>
