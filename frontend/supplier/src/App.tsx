import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/useAuthStore'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import OrderList from './pages/Production/OrderList'
import ProductionPlan from './pages/Production/ProductionPlan'
import ProductionDetail from './pages/Production/ProductionDetail'
import PendingShipment from './pages/Shipment/PendingShipment'
import ShipmentBatch from './pages/Shipment/ShipmentBatch'
import ShippingLabel from './pages/Shipment/ShippingLabel'
import StockList from './pages/Stock/StockList'
import StockWarning from './pages/Stock/StockWarning'
import StockReplacement from './pages/Stock/StockReplacement'
import TrackingList from './pages/Tracking/TrackingList'
import TrackingDetail from './pages/Tracking/TrackingDetail'
import SupplierInfo from './pages/Profile/SupplierInfo'

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

const App = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={
        <PrivateRoute>
          <Layout />
        </PrivateRoute>
      }>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="production">
          <Route index element={<Navigate to="/production/orders" replace />} />
          <Route path="orders" element={<OrderList />} />
          <Route path="plan" element={<ProductionPlan />} />
          <Route path="detail/:id" element={<ProductionDetail />} />
        </Route>
        <Route path="shipment">
          <Route index element={<Navigate to="/shipment/pending" replace />} />
          <Route path="pending" element={<PendingShipment />} />
          <Route path="batch" element={<ShipmentBatch />} />
          <Route path="label" element={<ShippingLabel />} />
        </Route>
        <Route path="stock">
          <Route index element={<Navigate to="/stock/list" replace />} />
          <Route path="list" element={<StockList />} />
          <Route path="warning" element={<StockWarning />} />
          <Route path="replacement" element={<StockReplacement />} />
        </Route>
        <Route path="tracking">
          <Route index element={<Navigate to="/tracking/list" replace />} />
          <Route path="list" element={<TrackingList />} />
          <Route path="detail/:id" element={<TrackingDetail />} />
        </Route>
        <Route path="profile">
          <Route index element={<SupplierInfo />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
