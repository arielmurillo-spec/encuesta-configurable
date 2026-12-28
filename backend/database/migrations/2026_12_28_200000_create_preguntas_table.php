<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('preguntas', function (Blueprint $table) {
            $table->id();
            $table->string('texto', 500);
            $table->boolean('activa')->default(true)->index();
            $table->boolean('obligatoria')->default(false);
            $table->string('sugerencia_si', 500)->nullable();
            $table->string('sugerencia_en_parte', 500)->nullable();
            $table->string('sugerencia_no', 500)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('preguntas');
    }
};
