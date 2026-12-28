import { useCallback, useEffect, useState } from 'react'
import {
  SESION_TERMINADA,
  cerrarSesion,
  crearPregunta,
  haySesion,
  listarPreguntas,
  textoDeError,
} from '../api.ts'
import Aviso, { type DatosAviso } from '../componentes/Aviso.tsx'
import FormularioPregunta from '../componentes/FormularioPregunta.tsx'
import PreguntaAdmin from '../componentes/PreguntaAdmin.tsx'
import type { DatosPregunta, Pregunta } from '../tipos.ts'
import Login from './Login.tsx'

export default function Admin() {
  const [dentro, setDentro] = useState(haySesion)
  const [aviso, setAviso] = useState<DatosAviso | null>(null)

  useEffect(() => {
    const alTerminar = () => {
      setAviso({ tipo: 'error', texto: 'Tu sesión terminó. Vuelve a iniciar sesión.' })
      setDentro(false)
    }
    window.addEventListener(SESION_TERMINADA, alTerminar)
    return () => window.removeEventListener(SESION_TERMINADA, alTerminar)
  }, [])

  if (!dentro) return <Login avisoInicial={aviso} alEntrar={() => setDentro(true)} />

  async function salir() {
    // Aunque falle el servidor, este navegador ya olvidó la sesión.
    await cerrarSesion().catch(() => undefined)
    setAviso({ tipo: 'exito', texto: 'Cerraste la sesión.' })
    setDentro(false)
  }

  return <Panel alSalir={salir} />
}

function Panel({ alSalir }: { alSalir: () => void }) {
  const [preguntas, setPreguntas] = useState<Pregunta[] | null>(null)
  const [errorCarga, setErrorCarga] = useState('')
  const [creando, setCreando] = useState(false)
  const [seCreo, setSeCreo] = useState(false)
  const [aviso, setAviso] = useState<DatosAviso | null>(null)

  const cargar = useCallback(
    () =>
      listarPreguntas().then(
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

  function cerrarFormulario() {
    setSeCreo(true)
    setCreando(false)
  }

  async function crear(datos: DatosPregunta) {
    const nueva = await crearPregunta(datos)
    setPreguntas((previas) => [...(previas ?? []), nueva])
    setAviso({ tipo: 'exito', texto: 'Pregunta creada. La encontrarás al final de la lista.' })
    cerrarFormulario()
  }

  const reemplazar = (cambiada: Pregunta) =>
    setPreguntas((previas) => previas?.map((p) => (p.id === cambiada.id ? cambiada : p)) ?? null)

  return (
    <>
      <header className="cabecera">
        <div className="contenedor fila fila--separada">
          <h1>Preguntas de la encuesta</h1>
          <button className="boton boton--secundario" type="button" onClick={alSalir}>
            Cerrar sesión
          </button>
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
        ) : (
          <>
            {creando ? (
              <FormularioPregunta titulo="Nueva pregunta" alGuardar={crear} alCancelar={cerrarFormulario} />
            ) : (
              <div className="fila fila--separada">
                <p className="texto-suave">
                  {preguntas.filter((p) => p.activa).length} activas de {preguntas.length}
                </p>
                <button
                  className="boton"
                  type="button"
                  autoFocus={seCreo}
                  onClick={() => {
                    setAviso(null)
                    setCreando(true)
                  }}
                >
                  Nueva pregunta
                </button>
              </div>
            )}
            <Aviso aviso={aviso} />
            {preguntas.length === 0 ? (
              <p>Aún no hay preguntas. Crea la primera para empezar la encuesta.</p>
            ) : (
              <ul className="lista-preguntas">
                {preguntas.map((pregunta) => (
                  <PreguntaAdmin key={pregunta.id} pregunta={pregunta} alCambiar={reemplazar} />
                ))}
              </ul>
            )}
          </>
        )}
      </main>
    </>
  )
}
