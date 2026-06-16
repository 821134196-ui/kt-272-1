import React, { useState } from 'react'
import {
  Card,
  Descriptions,
  Space,
  Typography,
  Button,
  Modal,
  Form,
  InputNumber,
  message,
  Divider,
  List,
  Tag
} from 'antd'
import {
  ArrowLeftOutlined,
  CheckOutlined,
  SendOutlined,
  PlusOutlined,
  EditOutlined
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import StatusBadge from '@/components/StatusBadge'
import ProgressBar, { BatchProgress } from '@/components/ProgressBar'
import { getOrderDetail, updateProductionProgress, acceptOrder, markAsReadyToShip } from '@/api/production'
import { getShipmentBatchesByOrder, createShipmentBatch } from '@/api/shipment'
import { Order, OrderItem, ShipmentBatch, BatchItem } from '@/types'

const { Title, Text } = Typography

const ProductionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [progressModal, setProgressModal] = useState(false)
  const [batchModal, setBatchModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null)
  const [form] = Form.useForm()
  const [batchForm] = Form.useForm()

  const { data: order, isLoading } = useQuery({
    queryKey: ['order-detail', id],
    queryFn: () => getOrderDetail(id!),
    enabled: !!id
  })

  const { data: batches } = useQuery({
    queryKey: ['order-batches', id],
    queryFn: () => getShipmentBatchesByOrder(id!),
    enabled: !!id
  })

  const acceptMutation = useMutation({
    mutationFn: () => acceptOrder(id!),
    onSuccess: () => {
      message.success('接单成功')
      queryClient.invalidateQueries({ queryKey: ['order-detail', id] })
      queryClient.invalidateQueries({ queryKey: ['pending-orders'] })
    }
  })

  const progressMutation = useMutation({
    mutationFn: (progress: number) => updateProductionProgress(id!, progress),
    onSuccess: () => {
      message.success('进度已更新')
      setProgressModal(false)
      queryClient.invalidateQueries({ queryKey: ['order-detail', id] })
      form.resetFields()
    }
  })

  const readyMutation = useMutation({
    mutationFn: () => markAsReadyToShip(id!),
    onSuccess: () => {
      message.success('已标记为可发货')
      queryClient.invalidateQueries({ queryKey: ['order-detail', id] })
    }
  })

  const batchMutation = useMutation({
    mutationFn: (data: { items: BatchItem[] }) => createShipmentBatch({
      orderId: id!,
      items: data.items
    }),
    onSuccess: () => {
      message.success('批次创建成功')
      setBatchModal(false)
      queryClient.invalidateQueries({ queryKey: ['order-batches', id] })
      queryClient.invalidateQueries({ queryKey: ['order-detail', id] })
      batchForm.resetFields()
      setSelectedItem(null)
    }
  })

  const handleProgressSubmit = (values: { progress: number }) => {
    progressMutation.mutate(values.progress)
  }

  const handleBatchSubmit = (values: { quantity: number }) => {
    if (!selectedItem) return
    const batchItems: BatchItem[] = [{
      id: `${Date.now()}`,
      productId: selectedItem.productId,
      productName: selectedItem.productName,
      productCode: selectedItem.productCode,
      specification: selectedItem.specification,
      quantity: values.quantity,
      unit: selectedItem.unit
    }]
    batchMutation.mutate({ items: batchItems })
  }

  const canAccept = order?.status === 'pending_accept'
  const canUpdateProgress = order?.status === 'accepted' || order?.status === 'stocking'
  const canMarkReady = order?.status === 'stocking' && order?.productionProgress >= 100
  const canCreateBatch = order?.status === 'ready_to_ship' || order?.status === 'partial_shipped'

  if (isLoading) return <Card loading />

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>返回</Button>
            <Title level={4} style={{ margin: 0 }}>
              订单详情 - {order?.orderNo}
            </Title>
            <StatusBadge status={order?.status || ''} type="order" />
            <StatusBadge status={order?.priority || ''} type="order" />
          </Space>
          <Space>
            {canAccept && (
              <Button
                type="primary"
                icon={<CheckOutlined />}
                onClick={() => acceptMutation.mutate()}
                loading={acceptMutation.isPending}
              >
                确认接单
              </Button>
            )}
            {canUpdateProgress && (
              <Button
                icon={<EditOutlined />}
                onClick={() => setProgressModal(true)}
              >
                更新进度
              </Button>
            )}
            {canMarkReady && (
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={() => readyMutation.mutate()}
                loading={readyMutation.isPending}
              >
                标记可发货
              </Button>
            )}
            {canCreateBatch && (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate(`/shipment/batch?orderId=${order?.id}`)}
              >
                创建发货批次
              </Button>
            )}
          </Space>
        </div>

        <Card title="基本信息">
          <Descriptions column={3}>
            <Descriptions.Item label="订单编号">{order?.orderNo}</Descriptions.Item>
            <Descriptions.Item label="客户名称">{order?.customerName}</Descriptions.Item>
            <Descriptions.Item label="订单金额">¥{order?.totalAmount?.toFixed(2)}</Descriptions.Item>
            <Descriptions.Item label="下单时间">
              {dayjs(order?.createdAt).format('YYYY-MM-DD HH:mm')}
            </Descriptions.Item>
            <Descriptions.Item label="要求交货">
              {dayjs(order?.deliveryDate).format('YYYY-MM-DD')}
            </Descriptions.Item>
            <Descriptions.Item label="订单状态">
              <StatusBadge status={order?.status || ''} type="order" />
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card title="生产与发货进度">
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <Text strong style={{ marginBottom: 8, display: 'block' }}>生产进度</Text>
              <ProgressBar
                percent={order?.productionProgress || 0}
                label={`${order?.productionProgress || 0}%`}
              />
            </div>
            <div>
              <Text strong style={{ marginBottom: 8, display: 'block' }}>发货进度</Text>
              <BatchProgress
                batches={batches || []}
                totalQuantity={order?.totalQuantity || 0}
              />
            </div>
          </Space>
        </Card>

        <Card title="商品清单">
          <List
            dataSource={order?.items}
            renderItem={(item: OrderItem) => (
              <List.Item
                key={item.id}
                actions={[
                  canCreateBatch && (
                    <Button
                      type="link"
                      size="small"
                      icon={<PlusOutlined />}
                      onClick={() => {
                        setSelectedItem(item)
                        batchForm.setFieldsValue({
                          quantity: Math.min(item.quantity - (item.stockQuantity || 0), item.quantity)
                        })
                        setBatchModal(true)
                      }}
                    >
                      创建批次
                    </Button>
                  )
                ]}
              >
                <List.Item.Meta
                  title={item.productName}
                  description={
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <Space>
                        <Tag>编码: {item.productCode}</Tag>
                        <Tag>规格: {item.specification}</Tag>
                        <Tag>单位: {item.unit}</Tag>
                      </Space>
                      <Space>
                        <span>数量: {item.quantity} {item.unit}</span>
                        <span>单价: ¥{item.unitPrice}</span>
                        <span style={{ color: item.stockQuantity < item.safetyStock ? '#ff4d4f' : undefined }}>
                          库存: {item.stockQuantity}
                          {item.stockQuantity < item.safetyStock && <Tag color="red">低于安全库存</Tag>}
                        </span>
                        <span>安全库存: {item.safetyStock}</span>
                      </Space>
                    </Space>
                  }
                />
                <div style={{ width: 200 }}>
                  <Text strong>¥{(item.quantity * item.unitPrice).toFixed(2)}</Text>
                </div>
              </List.Item>
            )}
          />
        </Card>

        {batches && batches.length > 0 && (
          <Card title="发货批次">
            <List
              dataSource={batches}
              renderItem={(batch: ShipmentBatch) => (
                <List.Item key={batch.id}>
                  <List.Item.Meta
                    title={
                      <Space>
                        <span>{batch.batchNo}</span>
                        <StatusBadge status={batch.status} type="batch" />
                      </Space>
                    }
                    description={
                      <Space>
                        <span>商品数: {batch.items?.length || 0}</span>
                        <span>数量: {batch.shippedQuantity}/{batch.totalQuantity}</span>
                        {batch.trackingNo && <span>物流单号: {batch.trackingNo}</span>}
                        {batch.logisticsCompany && <span>物流公司: {batch.logisticsCompany}</span>}
                        <span>创建时间: {dayjs(batch.createdAt).format('YYYY-MM-DD HH:mm')}</span>
                      </Space>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        )}
      </Space>

      <Modal
        title="更新生产进度"
        open={progressModal}
        onCancel={() => setProgressModal(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleProgressSubmit}>
          <Form.Item
            name="progress"
            label="生产进度 (%)"
            rules={[{ required: true, message: '请输入进度' }]}
          >
            <InputNumber min={0} max={100} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={progressMutation.isPending}>
                确定
              </Button>
              <Button onClick={() => setProgressModal(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="创建发货批次"
        open={batchModal}
        onCancel={() => {
          setBatchModal(false)
          setSelectedItem(null)
        }}
        footer={null}
      >
        {selectedItem && (
          <div>
            <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="商品">{selectedItem.productName}</Descriptions.Item>
              <Descriptions.Item label="规格">{selectedItem.specification}</Descriptions.Item>
              <Descriptions.Item label="单位">{selectedItem.unit}</Descriptions.Item>
              <Descriptions.Item label="订单数量">{selectedItem.quantity} {selectedItem.unit}</Descriptions.Item>
              <Descriptions.Item label="可用库存">{selectedItem.stockQuantity} {selectedItem.unit}</Descriptions.Item>
            </Descriptions>
            <Divider style={{ margin: '12px 0' }} />
            <Form form={batchForm} layout="vertical" onFinish={handleBatchSubmit}>
              <Form.Item
                name="quantity"
                label="发货数量"
                rules={[
                  { required: true, message: '请输入发货数量' },
                  {
                    validator: (_, value) => {
                      if (value > selectedItem.quantity) {
                        return Promise.reject('不能超过订单数量')
                      }
                      if (value > selectedItem.stockQuantity) {
                        return Promise.reject('不能超过库存数量')
                      }
                      return Promise.resolve()
                    }
                  }
                ]}
              >
                <InputNumber
                  min={1}
                  max={Math.min(selectedItem.quantity, selectedItem.stockQuantity)}
                  style={{ width: '100%' }}
                />
              </Form.Item>
              <Form.Item>
                <Space>
                  <Button type="primary" htmlType="submit" loading={batchMutation.isPending}>
                    创建批次
                  </Button>
                  <Button onClick={() => {
                    setBatchModal(false)
                    setSelectedItem(null)
                  }}>取消</Button>
                </Space>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default ProductionDetailPage
