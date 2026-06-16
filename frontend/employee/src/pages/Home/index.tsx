import React from 'react'
import { Row, Col, Card, Statistic, Button, Empty, Spin } from 'antd'
import { GiftOutlined, WalletOutlined, ShoppingOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { giftboxApi } from '../../api/giftbox'
import { useAuthStore } from '../../store/useAuthStore'
import GiftboxCard from '../../components/GiftboxCard'

const Home: React.FC = () => {
  const navigate = useNavigate()
  const { quota, user } = useAuthStore()

  const { data: giftboxData, isLoading } = useQuery({
    queryKey: ['giftbox-templates', { status: 'active', pageSize: 4 }],
    queryFn: () => giftboxApi.getList({ status: 'active', pageSize: 4 })
  })

  const quickActions = [
    {
      icon: <GiftOutlined style={{ fontSize: 24, color: '#1890ff' }} />,
      title: '礼盒中心',
      description: '选择并定制您的礼盒',
      action: () => navigate('/giftbox')
    },
    {
      icon: <ShoppingOutlined style={{ fontSize: 24, color: '#52c41a' }} />,
      title: '我的订单',
      description: '查看订单状态',
      action: () => navigate('/orders')
    },
    {
      icon: <WalletOutlined style={{ fontSize: 24, color: '#faad14' }} />,
      title: '额度信息',
      description: '查看福利额度使用情况',
      action: () => navigate('/profile')
    }
  ]

  return (
    <div>
      <Card style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            alignItems: 'flex-start'
          }}
        >
          <div>
            <h2 style={{ margin: 0 }}>欢迎回来，{user?.name}！</h2>
            <p style={{ margin: '8px 0 0 0', color: '#999' }}>
              {user?.department} · {user?.employeeNo}
            </p>
          </div>

          {quota && (
            <Row gutter={[16, 16]} style={{ width: '100%' }}>
              <Col xs={24} sm={8}>
                <Statistic
                  title="总额度"
                  value={quota.totalQuota}
                  prefix="¥"
                  style={{ background: '#f0f5ff', padding: 16, borderRadius: 8 }}
                />
              </Col>
              <Col xs={24} sm={8}>
                <Statistic
                  title="已使用"
                  value={quota.usedQuota}
                  prefix="¥"
                  style={{ background: '#fff7e6', padding: 16, borderRadius: 8 }}
                />
              </Col>
              <Col xs={24} sm={8}>
                <Statistic
                  title="剩余额度"
                  value={quota.remainingQuota}
                  prefix="¥"
                  valueStyle={{ color: '#3f8600' }}
                  style={{ background: '#f6ffed', padding: 16, borderRadius: 8 }}
                />
              </Col>
            </Row>
          )}
        </div>
      </Card>

      <Card title="快捷入口" style={{ marginBottom: 24 }}>
        <Row gutter={[16, 16]}>
          {quickActions.map((action, index) => (
            <Col xs={24} sm={8} key={index}>
              <Card
                hoverable
                onClick={action.action}
                style={{ cursor: 'pointer', height: '100%' }}
                bodyStyle={{ padding: 20 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  {action.icon}
                  <div>
                    <h4 style={{ margin: 0 }}>{action.title}</h4>
                    <p style={{ margin: '4px 0 0 0', color: '#999', fontSize: 12 }}>
                      {action.description}
                    </p>
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      <Card
        title="精选礼盒"
        extra={
          <Button type="link" onClick={() => navigate('/giftbox')}>
            查看全部
          </Button>
        }
      >
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin tip="加载中..." />
          </div>
        ) : giftboxData?.list && giftboxData.list.length > 0 ? (
          <Row gutter={[16, 16]}>
            {giftboxData.list.map((template) => (
              <Col xs={24} sm={12} lg={6} key={template.id}>
                <GiftboxCard template={template} />
              </Col>
            ))}
          </Row>
        ) : (
          <Empty description="暂无可选礼盒" />
        )}
      </Card>
    </div>
  )
}

export default Home
