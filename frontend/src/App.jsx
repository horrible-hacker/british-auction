import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import RFQList from './pages/RFQList'
import RFQDetail from './pages/RFQDetail'
import CreateRFQ from './pages/CreateRFQ'
import SubmitBid from './pages/SubmitBid'

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token')
  return token ? children : <Navigate to="/login" />
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/rfqs" element={<PrivateRoute><RFQList /></PrivateRoute>} />
      <Route path="/rfqs/create" element={<PrivateRoute><CreateRFQ /></PrivateRoute>} />
      <Route path="/rfqs/:id" element={<PrivateRoute><RFQDetail /></PrivateRoute>} />
      <Route path="/rfqs/:id/bid" element={<PrivateRoute><SubmitBid /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  )
}

export default App