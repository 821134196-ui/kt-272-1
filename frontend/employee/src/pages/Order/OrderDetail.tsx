import React from 'react'
import {
  Card,
  Button,
  Descriptions,
  List,
  Tag,
  Spin,
  Empty,
  Timeline,
  Badge,
  Row,
  Col
} from 'antd'
import {
  ArrowLeftOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import { selfApi } from '../../api/self'
import { Order } from '../../types'

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: order, isLoading } = useQuery({
    queryKey: ['order-detail', id],
    queryFn: () => selfApi.getOrderDetail(id!),
    enabled: !!id
  })

  const getStatusInfo = (status: Order['status']) => {
    const statusMap: Record<
      Order['status'],
      { text: string; color: string; status: string }
    > = {
      pending: { text: '待审核', color: 'orange', status: 'warning' },
      approved: { text: '已审核', color: 'blue', status: 'processing' },
      shipped: { text: '已发货', color: 'cyan', status: 'processing' },
      delivered: { text: '已送达', color: 'purple', status: 'processing' },
      cancelled: { text: '已取消', color: 'default', status: 'default' },
      signed: { text: '已签收', color: 'green', status: 'success' }
    }
    return statusMap[status]
  }

  const getTimelineItems = (order: Order) => {
    const items: { color: string; label: string; children: string }[] = [
      {
        color: 'blue',
        label: '订单创建',
        children: dayjs(order.createdAt).format('YYYY-MM-DD HH:mm')
      }
    ]

    if (order.status !== 'pending' && order.status !== 'cancelled') {
      items.push({
        color: 'blue',
        label: '审核通过',
        children: '订单已通过审核'
      })
    }

    if (order.shippedAt) {
      items.push({
        color: 'cyan',
        label: '已发货',
        children: `${order.courier} ${order.trackingNo}`
      })
    }

    if (order.deliveredAt) {
      items.push({
        color: 'purple',
        label: '已送达',
        children: dayjs(order.deliveredAt).format('YYYY-MM-DD HH:mm')
      })
    }

    if (order.status === 'signed') {
      items.push({
        color: 'green',
        label: '已签收',
        children: '订单已完成签收'
      })
    }

    if (order.status === 'cancelled') {
      items.push({
        color: 'gray',
        label: '已取消',
        children: '订单已取消'
      })
    }

    return items
  }

  const handleApplyAfterSales = () => {
    navigate(`/after-sales/apply?orderId=${order?.id}`)
  }

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Spin tip="加载中..." size="large" />
      </div>
    )
  }

  if (!order) {
    return <Empty description="订单不存在" style={{ padding: 60 }} />
  }

  const statusInfo = getStatusInfo(order.status)
  const timelineItems = getTimelineItems(order)
  const canApplyAfterSales = order.status === 'signed' || order.status === 'delivered'

  return (
    <div>
      <Card style={{ marginBottom: 24 }}>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/orders')}
          style={{ marginBottom: 16 }}
        >
          返回订单列表
        </Button>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16
          }}
        >
          <div>
            <h2 style={{ margin: 0 }}>订单详情</h2>
            <p style={{ margin: '8px 0 0 0', color: '#999' }}>
              订单号: {order.orderNo}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Badge status={statusInfo.status as any} text={statusInfo.text} />
            {canApplyAfterSales && (
              <Button type="primary" danger onClick={handleApplyAfterSales}>
                申请售后
              </Button>
            )}
          </div>
        </div>
      </Card>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card title="订单进度" style={{ marginBottom: 24 }}>
            <Timeline
              items={timelineItems.map((item) => ({
                color: item.color,
                children: (
                  <div>
                    <div style={{ fontWeight: 500 }}>{item.label}</div>
                    <div style={{ color: '#999', fontSize: 12 }}>{item.children}</div>
                  </div>
                )
              }))}
            />
          </Card>

          <Card title="商品信息" style={{ marginBottom: 24 }}>
            <h4 style={{ margin: '0 0 16px 0' }}>{order.giftboxName}</h4>
            <List
              dataSource={order.items}
              renderItem={(item) => (
                <List.Item
                  style={{
                    padding: '12px 0',
                    borderBottom: '1px solid #f0f0f0'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      width: '100%'
                    }}
                  >
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        background: '#f0f0f0',
                        borderRadius: 8,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 24
                      }}
                    >
                      🎀
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500 }}>{item.itemName}</div>
                      <div style={{ color: '#999', fontSize: 12 }}>
                        数量: {item.quantity}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: '#ff4d4f', fontWeight: 500 }}>
                        ¥{item.price}
                      </div>
                      <div style={{ color: '#999', fontSize: 12 }}>
                        小计: ¥{item.price * item.quantity}
                      </div>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          </Card>

          {(order.status === 'shipped' ||
            order.status === 'delivered' ||
            order.status === 'signed') && (
            <Card title="物流信息" style={{ marginBottom: 24 }}>
              <Descriptions column={2} bordered size="small">
                <Descriptions.Item label="物流公司">
                  {order.courier || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="物流单号">
                  {order.trackingNo || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="发货时间">
                  {order.shippedAt
                    ? dayjs(order.shippedAt).format('YYYY-MM-DD HH:mm')
                    : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="送达时间">
                  {order.deliveredAt
                    ? dayjs(order.deliveredAt).format('YYYY-MM-DD HH:mm')
                    : '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          )}
        </Col>

        <Col xs={24} lg={8}>
          <Card title="收货地址" style={{ marginBottom: 24 }}>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <PhoneOutlined style={{ color: '#1890ff' }} />
                <span style={{ fontWeight: 500 }}>{order.address.recipientName}</span>
                <span style={{ color: '#666' }}>{order.address.phone}</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <EnvironmentOutlined style={{ color: '#1890ff', marginTop: 4 }} />
              <div style={{ color: '#666' }}>
                <div>
                  {order.address.province} {order.address.city} {order.address.district}
                </div>
                <div>{order.address.detail}</div>
              </div>
            </div>
          </Card>

          <Card title="订单金额">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 12
              }}
            >
              <span style={{ color: '#666' }}>商品总价</span>
              <span>¥{order.totalPrice}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 12,
                borderTop: '1px solid #f0f0f0',
                fontSize: 18,
                fontWeight: 600
              }}
            >
              <span>应付金额</span>
              <span style={{ color: '#ff4d4f' }}>¥{order.totalPrice}</span>
            </div>
          </Card>

          {order.status === 'delivered' && (
            <div
              style={{
                marginTop: 16,
                padding: 16,
                background: '#fff7e6',
                border: '1px solid #ffd591',
                borderRadius: 8
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <ExclamationCircleOutlined style={{ color: '#faad14' }} />
                <span style={{ fontWeight: 500 }}>温馨提示</span>
              </div>
              <p style={{ margin: '8px 0 0 0', color: '#666', fontSize: 12 }}>
                请在签收前仔细检查商品，如有破损请在签收时选择破损签收并上传照片。
              </p>
            </div>
          )}
        </Col>
      </Row>
    </div>
  )
}

export default OrderDetail
