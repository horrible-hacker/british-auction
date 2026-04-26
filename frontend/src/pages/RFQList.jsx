import { useEffect, useState } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function RFQList() {
  const [rfqs, setRfqs] = useState([])
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user'))

  useEffect(() => {
    api.get('/rfqs').then(res => setRfqs(res.data))
  }, [])

  const logout = () => {
    localStorage.clear()
    navigate('/login')
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>British Auction — RFQs</h2>
        <div>
          <span style={{ marginRight: 16 }}>👤 {user?.name} ({user?.role})</span>
          {user?.role === 'buyer' && (
            <button style={styles.button} onClick={() => navigate('/rfqs/create')}>+ Create RFQ</button>
          )}
          <button style={{ ...styles.button, background: '#ff4d4f', marginLeft: 8 }} onClick={logout}>Logout</button>
        </div>
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            <th>Reference ID</th>
            <th>Name</th>
            <th>Lowest Bid</th>
            <th>Bid Close</th>
            <th>Forced Close</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {rfqs.map(rfq => (
            <tr key={rfq.id}>
              <td>{rfq.reference_id}</td>
              <td>{rfq.name}</td>
              <td>{rfq.lowest_bid ? `$${rfq.lowest_bid}` : '—'}</td>
              <td>{new Date(rfq.bid_close_at).toLocaleString()}</td>
              <td>{new Date(rfq.forced_close_at).toLocaleString()}</td>
              <td>
                <span style={{ ...styles.badge, background: rfq.status === 'active' ? '#52c41a' : '#ff4d4f' }}>
                  {rfq.status}
                </span>
              </td>
              <td>
                <button style={styles.linkButton} onClick={() => navigate(`/rfqs/${rfq.id}`)}>View</button>
                {user?.role === 'supplier' && rfq.status === 'active' && (
                  <button style={{ ...styles.linkButton, marginLeft: 8 }} onClick={() => navigate(`/rfqs/${rfq.id}/bid`)}>Bid</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const styles = {
  container: { padding: 32, fontFamily: 'sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  button: { padding: '8px 16px', background: '#1890ff', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' },
  linkButton: { padding: '4px 12px', background: '#1890ff', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: 8, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
  badge: { padding: '2px 8px', borderRadius: 12, color: 'white', fontSize: 12 }
}