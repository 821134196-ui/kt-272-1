import React, { useState } from 'react'
import { Button, Space, Popconfirm, message, Input, Typography } from 'antd'
import { SearchOutlined, EyeOutlined, CheckOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import DataTable from '@/components/DataTable'
import StatusBadge from '@/components/StatusBadge'
import ProgressBar from '@/components/ProgressBar'
import { OrderBatchActions } from '@/components/BatchOperation'
import { getPendingOrders, acceptOrder, batchAcceptOrders } from '@/api/production'
import { useSupplierStore } from '@/store/useSupplierStore'
import { Order } from '@/types'

const { Title } = Typography

const OrderListPage: React.FC = () => {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { selectedOrders, setSelectedOrders, clearSelectedOrders } = useSupplierStore()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['pending-orders', page, pageSize, keyword],
    queryFn: () => getPendingOrders({ page, pageSize })
  })

  const acceptMutation = useMutation({
    mutationFn: (orderId: string) => acceptOrder(orderId),
    onSuccess: () => {
      message.success('接单成功')
      queryClient.invalidateQueries({ queryKey: ['pending-orders'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    },
    onError: () => {
      message.error('接单失败')
    }
  })

  const batchAcceptMutation = useMutation({
    mutationFn: (orderIds: string[]) => batchAcceptOrders(orderIds),
    onSuccess: () => {
      message.success('批量接单成功')
      queryClient.invalidateQueries({ queryKey: ['pending-orders'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      clearSelectedOrders()
    },
    onError: () => {
      message.error('批量接单失败')
    }
  })

  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage)
    setPageSize(newPageSize)
  }

  const handleSelectChange = (keys: React.Key[]) => {
    setSelectedOrders(keys as string[])
  }

  const columns = [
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
      width: 100,
      render: (val: number, record: Order) => `${record.items?.length || 0} 种商品 / ${val} 件`
    },
    {
      title: '订单金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 120,
      render: (val: number) => `¥${val.toFixed(2)}`
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (val: string) => <StatusBadge status={val} type="order" />
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (val: string) => <StatusBadge status={val} type="order" />
    },
    {
      title: '生产进度',
      dataIndex: 'productionProgress',
      key: 'productionProgress',
      width: 180,
      render: (val: number) => <ProgressBar percent={val} size="small" />
    },
    {
      title: '下单时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (val: string) => dayjs(val).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '要求交货',
      dataIndex: 'deliveryDate',
      key: 'deliveryDate',
      width: 120,
      render: (val: string) => dayjs(val).format('YYYY-MM-DD')
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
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
          <Popconfirm
            title="确认接单"
            description="确定要接受此订单吗？"
            onConfirm={() => acceptMutation.mutate(record.id)}
            okButtonProps={{ loading: acceptMutation.isPending }}
          >
            <Button
              type="primary"
              size="small"
              icon={<CheckOutlined />}
            >
              接单
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>待接单列表</Title>
          <Space>
            <Input
              placeholder="搜索订单号/客户名称"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              style={{ width: 280 }}
              onPressEnter={() => refetch()}
            />
            <Button type="primary" onClick={() => refetch()}>刷新</Button>
          </Space>
        </div>

        <OrderBatchActions
          selectedCount={selectedOrders.length}
          onAcceptOrders={() => batchAcceptMutation.mutateAsync(selectedOrders)}
          onExportOrders={async () => {
            message.info('导出功能开发中')
          }}
          onClearSelection={clearSelectedOrders}
        />

        <DataTable<Order>
          data={data}
          loading={isLoading || acceptMutation.isPending || batchAcceptMutation.isPending}
          columns={columns}
          onPageChange={handlePageChange}
          selectable
          selectedRowKeys={selectedOrders}
          onSelectChange={handleSelectChange}
          rowKey="id"
        />
      </Space>
    </div>
  )
}

export default OrderListPage
