<?php

namespace Tests\Feature;

use App\Models\Pregunta;
use App\Models\Respuesta;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use RuntimeException;
use Tests\TestCase;

class EnvioEncuestaTest extends TestCase
{
    use RefreshDatabase;

    public function test_la_encuesta_muestra_solo_las_preguntas_activas(): void
    {
        $activa = Pregunta::factory()->obligatoria()->create(['sugerencia_si' => 'Consejo propio']);
        Pregunta::factory()->inactiva()->create();

        $this->getJson('/api/preguntas')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $activa->id)
            ->assertJsonPath('0.obligatoria', true)
            ->assertJsonPath('0.sugerencias.si', 'Consejo propio')
            ->assertJsonPath('0.sugerencias.no', config('encuesta.sugerencias.no'));
    }

    public function test_un_envio_valido_se_guarda_completo(): void
    {
        $obligatoria = Pregunta::factory()->obligatoria()->create();
        $opcional = Pregunta::factory()->create();

        $envioId = $this->enviar([$obligatoria->id => 'si', $opcional->id => 'en_parte'])
            ->assertCreated()
            ->json('id');

        $this->assertDatabaseCount('envios', 1);
        $this->assertDatabaseCount('respuestas', 2);
        $this->assertDatabaseHas('respuestas', [
            'envio_id' => $envioId,
            'pregunta_id' => $obligatoria->id,
            'texto_pregunta' => $obligatoria->texto,
            'valor' => 'si',
        ]);
    }

    public function test_una_pregunta_opcional_se_puede_omitir(): void
    {
        $obligatoria = Pregunta::factory()->obligatoria()->create();
        Pregunta::factory()->create();

        $this->enviar([$obligatoria->id => 'no'])->assertCreated();

        $this->assertDatabaseCount('respuestas', 1);
    }

    public function test_falta_una_obligatoria_y_no_se_guarda_nada(): void
    {
        $respondida = Pregunta::factory()->obligatoria()->create();
        $omitida = Pregunta::factory()->obligatoria()->create();

        $this->enviar([$respondida->id => 'si'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(["preguntas.{$omitida->id}" => 'Esta pregunta es obligatoria.'])
            ->assertJsonMissingValidationErrors("preguntas.{$respondida->id}");

        $this->assertNadaGuardado();
    }

    public function test_una_pregunta_inactiva_rechaza_el_envio_completo(): void
    {
        $activa = Pregunta::factory()->create();
        $inactiva = Pregunta::factory()->inactiva()->create();

        $this->enviar([$activa->id => 'si', $inactiva->id => 'si'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors("preguntas.{$inactiva->id}");

        $this->assertNadaGuardado();
    }

    public function test_una_obligatoria_inactiva_no_impide_enviar(): void
    {
        $activa = Pregunta::factory()->create();
        Pregunta::factory()->obligatoria()->inactiva()->create();

        $this->enviar([$activa->id => 'si'])->assertCreated();
    }

    public function test_un_valor_desconocido_se_rechaza(): void
    {
        $pregunta = Pregunta::factory()->create();

        $this->enviar([$pregunta->id => 'quizas'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('respuestas.0.valor');

        $this->assertNadaGuardado();
    }

    public function test_una_respuesta_no_puede_superar_500_caracteres(): void
    {
        $pregunta = Pregunta::factory()->create();

        $this->enviar([$pregunta->id => str_repeat('a', 501)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'respuestas.0.valor' => 'La respuesta no puede superar 500 caracteres.',
            ]);

        $this->assertNadaGuardado();
    }

    public function test_un_fallo_a_mitad_del_guardado_revierte_todo(): void
    {
        $preguntas = Pregunta::factory()->count(2)->create();

        $guardadas = 0;
        Respuesta::creating(function () use (&$guardadas) {
            if (++$guardadas === 2) {
                throw new RuntimeException('Fallo simulado');
            }
        });

        $this->enviar($preguntas->mapWithKeys(fn (Pregunta $p) => [$p->id => 'si'])->all())
            ->assertServerError();

        $this->assertSame(2, $guardadas);
        $this->assertNadaGuardado();
    }

    /**
     * @param  array<int, string>  $valores  id de la pregunta => valor
     */
    private function enviar(array $valores): TestResponse
    {
        $respuestas = [];
        foreach ($valores as $id => $valor) {
            $respuestas[] = ['pregunta_id' => $id, 'valor' => $valor];
        }

        return $this->postJson('/api/envios', ['respuestas' => $respuestas]);
    }

    private function assertNadaGuardado(): void
    {
        $this->assertDatabaseCount('envios', 0);
        $this->assertDatabaseCount('respuestas', 0);
    }
}
