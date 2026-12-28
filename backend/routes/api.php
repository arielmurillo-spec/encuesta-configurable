<?php

use App\Http\Controllers\EncuestaController;
use App\Http\Controllers\PreguntaController;
use App\Http\Controllers\SesionController;
use Illuminate\Support\Facades\Route;

// Encuesta pública
Route::get('/preguntas', [EncuestaController::class, 'preguntas']);
Route::post('/envios', [EncuestaController::class, 'enviar']);

// Máximo 5 intentos por minuto para frenar a quien pruebe contraseñas.
Route::post('/login', [SesionController::class, 'store'])->middleware('throttle:5,1');

// No existe registro público: toda cuenta de usuario es de un administrador.
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [SesionController::class, 'destroy']);

    Route::get('/admin/preguntas', [PreguntaController::class, 'index']);
    Route::post('/admin/preguntas', [PreguntaController::class, 'store']);
    Route::put('/admin/preguntas/{pregunta}', [PreguntaController::class, 'update']);
});
