import React, { useState } from 'react'
import {
  Card,
  List,
  Tag,
  Tabs,
  Button,
  Spin,
  Empty,
  Pagination,
  Descriptions,
  Badge
} from 'antd'
import { EyeOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { selfApi, OrderListParams } from '../../api/self'
import { Order } from '../../types'

const OrderList: React.FC = () => {
  const navigate = useNavigate()
  const [params, setParams] = useState<OrderListParams>({
    page: 1,
    pageSize: 10
  })

  const { data, isLoading } = useQuery({
    queryKey: ['orders', params],
    queryFn: () => selfApi.getOrders(params)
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

  const handleTabChange = (key: string) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      status: key === 'all' ? undefined : key
    }))
  }

  const handlePageChange = (page: number, pageSize: number) => {
    setParams((prev) => ({ ...prev, page, pageSize }))
  }

  const tabItems = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待审核' },
    { key: 'approved', label: '已审核' },
    { key: 'shipped', label: '已发货' },
    { key: 'delivered', label: '已送达' },
    { key: 'signed', label: '已签收' },
    { key: 'cancelled', label: '已取消' }
  ]

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Spin tip="加载中..." size="large" />
      </div>
    )
  }

  return (
    <div>
      <Card
        style={{ marginBottom: 24 }}
        bodyStyle={{ padding: '16px 24px' }}
      >
        <h2 style={{ margin: '0 0 16px 0' }}>我的订单</h2>
        <Tabs
          activeKey={params.status || 'all'}
          items={tabItems}
          onChange={handleTabChange}
        />
      </Card>

      {data?.list && data.list.length > 0 ? (
        <div>
          <List
            dataSource={data.list}
            renderItem={(order) => {
              const statusInfo = getStatusInfo(order.status)
              return (
                <List.Item
                  key={order.id}
                  style={{
                    marginBottom: 16,
                    padding: 0,
                    border: 'none'
                  }}
                >
                  <Card>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 16,
                        paddingBottom: 12,
                        borderBottom: '1px solid #f0f0f0'
                      }}
                    >
                      <div>
                        <span style={{ color: '#999', marginRight: 16 }}>
                          订单号: {order.orderNo}
                        </span>
                        <span style={{ color: '#999' }}>
                          下单时间: {dayjs(order.createdAt).format('YYYY-MM-DD HH:mm')}
                        </span>
                      </div>
                      <div>
                        <Badge status={statusInfo.status as any} text={statusInfo.text} />
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        gap: 24,
                        flexWrap: 'wrap'
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 250 }}>
                        <h4 style={{ margin: '0 0 12px 0' }}>{order.giftboxName}</h4>
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 8,
                            marginBottom: 12
                          }}
                        >
                          {order.items.slice(0, 3).map((item) => (
                            <Tag key={item.itemId}>{item.itemName}</Tag>
                          ))}
                          {order.items.length > 3 && (
                            <Tag>等 {order.items.length} 件商品</Tag>
                          )}
                        </div>
                        <div style={{ color: '#999', fontSize: 12 }}>
                          收货人: {order.address.recipientName} · {order.address.phone}
                        </div>
                        <div style={{ color: '#999', fontSize: 12 }}>
                          收货地址: {order.address.province} {order.address.city}{' '}
                          {order.address.district} {order.address.detail}
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-end',
                          justifyContent: 'space-between',
                          minWidth: 150
                        }}
                      >
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ color: '#999', fontSize: 12 }}>订单总价</div>
                          <div
                            style={{
                              fontSize: 24,
                              fontWeight: 600,
                              color: '#ff4d4f'
                            }}
                          >
                            ¥{order.totalPrice}
                          </div>
                        </div>
                        <Button
                          type="primary"
                          icon={<EyeOutlined />}
                          onClick={() => navigate(`/orders/${order.id}`)}
                        >
                          查看详情
                        </Button>
                      </div>
                    </div>

                    {(order.status === 'shipped' || order.status === 'delivered') && (
                      <div
                        style={{
                          marginTop: 16,
                          paddingTop: 12,
                          borderTop: '1px solid #f0f0f0'
                        }}
                      >
                        <Descriptions column={3} size="small">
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
                        </Descriptions>
                      </div>
                    )}
                  </Card>
                </List.Item>
              )
            }}
          />

          <div
            style={{
              textAlign: 'center',
              marginTop: 24,
              padding: '24px 0'
            }}
          >
            <Pagination
              current={params.page}
              pageSize={params.pageSize}
              total={data.total}
              onChange={handlePageChange}
              showSizeChanger
              showQuickJumper
              showTotal={(total) => `共 ${total} 条记录`}
            />
          </div>
        </div>
      ) : (
        <Empty description="暂无订单数据" style={{ padding: 60 }} />
      )}
    </div>
  )
}

export default OrderList
