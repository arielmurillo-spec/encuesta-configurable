<?php

namespace App\Http\Controllers;

use App\Http\Requests\PreguntaRequest;
use App\Models\Pregunta;
use Illuminate\Http\JsonResponse;

/**
 * Gestión de preguntas del administrador. No hay borrado: se desactivan.
 */
class PreguntaController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Pregunta::orderBy('id')->get());
    }

    public function store(PreguntaRequest $request): JsonResponse
    {
        // refresh() trae los valores por defecto que pone la base de datos.
        $pregunta = Pregunta::create($request->validated())->refresh();

        return response()->json($pregunta, 201);
    }

    public function update(PreguntaRequest $request, Pregunta $pregunta): JsonResponse
    {
        $pregunta->update($request->validated());

        return response()->json($pregunta);
    }
}
