import React from 'react'
import {
  Button,
  Space,
  Card,
  Typography,
  Descriptions,
  Timeline,
  Row,
  Col,
  Statistic,
  Tag
} from 'antd'
import {
  ArrowLeftOutlined,
  EnvironmentOutlined,
  TruckOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  WarningOutlined
} from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import StatusBadge from '@/components/StatusBadge'
import { getTrackingDetail } from '@/api/stock'
import { TrackingTrail } from '@/types'

const { Title, Text } = Typography

const TrackingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: tracking, isLoading } = useQuery({
    queryKey: ['tracking-detail', id],
    queryFn: () => getTrackingDetail(id!),
    enabled: !!id
  })

  const getTimelineColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'green'
      case 'exception':
        return 'red'
      case 'out_for_delivery':
        return 'blue'
      case 'in_transit':
        return 'cyan'
      case 'picked':
        return 'purple'
      default:
        return 'gray'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 24 }} />
      case 'exception':
        return <WarningOutlined style={{ color: '#ff4d4f', fontSize: 24 }} />
      case 'pending':
        return <ClockCircleOutlined style={{ color: '#fa8c16', fontSize: 24 }} />
      default:
        return <TruckOutlined style={{ color: '#1890ff', fontSize: 24 }} />
    }
  }

  if (isLoading) return <Card loading />

  const daysInTransit = tracking?.actualDelivery
    ? dayjs(tracking.actualDelivery).diff(dayjs(tracking.trails?.[tracking.trails.length - 1]?.time), 'day')
    : dayjs().diff(dayjs(tracking?.trails?.[tracking?.trails?.length - 1]?.time || tracking?.estimatedDelivery), 'day')

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>返回</Button>
            <Title level={4} style={{ margin: 0 }}>
              <TruckOutlined /> 物流详情
            </Title>
          </Space>
          <Space>
            <Button type="primary" onClick={() => navigate('/tracking/list')}>
              返回列表
            </Button>
          </Space>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Card style={{ textAlign: 'center', borderRadius: 8 }}>
              <div style={{ marginBottom: 16 }}>
                {getStatusIcon(tracking?.status || '')}
              </div>
              <StatusBadge status={tracking?.status || ''} type="tracking" />
              <div style={{ marginTop: 16, fontSize: 24, fontWeight: 'bold', fontFamily: 'monospace' }}>
                {tracking?.trackingNo}
              </div>
              <div style={{ color: '#666', marginTop: 8 }}>
                {tracking?.logisticsCompany}
              </div>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 8 }}>
              <Statistic
                title={
                  <Space>
                    <ClockCircleOutlined />
                    <span>运输天数</span>
                  </Space>
                }
                value={Math.max(0, daysInTransit)}
                suffix="天"
                valueStyle={{ fontSize: 32 }}
              />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 8 }}>
              <Statistic
                title={
                  <Space>
                    <EnvironmentOutlined />
                    <span>轨迹节点</span>
                  </Space>
                }
                value={tracking?.trails?.length || 0}
                suffix="个"
                valueStyle={{ fontSize: 32 }}
              />
            </Card>
          </Col>
        </Row>

        <Card title="基本信息" style={{ borderRadius: 8 }}>
          <Descriptions column={3}>
            <Descriptions.Item label="物流单号">{tracking?.trackingNo}</Descriptions.Item>
            <Descriptions.Item label="物流公司">{tracking?.logisticsCompany}</Descriptions.Item>
            <Descriptions.Item label="关联订单">{tracking?.orderNo}</Descriptions.Item>
            <Descriptions.Item label="批次号">{tracking?.batchId}</Descriptions.Item>
            <Descriptions.Item label="物流状态">
              <StatusBadge status={tracking?.status || ''} type="tracking" />
            </Descriptions.Item>
            <Descriptions.Item label="预计送达">
              {dayjs(tracking?.estimatedDelivery).format('YYYY-MM-DD')}
            </Descriptions.Item>
            {tracking?.actualDelivery && (
              <Descriptions.Item label="实际签收" span={3}>
                <span style={{ color: '#52c41a', fontWeight: 500 }}>
                  {dayjs(tracking.actualDelivery).format('YYYY-MM-DD HH:mm')}
                </span>
              </Descriptions.Item>
            )}
          </Descriptions>
        </Card>

        <Card
          title={
            <Space>
              <EnvironmentOutlined />
              <span>物流轨迹</span>
            </Space>
          }
          style={{ borderRadius: 8 }}
          extra={
            <Tag color="blue">
              共 {tracking?.trails?.length || 0} 条轨迹
            </Tag>
          }
        >
          {tracking?.trails && tracking.trails.length > 0 ? (
            <Timeline
              mode="left"
              items={tracking.trails.map((trail: TrackingTrail, index: number) => ({
                color: index === 0 ? getTimelineColor(tracking.status) : 'gray',
                dot: index === 0 ? <CheckCircleOutlined style={{ fontSize: 16 }} /> : undefined,
                children: (
                  <div style={{ paddingBottom: index === tracking.trails!.length - 1 ? 0 : 24 }}>
                    <Card
                      size="small"
                      style={{
                        background: index === 0 ? '#e6f7ff' : '#fafafa',
                        border: `1px solid ${index === 0 ? '#91d5ff' : '#f0f0f0'}`,
                        borderRadius: 8
                      }}
                    >
                      <Space direction="vertical" size="small" style={{ width: '100%' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Tag color={index === 0 ? 'blue' : 'default'}>
                            {trail.status}
                          </Tag>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {dayjs(trail.time).format('YYYY-MM-DD HH:mm:ss')}
                          </Text>
                        </div>
                        <div style={{ fontSize: 15, fontWeight: index === 0 ? 500 : 'normal' }}>
                          {trail.description}
                        </div>
                        {trail.location && (
                          <div style={{ fontSize: 13, color: '#666' }}>
                            <EnvironmentOutlined style={{ marginRight: 4 }} />
                            {trail.location}
                          </div>
                        )}
                        {trail.operator && (
                          <div style={{ fontSize: 12, color: '#999' }}>
                            操作员: {trail.operator}
                          </div>
                        )}
                      </Space>
                    </Card>
                  </div>
                )
              }))}
            />
          ) : (
            <div style={{ textAlign: 'center', padding: 60, color: '#999' }}>
              <TruckOutlined style={{ fontSize: 48, marginBottom: 16 }} />
              <div>暂无物流轨迹信息</div>
              <div style={{ fontSize: 12, marginTop: 8 }}>
                请稍后再试，或联系物流公司查询
              </div>
            </div>
          )}
        </Card>
      </Space>
    </div>
  )
}

export default TrackingDetailPage
