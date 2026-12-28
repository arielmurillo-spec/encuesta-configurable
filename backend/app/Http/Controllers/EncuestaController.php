<?php

namespace App\Http\Controllers;

use App\Http\Requests\EnvioRequest;
use App\Models\Envio;
use App\Models\Pregunta;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Encuesta pública: no requiere sesión.
 */
class EncuestaController extends Controller
{
    public function preguntas(): JsonResponse
    {
        $general = config('encuesta.sugerencias');

        $preguntas = Pregunta::activas()->orderBy('id')->get()->map(fn (Pregunta $pregunta) => [
            'id' => $pregunta->id,
            'texto' => $pregunta->texto,
            'obligatoria' => $pregunta->obligatoria,
            'sugerencias' => [
                'si' => $pregunta->sugerencia_si ?? $general['si'],
                'en_parte' => $pregunta->sugerencia_en_parte ?? $general['en_parte'],
                'no' => $pregunta->sugerencia_no ?? $general['no'],
            ],
        ]);

        return response()->json($preguntas);
    }

    public function enviar(EnvioRequest $request): JsonResponse
    {
        $valores = collect($request->validated('respuestas'))
            ->mapWithKeys(fn (array $respuesta) => [(int) $respuesta['pregunta_id'] => $respuesta['valor']]);

        $envio = DB::transaction(function () use ($valores) {
            // El bloqueo evita que una pregunta cambie entre la validación y el guardado.
            $activas = Pregunta::activas()->sharedLock()->get()->keyBy('id');

            $this->validarContraPreguntas($valores, $activas);

            $envio = Envio::create(['enviado_en' => now()]);

            $envio->respuestas()->createMany(
                $valores->map(fn (string $valor, int $id) => [
                    'pregunta_id' => $id,
                    'texto_pregunta' => $activas[$id]->texto,
                    'valor' => $valor,
                ])->values()
            );

            return $envio;
        });

        return response()->json([
            'id' => $envio->id,
            'message' => 'Gracias por responder la encuesta.',
        ], 201);
    }

    /**
     * Los errores usan la clave "preguntas.{id}" para mostrarlos junto a cada pregunta.
     */
    private function validarContraPreguntas(Collection $valores, Collection $activas): void
    {
        $errores = [];

        foreach ($valores->diffKeys($activas)->keys() as $id) {
            $errores["preguntas.$id"] = 'Esta pregunta ya no está disponible. Recarga la encuesta.';
        }

        foreach ($activas->where('obligatoria', true)->diffKeys($valores)->keys() as $id) {
            $errores["preguntas.$id"] = 'Esta pregunta es obligatoria.';
        }

        if (! $errores && $valores->isEmpty()) {
            $errores['respuestas'] = 'Responde al menos una pregunta.';
        }

        if ($errores) {
            throw ValidationException::withMessages($errores);
        }
    }
}
