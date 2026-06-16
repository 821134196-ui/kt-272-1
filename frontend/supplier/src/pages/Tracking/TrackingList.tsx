import React, { useState } from 'react'
import { Button, Space, Input, Typography, Tag, Select, Timeline, Card, Modal } from 'antd'
import { SearchOutlined, EyeOutlined, EnvironmentOutlined, TruckOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import DataTable from '@/components/DataTable'
import StatusBadge from '@/components/StatusBadge'
import { getTrackingList } from '@/api/stock'
import { TrackingInfo, TrackingTrail } from '@/types'

const { Title, Text } = Typography
const { Option } = Select

const TrackingListPage: React.FC = () => {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string>('')
  const [detailModal, setDetailModal] = useState(false)
  const [selectedTracking, setSelectedTracking] = useState<TrackingInfo | null>(null)
  const navigate = useNavigate()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['tracking-list', page, pageSize, keyword, status],
    queryFn: () => getTrackingList({ page, pageSize, status: status || undefined })
  })

  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage)
    setPageSize(newPageSize)
  }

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

  const columns = [
    {
      title: '物流单号',
      dataIndex: 'trackingNo',
      key: 'trackingNo',
      width: 180,
      render: (text: string) => (
        <span style={{ fontFamily: 'monospace', fontWeight: 500 }}>{text}</span>
      )
    },
    {
      title: '物流公司',
      dataIndex: 'logisticsCompany',
      key: 'logisticsCompany',
      width: 120
    },
    {
      title: '关联订单',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 160,
      render: (text: string) => <span style={{ fontFamily: 'monospace' }}>{text}</span>
    },
    {
      title: '批次号',
      dataIndex: 'batchId',
      key: 'batchId',
      width: 120,
      render: (text: string) => <Text code>{text?.slice(0, 8)}</Text>
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (val: string) => <StatusBadge status={val} type="tracking" />
    },
    {
      title: '预计送达',
      dataIndex: 'estimatedDelivery',
      key: 'estimatedDelivery',
      width: 120,
      render: (val: string) => dayjs(val).format('YYYY-MM-DD')
    },
    {
      title: '实际签收',
      dataIndex: 'actualDelivery',
      key: 'actualDelivery',
      width: 120,
      render: (val: string) => val ? dayjs(val).format('YYYY-MM-DD') : <Text type="secondary">-</Text>
    },
    {
      title: '最新状态',
      key: 'latest',
      width: 250,
      render: (_: any, record: TrackingInfo) => {
        const latest = record.trails?.[0]
        return latest ? (
          <div>
            <div style={{ fontSize: 12, color: '#666' }}>
              {dayjs(latest.time).format('MM-DD HH:mm')}
            </div>
            <div style={{ fontSize: 13 }}>{latest.description}</div>
          </div>
        ) : <Text type="secondary">暂无轨迹</Text>
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      fixed: 'right' as const,
      render: (_: any, record: TrackingInfo) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedTracking(record)
              setDetailModal(true)
            }}
          >
            轨迹
          </Button>
          <Button
            type="link"
            size="small"
            icon={<EnvironmentOutlined />}
            onClick={() => navigate(`/tracking/detail/${record.id}`)}
          >
            详情
          </Button>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>
            <TruckOutlined /> 物流跟踪
          </Title>
          <Space>
            <Input
              placeholder="搜索物流单号/订单号"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              style={{ width: 280 }}
              onPressEnter={() => refetch()}
            />
            <Select
              placeholder="筛选状态"
              value={status}
              onChange={setStatus}
              style={{ width: 150 }}
              allowClear
            >
              <Option value="pending">待发货</Option>
              <Option value="picked">已揽收</Option>
              <Option value="in_transit">运输中</Option>
              <Option value="out_for_delivery">派送中</Option>
              <Option value="delivered">已签收</Option>
              <Option value="exception">异常</Option>
            </Select>
            <Button type="primary" onClick={() => refetch()}>刷新</Button>
          </Space>
        </div>

        <DataTable<TrackingInfo>
          data={data}
          loading={isLoading}
          columns={columns}
          onPageChange={handlePageChange}
          rowKey="id"
        />
      </Space>

      <Modal
        title="物流轨迹"
        open={detailModal}
        onCancel={() => {
          setDetailModal(false)
          setSelectedTracking(null)
        }}
        width={600}
        footer={[
          <Button key="close" onClick={() => {
            setDetailModal(false)
            setSelectedTracking(null)
          }}>
            关闭
          </Button>
        ]}
      >
        {selectedTracking && (
          <div>
            <Card style={{ marginBottom: 16 }} size="small">
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>
                    <Text type="secondary">物流单号:</Text>
                    <Text strong style={{ marginLeft: 8, fontFamily: 'monospace' }}>
                      {selectedTracking.trackingNo}
                    </Text>
                  </span>
                  <StatusBadge status={selectedTracking.status} type="tracking" />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>
                    <Text type="secondary">物流公司:</Text>
                    <Text strong style={{ marginLeft: 8 }}>
                      {selectedTracking.logisticsCompany}
                    </Text>
                  </span>
                  <span>
                    <Text type="secondary">关联订单:</Text>
                    <Text style={{ marginLeft: 8, fontFamily: 'monospace' }}>
                      {selectedTracking.orderNo}
                    </Text>
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>
                    <Text type="secondary">预计送达:</Text>
                    <Text style={{ marginLeft: 8 }}>
                      {dayjs(selectedTracking.estimatedDelivery).format('YYYY-MM-DD')}
                    </Text>
                  </span>
                  {selectedTracking.actualDelivery && (
                    <span>
                      <Text type="secondary">实际签收:</Text>
                      <Text style={{ marginLeft: 8, color: '#52c41a' }}>
                        {dayjs(selectedTracking.actualDelivery).format('YYYY-MM-DD')}
                      </Text>
                    </span>
                  )}
                </div>
              </Space>
            </Card>

            <Title level={5} style={{ marginBottom: 16 }}>
              <EnvironmentOutlined /> 物流轨迹
            </Title>

            {selectedTracking.trails && selectedTracking.trails.length > 0 ? (
              <Timeline
                mode="left"
                items={selectedTracking.trails.map((trail: TrackingTrail, index: number) => ({
                  color: index === 0 ? getTimelineColor(selectedTracking.status) : 'gray',
                  dot: index === 0 ? <CheckCircleOutlined style={{ fontSize: 16 }} /> : undefined,
                  children: (
                    <div style={{ paddingBottom: index === selectedTracking.trails!.length - 1 ? 0 : 16 }}>
                      <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>
                        {dayjs(trail.time).format('YYYY-MM-DD HH:mm')}
                      </div>
                      <div style={{ fontSize: 14, fontWeight: index === 0 ? 500 : 'normal' }}>
                        {trail.description}
                      </div>
                      {trail.location && (
                        <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                          <EnvironmentOutlined style={{ marginRight: 4 }} />
                          {trail.location}
                        </div>
                      )}
                      {trail.operator && (
                        <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>
                          操作员: {trail.operator}
                        </div>
                      )}
                    </div>
                  )
                }))}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
                暂无物流轨迹信息
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default TrackingListPage
