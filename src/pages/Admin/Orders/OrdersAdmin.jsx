import React, { useEffect, useState } from "react";
import { Link } from 'react-router-dom'
import './OrdersAdmin.css'

export default function OrdersAdmin() {
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState('')

  useEffect(() => {
    (async () => {
      const res = await fetch("http://localhost:3000/admin/orders");
      const data = await res.json();
      setOrders(data.items || data || []);
    })();
  }, []);

  const filtered = (orders || []).filter(o => {
    if(!query) return true
    const q = query.toLowerCase()
    return String(o.id).toLowerCase().includes(q) || (o.usuario || '').toLowerCase().includes(q)
  })

  return (
    <div className='orders-admin-container'>
      <h3>Listado de órdenes</h3>

      <div className='orders-controls'>
        <input className='orders-search' placeholder='Buscar una orden...' value={query} onChange={e=>setQuery(e.target.value)} />
        <button className='btn-search' onClick={()=>{}} aria-label='Buscar'>Buscar</button>
      </div>

      <div className='orders-table-wrap'>
        <table className='orders-table'>
          <thead>
            <tr>
              <th>#ORDEN</th>
              <th>Usuario</th>
              <th>Fecha de orden</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(o => (
              <tr key={o.id}>
                <td className='order-id'><Link to={`/admin/ordenes/${o.id}`} className='order-link'>#{o.id}</Link></td>
                <td>{o.usuario || o.nombre || o.user?.nombre || ''}</td>
                <td>{o.fecha || o.createdAt || ''}</td>
                <td>{o.total ? `S/${o.total}` : (o.monto ? `S/${o.monto}` : '')}</td>
                  {
                    (() => {
                      const st = (o.estado || '').toLowerCase()
                      const cls = (st.includes('pagado') || st.includes('entregado')) ? 'status-pagado' : 'status-pendiente'
                      return <td className={cls}>{o.estado}</td>
                    })()
                  }
                <td><Link to={`/admin/ordenes/${o.id}`} className='btn-ver'>Ver detalle</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className='orders-paginator'>
        <button className='page'>◀</button>
        <button className='page active'>1</button>
        <button className='page'>2</button>
        <button className='page'>3</button>
        <button className='page'>▶</button>
      </div>
    </div>
  );
}
