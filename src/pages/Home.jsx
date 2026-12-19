import { Link } from 'react-router-dom'

const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'NovaTech RD'

export default function Home() {
  return (
    <section className="home">
      <div className="hero">
        <h1>Bienvenido a {STORE_NAME}</h1>
        <p>Laptops, impresoras, accesorios y componentes al mejor precio en RD.</p>
        <Link to="/catalogo" className="btn-hero">Ver catálogo</Link>
      </div>
      <div className="home-cats">
        <Link to="/catalogo?categoria=laptop">💻 Laptops</Link>
        <Link to="/catalogo?categoria=impresora">🖨 Impresoras</Link>
        <Link to="/catalogo?categoria=accesorio">🖱 Accesorios</Link>
        <Link to="/catalogo?categoria=componente">🔧 Componentes</Link>
        <Link to="/catalogo?oferta=1">🔥 Ofertas</Link>
      </div>
    </section>
  )
}
