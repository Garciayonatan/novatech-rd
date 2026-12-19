import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ClienteLogin() {
  const { login, registrar } = useAuth()
  const navigate = useNavigate()
  const [modo, setModo] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setCargando(true)
    let err
    if (modo === 'login') {
      err = await login(email.trim(), password)
    } else {
      err = await registrar(email.trim(), password, nombre.trim(), telefono.trim())
    }
    setCargando(false)
    if (err) {
      setError(err.message || 'Ocurrió un error. Intenta de nuevo.')
      return
    }
    navigate('/mi-cuenta')
  }

  return (
    <div className="cliente-login">
      <h2>{modo === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</h2>
      <form onSubmit={handleSubmit}>
        {modo === 'registro' && (
          <>
            <input placeholder="Nombre completo" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            <input placeholder="Teléfono" value={telefono} onChange={(e) => setTelefono(e.target.value)} required />
          </>
        )}
        <input type="email" placeholder="Correo electrónico" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={cargando}>{cargando ? 'Procesando...' : modo === 'login' ? 'Entrar' : 'Registrarme'}</button>
      </form>
      <p className="switch">
        {modo === 'login' ? (
          <>No tienes cuenta? <button type="button" onClick={() => setModo('registro')}>Regístrate</button></>
        ) : (
          <>Ya tienes cuenta? <button type="button" onClick={() => setModo('login')}>Inicia sesión</button></>
        )}
      </p>
      <p className="nota"><Link to="/">Volver a la tienda</Link></p>
    </div>
  )
}
