import React, { useState } from 'react'
import {
  Button,
  Space,
  Input,
  Typography,
  Tag,
  Modal,
  Form,
  Select,
  InputNumber,
  message,
  Card,
  Descriptions,
  List
} from 'antd'
import {
  SearchOutlined,
  PlusOutlined,
  SendOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import DataTable from '@/components/DataTable'
import StatusBadge from '@/components/StatusBadge'
import { getReplacementRequests, createReplacementRequest, getReplacementProducts } from '@/api/stock'
import { getPendingOrders } from '@/api/production'
import { ReplacementRequest, ReplacementProduct, Order, OrderItem } from '@/types'

const { Title, Text } = Typography
const { Option } = Select

const StockReplacementPage: React.FC = () => {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string>('')
  const [createModal, setCreateModal] = useState(false)
  const [detailModal, setDetailModal] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<ReplacementRequest | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<OrderItem | null>(null)
  const [selectedReplacement, setSelectedReplacement] = useState<ReplacementProduct | null>(null)
  const [form] = Form.useForm()
  const queryClient = useQueryClient()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['replacement-requests', page, pageSize, keyword, status],
    queryFn: () => getReplacementRequests({ page, pageSize })
  })

  const { data: ordersData } = useQuery({
    queryKey: ['pending-orders-replacement'],
    queryFn: () => getPendingOrders({ page: 1, pageSize: 100 })
  })

  const { data: replacements, isLoading: replacementsLoading } = useQuery({
    queryKey: ['replacement-products', selectedProduct?.productId],
    queryFn: () => getReplacementProducts(selectedProduct?.productId!),
    enabled: !!selectedProduct?.productId
  })

  const createMutation = useMutation({
    mutationFn: (data: {
      orderId: string
      originalProductId: string
      replacementProductId: string
      quantity: number
      reason: string
    }) => createReplacementRequest(data),
    onSuccess: () => {
      message.success('替换申请已提交，等待审批')
      setCreateModal(false)
      setSelectedOrder(null)
      setSelectedProduct(null)
      setSelectedReplacement(null)
      form.resetFields()
      queryClient.invalidateQueries({ queryKey: ['replacement-requests'] })
    }
  })

  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage)
    setPageSize(newPageSize)
  }

  const handleCreateSubmit = (values: any) => {
    if (!selectedOrder || !selectedProduct || !selectedReplacement) {
      message.error('请完善替换信息')
      return
    }
    createMutation.mutate({
      orderId: selectedOrder.id,
      originalProductId: selectedProduct.productId,
      replacementProductId: selectedReplacement.productId,
      quantity: values.quantity,
      reason: values.reason
    })
  }

  const getIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />
      case 'rejected':
        return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
      default:
        return <ClockCircleOutlined style={{ color: '#fa8c16' }} />
    }
  }

  const columns = [
    {
      title: '申请编号',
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
      render: (text: string) => <span style={{ fontFamily: 'monospace' }}>{text}</span>
    },
    {
      title: '原商品',
      key: 'original',
      width: 200,
      render: (_: any, record: ReplacementRequest) => (
        <div>
          <div style={{ fontWeight: 500 }}>{record.originalProductName}</div>
        </div>
      )
    },
    {
      title: '替换商品',
      key: 'replacement',
      width: 200,
      render: (_: any, record: ReplacementRequest) => (
        <div>
          <div style={{ fontWeight: 500, color: '#1890ff' }}>{record.replacementProductName}</div>
        </div>
      )
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (val: string) => (
        <Space>
          {getIcon(val)}
          <StatusBadge status={val} type="replacement" />
        </Space>
      )
    },
    {
      title: '申请时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
      render: (val: string) => dayjs(val).format('YYYY-MM-DD HH:mm')
    },
    {
      title: '审批时间',
      dataIndex: 'approvedAt',
      key: 'approvedAt',
      width: 160,
      render: (val: string) => val ? dayjs(val).format('YYYY-MM-DD HH:mm') : <Text type="secondary">-</Text>
    },
    {
      title: '审批人',
      dataIndex: 'approver',
      key: 'approver',
      width: 100,
      render: (val: string) => val || <Text type="secondary">-</Text>
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      fixed: 'right' as const,
      render: (_: any, record: ReplacementRequest) => (
        <Button
          type="link"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => {
            setSelectedRequest(record)
            setDetailModal(true)
          }}
        >
          详情
        </Button>
      )
    }
  ]

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>缺货替换</Title>
          <Space>
            <Input
              placeholder="搜索订单号/商品名称"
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
              <Option value="pending">待审批</Option>
              <Option value="approved">已批准</Option>
              <Option value="rejected">已拒绝</Option>
            </Select>
            <Button type="primary" onClick={() => refetch()}>刷新</Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModal(true)}>
              提交替换申请
            </Button>
          </Space>
        </div>

        <DataTable<ReplacementRequest>
          data={data}
          loading={isLoading || createMutation.isPending}
          columns={columns}
          onPageChange={handlePageChange}
          rowKey="id"
        />
      </Space>

      <Modal
        title="提交缺货替换申请"
        open={createModal}
        onCancel={() => {
          setCreateModal(false)
          setSelectedOrder(null)
          setSelectedProduct(null)
          setSelectedReplacement(null)
        }}
        width={900}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateSubmit}>
          <Form.Item
            name="orderId"
            label="选择订单"
            rules={[{ required: true, message: '请选择订单' }]}
          >
            <Select
              placeholder="请选择缺货的订单"
              onChange={(orderId) => {
                const order = ordersData?.list.find(o => o.id === orderId)
                setSelectedOrder(order || null)
                setSelectedProduct(null)
                setSelectedReplacement(null)
              }}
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

          {selectedOrder && (
            <Card title="订单商品列表" size="small" style={{ marginBottom: 16 }}>
              <List
                dataSource={selectedOrder.items}
                renderItem={(item: OrderItem) => {
                  const isLowStock = item.stockQuantity < item.safetyStock
                  return (
                    <List.Item
                      key={item.productId}
                      style={{
                        background: isLowStock ? '#fff1f0' : undefined,
                        borderRadius: 8,
                        marginBottom: 8,
                        border: selectedProduct?.productId === item.productId ? '2px solid #1890ff' : '1px solid #f0f0f0'
                      }}
                      onClick={() => {
                        if (isLowStock) {
                          setSelectedProduct(item)
                          setSelectedReplacement(null)
                        }
                      }}
                    >
                      <List.Item.Meta
                        title={
                          <Space>
                            <span style={{ fontWeight: 500 }}>{item.productName}</span>
                            {isLowStock && <Tag color="red">库存不足</Tag>}
                          </Space>
                        }
                        description={
                          <Space>
                            <Tag>编码: {item.productCode}</Tag>
                            <Tag>规格: {item.specification}</Tag>
                            <Tag>需求: {item.quantity} {item.unit}</Tag>
                            <Tag color={isLowStock ? 'red' : 'green'}>
                              库存: {item.stockQuantity} / 安全: {item.safetyStock}
                            </Tag>
                          </Space>
                        }
                      />
                      {isLowStock && (
                        <Button
                          type={selectedProduct?.productId === item.productId ? 'primary' : 'default'}
                          size="small"
                          disabled={!isLowStock}
                        >
                          选择
                        </Button>
                      )}
                    </List.Item>
                  )
                }}
              />
            </Card>
          )}

          {selectedProduct && (
            <>
              <Descriptions column={2} size="small" style={{ marginBottom: 16 }}>
                <Descriptions.Item label="缺货商品">{selectedProduct.productName}</Descriptions.Item>
                <Descriptions.Item label="商品编码">{selectedProduct.productCode}</Descriptions.Item>
                <Descriptions.Item label="当前库存">{selectedProduct.stockQuantity} {selectedProduct.unit}</Descriptions.Item>
                <Descriptions.Item label="需求数量">{selectedProduct.quantity} {selectedProduct.unit}</Descriptions.Item>
              </Descriptions>

              <Card title="推荐替代商品" size="small" loading={replacementsLoading} style={{ marginBottom: 16 }}>
                {replacements && replacements.length > 0 ? (
                  <List
                    dataSource={replacements}
                    renderItem={(item: ReplacementProduct) => (
                      <List.Item
                        key={item.id}
                        style={{
                          borderRadius: 8,
                          marginBottom: 8,
                          border: selectedReplacement?.id === item.id ? '2px solid #52c41a' : '1px solid #f0f0f0',
                          background: selectedReplacement?.id === item.id ? '#f6ffed' : undefined
                        }}
                        onClick={() => setSelectedReplacement(item)}
                      >
                        <List.Item.Meta
                          title={
                            <Space>
                              <span style={{ fontWeight: 500 }}>{item.productName}</span>
                              <StatusBadge status={item.compatibility} type="replacement" />
                            </Space>
                          }
                          description={
                            <Space>
                              <Tag>编码: {item.productCode}</Tag>
                              <Tag>规格: {item.specification}</Tag>
                              <Tag color="green">库存: {item.stockQuantity}</Tag>
                              <Tag color={item.priceDifference > 0 ? 'red' : item.priceDifference < 0 ? 'green' : 'default'}>
                                差价: {item.priceDifference > 0 ? '+' : ''}¥{item.priceDifference.toFixed(2)}
                              </Tag>
                            </Space>
                          }
                        />
                        <Button
                          type={selectedReplacement?.id === item.id ? 'primary' : 'default'}
                          size="small"
                        >
                          选择
                        </Button>
                      </List.Item>
                    )}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: 20, color: '#999' }}>
                    暂无推荐的替代商品
                  </div>
                )}
              </Card>

              {selectedReplacement && (
                <>
                  <Descriptions column={2} size="small" style={{ marginBottom: 16, background: '#f6ffed', padding: 16, borderRadius: 8 }}>
                    <Descriptions.Item label="替代商品">{selectedReplacement.productName}</Descriptions.Item>
                    <Descriptions.Item label="商品编码">{selectedReplacement.productCode}</Descriptions.Item>
                    <Descriptions.Item label="可用库存">{selectedReplacement.stockQuantity} {selectedProduct.unit}</Descriptions.Item>
                    <Descriptions.Item label="兼容性">
                      <StatusBadge status={selectedReplacement.compatibility} type="replacement" />
                    </Descriptions.Item>
                  </Descriptions>

                  <Form.Item
                    name="quantity"
                    label="替换数量"
                    rules={[{ required: true, message: '请输入替换数量' }]}
                    initialValue={Math.min(selectedProduct.quantity, selectedReplacement.stockQuantity)}
                  >
                    <InputNumber
                      min={1}
                      max={Math.min(selectedProduct.quantity, selectedReplacement.stockQuantity)}
                      style={{ width: '100%' }}
                    />
                  </Form.Item>

                  <Form.Item
                    name="reason"
                    label="替换原因"
                    rules={[{ required: true, message: '请输入替换原因' }]}
                  >
                    <Input.TextArea
                      rows={3}
                      placeholder="请详细说明替换原因..."
                    />
                  </Form.Item>
                </>
              )}
            </>
          )}

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SendOutlined />}
                loading={createMutation.isPending}
                disabled={!selectedReplacement}
              >
                提交审批
              </Button>
              <Button onClick={() => {
                setCreateModal(false)
                setSelectedOrder(null)
                setSelectedProduct(null)
                setSelectedReplacement(null)
              }}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="替换申请详情"
        open={detailModal}
        onCancel={() => {
          setDetailModal(false)
          setSelectedRequest(null)
        }}
        footer={[
          <Button key="close" onClick={() => {
            setDetailModal(false)
            setSelectedRequest(null)
          }}>
            关闭
          </Button>
        ]}
        width={600}
      >
        {selectedRequest && (
          <div>
            <Card style={{ marginBottom: 16 }}>
              <Descriptions column={2} size="small">
                <Descriptions.Item label="申请编号">{selectedRequest.id}</Descriptions.Item>
                <Descriptions.Item label="关联订单">{selectedRequest.orderNo}</Descriptions.Item>
                <Descriptions.Item label="申请状态">
                  <Space>
                    {getIcon(selectedRequest.status)}
                    <StatusBadge status={selectedRequest.status} type="replacement" />
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="申请时间">
                  {dayjs(selectedRequest.createdAt).format('YYYY-MM-DD HH:mm')}
                </Descriptions.Item>
                {selectedRequest.approvedAt && (
                  <Descriptions.Item label="审批时间">
                    {dayjs(selectedRequest.approvedAt).format('YYYY-MM-DD HH:mm')}
                  </Descriptions.Item>
                )}
                {selectedRequest.approver && (
                  <Descriptions.Item label="审批人">{selectedRequest.approver}</Descriptions.Item>
                )}
              </Descriptions>
            </Card>

            <Row gutter={16}>
              <Col span={12}>
                <Card title="原商品" style={{ background: '#fff1f0' }}>
                  <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 8 }}>
                    {selectedRequest.originalProductName}
                  </div>
                  <div style={{ fontSize: 14, color: '#666' }}>
                    数量: {selectedRequest.quantity}
                  </div>
                </Card>
              </Col>
              <Col span={12}>
                <Card title="替换商品" style={{ background: '#f6ffed' }}>
                  <div style={{ fontWeight: 500, fontSize: 16, marginBottom: 8, color: '#52c41a' }}>
                    {selectedRequest.replacementProductName}
                  </div>
                  <div style={{ fontSize: 14, color: '#666' }}>
                    数量: {selectedRequest.quantity}
                  </div>
                </Card>
              </Col>
            </Row>

            <Card title="替换原因" style={{ marginTop: 16 }}>
              <Text>{selectedRequest.reason}</Text>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default StockReplacementPage
