import { useState } from 'react'
import { editarPregunta, textoDeError } from '../api.ts'
import type { DatosPregunta, Pregunta } from '../tipos.ts'
import Aviso, { type DatosAviso } from './Aviso.tsx'
import FormularioPregunta from './FormularioPregunta.tsx'

interface Props {
  pregunta: Pregunta
  alCambiar: (pregunta: Pregunta) => void
}

/** Una pregunta de la lista. El aviso sale aquí mismo, donde se hizo el cambio. */
export default function PreguntaAdmin({ pregunta, alCambiar }: Props) {
  const [editando, setEditando] = useState(false)
  const [seEdito, setSeEdito] = useState(false)
  const [ocupada, setOcupada] = useState(false)
  const [aviso, setAviso] = useState<DatosAviso | null>(null)
  const idTexto = `pregunta-${pregunta.id}`

  function cerrarFormulario() {
    setSeEdito(true)
    setEditando(false)
  }

  async function guardar(datos: DatosPregunta) {
    alCambiar(await editarPregunta(pregunta.id, datos))
    setAviso({ tipo: 'exito', texto: 'Cambios guardados.' })
    cerrarFormulario()
  }

  async function alternarActiva() {
    setOcupada(true)
    setAviso(null)
    try {
      const nueva = await editarPregunta(pregunta.id, { activa: !pregunta.activa })
      alCambiar(nueva)
      setAviso({
        tipo: 'exito',
        texto: nueva.activa
          ? 'Pregunta activada: ya aparece en la encuesta.'
          : 'Pregunta desactivada: ya no aparece en la encuesta. Sus respuestas se conservan.',
      })
    } catch (error) {
      setAviso({ tipo: 'error', texto: textoDeError(error) })
    } finally {
      setOcupada(false)
    }
  }

  return (
    <li className="pregunta-admin pila">
      {editando ? (
        <FormularioPregunta
          titulo="Editar pregunta"
          pregunta={pregunta}
          alGuardar={guardar}
          alCancelar={cerrarFormulario}
        />
      ) : (
        <>
          <h2 id={idTexto}>{pregunta.texto}</h2>
          <div className="fila">
            <span className={pregunta.activa ? 'etiqueta etiqueta--activa' : 'etiqueta'}>
              {pregunta.activa ? 'Activa' : 'Inactiva'}
            </span>
            <span className="etiqueta">{pregunta.obligatoria ? 'Obligatoria' : 'Opcional'}</span>
          </div>
          <div className="fila">
            <button
              className="boton boton--secundario"
              type="button"
              aria-describedby={idTexto}
              // Al cerrar el formulario, el foco vuelve a este botón.
              autoFocus={seEdito}
              onClick={() => {
                setAviso(null)
                setEditando(true)
              }}
            >
              Editar
            </button>
            <button
              className="boton boton--secundario"
              type="button"
              aria-describedby={idTexto}
              disabled={ocupada}
              onClick={alternarActiva}
            >
              {pregunta.activa ? 'Desactivar' : 'Activar'}
            </button>
          </div>
        </>
      )}
      <Aviso aviso={aviso} />
    </li>
  )
}
