<?php

namespace Database\Seeders;

use App\Models\Pregunta;
use Illuminate\Database\Seeder;

class PreguntaSeeder extends Seeder
{
    /**
     * Preguntas de ejemplo. Solo se crean si aún no hay ninguna.
     */
    public function run(): void
    {
        if (Pregunta::exists()) {
            return;
        }

        $preguntas = [
            [
                'texto' => '¿Has hablado con posibles clientes sobre tu idea de negocio?',
                'obligatoria' => true,
                'sugerencia_si' => 'Buen comienzo. Anota qué problema se repite más y pregunta cuánto pagan hoy por resolverlo.',
                'sugerencia_en_parte' => 'Habla con al menos diez personas que no sean familia ni amigos: serán más sinceras.',
                'sugerencia_no' => 'Antes de invertir, conversa con cinco posibles clientes y escucha cómo resuelven hoy ese problema.',
            ],
            [
                'texto' => '¿Sabes cuánto dinero necesitas para abrir y sostener los primeros meses?',
                'obligatoria' => true,
                'sugerencia_si' => 'Añade un margen para imprevistos y revisa el cálculo cada mes con tus gastos reales.',
                'sugerencia_en_parte' => 'Separa los gastos de apertura de los mensuales; así verás cuántos meses puedes resistir.',
                'sugerencia_no' => 'Haz una lista de gastos de apertura y otra de gastos mensuales, y pide precios reales para cada uno.',
            ],
            [
                'texto' => '¿Conoces los permisos y trámites que exige tu tipo de negocio?',
                'obligatoria' => true,
                'sugerencia_si' => 'Pon en un calendario los plazos y las renovaciones para no operar con permisos vencidos.',
                'sugerencia_en_parte' => 'Confirma lo que falta en tu municipio y en la entidad tributaria antes de firmar un arriendo.',
                'sugerencia_no' => 'Pregunta en tu municipio y en la entidad tributaria qué requisitos aplican a tu actividad.',
            ],
            [
                'texto' => '¿Tienes claro qué te diferencia de tu competencia?',
                'obligatoria' => false,
                'sugerencia_si' => 'Resúmelo en una frase y comprueba que un cliente la entienda a la primera.',
                'sugerencia_en_parte' => 'Compara precio, calidad y atención con tres competidores y elige en qué quieres destacar.',
                'sugerencia_no' => 'Visita a tres competidores como cliente y anota qué hacen bien y qué echas en falta.',
            ],
            [
                'texto' => '¿Planeas vender también por internet o redes sociales?',
                'activa' => false,
                'obligatoria' => false,
                'sugerencia_si' => 'Empieza por un solo canal, el que más usen tus clientes, y atiéndelo bien.',
                'sugerencia_en_parte' => 'Prueba durante un mes con pocos productos y mide cuántas consultas terminan en venta.',
                'sugerencia_no' => 'Al menos publica tu horario, ubicación y contacto para que puedan encontrarte.',
            ],
        ];

        foreach ($preguntas as $pregunta) {
            Pregunta::create($pregunta);
        }
    }
}
