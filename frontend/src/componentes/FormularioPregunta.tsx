import { useState, type FormEvent } from 'react'
import { ErrorApi, textoDeError } from '../api.ts'
import type { DatosPregunta, Errores, Pregunta } from '../tipos.ts'
import Aviso from './Aviso.tsx'
import Campo from './Campo.tsx'

interface Props {
  titulo: string
  pregunta?: Pregunta
  /** Guarda en el servidor. Si falla, el formulario muestra el error y conserva lo escrito. */
  alGuardar: (datos: DatosPregunta) => Promise<void>
  alCancelar: () => void
}

export default function FormularioPregunta({ titulo, pregunta, alGuardar, alCancelar }: Props) {
  const [datos, setDatos] = useState({
    texto: pregunta?.texto ?? '',
    activa: pregunta?.activa ?? true,
    obligatoria: pregunta?.obligatoria ?? false,
    sugerencia_si: pregunta?.sugerencia_si ?? '',
    sugerencia_en_parte: pregunta?.sugerencia_en_parte ?? '',
    sugerencia_no: pregunta?.sugerencia_no ?? '',
  })
  const [errores, setErrores] = useState<Errores>({})
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cambiar = (cambio: Partial<typeof datos>) => setDatos((previos) => ({ ...previos, ...cambio }))

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    setGuardando(true)
    setErrores({})
    setMensaje('')
    try {
      await alGuardar(datos)
    } catch (error) {
      setErrores(error instanceof ErrorApi ? error.errores : {})
      setMensaje(textoDeError(error))
      setGuardando(false)
    }
  }

  return (
    <form className="panel pila" onSubmit={enviar} noValidate>
      <h2>{titulo}</h2>
      <Campo
        etiqueta="Texto de la pregunta"
        valor={datos.texto}
        alCambiar={(texto) => cambiar({ texto })}
        errores={errores.texto}
        filas={2}
        maximo={500}
        enfocar
      />
      <div className="fila">
        <label className="casilla">
          <input type="checkbox" checked={datos.activa} onChange={(e) => cambiar({ activa: e.target.checked })} />
          Activa
        </label>
        <label className="casilla">
          <input
            type="checkbox"
            checked={datos.obligatoria}
            onChange={(e) => cambiar({ obligatoria: e.target.checked })}
          />
          Obligatoria
        </label>
      </div>
      <p className="texto-suave">
        La sugerencia aparece al elegir cada respuesta. Si la dejas vacía, se muestra un consejo general.
      </p>
      <Campo
        etiqueta="Sugerencia si responde «Sí»"
        valor={datos.sugerencia_si}
        alCambiar={(sugerencia_si) => cambiar({ sugerencia_si })}
        errores={errores.sugerencia_si}
        filas={2}
        maximo={500}
      />
      <Campo
        etiqueta="Sugerencia si responde «En parte»"
        valor={datos.sugerencia_en_parte}
        alCambiar={(sugerencia_en_parte) => cambiar({ sugerencia_en_parte })}
        errores={errores.sugerencia_en_parte}
        filas={2}
        maximo={500}
      />
      <Campo
        etiqueta="Sugerencia si responde «No»"
        valor={datos.sugerencia_no}
        alCambiar={(sugerencia_no) => cambiar({ sugerencia_no })}
        errores={errores.sugerencia_no}
        filas={2}
        maximo={500}
      />
      <Aviso aviso={mensaje ? { tipo: 'error', texto: mensaje } : null} />
      <div className="fila">
        <button className="boton" type="submit" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar'}
        </button>
        <button className="boton boton--secundario" type="button" onClick={alCancelar} disabled={guardando}>
          Cancelar
        </button>
      </div>
    </form>
  )
}
