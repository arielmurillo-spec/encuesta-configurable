<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('respuestas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('envio_id')->constrained('envios')->cascadeOnDelete();
            // Una pregunta con respuestas no se puede borrar: se conserva el historial.
            $table->foreignId('pregunta_id')->constrained('preguntas')->restrictOnDelete();
            // Copia del texto tal como lo leyó el participante, por si luego se edita.
            $table->string('texto_pregunta', 500);
            $table->enum('valor', ['si', 'en_parte', 'no']);

            $table->unique(['envio_id', 'pregunta_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('respuestas');
    }
};
