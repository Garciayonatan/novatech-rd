import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [esAdmin, setEsAdmin] = useState(false)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const adminGuardado = localStorage.getItem('novatech_admin') === '1'
    setEsAdmin(adminGuardado)
    setCargando(false)
  }, [])

  async function loginDueno(clave) {
    const { data, error } = await supabase.rpc('verificar_clave_dueno', {
      clave_input: clave,
    })

    if (error) {
      return 'Error de conexión con Supabase.'
    }

    if (data === true) {
      localStorage.setItem('novatech_admin', '1')
      setEsAdmin(true)
      return null
    }

    return 'Contraseña incorrecta.'
  }

  function logout() {
    localStorage.removeItem('novatech_admin')
    setEsAdmin(false)
  }

  return (
    <AuthContext.Provider value={{ esAdmin, cargando, loginDueno, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
