import React from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom'
import { ConfigProvider, App as AntApp } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuthStore } from './store/useAuthStore'
import Layout from './components/Layout'
import Login from './pages/Login'
import Home from './pages/Home'
import GiftboxList from './pages/Giftbox/GiftboxList'
import GiftboxDetail from './pages/Giftbox/GiftboxDetail'
import GiftboxCustomize from './pages/Giftbox/GiftboxCustomize'
import AddressList from './pages/Address/AddressList'
import OrderList from './pages/Order/OrderList'
import OrderDetail from './pages/Order/OrderDetail'
import OrderPreview from './pages/Order/OrderPreview'
import SignOffList from './pages/SignOff/SignOffList'
import SignOffConfirm from './pages/SignOff/SignOffConfirm'
import AfterSalesList from './pages/AfterSales/AfterSalesList'
import AfterSalesApply from './pages/AfterSales/AfterSalesApply'
import AfterSalesDetail from './pages/AfterSales/AfterSalesDetail'
import Profile from './pages/Profile/Profile'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000
    }
  }
})

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuthStore()
  const location = useLocation()

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <Layout>{children}</Layout>
}

const AppContent: React.FC = () => {
  return (
    <Router>
      <AntApp>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <PrivateRoute>
                <Home />
              </PrivateRoute>
            }
          />

          <Route
            path="/giftbox"
            element={
              <PrivateRoute>
                <GiftboxList />
              </PrivateRoute>
            }
          />
          <Route
            path="/giftbox/:id"
            element={
              <PrivateRoute>
                <GiftboxDetail />
              </PrivateRoute>
            }
          />
          <Route
            path="/giftbox/:id/customize"
            element={
              <PrivateRoute>
                <GiftboxCustomize />
              </PrivateRoute>
            }
          />

          <Route
            path="/address"
            element={
              <PrivateRoute>
                <AddressList />
              </PrivateRoute>
            }
          />

          <Route
            path="/orders"
            element={
              <PrivateRoute>
                <OrderList />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <PrivateRoute>
                <OrderDetail />
              </PrivateRoute>
            }
          />
          <Route
            path="/order/preview"
            element={
              <PrivateRoute>
                <OrderPreview />
              </PrivateRoute>
            }
          />

          <Route
            path="/sign-off"
            element={
              <PrivateRoute>
                <SignOffList />
              </PrivateRoute>
            }
          />
          <Route
            path="/sign-off/:id"
            element={
              <PrivateRoute>
                <SignOffConfirm />
              </PrivateRoute>
            }
          />

          <Route
            path="/after-sales"
            element={
              <PrivateRoute>
                <AfterSalesList />
              </PrivateRoute>
            }
          />
          <Route
            path="/after-sales/apply"
            element={
              <PrivateRoute>
                <AfterSalesApply />
              </PrivateRoute>
            }
          />
          <Route
            path="/after-sales/:id"
            element={
              <PrivateRoute>
                <AfterSalesDetail />
              </PrivateRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AntApp>
    </Router>
  )
}

const App: React.FC = () => {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 6
        }
      }}
    >
      <QueryClientProvider client={queryClient}>
        <AppContent />
      </QueryClientProvider>
    </ConfigProvider>
  )
}

export default App
