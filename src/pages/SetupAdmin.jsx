import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'

export default function SetupAdmin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [cargando, setCargando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setOk('')
    setCargando(true)

    // 1. Verificar si ya existe administrador
    const { data: admins, error: errAdmin } = await supabase
      .from('administradores')
      .select('id')
      .limit(1)

    if (errAdmin) {
      setCargando(false)
      setError('Error de permisos en Supabase: ' + errAdmin.message)
      return
    }

    if (admins && admins.length > 0) {
      setCargando(false)
      setError('Ya existe un administrador. Ve a /admin-login.')
      return
    }

    // 2. Crear usuario en Auth
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    })

    if (signUpError) {
      setCargando(false)
      setError('Error al crear usuario: ' + signUpError.message)
      return
    }

    // 3. Insertar en tabla administradores
    if (data.user) {
      const { error: insertError } = await supabase.from('administradores').insert({
        email: email.trim(),
      })
      if (insertError) {
        setCargando(false)
        setError('Error al guardar administrador: ' + insertError.message)
        return
      }
    }

    setCargando(false)
    setOk('Cuenta creada. Redirigiendo al login...')
    setTimeout(() => navigate('/admin-login'), 1500)
  }

  return (
    <div className="admin-login">
      <h2>Crear cuenta del dueño</h2>
      <p className="nota">Solo funciona si aún no existe ningún administrador.</p>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Correo del dueño"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Contraseña (mín. 6 caracteres)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="error">{error}</p>}
        {ok && <p className="ok">{ok}</p>}
        <button type="submit" disabled={cargando}>
          {cargando ? 'Creando...' : 'Crear cuenta del dueño'}
        </button>
      </form>
    </div>
  )
}
