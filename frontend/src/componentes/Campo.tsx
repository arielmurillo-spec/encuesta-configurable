import { useId } from 'react'

interface Props {
  etiqueta: string
  valor: string
  alCambiar: (valor: string) => void
  errores?: string[]
  /** Si se indica, el campo es de varias líneas. */
  filas?: number
  tipo?: 'text' | 'email' | 'password'
  autoComplete?: string
  maximo?: number
  enfocar?: boolean
}

/** Etiqueta, control y su error, enlazados para lectores de pantalla. */
export default function Campo(props: Props) {
  const id = useId()
  const error = props.errores?.[0]
  const comunes = {
    id,
    value: props.valor,
    maxLength: props.maximo,
    autoComplete: props.autoComplete,
    autoFocus: props.enfocar,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
  }

  return (
    <div className="campo">
      <label htmlFor={id}>{props.etiqueta}</label>
      {props.filas ? (
        <textarea {...comunes} rows={props.filas} onChange={(e) => props.alCambiar(e.target.value)} />
      ) : (
        <input {...comunes} type={props.tipo ?? 'text'} onChange={(e) => props.alCambiar(e.target.value)} />
      )}
      {error && (
        <p className="error-campo" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}
