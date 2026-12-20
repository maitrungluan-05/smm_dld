<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
    <head>
        <script>document.documentElement.classList.toggle('dark', localStorage.getItem('dld-theme') === 'dark')</script>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <title inertia>DLD SMM — Social Growth & Recovery Studio</title>
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="bg-canvas font-studio text-ink antialiased">
        @inertia
    </body>
</html>
