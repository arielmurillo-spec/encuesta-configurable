import { useState, type FormEvent } from 'react'
import { ErrorApi, iniciarSesion, textoDeError } from '../api.ts'
import Aviso, { type DatosAviso } from '../componentes/Aviso.tsx'
import Campo from '../componentes/Campo.tsx'
import type { Errores } from '../tipos.ts'

interface Props {
  avisoInicial: DatosAviso | null
  alEntrar: () => void
}

export default function Login({ avisoInicial, alEntrar }: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [aviso, setAviso] = useState(avisoInicial)
  const [entrando, setEntrando] = useState(false)

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    setEntrando(true)
    setErrores({})
    setAviso(null)
    try {
      await iniciarSesion(email, password)
      alEntrar()
    } catch (error) {
      setErrores(error instanceof ErrorApi ? error.errores : {})
      setAviso({ tipo: 'error', texto: textoDeError(error) })
      setEntrando(false)
    }
  }

  return (
    <>
      <header className="cabecera">
        <div className="contenedor">
          <h1>Administrar la encuesta</h1>
          <p>Inicia sesión para gestionar las preguntas.</p>
        </div>
      </header>
      <main className="contenedor seccion">
        <form className="formulario-corto pila" onSubmit={enviar} noValidate>
          <Campo
            etiqueta="Correo"
            tipo="email"
            autoComplete="username"
            valor={email}
            alCambiar={setEmail}
            errores={errores.email}
          />
          <Campo
            etiqueta="Contraseña"
            tipo="password"
            autoComplete="current-password"
            valor={password}
            alCambiar={setPassword}
            errores={errores.password}
          />
          <Aviso aviso={aviso} />
          <div>
            <button className="boton" type="submit" disabled={entrando}>
              {entrando ? 'Entrando…' : 'Iniciar sesión'}
            </button>
          </div>
        </form>
      </main>
    </>
  )
}
