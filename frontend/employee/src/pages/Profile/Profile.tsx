import React from 'react'
import {
  Card,
  Descriptions,
  Avatar,
  Button,
  Row,
  Col,
  List,
  Tag,
  Spin
} from 'antd'
import {
  UserOutlined,
  LogoutOutlined,
  PhoneOutlined,
  MailOutlined,
  TeamOutlined,
  IdcardOutlined,
  GiftOutlined,
  ShoppingOutlined,
  EnvironmentOutlined
} from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { selfApi } from '../../api/self'
import { useAuthStore } from '../../store/useAuthStore'
import QuotaInfo from './QuotaInfo'

const Profile: React.FC = () => {
  const navigate = useNavigate()
  const { user: storeUser, logout } = useAuthStore()

  const { data: user, isLoading } = useQuery({
    queryKey: ['employee-profile'],
    queryFn: () => selfApi.getProfile()
  })

  const currentUser = user || storeUser

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const quickLinks = [
    {
      icon: <GiftOutlined style={{ fontSize: 20, color: '#1890ff' }} />,
      title: '我的礼盒',
      description: '查看已选购的礼盒',
      action: () => navigate('/giftbox')
    },
    {
      icon: <ShoppingOutlined style={{ fontSize: 20, color: '#52c41a' }} />,
      title: '我的订单',
      description: '查看订单状态',
      action: () => navigate('/orders')
    },
    {
      icon: <EnvironmentOutlined style={{ fontSize: 20, color: '#faad14' }} />,
      title: '收货地址',
      description: '管理收货地址',
      action: () => navigate('/address')
    }
  ]

  if (isLoading && !currentUser) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Spin tip="加载中..." size="large" />
      </div>
    )
  }

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={8}>
          <Card style={{ marginBottom: 24 }}>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <Avatar
                size={80}
                icon={<UserOutlined />}
                style={{ marginBottom: 16 }}
              />
              <h2 style={{ margin: 0 }}>{currentUser?.name || '用户'}</h2>
              <p style={{ margin: '8px 0 0 0', color: '#999' }}>
                {currentUser?.department || '未设置部门'}
              </p>
              <Tag color="blue" style={{ marginTop: 8 }}>
                员工
              </Tag>
            </div>

            <Button
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              danger
              style={{ width: '100%', marginTop: 16 }}
            >
              退出登录
            </Button>
          </Card>

          <Card title="快捷入口">
            <List
              dataSource={quickLinks}
              renderItem={(item) => (
                <List.Item
                  onClick={item.action}
                  style={{ cursor: 'pointer', padding: '12px 0' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
                    {item.icon}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500 }}>{item.title}</div>
                      <div style={{ color: '#999', fontSize: 12 }}>{item.description}</div>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>

        <Col xs={24} lg={16}>
          <Card title="个人信息" style={{ marginBottom: 24 }}>
            {currentUser && (
              <Descriptions column={1} bordered size="small">
                <Descriptions.Item
                  label={
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <IdcardOutlined /> 员工工号
                    </span>
                  }
                >
                  {currentUser.employeeNo || '-'}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <UserOutlined /> 姓名
                    </span>
                  }
                >
                  {currentUser.name || '-'}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <TeamOutlined /> 部门
                    </span>
                  }
                >
                  {currentUser.department || '-'}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <PhoneOutlined /> 联系电话
                    </span>
                  }
                >
                  {currentUser.phone || '-'}
                </Descriptions.Item>
                <Descriptions.Item
                  label={
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <MailOutlined /> 邮箱
                    </span>
                  }
                >
                  {currentUser.email || '-'}
                </Descriptions.Item>
              </Descriptions>
            )}
          </Card>

          <QuotaInfo />
        </Col>
      </Row>
    </div>
  )
}

export default Profile
