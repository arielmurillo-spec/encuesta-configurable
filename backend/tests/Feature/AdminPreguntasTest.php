<?php

namespace Tests\Feature;

use App\Models\Pregunta;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AdminPreguntasTest extends TestCase
{
    use RefreshDatabase;

    public function test_el_administrador_inicia_y_cierra_sesion(): void
    {
        $admin = User::factory()->create(['password' => 'clave-correcta']);

        $token = $this->postJson('/api/login', ['email' => $admin->email, 'password' => 'clave-correcta'])
            ->assertOk()
            ->json('token');

        $this->withToken($token)->getJson('/api/admin/preguntas')->assertOk();
        $this->withToken($token)->postJson('/api/logout')->assertNoContent();

        // Laravel recuerda al usuario dentro de una misma prueba; en la realidad, cada petición empieza de cero.
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/admin/preguntas')->assertUnauthorized();
    }

    public function test_una_clave_incorrecta_no_da_acceso(): void
    {
        $admin = User::factory()->create(['password' => 'clave-correcta']);

        $this->postJson('/api/login', ['email' => $admin->email, 'password' => 'otra'])
            ->assertUnauthorized()
            ->assertJsonMissingPath('token');
    }

    #[DataProvider('operacionesProtegidas')]
    public function test_sin_sesion_se_deniega_el_acceso(string $metodo, bool $sobreUnaPregunta): void
    {
        $pregunta = Pregunta::factory()->create(['texto' => 'Original']);
        $ruta = '/api/admin/preguntas'.($sobreUnaPregunta ? "/{$pregunta->id}" : '');

        $this->json($metodo, $ruta, ['texto' => 'Cambiada'])->assertUnauthorized();

        $this->assertSame(['Original'], Pregunta::pluck('texto')->all());
    }

    public static function operacionesProtegidas(): array
    {
        return [
            'listar' => ['GET', false],
            'crear' => ['POST', false],
            'editar' => ['PUT', true],
        ];
    }

    public function test_el_administrador_crea_una_pregunta(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/admin/preguntas', ['texto' => '¿Tienes local?', 'obligatoria' => true])
            ->assertCreated()
            ->assertJson(['texto' => '¿Tienes local?', 'activa' => true, 'obligatoria' => true]);

        $this->assertDatabaseHas('preguntas', ['texto' => '¿Tienes local?', 'obligatoria' => true]);
    }

    public function test_no_se_crea_una_pregunta_sin_texto(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/admin/preguntas', ['texto' => '  '])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('texto');

        $this->assertDatabaseCount('preguntas', 0);
    }

    public function test_editar_cambia_solo_lo_enviado(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $pregunta = Pregunta::factory()->create(['texto' => 'Original']);

        $this->putJson("/api/admin/preguntas/{$pregunta->id}", ['obligatoria' => true])->assertOk();

        $this->assertDatabaseHas('preguntas', [
            'id' => $pregunta->id,
            'texto' => 'Original',
            'activa' => true,
            'obligatoria' => true,
        ]);
    }

    public function test_editar_y_desactivar_conserva_el_historial(): void
    {
        $pregunta = Pregunta::factory()->create(['texto' => 'Texto original']);
        $this->postJson('/api/envios', [
            'respuestas' => [['pregunta_id' => $pregunta->id, 'valor' => 'si']],
        ])->assertCreated();

        Sanctum::actingAs(User::factory()->create());
        $this->putJson("/api/admin/preguntas/{$pregunta->id}", ['texto' => 'Texto nuevo', 'activa' => false])
            ->assertOk();

        $this->getJson('/api/preguntas')->assertOk()->assertJsonCount(0);
        $this->assertDatabaseHas('respuestas', [
            'pregunta_id' => $pregunta->id,
            'texto_pregunta' => 'Texto original',
            'valor' => 'si',
        ]);
    }
}
