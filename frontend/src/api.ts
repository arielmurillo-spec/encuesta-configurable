import type { DatosPregunta, Errores, Pregunta, PreguntaPublica, Valor } from './tipos.ts'

const CLAVE_TOKEN = 'token'

/** Se emite cuando el servidor deja de aceptar la sesión. */
export const SESION_TERMINADA = 'sesion-terminada'

export class ErrorApi extends Error {
  estado: number
  errores: Errores

  constructor(mensaje: string, estado = 0, errores: Errores = {}) {
    super(mensaje)
    this.estado = estado
    this.errores = errores
  }
}

async function pedir<T>(metodo: string, ruta: string, cuerpo?: unknown): Promise<T> {
  const token = sessionStorage.getItem(CLAVE_TOKEN)
  const cabeceras: Record<string, string> = { Accept: 'application/json' }
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json'
  if (token) cabeceras.Authorization = `Bearer ${token}`

  let respuesta: Response
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    })
  } catch {
    throw new ErrorApi('No hay conexión con el servidor. Revisa tu red e inténtalo de nuevo.')
  }

  if (respuesta.status === 204) return undefined as T

  const datos = await respuesta.json().catch(() => null)
  if (respuesta.ok && datos !== null) return datos as T

  if (respuesta.status === 401 && token) {
    sessionStorage.removeItem(CLAVE_TOKEN)
    window.dispatchEvent(new Event(SESION_TERMINADA))
  }
  throw new ErrorApi(mensajeDeError(respuesta.status, datos), respuesta.status, datos?.errors)
}

function mensajeDeError(estado: number, datos: { message?: string } | null): string {
  if (estado === 422) return 'Revisa los campos marcados.'
  if (estado === 429) return 'Demasiados intentos. Espera un minuto y vuelve a probar.'
  if (estado === 401 && datos?.message) return datos.message
  return 'El servidor no pudo completar la operación. Inténtalo de nuevo en un momento.'
}

/** Texto para mostrar ante cualquier error, venga o no de la API. */
export function textoDeError(error: unknown): string {
  return error instanceof ErrorApi ? error.message : 'Ocurrió un error inesperado.'
}

export const haySesion = () => sessionStorage.getItem(CLAVE_TOKEN) !== null

export async function iniciarSesion(email: string, password: string): Promise<void> {
  const { token } = await pedir<{ token: string }>('POST', '/login', { email, password })
  sessionStorage.setItem(CLAVE_TOKEN, token)
}

export async function cerrarSesion(): Promise<void> {
  try {
    await pedir('POST', '/logout')
  } finally {
    sessionStorage.removeItem(CLAVE_TOKEN)
  }
}

export const listarPreguntas = () => pedir<Pregunta[]>('GET', '/admin/preguntas')

export const crearPregunta = (datos: DatosPregunta) =>
  pedir<Pregunta>('POST', '/admin/preguntas', datos)

export const editarPregunta = (id: number, datos: Partial<DatosPregunta>) =>
  pedir<Pregunta>('PUT', `/admin/preguntas/${id}`, datos)

export const listarPreguntasActivas = () => pedir<PreguntaPublica[]>('GET', '/preguntas')

export const enviarRespuestas = (respuestas: { pregunta_id: number; valor: Valor }[]) =>
  pedir<{ id: number }>('POST', '/envios', { respuestas })
