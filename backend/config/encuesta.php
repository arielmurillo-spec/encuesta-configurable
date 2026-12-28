<?php

return [

    // Cuenta que crea AdminSeeder. No tiene valores por defecto a propósito.
    'admin' => [
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],

    // Consejos generales para las preguntas que no tienen uno propio.
    'sugerencias' => [
        'si' => 'Vas por buen camino. Déjalo por escrito y revísalo cada mes.',
        'en_parte' => 'Anota qué te falta y ponle una fecha para completarlo antes de abrir.',
        'no' => 'Dedícale un tiempo esta semana: resolverlo antes de abrir sale más barato que después.',
    ],

];
