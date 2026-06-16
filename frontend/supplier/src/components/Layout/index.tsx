import React, { useState } from 'react'
import { Layout as AntLayout, Menu, Avatar, Dropdown, Button } from 'antd'
import {
  DashboardOutlined,
  ShoppingCartOutlined,
  SendOutlined,
  StockOutlined,
  EnvironmentOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined
} from '@ant-design/icons'
import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'

const { Header, Sider, Content } = AntLayout

const SupplierLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { user, supplier, logout } = useAuthStore()

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '仪表盘'
    },
    {
      key: '/production',
      icon: <ShoppingCartOutlined />,
      label: '生产管理',
      children: [
        { key: '/production/orders', label: '待接单列表' },
        { key: '/production/plans', label: '生产计划' }
      ]
    },
    {
      key: '/shipment',
      icon: <SendOutlined />,
      label: '发货管理',
      children: [
        { key: '/shipment/pending', label: '待发货列表' },
        { key: '/shipment/batch', label: '分批发货' },
        { key: '/shipment/labels', label: '物流单生成' }
      ]
    },
    {
      key: '/stock',
      icon: <StockOutlined />,
      label: '库存管理',
      children: [
        { key: '/stock/list', label: '库存列表' },
        { key: '/stock/warning', label: '库存预警' },
        { key: '/stock/replacement', label: '缺货替换' }
      ]
    },
    {
      key: '/tracking',
      icon: <EnvironmentOutlined />,
      label: '物流跟踪',
      children: [
        { key: '/tracking/list', label: '跟踪列表' }
      ]
    },
    {
      key: '/profile',
      icon: <UserOutlined />,
      label: '供应商信息'
    }
  ]

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const userMenu = {
    items: [
      {
        key: 'profile',
        icon: <UserOutlined />,
        label: '个人信息',
        onClick: () => navigate('/profile')
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: '退出登录',
        onClick: handleLogout
      }
    ]
  }

  const getSelectedKeys = () => {
    const path = location.pathname
    if (path.startsWith('/production')) return ['/production']
    if (path.startsWith('/shipment')) return ['/shipment']
    if (path.startsWith('/stock')) return ['/stock']
    if (path.startsWith('/tracking')) return ['/tracking']
    return [path]
  }

  const getOpenKeys = () => {
    const path = location.pathname
    if (path.startsWith('/production')) return ['/production']
    if (path.startsWith('/shipment')) return ['/shipment']
    if (path.startsWith('/stock')) return ['/stock']
    if (path.startsWith('/tracking')) return ['/tracking']
    return []
  }

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} theme="dark">
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: collapsed ? 12 : 18,
          fontWeight: 'bold',
          background: 'rgba(255, 255, 255, 0.1)'
        }}>
          {collapsed ? 'SCM' : '供应商管理系统'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={getSelectedKeys()}
          defaultOpenKeys={getOpenKeys()}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <AntLayout>
        <Header style={{
          background: '#fff',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: '16px', width: 64, height: 64 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ color: '#666' }}>{supplier?.name}</span>
            <Dropdown menu={userMenu} placement="bottomRight">
              <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar icon={<UserOutlined />} src={undefined}>
                  {user?.username?.charAt(0).toUpperCase()}
                </Avatar>
                <span>{user?.username}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content style={{ margin: '24px', padding: 24, background: '#fff', borderRadius: 8 }}>
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  )
}

export default SupplierLayout
