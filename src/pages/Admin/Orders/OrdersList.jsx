import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchOrders } from '../../../api/ordersApi'
import { useAuth } from '../../../context/AuthContext'
import './OrdersAdmin.css'

export default function OrdersList(){
  const { token } = useAuth()
  const [ordenes, setOrdenes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(()=>{
    let mounted = true
    ;(async ()=>{
      setLoading(true); setError(null)
      try{
        const data = await fetchOrders(token)
        if (!mounted) return
        // fetchOrders may return array or { ordenes }
        if (Array.isArray(data)) setOrdenes(data)
        else if (data && Array.isArray(data.ordenes)) setOrdenes(data.ordenes)
        else setOrdenes([])
      }catch(e){
        console.error('load admin orders', e)
        if (mounted) setError(e?.message || 'Error al cargar órdenes')
      }finally{ if (mounted) setLoading(false) }
    })()
    return ()=>{ mounted = false }
  },[token])

  return (
    <div className='orders-admin-container'>
      <h2>Listado de Órdenes</h2>
      {loading && <p>Cargando órdenes...</p>}
      {error && <p style={{color:'red'}}>Error: {error}</p>}

      <div className='orders-table-wrap'>
        <table className='orders-table'>
          <thead><tr><th>#ORDEN</th><th>Usuario</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {ordenes.map(o=> (
              <tr key={o.id}>
                <td className='order-id'><Link to={`/admin/ordenes/${o.id}`} className='order-link'>#{o.id}</Link></td>
                <td>{o.usuarioId || o.usuario || (o.user && o.user.nombre) || '—'}</td>
                <td>{o.total ? `S/${o.total}` : ''}</td>
                {
                  (() => {
                    const st = (o.estado || '').toLowerCase()
                    const cls = (st.includes('pag') || st.includes('entreg')) ? 'status-pagado' : 'status-pendiente'
                    return <td className={cls}>{o.estado}</td>
                  })()
                }
                <td><Link to={`/admin/ordenes/${o.id}`} className='btn-ver'>Ver detalle</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
