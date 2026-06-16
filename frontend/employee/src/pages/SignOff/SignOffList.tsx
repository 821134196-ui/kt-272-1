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
  Badge,
  Row,
  Col
} from 'antd'
import { EyeOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { selfApi, SignOffListParams } from '../../api/self'
import { SignOffRecord } from '../../types'

const SignOffList: React.FC = () => {
  const navigate = useNavigate()
  const [params, setParams] = useState<SignOffListParams>({
    page: 1,
    pageSize: 10,
    status: 'pending'
  })

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['sign-off-list', params],
    queryFn: () => selfApi.getSignOffList(params)
  })

  const getStatusInfo = (status: SignOffRecord['status']) => {
    const statusMap: Record<
      SignOffRecord['status'],
      { text: string; color: string; status: string }
    > = {
      pending: { text: '待签收', color: 'orange', status: 'warning' },
      signed: { text: '已签收', color: 'green', status: 'success' },
      damaged: { text: '破损签收', color: 'red', status: 'error' },
      rejected: { text: '已拒收', color: 'default', status: 'default' }
    }
    return statusMap[status]
  }

  const handleTabChange = (key: string) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      status: key === 'all' ? undefined : (key as SignOffRecord['status'])
    }))
  }

  const handlePageChange = (page: number, pageSize: number) => {
    setParams((prev) => ({ ...prev, page, pageSize }))
  }

  const handleSignOff = (id: string) => {
    navigate(`/sign-off/${id}`)
  }

  const tabItems = [
    { key: 'pending', label: '待签收' },
    { key: 'signed', label: '已签收' },
    { key: 'damaged', label: '破损签收' },
    { key: 'rejected', label: '已拒收' },
    { key: 'all', label: '全部' }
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
        <h2 style={{ margin: '0 0 16px 0' }}>待签收列表</h2>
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
                        alignItems: 'center',
                        marginBottom: 16,
                        paddingBottom: 12,
                        borderBottom: '1px solid #f0f0f0',
                        flexWrap: 'wrap',
                        gap: 12
                      }}
                    >
                      <div>
                        <span style={{ color: '#999', marginRight: 16 }}>
                          订单号: {record.orderNo}
                        </span>
                        <span style={{ color: '#999' }}>
                          预计送达: {dayjs(record.estimatedDelivery).format('YYYY-MM-DD')}
                        </span>
                      </div>
                      <div>
                        <Badge status={statusInfo.status as any} text={statusInfo.text} />
                      </div>
                    </div>

                    <Row gutter={[24, 16]}>
                      <Col xs={24} md={16}>
                        <h4 style={{ margin: '0 0 12px 0' }}>{record.giftboxName}</h4>
                        <Descriptions column={1} size="small">
                          <Descriptions.Item label="收货人">
                            {record.recipientName} · {record.recipientPhone}
                          </Descriptions.Item>
                          <Descriptions.Item label="收货地址">
                            {record.address}
                          </Descriptions.Item>
                        </Descriptions>
                      </Col>

                      <Col xs={24} md={8}>
                        <Card size="small" title="物流信息">
                          <div style={{ marginBottom: 8 }}>
                            <span style={{ color: '#999' }}>物流公司：</span>
                            <span>{record.courier}</span>
                          </div>
                          <div>
                            <span style={{ color: '#999' }}>物流单号：</span>
                            <span style={{ fontFamily: 'monospace' }}>{record.trackingNo}</span>
                          </div>
                        </Card>

                        {record.status === 'pending' && (
                          <Button
                            type="primary"
                            size="large"
                            icon={<CheckCircleOutlined />}
                            onClick={() => handleSignOff(record.id)}
                            style={{ width: '100%', marginTop: 12, height: 44 }}
                          >
                            立即签收
                          </Button>
                        )}

                        {record.status !== 'pending' && (
                          <Button
                            icon={<EyeOutlined />}
                            onClick={() => handleSignOff(record.id)}
                            style={{ width: '100%', marginTop: 12 }}
                          >
                            查看详情
                          </Button>
                        )}
                      </Col>
                    </Row>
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
        <Empty description="暂无签收记录" style={{ padding: 60 }} />
      )}
    </div>
  )
}

export default SignOffList
