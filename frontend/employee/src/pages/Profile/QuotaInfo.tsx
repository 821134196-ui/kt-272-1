import React from 'react'
import { Card, Progress, Statistic, Row, Col, Descriptions, Tag } from 'antd'
import { WalletOutlined, GiftOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { selfApi } from '../../api/self'
import { useAuthStore } from '../../store/useAuthStore'

const QuotaInfo: React.FC = () => {
  const { quota: storeQuota, setQuota } = useAuthStore()

  const { data: quota, isLoading } = useQuery({
    queryKey: ['employee-quota'],
    queryFn: () => selfApi.getQuota(),
    onSuccess: (data) => {
      setQuota(data)
    }
  })

  const currentQuota = quota || storeQuota

  if (isLoading && !currentQuota) {
    return (
      <Card loading>
        <div style={{ height: 200 }} />
      </Card>
    )
  }

  if (!currentQuota) {
    return null
  }

  const usagePercent = currentQuota.totalQuota > 0
    ? Math.round((currentQuota.usedQuota / currentQuota.totalQuota) * 100)
    : 0

  const getUsageStatus = () => {
    if (usagePercent >= 90) return { color: '#ff4d4f', text: '额度紧张' }
    if (usagePercent >= 70) return { color: '#faad14', text: '正常使用' }
    return { color: '#52c41a', text: '额度充足' }
  }

  const status = getUsageStatus()

  return (
    <Card title="额度信息">
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <div
            style={{
              padding: 20,
              background: '#f0f5ff',
              borderRadius: 12,
              textAlign: 'center'
            }}
          >
            <WalletOutlined style={{ fontSize: 32, color: '#1890ff' }} />
            <Statistic
              title="总额度"
              value={currentQuota.totalQuota}
              prefix="¥"
              style={{ marginTop: 12 }}
            />
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div
            style={{
              padding: 20,
              background: '#fff7e6',
              borderRadius: 12,
              textAlign: 'center'
            }}
          >
            <GiftOutlined style={{ fontSize: 32, color: '#faad14' }} />
            <Statistic
              title="已使用"
              value={currentQuota.usedQuota}
              prefix="¥"
              style={{ marginTop: 12 }}
            />
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div
            style={{
              padding: 20,
              background: '#f6ffed',
              borderRadius: 12,
              textAlign: 'center'
            }}
          >
            <CheckCircleOutlined style={{ fontSize: 32, color: '#52c41a' }} />
            <Statistic
              title="剩余额度"
              value={currentQuota.remainingQuota}
              prefix="¥"
              valueStyle={{ color: '#3f8600' }}
              style={{ marginTop: 12 }}
            />
          </div>
        </Col>
      </Row>

      <Card size="small" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12
          }}
        >
          <span style={{ fontWeight: 500 }}>使用进度</span>
          <Tag color={status.color === '#ff4d4f' ? 'red' : status.color === '#faad14' ? 'orange' : 'green'}>
            {status.text}
          </Tag>
        </div>
        <Progress
          percent={usagePercent}
          strokeColor={{
            '0%': status.color,
            '100%': status.color
          }}
          size="large"
          format={(percent) => `${percent}% 已使用`}
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 8,
            fontSize: 12,
            color: '#999'
          }}
        >
          <span>¥0</span>
          <span>¥{currentQuota.totalQuota}</span>
        </div>
      </Card>

      <Descriptions column={1} bordered size="small">
        <Descriptions.Item label="额度周期">
          {currentQuota.period || '自然年'}
        </Descriptions.Item>
        <Descriptions.Item label="使用说明">
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            <li>额度仅用于购买福利礼盒</li>
            <li>单次订单金额不能超过剩余额度</li>
            <li>额度不结转，过期作废</li>
            <li>如有疑问请联系人力资源部</li>
          </ul>
        </Descriptions.Item>
      </Descriptions>
    </Card>
  )
}

export default QuotaInfo
