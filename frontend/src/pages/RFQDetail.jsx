import { useEffect, useState } from 'react'
import api from '../services/api'
import { useParams, useNavigate } from 'react-router-dom'

export default function RFQDetail() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user'))

  useEffect(() => {
    api.get(`/rfqs/${id}`).then(res => setData(res.data))
    const interval = setInterval(() => {
      api.get(`/rfqs/${id}`).then(res => setData(res.data))
    }, 10000)
    return () => clearInterval(interval)
  }, [id])

  if (!data) return <p style={{ padding: 32 }}>Loading...</p>

  const { rfq, bids, extensions, activity_log } = data

  return (
    <div style={styles.container}>
      <button onClick={() => navigate('/rfqs')} style={styles.back}>← Back</button>
      <h2>{rfq.name} <span style={styles.ref}>({rfq.reference_id})</span></h2>

      <div style={styles.infoGrid}>
        <div style={styles.infoBox}>
          <p><b>Status:</b> <span style={{ color: rfq.status === 'active' ? 'green' : 'red' }}>{rfq.status}</span></p>
          <p><b>Bid Close:</b> {new Date(rfq.bid_close_at).toLocaleString()}</p>
          <p><b>Forced Close:</b> {new Date(rfq.forced_close_at).toLocaleString()}</p>
          <p><b>Trigger Window:</b> {rfq.trigger_window_minutes} mins</p>
          <p><b>Extension Duration:</b> {rfq.extension_duration_minutes} mins</p>
          <p><b>Trigger Type:</b> {rfq.extension_trigger_type}</p>
        </div>
      </div>

      {user?.role === 'supplier' && rfq.status === 'active' && (
        <button style={styles.button} onClick={() => navigate(`/rfqs/${id}/bid`)}>Submit Bid</button>
      )}

      <h3>Bids (sorted by price)</h3>
      <table style={styles.table}>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Supplier</th>
            <th>Carrier</th>
            <th>Freight</th>
            <th>Origin</th>
            <th>Destination</th>
            <th>Total</th>
            <th>Transit</th>
            <th>Validity</th>
            <th>Submitted</th>
          </tr>
        </thead>
        <tbody>
          {bids.map(bid => (
            <tr key={bid.id} style={bid.rank === 1 ? { background: '#f6ffed' } : {}}>
              <td><b style={{ color: bid.rank === 1 ? 'green' : 'inherit' }}>L{bid.rank}</b></td>
              <td>{bid.supplier_name}</td>
              <td>{bid.carrier_name}</td>
              <td>${bid.freight_charges}</td>
              <td>${bid.origin_charges}</td>
              <td>${bid.destination_charges}</td>
              <td><b>${bid.total_amount}</b></td>
              <td>{bid.transit_time_days}d</td>
              <td>{new Date(bid.quote_validity_date).toLocaleDateString()}</td>
              <td>{new Date(bid.submitted_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Extensions</h3>
      {extensions.length === 0 ? <p>No extensions yet</p> : (
        <table style={styles.table}>
          <thead>
            <tr><th>Previous Close</th><th>New Close</th><th>Trigger</th><th>Extended At</th></tr>
          </thead>
          <tbody>
            {extensions.map(ext => (
              <tr key={ext.id}>
                <td>{new Date(ext.previous_close_at).toLocaleString()}</td>
                <td>{new Date(ext.new_close_at).toLocaleString()}</td>
                <td>{ext.trigger_type}</td>
                <td>{new Date(ext.extended_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h3>Activity Log</h3>
      <div style={styles.log}>
        {activity_log.map(log => (
          <div key={log.id} style={styles.logItem}>
            <span style={styles.logTime}>{new Date(log.created_at).toLocaleString()}</span>
            <span style={styles.logEvent}>{log.event_type}</span>
            <span>{log.description}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const styles = {
  container: { padding: 32, fontFamily: 'sans-serif' },
  back: { background: 'none', border: 'none', color: '#1890ff', cursor: 'pointer', fontSize: 16, marginBottom: 16 },
  ref: { fontSize: 14, color: '#888', fontWeight: 'normal' },
  infoGrid: { marginBottom: 24 },
  infoBox: { background: 'white', padding: 16, borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', display: 'inline-block', minWidth: 360 },
  button: { padding: '10px 20px', background: '#1890ff', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', marginBottom: 24 },
  table: { width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: 8, marginBottom: 32, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
  log: { background: 'white', borderRadius: 8, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
  logItem: { padding: '8px 0', borderBottom: '1px solid #f0f0f0', display: 'flex', gap: 16 },
  logTime: { color: '#888', fontSize: 12, minWidth: 160 },
  logEvent: { fontWeight: 600, minWidth: 140, color: '#1890ff' },
}