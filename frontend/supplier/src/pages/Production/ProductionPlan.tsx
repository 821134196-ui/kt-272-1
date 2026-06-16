import React, { useState } from 'react'
import { Button, Space, Tabs, Input, Typography, Tag, message } from 'antd'
import { SearchOutlined, EyeOutlined, SendOutlined, PlusOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import DataTable from '@/components/DataTable'
import StatusBadge from '@/components/StatusBadge'
import ProgressBar, { BatchProgress } from '@/components/ProgressBar'
import { getStockingOrders, getReadyToShipOrders, markAsReadyToShip, getProductionPlans } from '@/api/production'
import { getShipmentBatchesByOrder } from '@/api/shipment'
import { Order, ProductionPlan } from '@/types'

const { Title, Text } = Typography

const ProductionPlanPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('stocking')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: stockingData, isLoading: stockingLoading, refetch: refetchStocking } = useQuery({
    queryKey: ['stocking-orders', page, pageSize],
    queryFn: () => getStockingOrders({ page, pageSize }),
    enabled: activeTab === 'stocking'
  })

  const { data: readyData, isLoading: readyLoading, refetch: refetchReady } = useQuery({
    queryKey: ['ready-orders', page, pageSize],
    queryFn: () => getReadyToShipOrders({ page, pageSize }),
    enabled: activeTab === 'ready'
  })

  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ['production-plans', page, pageSize, activeTab],
    queryFn: () => getProductionPlans({ page, pageSize, status: activeTab === 'stocking' ? 'in_progress' : 'completed' })
  })

  const readyMutation = useMutation({
    mutationFn: (orderId: string) => markAsReadyToShip(orderId),
    onSuccess: () => {
      message.success('已标记为可发货')
      queryClient.invalidateQueries({ queryKey: ['stocking-orders'] })
      queryClient.invalidateQueries({ queryKey: ['ready-orders'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    }
  })

  const handleTabChange = (key: string) => {
    setActiveTab(key)
    setPage(1)
  }

  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage)
    setPageSize(newPageSize)
  }

  const getOrderColumns = (showReadyAction: boolean) => [
    {
      title: '订单编号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 160,
      render: (text: string) => <span style={{ color: '#1890ff', fontFamily: 'monospace' }}>{text}</span>
    },
    {
      title: '客户名称',
      dataIndex: 'customerName',
      key: 'customerName',
      width: 150
    },
    {
      title: '商品数量',
      dataIndex: 'totalQuantity',
      key: 'totalQuantity',
      width: 120,
      render: (val: number, record: Order) => `${record.items?.length || 0}种 / ${val}件`
    },
    {
      title: '已发货',
      key: 'shipped',
      width: 140,
      render: (_: any, record: Order) => `${record.shippedQuantity || 0}/${record.totalQuantity}`
    },
    {
      title: '发货进度',
      key: 'shipmentProgress',
      width: 220,
      render: (_: any, record: Order) => (
        <BatchProgress
          batches={record.batches || []}
          totalQuantity={record.totalQuantity}
        />
      )
    },
    {
      title: '生产进度',
      dataIndex: 'productionProgress',
      key: 'productionProgress',
      width: 180,
      render: (val: number) => <ProgressBar percent={val} size="small" />
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (val: string) => <StatusBadge status={val} type="order" />
    },
    {
      title: '交货日期',
      dataIndex: 'deliveryDate',
      key: 'deliveryDate',
      width: 120,
      render: (val: string) => dayjs(val).format('YYYY-MM-DD')
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      fixed: 'right' as const,
      render: (_: any, record: Order) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/production/detail/${record.id}`)}
          >
            详情
          </Button>
          {showReadyAction && (
            <Button
              type="primary"
              size="small"
              icon={<SendOutlined />}
              onClick={() => readyMutation.mutate(record.id)}
              loading={readyMutation.isPending}
            >
              标记可发货
            </Button>
          )}
          {!showReadyAction && (
            <Button
              type="primary"
              size="small"
              icon={<PlusOutlined />}
              onClick={() => navigate(`/shipment/batch?orderId=${record.id}`)}
            >
              创建批次
            </Button>
          )}
        </Space>
      )
    }
  ]

  const planColumns = [
    {
      title: '计划编号',
      dataIndex: 'id',
      key: 'id',
      width: 100,
      render: (text: string) => <Text code>{text.slice(0, 8)}</Text>
    },
    {
      title: '关联订单',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 160,
      render: (text: string) => <span style={{ color: '#1890ff' }}>{text}</span>
    },
    {
      title: '产品名称',
      dataIndex: 'productName',
      key: 'productName',
      width: 200
    },
    {
      title: '计划数量',
      dataIndex: 'plannedQuantity',
      key: 'plannedQuantity',
      width: 100
    },
    {
      title: '已生产',
      dataIndex: 'producedQuantity',
      key: 'producedQuantity',
      width: 100
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      width: 180,
      render: (val: number, record: ProductionPlan) => (
        <ProgressBar
          percent={val}
          startDate={record.startDate}
          estimatedDate={record.estimatedDate}
          currentDate={dayjs().format()}
          size="small"
        />
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (val: string) => <StatusBadge status={val} type="production" />
    },
    {
      title: '开始日期',
      dataIndex: 'startDate',
      key: 'startDate',
      width: 120,
      render: (val: string) => dayjs(val).format('YYYY-MM-DD')
    },
    {
      title: '预计完成',
      dataIndex: 'estimatedDate',
      key: 'estimatedDate',
      width: 120,
      render: (val: string) => {
        const isDelayed = dayjs().isAfter(dayjs(val))
        return (
          <span style={{ color: isDelayed ? '#ff4d4f' : undefined }}>
            {dayjs(val).format('YYYY-MM-DD')}
            {isDelayed && <Tag color="red">已延迟</Tag>}
          </span>
        )
      }
    }
  ]

  const tabItems = [
    {
      key: 'stocking',
      label: <span>备货中 <Tag color="cyan">{stockingData?.total || 0}</Tag></span>,
      children: (
        <DataTable<Order>
          data={stockingData}
          loading={stockingLoading || readyMutation.isPending}
          columns={getOrderColumns(true)}
          onPageChange={handlePageChange}
          rowKey="id"
        />
      )
    },
    {
      key: 'ready',
      label: <span>可发货 <Tag color="purple">{readyData?.total || 0}</Tag></span>,
      children: (
        <DataTable<Order>
          data={readyData}
          loading={readyLoading}
          columns={getOrderColumns(false)}
          onPageChange={handlePageChange}
          rowKey="id"
        />
      )
    },
    {
      key: 'plans',
      label: '生产计划',
      children: (
        <DataTable<ProductionPlan>
          data={plansData}
          loading={plansLoading}
          columns={planColumns}
          onPageChange={handlePageChange}
          rowKey="id"
        />
      )
    }
  ]

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>生产计划</Title>
          <Space>
            <Input
              placeholder="搜索订单号/产品名称"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              style={{ width: 280 }}
            />
            <Button type="primary" onClick={() => {
              if (activeTab === 'stocking') refetchStocking()
              if (activeTab === 'ready') refetchReady()
            }}>刷新</Button>
          </Space>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          items={tabItems}
          type="card"
        />
      </Space>
    </div>
  )
}

export default ProductionPlanPage
