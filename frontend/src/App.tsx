import { Link, Navigate, Route, Routes } from 'react-router-dom'
import Admin from './paginas/Admin.tsx'
import Encuesta from './paginas/Encuesta.tsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/encuesta" replace />} />
      <Route path="/encuesta" element={<Encuesta />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<NoEncontrada />} />
    </Routes>
  )
}

function NoEncontrada() {
  return (
    <main className="contenedor seccion pila">
      <h1>Página no encontrada</h1>
      <p>
        <Link to="/">Volver al inicio</Link>
      </p>
    </main>
  )
}
