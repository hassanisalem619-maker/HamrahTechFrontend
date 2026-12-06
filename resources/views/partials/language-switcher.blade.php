@php
    $currentLocale = app()->getLocale();


        $languages = [
            'en' => 'English',
            'fa' => 'Dari',
            'ps' => 'Pashto',
        ];

@endphp

<form action="{{ route('language.switch') }}" method="POST" class="language-switcher">
    @csrf

    <label for="locale">{{ __('messages.language') }}:</label>

    <select
        name="locale"
        id="locale"
        onchange="this.form.submit()"
        aria-label="Select language"
    >
        @foreach ($languages as $code => $name)
            <option value="{{ $code }}" {{ $currentLocale === $code ? 'selected' : '' }}>
                {{ $name }}
            </option>
        @endforeach
    </select>
</form>

<style>
    .language-switcher {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin: 10px 0;
    }

    .language-switcher select {
        padding: 7px 12px;
        border: 1px solid #ccc;
        border-radius: 6px;
        background: white;
        color: #222;
        cursor: pointer;
    }
</style>
