export interface Pregunta {
  id: number
  texto: string
  activa: boolean
  obligatoria: boolean
  sugerencia_si: string | null
  sugerencia_en_parte: string | null
  sugerencia_no: string | null
}

export type DatosPregunta = Omit<Pregunta, 'id'>

/** Errores de validación de Laravel: campo → mensajes. */
export type Errores = Record<string, string[]>

export type Valor = 'si' | 'en_parte' | 'no'

/** Pregunta tal como la recibe quien responde: sin datos internos. */
export interface PreguntaPublica {
  id: number
  texto: string
  obligatoria: boolean
  sugerencias: Record<Valor, string>
}

/** Respuesta elegida para cada id de pregunta. */
export type Respuestas = Partial<Record<number, Valor>>
