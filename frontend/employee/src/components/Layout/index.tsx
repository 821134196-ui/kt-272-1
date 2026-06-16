import React, { useState } from 'react'
import { Layout as AntLayout, Menu, Button, Drawer } from 'antd'
import {
  HomeOutlined,
  GiftOutlined,
  ShoppingOutlined,
  UserOutlined,
  EnvironmentOutlined,
  AfterSaleOutlined,
  CheckSquareOutlined,
  MenuOutlined,
  LogoutOutlined
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/useAuthStore'
import type { MenuProps } from 'antd'

const { Header, Sider, Content } = AntLayout

const menuItems: MenuProps['items'] = [
  {
    key: '/',
    icon: <HomeOutlined />,
    label: '首页'
  },
  {
    key: '/giftbox',
    icon: <GiftOutlined />,
    label: '礼盒中心'
  },
  {
    key: '/address',
    icon: <EnvironmentOutlined />,
    label: '收货地址'
  },
  {
    key: '/orders',
    icon: <ShoppingOutlined />,
    label: '我的订单'
  },
  {
    key: '/sign-off',
    icon: <CheckSquareOutlined />,
    label: '待签收'
  },
  {
    key: '/after-sales',
    icon: <AfterSaleOutlined />,
    label: '售后服务'
  },
  {
    key: '/profile',
    icon: <UserOutlined />,
    label: '个人中心'
  }
]

interface LayoutProps {
  children: React.ReactNode
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    navigate(e.key)
    setMobileMenuOpen(false)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const selectedKey = location.pathname.startsWith('/giftbox')
    ? '/giftbox'
    : location.pathname

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Header
        className="mobile-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          background: '#fff',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button
            className="menu-toggle"
            type="text"
            icon={<MenuOutlined />}
            onClick={() => setMobileMenuOpen(true)}
          />
          <span style={{ fontSize: 18, fontWeight: 600 }}>员工福利系统</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="user-info">{user?.name || '用户'}</span>
          <Button type="text" icon={<LogoutOutlined />} onClick={handleLogout}>
            退出
          </Button>
        </div>
      </Header>

      <AntLayout>
        <Sider
          className="desktop-sider"
          width={220}
          theme="light"
          collapsible
          collapsed={collapsed}
          onCollapse={setCollapsed}
          style={{
            borderRight: '1px solid #f0f0f0'
          }}
        >
          <div
            style={{
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: collapsed ? 12 : 16,
              fontWeight: 600,
              borderBottom: '1px solid #f0f0f0'
            }}
          >
            {collapsed ? '福利' : '员工福利系统'}
          </div>
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            items={menuItems}
            onClick={handleMenuClick}
            style={{ border: 'none' }}
          />
        </Sider>

        <Drawer
          title="菜单"
          placement="left"
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          width={280}
          className="mobile-drawer"
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            items={menuItems}
            onClick={handleMenuClick}
            style={{ border: 'none' }}
          />
        </Drawer>

        <Content
          style={{
            padding: '24px',
            background: '#f5f5f5',
            minHeight: 'calc(100vh - 64px)'
          }}
        >
          {children}
        </Content>
      </AntLayout>

      <style>{`
        @media (max-width: 768px) {
          .desktop-sider {
            display: none !important;
          }
          .menu-toggle {
            display: block !important;
          }
          .user-info {
            display: none;
          }
        }
        @media (min-width: 769px) {
          .mobile-header {
            display: none !important;
          }
          .menu-toggle {
            display: none !important;
          }
          .mobile-drawer {
            display: none !important;
          }
        }
      `}</style>
    </AntLayout>
  )
}

export default Layout
