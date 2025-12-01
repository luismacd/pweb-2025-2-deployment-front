import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BASE_URL, handleResponse, authHeaders } from '../../../api/apiClient'
import './UsersList.css'
import { useAuth } from '../../../context/AuthContext'

export default function UsersList(){
  const { token } = useAuth()
  const [users, setUsers] = useState([])
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 8

  const load = async ()=>{
    try{
      const res = await fetch(`${BASE_URL}/admin/users`, { headers: authHeaders(token) })
      const data = await handleResponse(res)
      setUsers(data)
    }catch(e){ console.error('load users', e) }
  }

  useEffect(()=>{ load() }, [])

  const toggleActive = async (u)=>{
    try{
      const newEstado = u.estado === 'activo' ? 'inactivo' : 'activo'
      const res = await fetch(`${BASE_URL}/admin/users/${encodeURIComponent(u.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type':'application/json', ...authHeaders(token) },
        body: JSON.stringify({ estado: newEstado })
      })
      await handleResponse(res)
      load()
    }catch(e){ console.error('toggleActive', e) }
  }

  return (
    <div className='users-list-container container'>
      <div className='users-list-header'>
        <h2>Lista de Usuarios</h2>
        <div className='users-search'>
          <input placeholder='Buscar un usuario...' value={query} onChange={(e)=>setQuery(e.target.value)} />
          <button onClick={()=>load()}>Buscar</button>
        </div>
      </div>

      <table className='users-table'>
        <thead>
          <tr>
            <th>Nombre completo</th>
            <th>Fecha de registro</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {(() => {
            const filtered = (users || []).filter(u => {
              if(!query) return true
              const q = query.toLowerCase()
              return (u.nombre || '').toLowerCase().includes(q) || (u.apellido || '').toLowerCase().includes(q) || (u.correo || '').toLowerCase().includes(q)
            })
            const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
            const currentPage = Math.min(page, totalPages)
            const start = (currentPage - 1) * pageSize
            const pageItems = filtered.slice(start, start + pageSize)
            return pageItems.map(u=> (
              <tr key={u.id}>
                <td>
                  <div className='user-name-cell'>
                    <img className='user-avatar' src={u.photo || u.imagen || '/unknown.jpg'} alt={u.nombre} />
                    <div>{u.nombre} {u.apellido || ''}</div>
                  </div>
                </td>
                <td>{u.fechaRegistro || u.createdAt || '20/01/2025'}</td>
                <td className={u.estado === 'activo' ? 'estado-activo' : 'estado-inactivo'}>{u.estado}</td>
                <td>
                  <button className='action-btn ghost' onClick={()=>toggleActive(u)}>{u.estado==='activo' ? 'Desactivar' : 'Activar'}</button>
                  <Link to={`/admin/usuarios/${u.id}`}><button className='action-btn' style={{marginLeft:8}}>Ver detalle</button></Link>
                </td>
              </tr>
            ))
          })()}
        </tbody>
      </table>

      <div className='users-paginator'>
        {(() => {
          const filtered = (users || []).filter(u => {
            if(!query) return true
            const q = query.toLowerCase()
            return (u.nombre || '').toLowerCase().includes(q) || (u.apellido || '').toLowerCase().includes(q) || (u.correo || '').toLowerCase().includes(q)
          })
          const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
          const currentPage = Math.min(page, totalPages)
          const pages = []
          for(let i=1;i<=totalPages;i++) pages.push(i)
          return (
            <>
              <button className='page' disabled={currentPage===1} onClick={()=>setPage(Math.max(1, currentPage-1))}>◀</button>
              {pages.map(p => (
                <button key={p} className={`page ${p===currentPage? 'active':''}`} onClick={()=>setPage(p)}>{p}</button>
              ))}
              <button className='page' disabled={currentPage===totalPages} onClick={()=>setPage(Math.min(totalPages, currentPage+1))}>▶</button>
            </>
          )
        })()}
      </div>
    </div>
  )
}
