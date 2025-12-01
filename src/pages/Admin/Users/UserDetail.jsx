import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { BASE_URL, handleResponse, authHeaders } from '../../../api/apiClient'
import { useAuth } from '../../../context/AuthContext'
import './UserDetail.css'
import formatMoney from '../../../utils/formatMoney'
import formatDate from '../../../utils/formatDate'

export default function UserDetail(){
  const { id } = useParams()
  const { token } = useAuth()
  const [user, setUser] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [ordersPage, setOrdersPage] = useState(1)
  const ordersPageSize = 5

  useEffect(()=>{
    let cancelled = false
    async function load(){
      setLoading(true)
      setError(null)
      try{
        const res = await fetch(`${BASE_URL}/admin/users/${encodeURIComponent(id)}`, { headers: authHeaders(token) })
        if (!res.ok) {
          const body = await res.text().catch(()=>null)
          throw new Error(body || `Server returned ${res.status}`)
        }
        const data = await handleResponse(res)
        if (!cancelled) {
          setUser(data)
          // backend returns user.orders or orders
          setOrders(data.orders || data.ordenes || [])
        }
      }catch(e){
        if (!cancelled) setError(e.message || 'Error al cargar usuario')
      }finally{
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return ()=>{ cancelled = true }
  }, [id, token])

  if (loading) return <div className='container'>Cargando...</div>
  if (error) return <div className='container'>Error: {error}</div>
  if (!user) return <div className='container'>Usuario no encontrado</div>

  return (
    <div className='container user-detail-page'>
      <div className='user-actions'>
        <Link to='#' className='btn btn-green user-action-btn'>Cambiar contraseña</Link>
      </div>

      <div className='user-card'>
        <div className='user-main'>
          <div className='user-info'>
            <h1 className='user-name'>{user.nombre}</h1>
            <p className='user-email'>Correo: <a href={`mailto:${user.correo}`}>{user.correo}</a></p>
            <p className='user-meta'>Fecha de registro: {user.fechaRegistro ? formatDate(user.fechaRegistro) : (user.createdAt ? formatDate(user.createdAt) : '')}</p>
            <p className='user-meta'>Estado: <strong className={user.estado === 'activo' ? 'estado-activo' : 'estado-inactivo'}>{user.estado}</strong></p>
          </div>
          <div className='user-avatar-wrap'>
            <img className='user-avatar' src={user.photo || user.imagen || '/unknown.jpg'} alt={user.nombre} />
          </div>
        </div>

        <div className='user-orders'>
          <h3>Últimas órdenes</h3>
          {orders.length === 0 ? (
            <p>No hay órdenes</p>
          ) : (
            (() => {
              const totalPages = Math.max(1, Math.ceil(orders.length / ordersPageSize))
              const currentPage = Math.min(ordersPage, totalPages)
              const start = (currentPage - 1) * ordersPageSize
              const pageItems = orders.slice(start, start + ordersPageSize)
              return (
                <>
                  <div className='orders-table-wrap'>
                    <table className='orders-table'>
                      <thead>
                        <tr>
                          <th>#ID</th>
                          <th>Fecha</th>
                          <th>Total</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageItems.map(o => (
                          <tr key={o.id}>
                            <td className='order-id'><Link to={`/admin/ordenes/${o.id}`} className='order-link'>#{o.id}</Link></td>
                            <td>{o.fecha ? formatDate(o.fecha) : (o.createdAt ? formatDate(o.createdAt) : '')}</td>
                            <td>{formatMoney(o.total || 0)}</td>
                            <td><Link to={`/admin/ordenes/${o.id}`} className='btn btn-sm btn-green order-btn'>Ver detalle</Link></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className='orders-paginator'>
                    <button className='page' disabled={currentPage===1} onClick={()=>setOrdersPage(Math.max(1, currentPage-1))}>◀</button>
                    {Array.from({length: totalPages}, (_,i)=>i+1).map(p => (
                      <button key={p} className={`page ${p===currentPage? 'active':''}`} onClick={()=>setOrdersPage(p)}>{p}</button>
                    ))}
                    <button className='page' disabled={currentPage===totalPages} onClick={()=>setOrdersPage(Math.min(totalPages, currentPage+1))}>▶</button>
                  </div>
                </>
              )
            })()
          )}
        </div>
      </div>
    </div>
  )
}
