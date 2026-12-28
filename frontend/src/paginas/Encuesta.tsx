import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { ErrorApi, enviarRespuestas, listarPreguntasActivas, textoDeError } from '../api.ts'
import Aviso from '../componentes/Aviso.tsx'
import PreguntaEncuesta from '../componentes/PreguntaEncuesta.tsx'
import type { Errores, PreguntaPublica, Respuestas, Valor } from '../tipos.ts'

export default function Encuesta() {
  const [preguntas, setPreguntas] = useState<PreguntaPublica[] | null>(null)
  const [respuestas, setRespuestas] = useState<Respuestas>({})
  const [errorCarga, setErrorCarga] = useState('')
  const [enviada, setEnviada] = useState(false)

  const cargar = useCallback(
    () =>
      listarPreguntasActivas().then(
        (lista) => {
          setPreguntas(lista)
          setErrorCarga('')
        },
        (error: unknown) => setErrorCarga(textoDeError(error)),
      ),
    [],
  )

  useEffect(() => {
    void cargar()
  }, [cargar])

  return (
    <>
      <header className="cabecera">
        <div className="contenedor">
          <h1>¿Tu negocio está listo para abrir?</h1>
          <p>Responde y recibe un consejo en cada pregunta.</p>
        </div>
      </header>
      <main className="contenedor seccion pila">
        {errorCarga ? (
          <>
            <Aviso aviso={{ tipo: 'error', texto: errorCarga }} />
            <div>
              <button className="boton" type="button" onClick={cargar}>
                Reintentar
              </button>
            </div>
          </>
        ) : !preguntas ? (
          <p role="status">Cargando preguntas…</p>
        ) : enviada ? (
          <Gracias preguntas={preguntas} respuestas={respuestas} />
        ) : preguntas.length === 0 ? (
          <p>La encuesta no tiene preguntas por ahora. Vuelve a visitarla más adelante.</p>
        ) : (
          <Formulario
            preguntas={preguntas}
            respuestas={respuestas}
            alResponder={(id, valor) => setRespuestas((previas) => ({ ...previas, [id]: valor }))}
            alActualizar={setPreguntas}
            alEnviar={() => setEnviada(true)}
          />
        )}
      </main>
    </>
  )
}

interface PropsFormulario {
  preguntas: PreguntaPublica[]
  respuestas: Respuestas
  alResponder: (id: number, valor: Valor) => void
  alActualizar: (preguntas: PreguntaPublica[]) => void
  alEnviar: () => void
}

function Formulario({ preguntas, respuestas, alResponder, alActualizar, alEnviar }: PropsFormulario) {
  const [errores, setErrores] = useState<Errores>({})
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)
  const formulario = useRef<HTMLFormElement>(null)
  const debeEnfocar = useRef(false)
  const respondidas = preguntas.filter(({ id }) => respuestas[id]).length

  // Tras un rechazo, lleva a la primera pregunta con error.
  useEffect(() => {
    if (!debeEnfocar.current) return
    debeEnfocar.current = false
    formulario.current?.querySelector<HTMLInputElement>('.pregunta--error input')?.focus()
  }, [errores])

  function responder(id: number, valor: Valor) {
    alResponder(id, valor)
    const { [`preguntas.${id}`]: _resuelto, ...pendientes } = errores
    setErrores(pendientes)
    // El aviso general se retira al corregir la última pregunta marcada.
    if (Object.keys(pendientes).length === 0) setMensaje('')
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    setEnviando(true)
    setMensaje('')
    try {
      // Solo las preguntas visibles: una respondida pudo desactivarse después.
      await enviarRespuestas(
        preguntas.flatMap(({ id }) => (respuestas[id] ? [{ pregunta_id: id, valor: respuestas[id] }] : [])),
      )
      alEnviar()
    } catch (error) {
      await mostrarError(error)
      setEnviando(false)
    }
  }

  async function mostrarError(error: unknown) {
    if (!(error instanceof ErrorApi) || error.estado !== 422) {
      setMensaje(textoDeError(error))
      return
    }

    // El administrador pudo cambiar las preguntas mientras se respondía:
    // se actualiza la lista sin perder lo ya respondido.
    const actuales = await listarPreguntasActivas().catch(() => preguntas)
    const ids = (lista: PreguntaPublica[]) => lista.map((p) => p.id).join()
    const cambio = ids(actuales) !== ids(preguntas)

    alActualizar(actuales)
    debeEnfocar.current = true
    setErrores(error.errores)
    setMensaje(
      cambio
        ? 'La encuesta cambió mientras respondías. Revisa las preguntas y vuelve a enviarla.'
        : (error.errores.respuestas?.[0] ?? 'No se envió la encuesta. Revisa las preguntas marcadas.'),
    )
  }

  return (
    <form className="formulario-encuesta" ref={formulario} onSubmit={enviar} noValidate>
      {preguntas.some((p) => p.obligatoria) && (
        <p>
          Para enviar la encuesta, responde las preguntas con la etiqueta{' '}
          <span className="etiqueta">Obligatoria</span>
        </p>
      )}
      <p className="progreso">
        Respondidas {respondidas} de {preguntas.length}
      </p>
      {preguntas.map((pregunta) => (
        <PreguntaEncuesta
          key={pregunta.id}
          pregunta={pregunta}
          valor={respuestas[pregunta.id]}
          error={errores[`preguntas.${pregunta.id}`]?.[0]}
          alResponder={(valor) => responder(pregunta.id, valor)}
        />
      ))}
      <div className="pila">
        <Aviso aviso={mensaje ? { tipo: 'error', texto: mensaje } : null} />
        <div>
          <button className="boton" type="submit" disabled={enviando}>
            {enviando ? 'Enviando…' : 'Enviar encuesta'}
          </button>
        </div>
      </div>
    </form>
  )
}

/** Confirmación. Repite los consejos para que no se pierdan al enviar. */
function Gracias({ preguntas, respuestas }: { preguntas: PreguntaPublica[]; respuestas: Respuestas }) {
  const titulo = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    titulo.current?.focus()
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      <p className="aviso aviso--exito">Encuesta enviada. Gracias por responder.</p>
      <h2 ref={titulo} tabIndex={-1}>
        Tus consejos para empezar
      </h2>
      <ul className="lista-preguntas pila">
        {preguntas.map((pregunta) => {
          const valor = respuestas[pregunta.id]
          return (
            valor && (
              <li className="pila" key={pregunta.id}>
                <h3>{pregunta.texto}</h3>
                <p className="sugerencia">{pregunta.sugerencias[valor]}</p>
              </li>
            )
          )
        })}
      </ul>
    </>
  )
}
