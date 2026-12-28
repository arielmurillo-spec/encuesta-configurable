<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PreguntaRequest extends FormRequest
{
    /**
     * Al crear, el texto es obligatorio. Al editar se puede enviar solo lo que cambia.
     */
    public function rules(): array
    {
        $texto = ['required', 'string', 'max:500'];

        return [
            'texto' => $this->isMethod('post') ? $texto : ['sometimes', ...$texto],
            'activa' => ['sometimes', 'required', 'boolean'],
            'obligatoria' => ['sometimes', 'required', 'boolean'],
            'sugerencia_si' => ['nullable', 'string', 'max:500'],
            'sugerencia_en_parte' => ['nullable', 'string', 'max:500'],
            'sugerencia_no' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'texto.required' => 'Escribe el texto de la pregunta.',
            'activa.*' => 'Indica si la pregunta está activa.',
            'obligatoria.*' => 'Indica si la pregunta es obligatoria.',
            'string' => 'Este campo debe ser texto.',
            'max' => 'Usa como máximo :max caracteres.',
        ];
    }
}
