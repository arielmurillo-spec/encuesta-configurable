# Prepara y levanta todo el entorno. Se puede ejecutar las veces que haga falta.
#   .\preparar.ps1               base de datos, API y pantallas
#   .\preparar.ps1 -SinFrontend  solo base de datos y API
param([switch]$SinFrontend)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

function Invoke-Paso([string]$Mensaje, [scriptblock]$Accion) {
    Write-Host "`n== $Mensaje" -ForegroundColor Cyan
    & $Accion
    if ($LASTEXITCODE -ne 0) { throw "Fallo el paso: $Mensaje" }
}

foreach ($programa in 'docker', 'npm.cmd') {
    if (-not (Get-Command $programa -ErrorAction SilentlyContinue)) {
        throw "No se encontro '$programa'. Instala Docker Desktop y Node.js."
    }
}

foreach ($carpeta in '.', 'backend') {
    if (-not (Test-Path "$carpeta\.env")) {
        Copy-Item "$carpeta\.env.example" "$carpeta\.env"
        Write-Host "Creado $carpeta\.env"
    }
}

Invoke-Paso 'Construyendo la imagen de la API' { docker compose build api }
Invoke-Paso 'Instalando dependencias de Laravel' {
    docker compose run --rm --no-deps -T api composer install --no-interaction --no-progress
}
if (-not (Select-String -Path 'backend\.env' -Pattern '^APP_KEY=.+' -Quiet)) {
    Invoke-Paso 'Generando la clave de Laravel' {
        docker compose run --rm --no-deps -T api php artisan key:generate
    }
}
Invoke-Paso 'Levantando la base de datos y la API' { docker compose up -d --wait }
Invoke-Paso 'Creando la base de pruebas' { docker compose exec -T db sh /docker-entrypoint-initdb.d/crear-base-pruebas.sh }
Invoke-Paso 'Aplicando migraciones y datos iniciales' { docker compose exec -T api php artisan migrate --seed --force }

Write-Host "`nAPI lista en http://localhost:8000" -ForegroundColor Green
if ($SinFrontend) { return }

Set-Location frontend
Invoke-Paso 'Instalando dependencias del frontend' { npm.cmd install --no-fund }
Write-Host "`nPantallas en http://localhost:5173 (Ctrl+C para detenerlas)" -ForegroundColor Green
npm.cmd run dev
