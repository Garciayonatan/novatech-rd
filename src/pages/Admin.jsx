import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function Admin() {
  const { esAdmin, cargando, logout } = useAuth()
  const navigate = useNavigate()
  const [productos, setProductos] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [tab, setTab] = useState('productos')
  const [subiendo, setSubiendo] = useState(false)
  const [archivo, setArchivo] = useState(null)
  const [preview, setPreview] = useState('')

  const [form, setForm] = useState({
    nombre: '',
    categoria: 'laptop',
    marca: '',
    modelo: '',
    numero_serie: '',
    descripcion: '',
    precio: '',
    precio_oferta: '',
    en_oferta: false,
    stock: '',
    agotado: false,
    imagen_url: '',
    ram: '',
    almacenamiento: '',
    conexion: '',
    capacidad: '',
    tamano: '',
  })

  useEffect(() => {
    if (!cargando && !esAdmin) navigate('/admin-login')
  }, [esAdmin, cargando, navigate])

  useEffect(() => {
    if (esAdmin) cargarTodo()
  }, [esAdmin])

  async function cargarTodo() {
    const { data: prods } = await supabase
      .from('productos')
      .select('*')
      .order('id', { ascending: false })
    const { data: peds } = await supabase
      .from('pedidos')
      .select('*')
      .order('creado_en', { ascending: false })
    if (prods) setProductos(prods)
    if (peds) setPedidos(peds)
  }

  function seleccionarArchivo(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setArchivo(file)
    setPreview(URL.createObjectURL(file))
  }

  async function subirImagen(file) {
    const ext = file.name.split('.').pop()
    const nombreArchivo = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage
      .from('productos')
      .upload(nombreArchivo, file, { upsert: true })

    if (error) throw error

    const { data } = supabase.storage
      .from('productos')
      .getPublicUrl(nombreArchivo)

    return data.publicUrl
  }

  async function agregarProducto(e) {
    e.preventDefault()
    setSubiendo(true)

    try {
      let imagenUrl = form.imagen_url || null
      if (archivo) imagenUrl = await subirImagen(archivo)

      const { error } = await supabase.from('productos').insert({
        nombre: form.nombre,
        categoria: form.categoria,
        marca: form.marca,
        modelo: form.modelo || null,
        numero_serie: form.numero_serie || null,
        descripcion: form.descripcion || null,
        precio: Number(form.precio),
        precio_oferta: form.precio_oferta ? Number(form.precio_oferta) : null,
        en_oferta: form.en_oferta,
        stock: Number(form.stock),
        agotado: form.agotado,
        imagen_url: imagenUrl,
        atributos: {
          ram: form.ram || undefined,
          almacenamiento: form.almacenamiento || undefined,
          conexion: form.conexion || undefined,
          capacidad: form.capacidad || undefined,
          tamano: form.tamano || undefined,
        },
        activo: true,
      })

      if (error) throw error

      setForm({
        nombre: '', categoria: 'laptop', marca: '', modelo: '', numero_serie: '',
        descripcion: '', precio: '', precio_oferta: '',
        en_oferta: false, stock: '', agotado: false, imagen_url: '',
        ram: '', almacenamiento: '', conexion: '', capacidad: '', tamano: '',
      })
      setArchivo(null)
      setPreview('')
      cargarTodo()
    } catch (err) {
      alert('Error: ' + err.message)
    } finally {
      setSubiendo(false)
    }
  }

  async function actualizarProducto(id, campo, valor) {
    const { error } = await supabase.from('productos').update({ [campo]: valor }).eq('id', id)
    if (error) return alert('Error: ' + error.message)
    cargarTodo()
  }

  async function eliminarProducto(id) {
    if (!confirm('¿Eliminar producto?')) return
    await supabase.from('productos').delete().eq('id', id)
    cargarTodo()
  }

  async function cambiarEstadoPedido(id, estado) {
    await supabase.from('pedidos').update({ estado }).eq('id', id)
    cargarTodo()
  }

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  if (cargando) return <p>Cargando...</p>
  if (!esAdmin) return null

  return (
    <div className="admin">
      <div className="admin-header">
        <h2>Panel de Administración — NovaTech RD</h2>
        <button className="btn-logout" onClick={handleLogout}>Cerrar sesión</button>
      </div>

      <div className="admin-tabs">
        <button className={tab === 'productos' ? 'active' : ''} onClick={() => setTab('productos')}>Productos</button>
        <button className={tab === 'pedidos' ? 'active' : ''} onClick={() => setTab('pedidos')}>Pedidos</button>
      </div>

      {tab === 'productos' && (
        <>
          <form className="admin-form" onSubmit={agregarProducto}>
            <input placeholder="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />

            <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
              <option value="laptop">Laptop</option>
              <option value="impresora">Impresora</option>
              <option value="accesorio">Accesorio</option>
              <option value="componente">Componente</option>
              <option value="monitor">Monitor</option>
              <option value="almacenamiento">Almacenamiento</option>
            </select>

            <input placeholder="Marca" value={form.marca} onChange={(e) => setForm({ ...form, marca: e.target.value })} />
            <input placeholder="Modelo" value={form.modelo} onChange={(e) => setForm({ ...form, modelo: e.target.value })} />
            <input placeholder="Número de serie" value={form.numero_serie} onChange={(e) => setForm({ ...form, numero_serie: e.target.value })} />
            <input placeholder="Descripción del producto" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
            <input placeholder="Precio RD$" type="number" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} required />
            <input placeholder="Precio oferta RD$" type="number" value={form.precio_oferta} onChange={(e) => setForm({ ...form, precio_oferta: e.target.value })} />

            <label className="checkbox-inline">
              <input type="checkbox" checked={form.en_oferta} onChange={(e) => setForm({ ...form, en_oferta: e.target.checked })} />
              En oferta
            </label>

            <input placeholder="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />

            <label className="checkbox-inline">
              <input type="checkbox" checked={form.agotado} onChange={(e) => setForm({ ...form, agotado: e.target.checked })} />
              Agotado
            </label>

            <div className="admin-form-full">
              <label className="upload-box">
                📷 Subir imagen desde la PC
                <input type="file" accept="image/*" onChange={seleccionarArchivo} style={{ display: 'none' }} />
              </label>

              {preview && (
                <div className="preview-box">
                  <img src={preview} alt="Vista previa" />
                </div>
              )}
            </div>

            <input placeholder="O URL de imagen" value={form.imagen_url} onChange={(e) => setForm({ ...form, imagen_url: e.target.value })} />
            <input placeholder="RAM (ej. 8GB)" value={form.ram} onChange={(e) => setForm({ ...form, ram: e.target.value })} />
            <input placeholder="Almacenamiento (ej. 512GB)" value={form.almacenamiento} onChange={(e) => setForm({ ...form, almacenamiento: e.target.value })} />
            <input placeholder="Conexión (USB/WiFi/Bluetooth)" value={form.conexion} onChange={(e) => setForm({ ...form, conexion: e.target.value })} />
            <input placeholder="Capacidad (256GB/1TB)" value={form.capacidad} onChange={(e) => setForm({ ...form, capacidad: e.target.value })} />
            <input placeholder="Tamaño monitor (24/27)" value={form.tamano} onChange={(e) => setForm({ ...form, tamano: e.target.value })} />

            <button type="submit" disabled={subiendo} className="admin-form-full">
              {subiendo ? 'Subiendo...' : 'Agregar producto'}
            </button>
          </form>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Imagen</th>
                <th>Nombre</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>No. Serie</th>
                <th>Categoría</th>
                <th>Descripción</th>
                <th>Precio RD$</th>
                <th>Oferta RD$</th>
                <th>En oferta</th>
                <th>Stock</th>
                <th>Agotado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.imagen_url ? (
                      <img src={p.imagen_url} alt={p.nombre} className="admin-thumb" />
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>{p.nombre}</td>
                  <td>{p.marca}</td>
                  <td>
                    <input type="text" value={p.modelo || ''} onChange={(e) => actualizarProducto(p.id, 'modelo', e.target.value)} className="input-inline" placeholder="Modelo" />
                  </td>
                  <td>
                    <input type="text" value={p.numero_serie || ''} onChange={(e) => actualizarProducto(p.id, 'numero_serie', e.target.value)} className="input-inline" placeholder="Serie" />
                  </td>
                  <td>{p.categoria}</td>
                  <td>
                    <input type="text" value={p.descripcion || ''} onChange={(e) => actualizarProducto(p.id, 'descripcion', e.target.value)} className="input-inline" placeholder="Descripción" />
                  </td>
                  <td>
                    <input type="number" value={p.precio} onChange={(e) => actualizarProducto(p.id, 'precio', Number(e.target.value))} className="input-inline" />
                  </td>
                  <td>
                    <input type="number" value={p.precio_oferta || ''} onChange={(e) => actualizarProducto(p.id, 'precio_oferta', e.target.value ? Number(e.target.value) : null)} className="input-inline" placeholder="—" />
                  </td>
                  <td>
                    <input type="checkbox" checked={p.en_oferta} onChange={(e) => actualizarProducto(p.id, 'en_oferta', e.target.checked)} />
                  </td>
                  <td>
                    <input type="number" value={p.stock} onChange={(e) => actualizarProducto(p.id, 'stock', Number(e.target.value))} className="input-inline" />
                  </td>
                  <td>
                    <input type="checkbox" checked={p.agotado} onChange={(e) => actualizarProducto(p.id, 'agotado', e.target.checked)} />
                  </td>
                  <td>
                    <button onClick={() => eliminarProducto(p.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {tab === 'pedidos' && (
        <table className="admin-table">
          <thead>
            <tr><th>ID</th><th>Cliente</th><th>Teléfono</th><th>Total</th><th>Estado</th><th>Fecha</th></tr>
          </thead>
          <tbody>
            {pedidos.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.cliente_nombre}</td>
                <td>{p.cliente_telefono}</td>
                <td>RD${Number(p.total).toLocaleString()}</td>
                <td>
                  <select value={p.estado} onChange={(e) => cambiarEstadoPedido(p.id, e.target.value)}>
                    <option value="pendiente">Pendiente</option>
                    <option value="confirmado">Confirmado</option>
                    <option value="entregado">Entregado</option>
                  </select>
                </td>
                <td>{new Date(p.creado_en).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
