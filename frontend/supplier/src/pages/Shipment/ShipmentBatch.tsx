import React, { useState, useEffect } from 'react'
import {
  Button,
  Space,
  Card,
  Typography,
  Table,
  InputNumber,
  Form,
  Select,
  message,
  Divider,
  Descriptions,
  Modal
} from 'antd'
import { PlusOutlined, DeleteOutlined, SendOutlined, ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import DataTable from '@/components/DataTable'
import StatusBadge from '@/components/StatusBadge'
import { getReadyToShipOrders, getOrderDetail } from '@/api/production'
import { createShipmentBatch, getShipmentBatches, updateShipmentBatch, deleteShipmentBatch } from '@/api/shipment'
import { Order, OrderItem, BatchItem, ShipmentBatch } from '@/types'
import dayjs from 'dayjs'

const { Title, Text } = Typography
const { Option } = Select

const ShipmentBatchPage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const orderIdFromUrl = searchParams.get('orderId')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [batchItems, setBatchItems] = useState<BatchItem[]>([])
  const [showBatchForm, setShowBatchForm] = useState(false)
  const [editBatch, setEditBatch] = useState<ShipmentBatch | null>(null)
  const [form] = Form.useForm()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: ordersData, isLoading: ordersLoading } = useQuery({
    queryKey: ['ready-orders-batch'],
    queryFn: () => getReadyToShipOrders({ page: 1, pageSize: 100 })
  })

  const { data: orderDetail } = useQuery({
    queryKey: ['order-detail-batch', orderIdFromUrl],
    queryFn: () => getOrderDetail(orderIdFromUrl!),
    enabled: !!orderIdFromUrl,
    onSuccess: (data) => {
      setSelectedOrder(data)
    }
  })

  const { data: batchesData, isLoading: batchesLoading } = useQuery({
    queryKey: ['shipment-batches'],
    queryFn: () => getShipmentBatches({ page: 1, pageSize: 100 })
  })

  useEffect(() => {
    if (orderIdFromUrl && orderDetail) {
      setSelectedOrder(orderDetail)
    }
  }, [orderIdFromUrl, orderDetail])

  const createMutation = useMutation({
    mutationFn: (data: { orderId: string; items: BatchItem[] }) => createShipmentBatch(data),
    onSuccess: () => {
      message.success('批次创建成功')
      setShowBatchForm(false)
      setSelectedOrder(null)
      setBatchItems([])
      form.resetFields()
      queryClient.invalidateQueries({ queryKey: ['shipment-batches'] })
      queryClient.invalidateQueries({ queryKey: ['ready-orders-batch'] })
    }
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ShipmentBatch> }) => updateShipmentBatch(id, data),
    onSuccess: () => {
      message.success('批次更新成功')
      setEditBatch(null)
      queryClient.invalidateQueries({ queryKey: ['shipment-batches'] })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteShipmentBatch(id),
    onSuccess: () => {
      message.success('批次删除成功')
      queryClient.invalidateQueries({ queryKey: ['shipment-batches'] })
    }
  })

  const handleOrderSelect = (orderId: string) => {
    const order = ordersData?.list.find(o => o.id === orderId)
    if (order) {
      setSelectedOrder(order)
      setBatchItems([])
    }
  }

  const handleAddItem = (item: OrderItem) => {
    const existingIndex = batchItems.findIndex(bi => bi.productId === item.productId)
    if (existingIndex >= 0) {
      const updated = [...batchItems]
      updated[existingIndex].quantity = Math.min(
        updated[existingIndex].quantity + 1,
        item.stockQuantity,
        item.quantity
      )
      setBatchItems(updated)
    } else {
      const newItem: BatchItem = {
        id: `${Date.now()}-${item.productId}`,
        productId: item.productId,
        productName: item.productName,
        productCode: item.productCode,
        specification: item.specification,
        quantity: 1,
        unit: item.unit
      }
      setBatchItems([...batchItems, newItem])
    }
  }

  const handleUpdateItemQuantity = (productId: string, quantity: number) => {
    const updated = batchItems.map(item =>
      item.productId === productId ? { ...item, quantity } : item
    )
    setBatchItems(updated)
  }

  const handleRemoveItem = (productId: string) => {
    setBatchItems(batchItems.filter(item => item.productId !== productId))
  }

  const handleCreateBatch = () => {
    if (!selectedOrder) {
      message.error('请先选择订单')
      return
    }
    if (batchItems.length === 0) {
      message.error('请至少添加一个商品')
      return
    }
    createMutation.mutate({
      orderId: selectedOrder.id,
      items: batchItems
    })
  }

  const handleDeleteBatch = (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除此批次吗？',
      onOk: () => deleteMutation.mutate(id)
    })
  }

  const availableItemsColumns = [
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
      title: '订单数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      render: (val: number, record: OrderItem) => `${val} ${record.unit}`
    },
    {
      title: '可用库存',
      dataIndex: 'stockQuantity',
      key: 'stockQuantity',
      width: 100,
      render: (val: number, record: OrderItem) => (
        <span style={{ color: val < record.safetyStock ? '#ff4d4f' : undefined }}>
          {val} {record.unit}
        </span>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: OrderItem) => {
        const added = batchItems.find(bi => bi.productId === record.productId)
        const remaining = record.stockQuantity - (added?.quantity || 0)
        return (
          <Button
            type="primary"
            size="small"
            icon={<PlusOutlined />}
            disabled={remaining <= 0}
            onClick={() => handleAddItem(record)}
          >
            添加
          </Button>
        )
      }
    }
  ]

  const batchItemsColumns = [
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
      title: '发货数量',
      key: 'quantity',
      width: 200,
      render: (_: any, record: BatchItem) => {
        const orderItem = selectedOrder?.items?.find(i => i.productId === record.productId)
        const max = orderItem ? Math.min(orderItem.quantity, orderItem.stockQuantity) : 999
        return (
          <InputNumber
            min={1}
            max={max}
            value={record.quantity}
            onChange={(val) => handleUpdateItemQuantity(record.productId, val as number)}
            style={{ width: 150 }}
          />
        )
      }
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: BatchItem) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleRemoveItem(record.productId)}
        />
      )
    }
  ]

  const batchesColumns = [
    {
      title: '批次编号',
      dataIndex: 'batchNo',
      key: 'batchNo',
      width: 160
    },
    {
      title: '关联订单',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 160
    },
    {
      title: '商品数量',
      key: 'items',
      width: 120,
      render: (_: any, record: ShipmentBatch) => `${record.items?.length || 0}种 / ${record.totalQuantity}件`
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (val: string) => <StatusBadge status={val} type="batch" />
    },
    {
      title: '物流单号',
      dataIndex: 'trackingNo',
      key: 'trackingNo',
      width: 160
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (val: string) => dayjs(val).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_: any, record: ShipmentBatch) => (
        <Space size="small">
          {record.status === 'draft' && (
            <>
              <Button
                type="link"
                size="small"
                onClick={() => setEditBatch(record)}
              >
                编辑
              </Button>
              <Button
                type="link"
                size="small"
                danger
                onClick={() => handleDeleteBatch(record.id)}
              >
                删除
              </Button>
            </>
          )}
          {record.status === 'draft' && (
            <Button
              type="primary"
              size="small"
              icon={<SendOutlined />}
              onClick={() => navigate(`/shipment/pending`)}
            >
              去发货
            </Button>
          )}
        </Space>
      )
    }
  ]

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>返回</Button>
            <Title level={4} style={{ margin: 0 }}>分批发货</Title>
          </Space>
          <Space>
            <Button type="primary" onClick={() => navigate('/shipment/labels')}>
              物流单管理
            </Button>
          </Space>
        </div>

        {!showBatchForm ? (
          <Card
            title="创建新批次"
            extra={
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setShowBatchForm(true)}>
                创建批次
              </Button>
            }
          >
            <DataTable<ShipmentBatch>
              data={batchesData}
              loading={batchesLoading || deleteMutation.isPending}
              columns={batchesColumns}
              rowKey="id"
            />
          </Card>
        ) : (
          <Card
            title="创建发货批次"
            extra={
              <Button onClick={() => {
                setShowBatchForm(false)
                setSelectedOrder(null)
                setBatchItems([])
              }}>
                取消
              </Button>
            }
          >
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <Form form={form} layout="vertical">
                <Form.Item
                  name="orderId"
                  label="选择订单"
                  rules={[{ required: true, message: '请选择订单' }]}
                  initialValue={orderIdFromUrl}
                >
                  <Select
                    placeholder="请选择要发货的订单"
                    onChange={handleOrderSelect}
                    loading={ordersLoading}
                    showSearch
                    optionFilterProp="children"
                  >
                    {ordersData?.list.map(order => (
                      <Option key={order.id} value={order.id}>
                        {order.orderNo} - {order.customerName}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Form>

              {selectedOrder && (
                <>
                  <Descriptions column={3} size="small" style={{ marginBottom: 16 }}>
                    <Descriptions.Item label="订单号">{selectedOrder.orderNo}</Descriptions.Item>
                    <Descriptions.Item label="客户">{selectedOrder.customerName}</Descriptions.Item>
                    <Descriptions.Item label="要求交货">{dayjs(selectedOrder.deliveryDate).format('YYYY-MM-DD')}</Descriptions.Item>
                  </Descriptions>

                  <Divider orientation="left">可选商品</Divider>
                  <Table<OrderItem>
                    dataSource={selectedOrder.items}
                    columns={availableItemsColumns}
                    rowKey="productId"
                    pagination={false}
                    size="small"
                  />

                  {batchItems.length > 0 && (
                    <>
                      <Divider orientation="left">已选商品</Divider>
                      <Table<BatchItem>
                        dataSource={batchItems}
                        columns={batchItemsColumns}
                        rowKey="productId"
                        pagination={false}
                        size="small"
                        footer={() => (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text strong>
                              共 {batchItems.reduce((sum, item) => sum + item.quantity, 0)} 件商品
                            </Text>
                            <Space>
                              <Button onClick={() => setBatchItems([])}>清空</Button>
                              <Button
                                type="primary"
                                icon={<SaveOutlined />}
                                onClick={handleCreateBatch}
                                loading={createMutation.isPending}
                              >
                                创建批次
                              </Button>
                            </Space>
                          </div>
                        )}
                      />
                    </>
                  )}
                </>
              )}
            </Space>
          </Card>
        )}
      </Space>

      <Modal
        title="编辑批次"
        open={!!editBatch}
        onCancel={() => setEditBatch(null)}
        footer={null}
      >
        {editBatch && (
          <Form
            initialValues={{ status: editBatch.status }}
            layout="vertical"
            onFinish={(values) => updateMutation.mutate({ id: editBatch.id, data: values })}
          >
            <Form.Item
              name="status"
              label="批次状态"
              rules={[{ required: true, message: '请选择状态' }]}
            >
              <Select>
                <Option value="draft">草稿</Option>
                <Option value="pending">待发货</Option>
              </Select>
            </Form.Item>
            <Form.Item>
              <Space>
                <Button type="primary" htmlType="submit" loading={updateMutation.isPending}>
                  保存
                </Button>
                <Button onClick={() => setEditBatch(null)}>取消</Button>
              </Space>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  )
}

export default ShipmentBatchPage
