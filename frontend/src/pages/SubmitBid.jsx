import { useState } from 'react'
import api from '../services/api'
import { useNavigate, useParams } from 'react-router-dom'

export default function SubmitBid() {
  const { id } = useParams()
  const [form, setForm] = useState({
    carrier_name: '',
    freight_charges: '',
    origin_charges: '',
    destination_charges: '',
    transit_time_days: '',
    quote_validity_date: '',
  })
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async () => {
    try {
      await api.post('/bids', { ...form, rfq_id: parseInt(id) })
      navigate(`/rfqs/${id}`)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit bid')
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
        <h2>Submit Bid</h2>
        {error && <p style={styles.error}>{error}</p>}
        {field('Carrier Name', 'carrier_name')}
        {field('Freight Charges ($)', 'freight_charges', 'number')}
        {field('Origin Charges ($)', 'origin_charges', 'number')}
        {field('Destination Charges ($)', 'destination_charges', 'number')}
        {field('Transit Time (days)', 'transit_time_days', 'number')}
        {field('Quote Validity Date', 'quote_validity_date', 'date')}
        <button style={styles.button} onClick={handleSubmit}>Submit Bid</button>
        <button style={{ ...styles.button, background: '#ccc', color: '#333', marginLeft: 8 }}
          onClick={() => navigate(`/rfqs/${id}`)}>Cancel</button>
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