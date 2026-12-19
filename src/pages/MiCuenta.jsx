import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { supabase } from '../lib/supabaseClient.js'

export default function MiCuenta() {
  const { session, perfil, cargando, logout } = useAuth()
  const navigate = useNavigate()
  const [pedidos, setPedidos] = useState([])
  const [editando, setEditando] = useState(false)
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')

  useEffect(() => {
    if (!cargando && !session) navigate('/cliente-login')
  }, [session, cargando, navigate])

  useEffect(() => {
    if (perfil) {
      setNombre(perfil.nombre || '')
      setTelefono(perfil.telefono || '')
    }
  }, [perfil])

  useEffect(() => {
    if (session?.user) cargarPedidos()
  }, [session])

  async function cargarPedidos() {
    const { data } = await supabase
      .from('pedidos')
      .select('*')
      .eq('user_id', session.user.id)
      .order('creado_en', { ascending: false })
    if (data) setPedidos(data)
  }

  async function guardarPerfil(e) {
    e.preventDefault()
    await supabase.from('perfiles').update({ nombre, telefono }).eq('id', session.user.id)
    setEditando(false)
    window.location.reload()
  }

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  if (cargando) return <p>Cargando...</p>
  if (!session) return null

  return (
    <div className="mi-cuenta">
      <div className="mi-cuenta-header">
        <h2>Mi cuenta</h2>
        <button className="btn-logout" onClick={handleLogout}>Cerrar sesión</button>
      </div>

      <div className="mi-cuenta-perfil">
        <h3>Datos personales</h3>
        {!editando ? (
          <>
            <p><strong>Nombre:</strong> {perfil?.nombre || '—'}</p>
            <p><strong>Teléfono:</strong> {perfil?.telefono || '—'}</p>
            <p><strong>Correo:</strong> {session.user.email}</p>
            <button onClick={() => setEditando(true)}>Editar datos</button>
          </>
        ) : (
          <form onSubmit={guardarPerfil} className="form-perfil">
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre" required />
            <input value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="Teléfono" required />
            <button type="submit">Guardar</button>
            <button type="button" onClick={() => setEditando(false)}>Cancelar</button>
          </form>
        )}
      </div>

      <div className="mi-cuenta-pedidos">
        <h3>Mis pedidos</h3>
        {pedidos.length === 0 ? (
          <p>No tienes pedidos todavía.</p>
        ) : (
          <table className="admin-table">
            <thead><tr><th>ID</th><th>Total</th><th>Estado</th><th>Fecha</th></tr></thead>
            <tbody>
              {pedidos.map((p) => (
                <tr key={p.id}>
                  <td>#{p.id}</td>
                  <td>RD${Number(p.total).toLocaleString()}</td>
                  <td>{p.estado}</td>
                  <td>{new Date(p.creado_en).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
