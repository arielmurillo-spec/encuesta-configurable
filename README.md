# Encuesta configurable

[![CI](https://github.com/arielmurillo-spec/encuesta-configurable/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/arielmurillo-spec/encuesta-configurable/actions/workflows/ci.yml)

Encuesta para personas que quieren abrir un negocio. Quien responde recibe un consejo con cada respuesta, y el administrador decide qué preguntas se muestran.

- **Encuesta pública (`/encuesta`):** muestra las preguntas activas, señala las obligatorias y da una sugerencia al elegir Sí, En parte o No.
- **Panel de administración (`/admin`):** permite crear, editar, activar y desactivar preguntas, y marcarlas como obligatorias.

Está hecha con Laravel 12, React, Vite, TypeScript y MariaDB 11.4.

## Requisitos

- Windows con PowerShell
- [Docker Desktop](https://www.docker.com/products/docker-desktop/), abierto y en marcha
- [Node.js](https://nodejs.org/) 22.12 o posterior
- Los puertos 8000 y 5173 libres

No hace falta instalar PHP, Composer ni MariaDB: funcionan dentro de Docker.

## Levantar el proyecto

Abre PowerShell en la carpeta del proyecto y ejecuta:

```powershell
powershell -ExecutionPolicy Bypass -File .\preparar.ps1
```

El script crea los archivos `.env`, construye los contenedores, instala las dependencias, prepara la base de datos con preguntas de ejemplo y abre el servidor de las pantallas. La primera vez tarda varios minutos, porque descarga las imágenes de Docker.

Cuando aparezca `Pantallas en http://localhost:5173`, abre:

| Página | Dirección |
|---|---|
| Encuesta | http://localhost:5173/encuesta |
| Administración | http://localhost:5173/admin |

Cuenta de demostración:

- **Correo:** `admin@encuesta.test`
- **Contraseña:** `demo-encuesta-2026`

Es solo para uso local. Si publicas el proyecto, cambia todas las claves de `.env` y `backend/.env` antes de levantarlo por primera vez.

### Detener y volver a empezar

Pulsa `Ctrl+C` para detener las pantallas. Después, detén los contenedores:

```powershell
docker compose stop
```

Los datos se conservan. Para volver a levantar todo, ejecuta otra vez `preparar.ps1`: se puede repetir sin perder datos.

### Dónde se guardan los datos

Las preguntas y respuestas no están dentro del contenedor de MariaDB, sino en un volumen de Docker llamado `datos_db`. El contenedor se puede detener, borrar o volver a crear, y al arrancar usa otra vez el mismo volumen.

| Comando | Contenedores | Datos |
|---|---|---|
| `docker compose stop` | Se detienen | Se conservan |
| `docker compose up -d` | Se crean o se inician | Se conservan |
| `docker compose down` | Se borran | Se conservan |
| `docker compose down -v` | Se borran | **Se borran** |

La opción `-v` es la que elimina los volúmenes del proyecto, y no se puede deshacer. Un volumen tampoco es una copia de seguridad: si los datos importan, haz copias aparte.

## Ejecutar las pruebas

Con el proyecto levantado, en otra ventana de PowerShell:

```powershell
docker compose exec api php artisan test
```

Deben pasar las 20 pruebas. Usan una base separada, `encuesta_test`, y se detienen si apuntan a otra, así que no tocan tus datos.

Para comprobar los tipos y la compilación del frontend:

```powershell
cd frontend
npm.cmd run build
npm.cmd run lint
```

## Integración y entrega continua (CI/CD)

### Integración continua

En cada push y pull request hacia `main`, GitHub Actions ejecuta [ci.yml](.github/workflows/ci.yml) con dos jobs en paralelo:

- **Backend:** levanta MariaDB 11.4 con la base `encuesta_test`, prepara PHP 8.4 y ejecuta `php artisan test`.
- **Frontend:** prepara Node.js 22, instala las dependencias con `npm ci` y ejecuta `npm run lint` y `npm run build`.

La insignia del principio muestra el resultado más reciente en `main`.

### Despliegue en producción

El despliegue no está automatizado. Con la integración continua en verde, estos serían los pasos:

1. **Construir los artefactos.** Compilar el frontend con `npm ci` y `npm run build`, que genera `frontend/dist`, y crear una imagen de la API con el código incluido y las dependencias de `composer install --no-dev --optimize-autoloader`. La imagen de `docker/api` es solo para desarrollo: usa `php artisan serve`, así que en producción hace falta un servidor como Nginx con PHP-FPM.
2. **Configurar las variables de entorno.** Guardar `APP_KEY`, las claves de la base de datos y `ADMIN_PASSWORD` en el gestor de secretos del servidor o de GitHub, nunca en el repositorio. Usar `APP_ENV=production`, `APP_DEBUG=false` y claves distintas de las de ejemplo.
3. **Actualizar la base de datos.** Hacer una copia de seguridad y aplicar las migraciones. `--force` es necesario porque Laravel pide confirmación en producción:

   ```powershell
   php artisan migrate --force
   ```

   Solo la primera vez, crear la cuenta de administración con `ADMIN_EMAIL` y `ADMIN_PASSWORD`:

   ```powershell
   php artisan db:seed --class=AdminSeeder --force
   ```

4. **Publicar y comprobar.** Servir `frontend/dist` y la API en el mismo dominio, con HTTPS: las rutas `/api` van a Laravel y las demás, a `index.html`. Después, verificar que `/up` responde y que la encuesta carga.

## Estructura

```text
backend/             API en Laravel
  app/Http/          Controladores y validación
  database/          Tablas y datos iniciales
  tests/Feature/     Pruebas automáticas
frontend/src/        Pantallas en React
  paginas/           Encuesta, inicio de sesión y administración
  componentes/       Piezas compartidas
  estilos.css        Variables de diseño y estilos
.github/workflows/   Integración continua
docker/              Imagen de la API y base de pruebas
docker-compose.yml   Base de datos y API
preparar.ps1         Prepara y levanta todo
```

La descripción completa está en [ESPECIFICACION.md](ESPECIFICACION.md) y las decisiones tomadas, en [PLAN.md](PLAN.md).

## API

| Ruta | Acceso | Función |
|---|---|---|
| `GET /api/preguntas` | Público | Preguntas activas con sus sugerencias |
| `POST /api/envios` | Público | Enviar las respuestas |
| `POST /api/login` | Público | Iniciar sesión |
| `POST /api/logout` | Administrador | Cerrar sesión |
| `GET /api/admin/preguntas` | Administrador | Todas las preguntas |
| `POST /api/admin/preguntas` | Administrador | Crear una pregunta |
| `PUT /api/admin/preguntas/{id}` | Administrador | Editar una pregunta |

Cada envío se guarda completo o no se guarda. El servidor lo rechaza si falta una respuesta obligatoria o si incluye una pregunta inactiva.

Las preguntas no se borran, solo se desactivan. Cada respuesta guarda el texto de la pregunta tal como se leyó, aunque después se edite.

## Problemas frecuentes

**Un paso de Docker falla nada más empezar**
Abre Docker Desktop, espera a que indique que está en marcha y repite `preparar.ps1`.

**`Port 5173 is already in use` o el puerto 8000 está ocupado**
El proyecto ya está levantado en otra ventana, u otro programa usa ese puerto. Ciérralo y repite.

**La página abre, pero dice que el servidor no pudo completar la operación**
Comprueba que `db` y `api` aparezcan como `healthy`, y revisa los mensajes de la API:

```powershell
docker compose ps
docker compose logs api --tail 50
```

**`Demasiados intentos` al iniciar sesión**
Se permiten cinco intentos por minuto. Espera un minuto.

**Cambié `ADMIN_PASSWORD` y sigue valiendo la anterior**
Ese valor solo se usa al crear la cuenta. Para cambiar la contraseña de una cuenta que ya existe:

```powershell
docker compose exec api php artisan tinker --execute="App\Models\User::first()->update(['password' => 'nueva-clave']);"
```

**`Access denied` después de cambiar las claves de `.env`**
MariaDB solo lee esas claves al crear la base. Recupera los valores anteriores o empieza de cero.

**Quiero empezar de cero**
Este comando **borra todas las preguntas y respuestas**. Después, ejecuta `preparar.ps1`:

```powershell
docker compose down -v
```

**La carpeta `backend/vendor` está vacía**
Es normal: las dependencias de Laravel están dentro de Docker para que todo vaya más rápido.
