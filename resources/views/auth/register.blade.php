<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}"
      dir="{{ in_array(app()->getLocale(), ['fa', 'ps']) ? 'rtl' : 'ltr' }}">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>{{ __('messages.register') }} - HamrahTech</title>

    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 40px;
            text-align: start;
        }

        .language-container {
            margin-bottom: 25px;
        }

        .register-form div {
            margin-bottom: 15px;
        }

        .register-form input {
            display: block;
            width: 250px;
            max-width: 100%;
            padding: 9px;
            margin-top: 5px;
        }

        button {
            padding: 9px 20px;
            cursor: pointer;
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

    <h1>{{ __('messages.create_account') }}</h1>

    <form action="{{ route('register.store') }}" method="POST" class="register-form">

        @csrf

        <div>
            <label for="name">{{ __('messages.name') }}</label>

            <input
                type="text"
                id="name"
                name="name"
                value="{{ old('name') }}"
                autocomplete="name"
            >

            @error('name')
                <p class="error">{{ $message }}</p>
            @enderror
        </div>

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
                autocomplete="new-password"
            >

            @error('password')
                <p class="error">{{ $message }}</p>
            @enderror
        </div>

        <div>
            <label for="password_confirmation">
                {{ __('messages.confirm_password') }}
            </label>

            <input
                type="password"
                id="password_confirmation"
                name="password_confirmation"
                autocomplete="new-password"
            >
        </div>

        <button type="submit">
            {{ __('messages.register') }}
        </button>

    </form>

    <p>
        {{ __('messages.already_account') }}
        <a href="{{ route('login') }}">
            {{ __('messages.login') }}
        </a>
    </p>

</body>
</html>
