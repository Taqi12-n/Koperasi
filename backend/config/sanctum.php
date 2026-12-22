<?php

return [

    // Autentikasi hanya lewat bearer token; tidak ada domain yang memakai cookie.
    'stateful' => [],

    'guard' => [],

    // Masa berlaku token dalam menit (bawaan: 12 jam).
    'expiration' => (int) env('AUTH_TOKEN_MINUTES', 720),

    'token_prefix' => env('SANCTUM_TOKEN_PREFIX', ''),

];
