import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import FilterBar from '../components/FilterBar.jsx'
import ProductCard from '../components/ProductCard.jsx'
import ProductModal from '../components/ProductModal.jsx'

export default function Catalog() {
  const [searchParams] = useSearchParams()
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [productoSeleccionado, setProductoSeleccionado] = useState(null)
  const [mostrarFiltros, setMostrarFiltros] = useState(false)
  const [filtros, setFiltros] = useState({
    categoria: searchParams.get('categoria') || '',
    soloOfertas: searchParams.get('oferta') === '1',
  })

  useEffect(() => {
    async function cargar() {
      setCargando(true)
      const { data, error } = await supabase
        .from('productos')
        .select('*')
        .eq('activo', true)
        .order('creado_en', { ascending: false })

      if (!error && data) setProductos(data)
      setCargando(false)
    }
    cargar()
  }, [])

  useEffect(() => {
    const cat = searchParams.get('categoria') || ''
    const oferta = searchParams.get('oferta') === '1'
    setFiltros((prev) => ({ ...prev, categoria: cat, soloOfertas: oferta }))
  }, [searchParams])

  const categorias = useMemo(
    () => [...new Set(productos.map((p) => p.categoria).filter(Boolean))],
    [productos]
  )
  const marcas = useMemo(
    () => [...new Set(productos.map((p) => p.marca).filter(Boolean))],
    [productos]
  )

  const filtrados = useMemo(() => {
    return productos.filter((p) => {
      if (filtros.categoria && p.categoria !== filtros.categoria) return false
      if (filtros.marca && p.marca !== filtros.marca) return false
      if (filtros.ram && p.atributos?.ram !== filtros.ram) return false
      if (filtros.almacenamiento && p.atributos?.almacenamiento !== filtros.almacenamiento) return false
      if (filtros.conexion && p.atributos?.conexion !== filtros.conexion) return false
      if (filtros.capacidad && p.atributos?.capacidad !== filtros.capacidad) return false
      if (filtros.tamano && p.atributos?.tamano !== filtros.tamano) return false
      const precioRef = p.en_oferta && p.precio_oferta ? Number(p.precio_oferta) : Number(p.precio)
      if (filtros.precioMax && precioRef > filtros.precioMax) return false
      if (filtros.soloDisponibles && (p.agotado || Number(p.stock) <= 0)) return false
      if (filtros.soloOfertas && !p.en_oferta) return false
      return true
    })
  }, [productos, filtros])

  return (
    <div className="catalog-wrap">
      <button
        className="filtros-toggle"
        onClick={() => setMostrarFiltros((v) => !v)}
      >
        {mostrarFiltros ? ' Ocultar filtros' : ' Filtros'}
      </button>

      <div className="catalog">
        <div className={mostrarFiltros ? 'filters-mobile-open' : 'filters-mobile-closed'}>
          <FilterBar
            filtros={filtros}
            setFiltros={setFiltros}
            categorias={categorias}
            marcas={marcas}
          />
        </div>

        <div className="catalog-grid">
          {cargando ? (
            <p className="estado-msg">Cargando productos...</p>
          ) : filtrados.length === 0 ? (
            <p className="estado-msg">No hay productos con esos filtros.</p>
          ) : (
            filtrados.map((p) => (
              <ProductCard
                key={p.id}
                producto={p}
                onVerDetalle={setProductoSeleccionado}
              />
            ))
          )}
        </div>
      </div>

      {productoSeleccionado && (
        <ProductModal
          producto={productoSeleccionado}
          onClose={() => setProductoSeleccionado(null)}
        />
      )}
    </div>
  )
}
