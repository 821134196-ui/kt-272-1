import React, { useState } from 'react'
import { Button, Space, Input, Typography, Switch, message, Modal, Form, InputNumber } from 'antd'
import { SearchOutlined, EditOutlined, WarningOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import DataTable from '@/components/DataTable'
import StatusBadge from '@/components/StatusBadge'
import { getStockList, updateStock } from '@/api/stock'
import { Stock } from '@/types'

const { Title, Text } = Typography

const StockListPage: React.FC = () => {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [showWarningOnly, setShowWarningOnly] = useState(false)
  const [editModal, setEditModal] = useState(false)
  const [editStock, setEditStock] = useState<Stock | null>(null)
  const [form] = Form.useForm()
  const queryClient = useQueryClient()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['stock-list', page, pageSize, keyword, showWarningOnly],
    queryFn: () => getStockList({ page, pageSize, keyword, isWarning: showWarningOnly || undefined })
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Stock> }) => updateStock(id, data),
    onSuccess: () => {
      message.success('库存更新成功')
      setEditModal(false)
      setEditStock(null)
      form.resetFields()
      queryClient.invalidateQueries({ queryKey: ['stock-list'] })
    }
  })

  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage)
    setPageSize(newPageSize)
  }

  const handleEditSubmit = (values: Partial<Stock>) => {
    if (!editStock) return
    updateMutation.mutate({ id: editStock.id, data: values })
  }

  const columns = [
    {
      title: '商品编码',
      dataIndex: 'productCode',
      key: 'productCode',
      width: 140,
      render: (text: string) => <span style={{ fontFamily: 'monospace' }}>{text}</span>
    },
    {
      title: '商品名称',
      dataIndex: 'productName',
      key: 'productName',
      width: 200
    },
    {
      title: '规格',
      dataIndex: 'specification',
      key: 'specification',
      width: 150
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 80
    },
    {
      title: '库存数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 120,
      render: (val: number, record: Stock) => (
        <span style={{
          color: val < record.safetyStock ? '#ff4d4f' : val < record.safetyStock * 1.5 ? '#fa8c16' : undefined,
          fontWeight: val < record.safetyStock ? 'bold' : undefined
        }}>
          {val}
          {val < record.safetyStock && <WarningOutlined style={{ color: '#ff4d4f', marginLeft: 4 }} />}
        </span>
      )
    },
    {
      title: '可用库存',
      dataIndex: 'availableQuantity',
      key: 'availableQuantity',
      width: 100
    },
    {
      title: '预留库存',
      dataIndex: 'reservedQuantity',
      key: 'reservedQuantity',
      width: 100
    },
    {
      title: '安全库存',
      dataIndex: 'safetyStock',
      key: 'safetyStock',
      width: 100
    },
    {
      title: '单价',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 100,
      render: (val: number) => `¥${val.toFixed(2)}`
    },
    {
      title: '库位',
      dataIndex: 'location',
      key: 'location',
      width: 120
    },
    {
      title: '库存预警',
      dataIndex: 'isWarning',
      key: 'isWarning',
      width: 100,
      render: (val: boolean) => (
        <StatusBadge status={val ? 'high' : 'active'} type="stock" />
      )
    },
    {
      title: '最后更新',
      dataIndex: 'lastUpdated',
      key: 'lastUpdated',
      width: 160,
      render: (val: string) => dayjs(val).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right' as const,
      render: (_: any, record: Stock) => (
        <Button
          type="link"
          size="small"
          icon={<EditOutlined />}
          onClick={() => {
            setEditStock(record)
            form.setFieldsValue(record)
            setEditModal(true)
          }}
        >
          调整
        </Button>
      )
    }
  ]

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>库存列表</Title>
          <Space>
            <Input
              placeholder="搜索商品编码/名称"
              prefix={<SearchOutlined />}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              style={{ width: 280 }}
              onPressEnter={() => refetch()}
            />
            <Space>
              <Text>仅显示预警</Text>
              <Switch checked={showWarningOnly} onChange={setShowWarningOnly} />
            </Space>
            <Button type="primary" onClick={() => refetch()}>刷新</Button>
          </Space>
        </div>

        <DataTable<Stock>
          data={data}
          loading={isLoading || updateMutation.isPending}
          columns={columns}
          onPageChange={handlePageChange}
          rowKey="id"
        />
      </Space>

      <Modal
        title="调整库存"
        open={editModal}
        onCancel={() => {
          setEditModal(false)
          setEditStock(null)
        }}
        footer={null}
      >
        {editStock && (
          <Form form={form} layout="vertical" onFinish={handleEditSubmit}>
            <Form.Item label="商品信息">
              <div style={{ padding: 12, background: '#f5f5f5', borderRadius: 8 }}>
                <div style={{ fontWeight: 500 }}>{editStock.productName}</div>
                <div style={{ fontSize: 12, color: '#666' }}>{editStock.productCode} | {editStock.specification}</div>
              </div>
            </Form.Item>
            <Form.Item
              name="quantity"
              label="库存数量"
              rules={[{ required: true, message: '请输入库存数量' }]}
            >
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              name="safetyStock"
              label="安全库存"
              rules={[{ required: true, message: '请输入安全库存' }]}
            >
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item
              name="location"
              label="库位"
            >
              <Input placeholder="请输入库位" />
            </Form.Item>
            <Form.Item>
              <Space>
                <Button type="primary" htmlType="submit" loading={updateMutation.isPending}>
                  保存
                </Button>
                <Button onClick={() => {
                  setEditModal(false)
                  setEditStock(null)
                }}>取消</Button>
              </Space>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  )
}

export default StockListPage
