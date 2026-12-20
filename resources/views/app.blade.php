<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
    <head>
        <script>document.documentElement.classList.toggle('dark', localStorage.getItem('dld-theme') === 'dark')</script>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <title inertia>DLD SMM — Social Growth & Recovery Studio</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
            rel="stylesheet"
        />
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="bg-[#09090B] text-[#FAFAFA] antialiased selection:bg-zinc-50 selection:text-zinc-950">
        @inertia
    </body>
</html>
