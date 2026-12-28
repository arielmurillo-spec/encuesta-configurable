export interface DatosAviso {
  tipo: 'exito' | 'error'
  texto: string
}

/** La región existe siempre, aunque esté vacía, para que los lectores de pantalla anuncien los cambios. */
export default function Aviso({ aviso }: { aviso: DatosAviso | null }) {
  return (
    <div className="region-aviso" role="status">
      {aviso && <p className={`aviso aviso--${aviso.tipo}`}>{aviso.texto}</p>}
    </div>
  )
}
