import React from 'react';
import { Layout as AntLayout, Menu, Dropdown, Avatar, Badge } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  GiftOutlined,
  TeamOutlined,
  ShoppingOutlined,
  CheckCircleOutlined,
  TruckOutlined,
  AccountBookOutlined,
  CustomerServiceOutlined,
  UserOutlined,
  LogoutOutlined,
  BellOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ReactNode, useMemo } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useAppStore } from '@/store/useAppStore';
import { MENU_ITEMS, ROUTES, MenuItem } from '@/router/routes';
import type { MenuProps } from 'antd';

const { Header, Sider, Content } = AntLayout;

const iconMap: Record<string, React.FC<any>> = {
  DashboardOutlined,
  GiftOutlined,
  TeamOutlined,
  ShoppingOutlined,
  CheckCircleOutlined,
  TruckOutlined,
  AccountBookOutlined,
  CustomerServiceOutlined
};

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const { user, logout, hasRole } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar, selectedMenuKey, setSelectedMenuKey, pageTitle } = useAppStore();

  const filteredMenuItems = useMemo(() => {
    const filterByRole = (items: MenuItem[]): MenuItem[] => {
      return items.reduce<MenuItem[]>((acc, item) => {
        if (item.roles && !hasRole(item.roles)) {
          return acc;
        }

        const filteredItem = { ...item };
        if (filteredItem.children) {
          filteredItem.children = filterByRole(filteredItem.children);
          if (filteredItem.children.length === 0) {
            return acc;
          }
        }

        acc.push(filteredItem);
        return acc;
      }, []);
    };

    return filterByRole(MENU_ITEMS);
  }, [hasRole]);

  const handleMenuClick = ({ key }: { key: string; keyPath: string[] }) => {
    const findPath = (items: MenuItem[], targetKey: string): string | undefined => {
      for (const item of items) {
        if (item.key === targetKey) {
          return item.path;
        }
        if (item.children) {
          const found = findPath(item.children, targetKey);
          if (found) return found;
        }
      }
      return undefined;
    };

    const path = findPath(filteredMenuItems, key);
    if (path) {
      setSelectedMenuKey(key);
      navigate(path);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN);
  };

  const renderMenuItems = (items: MenuItem[]): MenuProps['items'] => {
    return items.map((item) => {
      const IconComponent = item.icon ? iconMap[item.icon] : null;
      const menuItem: any = {
        key: item.key,
        icon: IconComponent ? React.createElement(IconComponent) : undefined,
        label: item.label
      };
      if (item.children) {
        menuItem.children = renderMenuItems(item.children);
      }
      return menuItem;
    });
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: React.createElement(UserOutlined),
      label: '个人中心'
    },
    {
      key: 'settings',
      icon: React.createElement(SettingOutlined),
      label: '系统设置'
    },
    {
      type: 'divider' as const
    },
    {
      key: 'logout',
      icon: React.createElement(LogoutOutlined),
      label: '退出登录',
      onClick: handleLogout
    }
  ];

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={sidebarCollapsed}
        theme="dark"
        width={240}
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 1000
        }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: sidebarCollapsed ? 14 : 18,
          fontWeight: 'bold',
          background: '#002140'
        }}>
          {sidebarCollapsed ? 'EGMS' : '企业礼品管理系统'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedMenuKey]}
          items={renderMenuItems(filteredMenuItems)}
          onClick={handleMenuClick}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <AntLayout style={{ marginLeft: sidebarCollapsed ? 80 : 240 }}>
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 64,
            position: 'sticky',
            top: 0,
            zIndex: 999,
            boxShadow: '0 1px 4px rgba(0,21,41,.08)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {React.createElement(sidebarCollapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
              onClick: toggleSidebar,
              style: { fontSize: 18, cursor: 'pointer' }
            })}
            <span style={{ fontSize: 16, fontWeight: 500 }}>{pageTitle}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Badge count={3} dot>
              <BellOutlined style={{ fontSize: 18, cursor: 'pointer' }} />
            </Badge>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <Avatar size="small" icon={React.createElement(UserOutlined)} src={user?.avatar} />
                <span>{user?.name || '管理员'}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content
          style={{
            margin: '24px',
            padding: 24,
            background: '#fff',
            borderRadius: 8,
            minHeight: 'calc(100vh - 112px)'
          }}
        >
          {children}
        </Content>
      </AntLayout>
    </AntLayout>
  );
}
