export default function FilterBar({ filtros, setFiltros, categorias, marcas }) {
  function update(key, value) {
    setFiltros((prev) => ({ ...prev, [key]: value }))
  }

  const cat = filtros.categoria || ''
  const esLaptop = cat === 'laptop'
  const esAccesorio = cat === 'accesorio' || cat === 'impresora'
  const esComponente = cat === 'componente' || cat === 'almacenamiento'
  const esMonitor = cat === 'monitor'

  return (
    <aside className="filters">
      <h3>Filtros</h3>

      <label>
        Categoría
        <select value={cat} onChange={(e) => update('categoria', e.target.value)}>
          <option value="">Todas</option>
          {categorias.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Marca
        <select value={filtros.marca || ''} onChange={(e) => update('marca', e.target.value)}>
          <option value="">Todas</option>
          {marcas.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </label>

      {esLaptop && (
        <>
          <label>
            Memoria RAM
            <select value={filtros.ram || ''} onChange={(e) => update('ram', e.target.value)}>
              <option value="">Cualquiera</option>
              <option value="4GB">4GB</option>
              <option value="8GB">8GB</option>
              <option value="16GB">16GB</option>
              <option value="32GB">32GB</option>
            </select>
          </label>

          <label>
            Almacenamiento
            <select value={filtros.almacenamiento || ''} onChange={(e) => update('almacenamiento', e.target.value)}>
              <option value="">Cualquiera</option>
              <option value="256GB">256GB</option>
              <option value="512GB">512GB</option>
              <option value="1TB">1TB</option>
            </select>
          </label>
        </>
      )}

      {esAccesorio && (
        <label>
          Tipo / Conexión
          <select value={filtros.conexion || ''} onChange={(e) => update('conexion', e.target.value)}>
            <option value="">Cualquiera</option>
            <option value="Inalámbrico">Inalámbrico</option>
            <option value="USB">USB</option>
            <option value="WiFi">WiFi</option>
            <option value="Bluetooth">Bluetooth</option>
          </select>
        </label>
      )}

      {esComponente && (
        <label>
          Capacidad
          <select value={filtros.capacidad || ''} onChange={(e) => update('capacidad', e.target.value)}>
            <option value="">Cualquiera</option>
            <option value="256GB">256GB</option>
            <option value="512GB">512GB</option>
            <option value="1TB">1TB</option>
            <option value="2TB">2TB</option>
          </select>
        </label>
      )}

      {esMonitor && (
        <label>
          Tamaño
          <select value={filtros.tamano || ''} onChange={(e) => update('tamano', e.target.value)}>
            <option value="">Cualquiera</option>
            <option value="19">19"</option>
            <option value="22">22"</option>
            <option value="24">24"</option>
            <option value="27">27"</option>
            <option value="32">32"</option>
          </select>
        </label>
      )}

      <label>
        Precio máximo: RD${Number(filtros.precioMax || 150000).toLocaleString()}
        <input
          type="range"
          min="5000"
          max="150000"
          step="5000"
          value={filtros.precioMax || 150000}
          onChange={(e) => update('precioMax', Number(e.target.value))}
        />
      </label>

      <label className="checkbox">
        <input
          type="checkbox"
          checked={filtros.soloDisponibles || false}
          onChange={(e) => update('soloDisponibles', e.target.checked)}
        />
        Solo disponibles
      </label>

      <label className="checkbox">
        <input
          type="checkbox"
          checked={filtros.soloOfertas || false}
          onChange={(e) => update('soloOfertas', e.target.checked)}
        />
        Solo ofertas
      </label>

      <button className="btn-clear" onClick={() => setFiltros({})}>
        Limpiar filtros
      </button>
    </aside>
  )
}
