import { useId } from 'react'
import type { PreguntaPublica, Valor } from '../tipos.ts'

const OPCIONES: { valor: Valor; texto: string }[] = [
  { valor: 'si', texto: 'Sí' },
  { valor: 'en_parte', texto: 'En parte' },
  { valor: 'no', texto: 'No' },
]

interface Props {
  pregunta: PreguntaPublica
  valor?: Valor
  error?: string
  alResponder: (valor: Valor) => void
}

export default function PreguntaEncuesta({ pregunta, valor, error, alResponder }: Props) {
  const idError = useId()

  return (
    <fieldset
      className={error ? 'pregunta pregunta--error' : 'pregunta'}
      aria-describedby={error ? idError : undefined}
    >
      <legend>
        {pregunta.texto} {pregunta.obligatoria && <span className="etiqueta">Obligatoria</span>}
      </legend>
      <div className="pila">
        {error && (
          <p className="error-campo" id={idError}>
            {error}
          </p>
        )}
        <div className="opciones">
          {OPCIONES.map((opcion) => (
            <label className="opcion" key={opcion.valor}>
              <input
                type="radio"
                name={`pregunta-${pregunta.id}`}
                value={opcion.valor}
                checked={valor === opcion.valor}
                onChange={() => alResponder(opcion.valor)}
              />
              {opcion.texto}
            </label>
          ))}
        </div>
        {/* Siempre presente para que los lectores de pantalla anuncien la sugerencia */}
        <div className="region-aviso" role="status">
          {valor && <p className="sugerencia">{pregunta.sugerencias[valor]}</p>}
        </div>
      </div>
    </fieldset>
  )
}
