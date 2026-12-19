import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function AdminLogin() {
  const { loginDueno } = useAuth()
  const navigate = useNavigate()
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    const err = await loginDueno(clave)
    setCargando(false)
    if (err) {
      setError(err)
      return
    }
    navigate('/admin')
  }

  return (
    <div className="admin-login">
      <h2>Acceso del dueño</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="Contraseña del dueño"
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          required
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={cargando}>
          {cargando ? 'Verificando...' : 'Entrar'}
        </button>
      </form>
      <p className="nota">Solo personal autorizado de NovaTech RD.</p>
    </div>
  )
}
