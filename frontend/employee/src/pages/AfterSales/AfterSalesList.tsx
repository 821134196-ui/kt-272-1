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
  Badge,
  Row,
  Col
} from 'antd'
import { EyeOutlined, PlusOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { afterSalesApi, AfterSalesListParams } from '../../api/aftersales'
import { AfterSalesRecord } from '../../types'

const AfterSalesList: React.FC = () => {
  const navigate = useNavigate()
  const [params, setParams] = useState<AfterSalesListParams>({
    page: 1,
    pageSize: 10
  })

  const { data, isLoading } = useQuery({
    queryKey: ['after-sales-list', params],
    queryFn: () => afterSalesApi.getList(params)
  })

  const getStatusInfo = (status: AfterSalesRecord['status']) => {
    const statusMap: Record<
      AfterSalesRecord['status'],
      { text: string; color: string; status: string }
    > = {
      pending: { text: '待处理', color: 'orange', status: 'warning' },
      processing: { text: '处理中', color: 'blue', status: 'processing' },
      approved: { text: '已通过', color: 'green', status: 'success' },
      rejected: { text: '已拒绝', color: 'red', status: 'error' },
      completed: { text: '已完成', color: 'green', status: 'success' }
    }
    return statusMap[status]
  }

  const getTypeInfo = (type: AfterSalesRecord['type']) => {
    const typeMap: Record<AfterSalesRecord['type'], { text: string; color: string }> = {
      reissue: { text: '补发', color: 'blue' },
      exchange: { text: '换货', color: 'orange' },
      return: { text: '退货', color: 'red' }
    }
    return typeMap[type]
  }

  const handleTabChange = (key: string) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      status: key === 'all' ? undefined : (key as AfterSalesRecord['status']
    }))
  }

  const handlePageChange = (page: number, pageSize: number) => {
    setParams((prev) => ({ ...prev, page, pageSize }))
  }

  const tabItems = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待处理' },
    { key: 'processing', label: '处理中' },
    { key: 'approved', label: '已通过' },
    { key: 'rejected', label: '已拒绝' },
    { key: 'completed', label: '已完成' }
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
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
            marginBottom: 16
          }}
        >
          <h2 style={{ margin: 0 }}>售后服务</h2>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/after-sales/apply')}
          >
            申请售后
          </Button>
        </div>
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
            renderItem={(record) => {
              const statusInfo = getStatusInfo(record.status)
              const typeInfo = getTypeInfo(record.type)

              return (
                <List.Item
                  key={record.id}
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
                        alignItems: 'flex-start',
                        marginBottom: 16,
                        paddingBottom: 12,
                        borderBottom: '1px solid #f0f0f0',
                        flexWrap: 'wrap',
                        gap: 12
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            marginBottom: 4
                          }}
                        >
                          <span style={{ fontWeight: 500 }}>售后单号：</span>
                          <span style={{ fontFamily: 'monospace' }}>
                            {record.afterSalesNo}
                          </span>
                        </div>
                        <div style={{ color: '#999', fontSize: 12 }}>
                          关联订单: {record.orderNo}
                        </div>
                        <div style={{ color: '#999', fontSize: 12 }}>
                          申请时间: {dayjs(record.createdAt).format('YYYY-MM-DD HH:mm')}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <Tag color={typeInfo.color}>{typeInfo.text}</Tag>
                        <Badge status={statusInfo.status as any} text={statusInfo.text} />
                      </div>
                    </div>

                    <Row gutter={[24, 16]}>
                      <Col xs={24} md={16}>
                        <h4 style={{ margin: '0 0 12px 0' }}>
                          {record.reason}
                        </h4>
                        <p style={{ color: '#666', margin: '0 0 12px 0' }}>
                          {record.description}
                        </p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                          {record.items.map((item) => (
                            <Tag key={item.orderItemId}>
                              {item.itemName} x{item.quantity}
                            </Tag>
                          ))}
                        </div>
                      </Col>

                      <Col xs={24} md={8}>
                        {record.refundAmount !== undefined && (
                          <div
                            style={{
                              padding: 12,
                              background: '#f6ffed',
                              borderRadius: 8,
                              marginBottom: 12,
                              textAlign: 'center'
                            }}
                          >
                            <div style={{ color: '#999', fontSize: 12 }}>退款金额</div>
                            <div
                              style={{
                                fontSize: 20,
                                fontWeight: 600,
                                color: '#52c41a'
                              }}
                            >
                              ¥{record.refundAmount}
                            </div>
                          </div>
                        )}
                        <Button
                          type="primary"
                          icon={<EyeOutlined />}
                          onClick={() => navigate(`/after-sales/${record.id}`)}
                          style={{ width: '100%' }}
                        >
                          查看详情
                        </Button>
                      </Col>
                    </Row>

                    {record.processNote && (
                      <div
                        style={{
                          marginTop: 16,
                          paddingTop: 12,
                          borderTop: '1px solid #f0f0f0'
                        }}
                      >
                        <div style={{ color: '#999', fontSize: 12, marginBottom: 4 }}>
                          处理意见：
                        </div>
                        <div style={{ color: '#666' }}>{record.processNote}</div>
                        {record.processedAt && (
                          <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                            处理时间: {dayjs(record.processedAt).format('YYYY-MM-DD HH:mm')}
                          </div>
                        )}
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
        <Empty description="暂无售后记录" style={{ padding: 60 }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/after-sales/apply')}>
            申请售后
          </Button>
        </Empty>
      )}
    </div>
  )
}

export default AfterSalesList
