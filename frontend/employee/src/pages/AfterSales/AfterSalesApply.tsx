import React, { useState, useEffect } from 'react'
import {
  Card,
  Button,
  Radio,
  Form,
  Input,
  Upload,
  Select,
  Checkbox,
  message,
  Spin,
  Empty,
  Row,
  Col,
  Alert,
  Modal
} from 'antd'
import {
  ArrowLeftOutlined,
  UploadOutlined,
  SendOutlined
} from '@ant-design/icons'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { afterSalesApi, AfterSalesApplyRequest } from '../../api/aftersales'
import { selfApi } from '../../api/self'
import { Order, AfterSalesItem } from '../../types'

const { TextArea } = Input
const { Option } = Select
const { CheckboxGroup } = Checkbox

const AfterSalesApply: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('orderId')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [form] = Form.useForm()

  const { data: orders, isLoading: ordersLoading } = useQuery({
    queryKey: ['eligible-orders'],
    queryFn: () => selfApi.getOrders({ status: 'signed', pageSize: 100 })
  })

  const { data: orderDetail, isLoading: orderLoading } = useQuery({
    queryKey: ['order-detail-for-aftersales', orderId],
    queryFn: () => selfApi.getOrderDetail(orderId!),
    enabled: !!orderId,
    onSuccess: (data) => {
      setSelectedOrder(data)
    }
  })

  useEffect(() => {
    if (orderDetail) {
      setSelectedOrder(orderDetail)
    }
  }, [orderDetail])

  const applyMutation = useMutation({
    mutationFn: (data: AfterSalesApplyRequest) => afterSalesApi.apply(data),
    onSuccess: (response) => {
      message.success('售后申请提交成功')
      navigate(`/after-sales/${response.id}`)
    }
  })

  const handleOrderChange = (value: string) => {
    const order = orders?.list.find((o) => o.id === value)
    setSelectedOrder(order || null)
    setSelectedItems([])
  }

  const handleItemChange = (values: string[]) => {
    setSelectedItems(values)
  }

  const handleUploadChange = (fileList: any[]) => {
    return fileList
  }

  const handleSubmit = async () => {
    if (!selectedOrder) {
      message.warning('请选择订单')
      return
    }
    if (selectedItems.length === 0) {
      message.warning('请选择需要售后的商品')
      return
    }

    try {
      const values = await form.validateFields()

      const fileList = form.getFieldValue('photos') || []
      const photoUrls = fileList
        .filter((file: any) => file.status === 'done')
        .map((file: any) => file.response?.url || file.url)
        .filter(Boolean)

      const requestData: AfterSalesApplyRequest = {
        orderId: selectedOrder.id,
        type: values.type,
        itemIds: selectedItems,
        reason: values.reason,
        description: values.description,
        photos: photoUrls
      }

      Modal.confirm({
        title: '确认提交',
        content: '确认提交售后申请吗？提交后将进入审核流程。',
        okText: '确认提交',
        cancelText: '取消',
        onOk: () => applyMutation.mutateAsync(requestData)
      })
    } catch (error) {
      console.error('Validation error:', error)
    }
  }

  const reasonOptions = [
    { value: 'quality', label: '质量问题' },
    { value: 'damaged', label: '商品破损' },
    { value: 'wrong', label: '发错商品' },
    { value: 'missing', label: '商品缺失' },
    { value: 'other', label: '其他原因' }
  ]

  const typeOptions = [
    {
      value: 'reissue',
      label: '补发',
      description: '重新发送缺失或破损的商品'
    },
    {
      value: 'exchange',
      label: '换货',
      description: '退回商品，更换新的商品'
    },
    {
      value: 'return',
      label: '退货',
      description: '退回商品，申请退款'
    }
  ]

  if (ordersLoading || (orderId && orderLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Spin tip="加载中..." size="large" />
      </div>
    )
  }

  const eligibleOrders = orders?.list.filter(
    (o) => o.status === 'signed' || o.status === 'delivered'
  )

  return (
    <div>
      <Card style={{ marginBottom: 24 }}>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/after-sales')}
          style={{ marginBottom: 16 }}
        >
          返回列表
        </Button>

        <h2 style={{ margin: 0 }}>申请售后</h2>
        <p style={{ margin: '8px 0 0 0', color: '#999' }}>
          请选择需要售后的订单和商品
        </p>
      </Card>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Form form={form} layout="vertical">
            <Card title="选择订单" style={{ marginBottom: 24 }}>
              <Form.Item
                name="orderId"
                label="选择订单"
                rules={[{ required: true, message: '请选择订单' }]}
                initialValue={orderId || undefined}
              >
                <Select
                  placeholder="请选择需要售后的订单"
                  onChange={handleOrderChange}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
                  }
                  options={eligibleOrders?.map((order) => ({
                    value: order.id,
                    label: `${order.orderNo} - ${order.giftboxName}
                  }))}
                />
              </Form.Item>

              {selectedOrder && (
                <div
                  style={{
                    marginTop: 16,
                    padding: 16,
                    background: '#fafafa',
                    borderRadius: 8
                  }}
                >
                  <div style={{ marginBottom: 8 }}>
                    <span style={{ color: '#999' }}>订单号：</span>
                    <span style={{ fontFamily: 'monospace' }}>{selectedOrder.orderNo}</span>
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <span style={{ color: '#999' }}>礼盒名称：</span>
                    <span>{selectedOrder.giftboxName}</span>
                  </div>
                </div>
              )}
            </Card>

            {selectedOrder && (
              <Card title="选择商品" style={{ marginBottom: 24 }}>
                <Form.Item
                name="itemIds"
                label="请选择需要售后的商品"
                rules={[{ required: true, message: '请选择商品' }]}
              >
                <CheckboxGroup
                value={selectedItems}
                onChange={handleItemChange}
                style={{ width: '100%' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {selectedOrder.items.map((item) => (
                    <Checkbox
                      key={item.itemId}
                      value={item.itemId}
                      style={{
                        width: '100%',
                        padding: 12,
                        border: selectedItems.includes(item.itemId)
                          ? '1px solid #1677ff'
                          : '1px solid #d9d9d9',
                        borderRadius: 6
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            background: '#f0f0f0',
                            borderRadius: 6,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 20
                          }}
                        >
                          🎀
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 500 }}>{item.itemName}</div>
                          <div style={{ color: '#999', fontSize: 12 }}>
                            数量: {item.quantity} · 单价: ¥{item.price}
                          </div>
                        </div>
                        <div style={{ color: '#ff4d4f', fontWeight: 500 }}>
                          小计: ¥{item.price * item.quantity}
                        </div>
                      </div>
                    </Checkbox>
                  ))}
                </div>
              </CheckboxGroup>
            </Card>
            )}

            {selectedOrder && (
              <Card title="售后信息" style={{ marginBottom: 24 }}>
                <Form.Item
                  name="type"
                  label="售后类型"
                  rules={[{ required: true, message: '请选择售后类型' }]}
                >
                  <Radio.Group style={{ width: '100%' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {typeOptions.map((option) => (
                        <Radio.Button
                          key={option.value}
                          value={option.value}
                          style={{
                            width: '100%',
                            height: 'auto',
                            padding: 16,
                            textAlign: 'left'
                          }}
                        >
                          <div style={{ fontWeight: 500 }}>{option.label}</div>
                          <div style={{ color: '#999', fontSize: 12 }}>{option.description}</div>
                        </Radio.Button>
                      ))}
                    </div>
                  </Radio.Group>
                </Form.Item>

                <Form.Item
                  name="reason"
                  label="问题原因"
                  rules={[{ required: true, message: '请选择问题原因' }]}
                >
                  <Select placeholder="请选择问题原因">
                    {reasonOptions.map((option) => (
                      <Option key={option.value} value={option.value}>
                        {option.label}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item
                  name="description"
                  label="详细描述"
                  rules={[
                    { required: true, message: '请详细描述问题' },
                    { min: 10, message: '描述至少10个字符' }
                  ]}
                >
                  <TextArea
                    rows={4}
                    placeholder="请详细描述遇到的问题，包括问题发生的时间、地点、具体情况等..."
                    maxLength={500}
                    showCount
                  />
                </Form.Item>

                <Form.Item name="photos" label="上传凭证">
                  <Upload
                    listType="picture-card"
                    multiple
                    maxCount={9}
                    action="/api/employee/after-sales/upload"
                    onChange={({ fileList }) => handleUploadChange(fileList)}
                    beforeUpload={(file) => {
                      const isImage = file.type.startsWith('image/')
                      if (!isImage) {
                        message.error('只能上传图片文件')
                        return Upload.LIST_IGNORE
                      }
                      const isLt5M = file.size / 1024 / 1024 < 5
                      if (!isLt5M) {
                        message.error('图片大小不能超过 5MB')
                        return Upload.LIST_IGNORE
                      }
                      return true
                    }}
                  >
                    <div>
                      <UploadOutlined />
                      <div style={{ marginTop: 8 }}>上传</div>
                    </div>
                  </Upload>
                  <div style={{ color: '#999', fontSize: 12, marginTop: 8 }}>
                    支持 jpg、png 格式，单张不超过 5MB，最多 9 张
                  </div>
                </Form.Item>
              </Card>
            )}

            {!selectedOrder && (
              <Empty description="请先选择订单" style={{ padding: 40 }} />
            )}

            {selectedOrder && (
              <Button
                type="primary"
                size="large"
                icon={<SendOutlined />}
                onClick={handleSubmit}
                loading={applyMutation.isPending}
                style={{ width: '100%', height: 48, fontSize: 16 }}
              >
                提交申请
              </Button>
            )}
          </Form>
        </Col>

        <Col xs={24} lg={8}>
          <div style={{ position: 'sticky', top: 24 }}>
            <Card title="温馨提示">
              <div style={{ color: '#666', lineHeight: 2 }}>
                <Alert
                  message="售后须知"
                  type="info"
                  showIcon
                  style={{ marginBottom: 16 }}
                />
                <p style={{ margin: 0 }}>
                  <strong>1.</strong> 请在签收后7天内申请售后。
                </p>
                <p style={{ margin: '12px 0 0 0' }}>
                  <strong>2.</strong> 请上传清晰的问题照片作为凭证。
                </p>
                <p style={{ margin: '12px 0 0 0' }}>
                  <strong>3.</strong> 补发：针对商品缺失或破损情况。
                </p>
                <p style={{ margin: '12px 0 0 0' }}>
                  <strong>4.</strong> 换货：需将原商品寄回后再发新商品。
                </p>
                <p style={{ margin: '12px 0 0 0' }}>
                  <strong>5.</strong> 退货：需将商品寄回后退款。
                </p>
                <p style={{ margin: '12px 0 0 0', color: '#999', fontSize: 12 }}>
                  如有疑问，请联系客服：400-XXX-XXXX
                </p>
              </div>
            </Card>
          </div>
        </Col>
      </Row>
    </div>
  )
}

export default AfterSalesApply
