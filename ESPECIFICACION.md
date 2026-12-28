# Especificación del proyecto: Encuesta configurable

## 1. Aplicación
Encuesta configurable para una sola encuesta, dirigida a personas que quieren abrir un negocio. El administrador gestiona las preguntas y el participante responde recibiendo recomendaciones útiles.

## 2. Tecnologías
- Backend: Laravel 12 (API)
- Frontend: React + Vite + TypeScript (pantallas)
- Base de datos: MariaDB 11.4
- Entorno de desarrollo: Docker Compose

## 3. Estructura
- Carpetas separadas `backend/` y `frontend/`.
- Archivo `docker-compose.yml` en la raíz que levante la base de datos (MariaDB) y la API (Laravel).
- Script `preparar.ps1` para levantar todo el entorno fácilmente en Windows.

## 4. Funciones
- **Panel de administración (`/admin`):**
  - El administrador inicia sesión.
  - Puede crear y editar preguntas con su texto.
  - Puede activar o desactivar preguntas y marcar cuáles son obligatorias.
  - Solo el administrador puede modificar preguntas.
- **Encuesta pública (`/encuesta`):**
  - Muestra únicamente las preguntas activas e indica cuáles son obligatorias.
  - Al seleccionar una respuesta, muestra una sugerencia orientada a alguien que quiere abrir un negocio.
  - Permite enviar la encuesta; si falta una pregunta obligatoria, el servidor rechaza el envío y no guarda registros parciales.

## 5. Datos
- Tablas en MariaDB: `preguntas` (id, texto, activa, obligatoria), `envios` (id, fecha de envío) y `respuestas` (envío, pregunta, texto de la pregunta al responder, valor).
- Cada envío se guarda dentro de una transacción.
- Desactivar una pregunta conserva el historial de respuestas anteriores.

## 6. Diseño
- CSS propio en `frontend/src/estilos.css` usando variables para colores, tipografía, espaciado y bordes.
- Diseño adaptable a dispositivos móviles (celular).
- Accesible: buen contraste de colores y etiquetas claras en los formularios.

## 7. Calidad
- Validación de datos en el servidor (Laravel).
- Pruebas automáticas de funcionalidad (envío válido, falta de respuesta obligatoria, pregunta inactiva).
- Archivo `README.md` con instrucciones claras para levantar y probar el proyecto.

## 8. Forma de trabajo
- Propón un plan por etapas y espera mi aprobación antes de crear o editar archivos.
- Realiza cambios pequeños y verificables en cada paso.