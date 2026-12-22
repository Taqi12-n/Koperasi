<?php

return [

    // Isi "*" hanya bila aplikasi selalu berada di balik proxy hosting (mis. Vercel),
    // agar batas percobaan login dihitung per pengunjung, bukan per proxy.
    'proxies' => env('TRUSTED_PROXIES'),

];
