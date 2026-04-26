import { useState } from 'react'
import api from '../services/api'
import { useNavigate } from 'react-router-dom'

export default function CreateRFQ() {
  const [form, setForm] = useState({
    name: '',
    bid_start_at: '',
    bid_close_at: '',
    forced_close_at: '',
    pickup_date: '',
    trigger_window_minutes: 10,
    extension_duration_minutes: 5,
    extension_trigger_type: 'bid_received',
  })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async () => {
    try {
      const res = await api.post('/rfqs', form)
      navigate(`/rfqs/${res.data.id}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create RFQ')
    }
  }

  const field = (label, key, type = 'text') => (
    <div style={styles.field}>
      <label style={styles.label}>{label}</label>
      <input style={styles.input} type={type} value={form[key]}
        onChange={e => setForm({ ...form, [key]: e.target.value })} />
    </div>
  )

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2>Create RFQ</h2>
        {error && <p style={styles.error}>{error}</p>}
        {field('RFQ Name', 'name')}
        {field('Bid Start', 'bid_start_at', 'datetime-local')}
        {field('Bid Close', 'bid_close_at', 'datetime-local')}
        {field('Forced Close', 'forced_close_at', 'datetime-local')}
        {field('Pickup Date', 'pickup_date', 'date')}
        {field('Trigger Window (minutes)', 'trigger_window_minutes', 'number')}
        {field('Extension Duration (minutes)', 'extension_duration_minutes', 'number')}
        <div style={styles.field}>
          <label style={styles.label}>Extension Trigger</label>
          <select style={styles.input} value={form.extension_trigger_type}
            onChange={e => setForm({ ...form, extension_trigger_type: e.target.value })}>
            <option value="bid_received">Bid Received</option>
            <option value="any_rank_change">Any Rank Change</option>
            <option value="l1_rank_change">L1 Rank Change</option>
          </select>
        </div>
        <button style={styles.button} onClick={handleSubmit}>Create RFQ</button>
        <button style={{ ...styles.button, background: '#ccc', color: '#333', marginLeft: 8 }}
          onClick={() => navigate('/rfqs')}>Cancel</button>
      </div>
    </div>
  )
}

const styles = {
  container: { padding: 32, fontFamily: 'sans-serif', background: '#f0f2f5', minHeight: '100vh' },
  card: { background: 'white', padding: 32, borderRadius: 8, maxWidth: 560, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
  field: { marginBottom: 16 },
  label: { display: 'block', marginBottom: 4, fontWeight: 600 },
  input: { width: '100%', padding: 10, borderRadius: 4, border: '1px solid #ccc', boxSizing: 'border-box' },
  button: { padding: '10px 20px', background: '#1890ff', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' },
  error: { color: 'red', marginBottom: 10 }
}