<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    /**
     * Seguro: RefreshDatabase borra todas las tablas. Esta comprobación corre antes
     * y detiene la prueba si no apunta a la base de pruebas.
     */
    protected function refreshApplication(): void
    {
        parent::refreshApplication();

        $base = $this->app['db']->connection()->getDatabaseName();

        if ($base !== 'encuesta_test') {
            throw new RuntimeException("Las pruebas solo pueden usar encuesta_test, no «{$base}».");
        }
    }
}
