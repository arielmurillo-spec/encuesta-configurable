<?php

namespace App\Http\Requests;

use App\Enums\ValorRespuesta;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Valida la forma del envío. Las reglas que dependen de las preguntas
 * (activas y obligatorias) se comprueban en EncuestaController::enviar.
 */
class EnvioRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            // "present" y no "required": una lista vacía debe llegar al controlador
            // para poder indicar qué preguntas obligatorias faltan.
            'respuestas' => ['present', 'array', 'max:200'],
            'respuestas.*.pregunta_id' => ['required', 'integer', 'distinct'],
            'respuestas.*.valor' => ['required', 'max:500', Rule::enum(ValorRespuesta::class)],
        ];
    }

    public function messages(): array
    {
        return [
            'respuestas.max' => 'El envío tiene demasiadas respuestas.',
            'respuestas.*.pregunta_id.distinct' => 'Hay una pregunta respondida más de una vez.',
            'respuestas.*.pregunta_id.*' => 'Falta indicar a qué pregunta corresponde una respuesta.',
            'respuestas.*.valor.max' => 'La respuesta no puede superar :max caracteres.',
            'respuestas.*.valor.*' => 'Elige Sí, En parte o No.',
            'respuestas.*' => 'El envío debe incluir la lista de respuestas.',
        ];
    }
}
