<?php

namespace App\Models;

use Database\Factories\PreguntaFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pregunta extends Model
{
    /** @use HasFactory<PreguntaFactory> */
    use HasFactory;

    protected $table = 'preguntas';

    protected $fillable = [
        'texto',
        'activa',
        'obligatoria',
        'sugerencia_si',
        'sugerencia_en_parte',
        'sugerencia_no',
    ];

    protected function casts(): array
    {
        return [
            'activa' => 'boolean',
            'obligatoria' => 'boolean',
        ];
    }

    public function respuestas(): HasMany
    {
        return $this->hasMany(Respuesta::class);
    }

    public function scopeActivas(Builder $consulta): void
    {
        $consulta->where('activa', true);
    }
}
