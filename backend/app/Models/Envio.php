<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Envio extends Model
{
    protected $table = 'envios';

    public $timestamps = false;

    protected $fillable = ['enviado_en'];

    protected function casts(): array
    {
        return ['enviado_en' => 'datetime'];
    }

    public function respuestas(): HasMany
    {
        return $this->hasMany(Respuesta::class);
    }
}
