import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { fetchOrder } from '../../../api/ordersApi'
import { useAuth } from '../../../context/AuthContext'
import formatMoney from '../../../utils/formatMoney'
import formatDate from '../../../utils/formatDate'
import './OrderDetail.css'

export default function OrderDetail(){
  const { id } = useParams()
  const navigate = useNavigate()
  const { token } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)

  useEffect(()=>{
    let mounted = true
    ;(async()=>{
      setLoading(true); setError(null)
      try{
        const data = await fetchOrder(id, token)
        if (!mounted) return
        if (data && data.orden) setOrder(data.orden)
        else setOrder(data)
      }catch(e){
        console.error('fetch order', e)
        if (mounted) setError(e?.message || 'Error al cargar la orden')
      }finally{ if (mounted) setLoading(false) }
    })()
    return ()=>{ mounted = false }
  },[id, token])

  if (loading) return <div className='container'>Cargando orden...</div>
  if (error) return <div className='container'>Error: {error}</div>
  if (!order) return <div className='container'>Orden no encontrada</div>

  // Normalize items from possible shapes returned by API
  const rawItems = order.productos || order.items || order.detalle || order.ordenProductos || []
  const items = rawItems.map(it => {
    // When backend includes productos with through attributes, the product object is `it`
    // and the through data is in `it.OrdenProducto` (cantidad, precioUnitario).
    const hasThrough = Boolean(it && it.OrdenProducto)
    const prod = hasThrough ? it : (it.producto || it.product || it.Producto || null)
    const cantidad = hasThrough ? (it.OrdenProducto.cantidad || 1) : (it.cantidad || it.cantidad_producto || 1)
    const precioUnitario = hasThrough ? (Number(it.OrdenProducto.precioUnitario) || 0) : (it.precioUnitario || it.precio || 0)
    const total = precioUnitario ? (precioUnitario * cantidad) : (it.total || it.subtotal || 0)
    return {
      id: prod?.id || it.productoId || it.productId || it.id,
      nombre: prod?.nombre || it.nombre || prod?.title || it.title || '',
      categoria: prod?.categoria || it.categoria || prod?.category || '',
      imagen: prod?.imagen || prod?.image || it.imagen || it.image || '',
      cantidad,
      total
    }
  })

  const pageSize = 6
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageItems = items.slice((currentPage-1)*pageSize, (currentPage-1)*pageSize + pageSize)

  // If the order object doesn't contain a usable total, compute it from items
  const computedTotal = (order.total || order.monto) ? Number(order.total || order.monto) : items.reduce((s,it)=>s + (Number(it.total)||0), 0)

  return (
    <div className='container order-detail-page'>
      <h2 className='order-title'>Orden <span className='order-id'>#{order.id}</span></h2>

      <div className='order-meta-card'>
        <div className='order-meta-left'>
          <h3>Productos ordenados</h3>
        </div>
        <div className='order-meta-right'>
          <div className='meta-row'><strong>Estado:</strong> <span className={String(order.estado || '').toLowerCase().includes('entreg') || String(order.estado || '').toLowerCase().includes('pag') ? 'status-pagado' : 'status-pendiente'}>{order.estado}</span></div>
          <div className='meta-row'><strong>Monto total:</strong> <span>{formatMoney(computedTotal || 0)}</span></div>
        </div>
      </div>

      <div className='products-card'>
        <table className='products-table'>
          <thead>
            <tr>
              <th></th>
              <th>Id</th>
              <th>Nombre</th>
              <th>Categoria</th>
              <th>Cantidad</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map(p => (
              <tr key={p.id}>
                <td><img src={p.imagen || '/unknown.jpg'} alt={p.nombre} className='prod-thumb' /></td>
                <td className='prod-id'><Link to={`/producto/${p.id}`} className='order-prod-link'>#{p.id}</Link></td>
                <td className='prod-name'>{p.nombre}</td>
                <td className='prod-cat'>{p.categoria}</td>
                <td className='prod-qty'>{p.cantidad}</td>
                <td className='prod-total'>{formatMoney(p.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className='products-paginator'>
        <button className='page' disabled={currentPage===1} onClick={()=>setPage(Math.max(1, currentPage-1))}>◀</button>
        {Array.from({length: totalPages}, (_,i)=>i+1).map(p=> (
          <button key={p} className={`page ${p===currentPage? 'active':''}`} onClick={()=>setPage(p)}>{p}</button>
        ))}
        <button className='page' disabled={currentPage===totalPages} onClick={()=>setPage(Math.min(totalPages, currentPage+1))}>▶</button>
      </div>

      <div style={{marginTop:16}}>
        <button className='btn-grey' onClick={()=>navigate(-1)}>Volver</button>
      </div>
    </div>
  )
}
