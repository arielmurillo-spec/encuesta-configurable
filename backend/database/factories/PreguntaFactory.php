<?php

namespace Database\Factories;

use App\Models\Pregunta;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Pregunta>
 */
class PreguntaFactory extends Factory
{
    public function definition(): array
    {
        return [
            'texto' => '¿'.fake()->sentence().'?',
            'activa' => true,
            'obligatoria' => false,
        ];
    }

    public function obligatoria(): static
    {
        return $this->state(['obligatoria' => true]);
    }

    public function inactiva(): static
    {
        return $this->state(['activa' => false]);
    }
}
