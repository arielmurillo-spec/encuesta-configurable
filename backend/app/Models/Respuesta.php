<?php

namespace App\Models;

use App\Enums\ValorRespuesta;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Respuesta extends Model
{
    protected $table = 'respuestas';

    public $timestamps = false;

    protected $fillable = ['pregunta_id', 'texto_pregunta', 'valor'];

    protected function casts(): array
    {
        return ['valor' => ValorRespuesta::class];
    }

    public function envio(): BelongsTo
    {
        return $this->belongsTo(Envio::class);
    }

    public function pregunta(): BelongsTo
    {
        return $this->belongsTo(Pregunta::class);
    }
}
