# Plan de trabajo: Encuesta configurable

Plan por etapas basado en [ESPECIFICACION.md](ESPECIFICACION.md). Al terminar cada etapa se comprueba el resultado antes de pasar a la siguiente.

**Estado**

- [ ] Etapa 1: Esqueleto y Docker
- [ ] Etapa 2: Backend y datos
- [ ] Etapa 3: Pantallas y diseño
- [ ] Etapa 4: Pruebas

## Decisiones

- **Respuestas:** todas las preguntas se responden con **Sí / En parte / No**.
- **Sugerencias:** se añaden a `preguntas` las columnas `sugerencia_si`, `sugerencia_en_parte` y `sugerencia_no`, editables desde el panel. Si alguna queda vacía, se muestra un consejo general. Es una ampliación de la tabla descrita en la especificación.
- **PHP y Composer** se usan dentro de Docker; no se instalan en Windows.
- **Frontend:** se ejecuta en Windows con `npm run dev`. Docker levanta solo la base de datos y la API.
- **Acceso del administrador:** tokens de Laravel Sanctum.
- **Preguntas:** no se borran, solo se desactivan, para conservar el historial.
- **Preguntas inactivas:** un envío que incluya una se rechaza completo.

## Etapa 1: Esqueleto y Docker

### Archivos

- `docker-compose.yml`: servicios `db` (MariaDB 11.4) y `api` (Laravel, puerto 8000)
- `docker/api/Dockerfile`: PHP con Composer y el conector de MariaDB
- `backend/`: Laravel 12, generado
- `frontend/`: React + Vite + TypeScript, generado, con `/api` redirigido a Laravel
- `preparar.ps1`: prepara `.env`, contenedores, dependencias y migraciones
- `.gitignore` y `.env.example`

### Comandos

```powershell
docker compose build api
docker compose run --rm --no-deps api composer create-project laravel/laravel backend "12.*"
npm create vite@latest frontend -- --template react-ts
.\preparar.ps1
```

El segundo comando puede variar según cómo quede montada la carpeta.

### Comprobación

- [ ] `docker compose ps` muestra `db` y `api` activos.
- [ ] `http://localhost:8000/up` responde correctamente.
- [ ] `http://localhost:5173` muestra la página inicial de React (con `npm run dev` en `frontend/`).
- [ ] `docker compose exec api php artisan migrate:status` lista las migraciones, lo que confirma la conexión con MariaDB.

## Etapa 2: Backend y datos

### Archivos en `backend/`

- Migraciones de `preguntas`, `envios` y `respuestas`
- Modelos `Pregunta`, `Envio` y `Respuesta`
- Controladores `SesionController`, `PreguntaController` y `EncuestaController`
- Clases de validación para preguntas y envíos
- `routes/api.php`
- Seeders con un administrador (credenciales desde `.env`) y preguntas de ejemplo

### Rutas

| Ruta | Acceso | Función |
|---|---|---|
| `POST /api/login` | Público | Iniciar sesión |
| `POST /api/logout` | Administrador | Cerrar sesión |
| `GET /api/admin/preguntas` | Administrador | Listar todas las preguntas |
| `POST /api/admin/preguntas` | Administrador | Crear una pregunta |
| `PUT /api/admin/preguntas/{id}` | Administrador | Editar, activar o desactivar, marcar obligatoria |
| `GET /api/encuesta` | Público | Listar las preguntas activas |
| `POST /api/encuesta/envios` | Público | Enviar respuestas, dentro de una transacción |

### Comandos

```powershell
docker compose exec api php artisan install:api
docker compose exec api php artisan make:model Pregunta -m   # igual para Envio y Respuesta
docker compose exec api php artisan migrate --seed
docker compose exec api php artisan route:list --path=api
```

### Comprobación

- [ ] `GET /api/encuesta` devuelve solo las preguntas activas.
- [ ] Crear una pregunta sin iniciar sesión devuelve **401**.
- [ ] Un envío válido devuelve **201** y aparece en `envios` y `respuestas`.
- [ ] Un envío sin una respuesta obligatoria devuelve **422**, y el número de filas no cambia en ninguna de las dos tablas.

## Etapa 3: Pantallas y diseño

### Archivos en `frontend/src/`

- `App.tsx`: rutas `/encuesta` y `/admin`
- `api.ts` y `tipos.ts`: llamadas a la API y tipos
- `paginas/Encuesta.tsx`, `paginas/Login.tsx` y `paginas/Admin.tsx`
- `componentes/PreguntaEncuesta.tsx` y `componentes/FormularioPregunta.tsx`
- `estilos.css`: variables de color, tipografía, espaciado y bordes

### Comandos

```powershell
cd frontend
npm install react-router-dom
npm run dev
npm run build   # comprueba también los tipos
```

### Comprobación

- [ ] En `/admin` se puede iniciar sesión, crear una pregunta y marcarla como obligatoria.
- [ ] En `/encuesta` aparece como obligatoria y al responder sale la sugerencia.
- [ ] Al enviar sin responderla se ve un error claro junto a la pregunta.
- [ ] Al desactivarla y recargar `/encuesta`, ya no aparece.
- [ ] Con un ancho de 375 px (F12) no hay desplazamiento horizontal.
- [ ] La encuesta se puede completar solo con el teclado, y Lighthouse no señala problemas de contraste ni de etiquetas.

## Etapa 4: Pruebas

### Archivos

- `backend/tests/Feature/EnvioEncuestaTest.php`: envío válido, obligatoria ausente sin registros parciales, pregunta inactiva
- `backend/tests/Feature/AdminPreguntasTest.php`: login, acceso denegado sin sesión, crear y editar, historial conservado al desactivar
- `backend/database/factories/PreguntaFactory.php`
- `backend/phpunit.xml`: base separada `encuesta_test`, para que las pruebas nunca borren los datos de desarrollo
- `docker/db/`: script que crea esa base
- `README.md`: instalación, uso, pruebas y problemas frecuentes

### Comandos

```powershell
docker compose exec api php artisan test
cd frontend; npm run build
```

### Comprobación

- [ ] Todas las pruebas salen en verde y los datos de desarrollo siguen intactos.
- [ ] Al quitar temporalmente la validación de obligatorias, su prueba falla; después se restaura.
- [ ] El proyecto se puede clonar en otra carpeta y levantar siguiendo solo el README, con el entorno original detenido para liberar los puertos.
