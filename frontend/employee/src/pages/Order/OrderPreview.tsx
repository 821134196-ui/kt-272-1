import React, { useState, useEffect } from 'react'
import {
  Card,
  Button,
  Descriptions,
  List,
  Tag,
  Spin,
  Alert,
  Divider,
  Modal,
  message,
  Row,
  Col
} from 'antd'
import {
  ArrowLeftOutlined,
  ShoppingOutlined,
  CheckCircleOutlined,
  WarningOutlined
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { useMutation, useQuery } from '@tanstack/react-query'
import { selfApi, CreateOrderRequest } from '../../api/self'
import { useAuthStore } from '../../store/useAuthStore'
import { useSelfStore } from '../../store/useSelfStore'
import AddressSelector from '../../components/AddressSelector'
import { Address } from '../../types'

interface LocationState {
  templateId: string
  selectedItems: Record<string, string[]>
  totalPrice: number
}

const OrderPreview: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as LocationState
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null)
  const [orderMessage, setOrderMessage] = useState('')
  const [confirmModalOpen, setConfirmModalOpen] = useState(false)

  const { quota, setQuota } = useAuthStore()
  const { selectedTemplate, resetCustomization } = useSelfStore()

  useEffect(() => {
    if (!state || !state.templateId) {
      message.error('无效的订单信息，请重新选择礼盒')
      navigate('/giftbox')
    }
  }, [state, navigate])

  const previewData: CreateOrderRequest | null = state
    ? {
        templateId: state.templateId,
        selectedItems: state.selectedItems,
        addressId: selectedAddress?.id || ''
      }
    : null

  const { data: previewResult, isLoading: previewLoading } = useQuery({
    queryKey: ['order-preview', previewData],
    queryFn: () => selfApi.previewOrder(previewData!),
    enabled: !!previewData && !!previewData.addressId
  })

  const createOrderMutation = useMutation({
    mutationFn: (data: CreateOrderRequest) => selfApi.createOrder(data),
    onSuccess: (response) => {
      message.success('订单创建成功')
      resetCustomization()
      if (previewResult) {
        setQuota({
          ...quota!,
          usedQuota: quota!.usedQuota + previewResult.totalPrice,
          remainingQuota: quota!.remainingQuota - previewResult.totalPrice
        })
      }
      navigate(`/orders/${response.id}`)
    }
  })

  const handleAddressChange = (address: Address) => {
    setSelectedAddress(address)
  }

  const handleSubmit = () => {
    if (!selectedAddress) {
      message.warning('请选择收货地址')
      return
    }
    setConfirmModalOpen(true)
  }

  const handleConfirmOrder = async () => {
    if (!state || !selectedAddress) return

    try {
      await createOrderMutation.mutateAsync({
        templateId: state.templateId,
        selectedItems: state.selectedItems,
        addressId: selectedAddress.id,
        message: orderMessage
      })
    } catch (error) {
      console.error('Create order error:', error)
    }
  }

  const handleBack = () => {
    navigate(-1)
  }

  if (!state) {
    return null
  }

  const isOverBudget = previewResult ? !previewResult.isWithinBudget : false
  const totalPrice = previewResult?.totalPrice || state.totalPrice

  return (
    <div>
      <Card style={{ marginBottom: 24 }}>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={handleBack}
          style={{ marginBottom: 16 }}
        >
          返回修改
        </Button>

        <h2 style={{ margin: 0 }}>订单预览</h2>
        <p style={{ margin: '8px 0 0 0', color: '#999' }}>
          请确认订单信息无误后提交
        </p>
      </Card>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card title="礼盒信息" style={{ marginBottom: 24 }}>
            {selectedTemplate && (
              <div>
                <h3 style={{ margin: '0 0 12px 0' }}>{selectedTemplate.name}</h3>
                <p style={{ color: '#666', marginBottom: 16 }}>
                  {selectedTemplate.description}
                </p>
              </div>
            )}

            <Divider />

            <h4 style={{ margin: '0 0 16px 0' }}>已选商品</h4>
            {previewResult ? (
              <List
                dataSource={previewResult.items}
                renderItem={(item) => (
                  <List.Item
                    style={{
                      padding: '12px 0',
                      borderBottom: '1px solid #f0f0f0'
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        width: '100%'
                      }}
                    >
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
                          数量: {item.quantity}
                        </div>
                      </div>
                      <div style={{ color: '#ff4d4f', fontWeight: 500 }}>
                        ¥{item.price}
                      </div>
                    </div>
                  </List.Item>
                )}
              />
            ) : (
              <Spin tip="加载商品信息..." />
            )}
          </Card>

          <Card title="收货地址" style={{ marginBottom: 24 }}>
            <AddressSelector
              value={selectedAddress?.id}
              onChange={handleAddressChange}
            />
          </Card>

          <Card title="订单留言" style={{ marginBottom: 24 }}>
            <textarea
              placeholder="如有特殊要求请在此留言（选填）"
              value={orderMessage}
              onChange={(e) => setOrderMessage(e.target.value)}
              style={{
                width: '100%',
                minHeight: 80,
                padding: 12,
                border: '1px solid #d9d9d9',
                borderRadius: 6,
                resize: 'vertical'
              }}
              maxLength={200}
            />
            <div style={{ textAlign: 'right', color: '#999', fontSize: 12, marginTop: 4 }}>
              {orderMessage.length}/200
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <div style={{ position: 'sticky', top: 24 }}>
            <Card title="预算校验">
              {previewLoading ? (
                <Spin tip="计算中..." />
              ) : previewResult ? (
                <div>
                  {isOverBudget ? (
                    <Alert
                      message="超出预算"
                      description={`超出预算 ¥${totalPrice - previewResult.availableQuota}，请调整选择或联系管理员`}
                      type="error"
                      showIcon
                      icon={<WarningOutlined />}
                      style={{ marginBottom: 16 }}
                    />
                  ) : (
                    <Alert
                      message="预算充足"
                      description="订单金额在可用额度范围内"
                      type="success"
                      showIcon
                      icon={<CheckCircleOutlined />}
                      style={{ marginBottom: 16 }}
                    />
                  )}

                  <Divider style={{ margin: '16px 0' }} />

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: 12
                    }}
                  >
                    <span style={{ color: '#666' }}>可用额度</span>
                    <span style={{ fontWeight: 500 }}>
                      ¥{previewResult.availableQuota}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: 12
                    }}
                  >
                    <span style={{ color: '#666' }}>订单金额</span>
                    <span style={{ fontWeight: 500, color: '#ff4d4f' }}>
                      ¥{totalPrice}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      paddingTop: 12,
                      borderTop: '1px solid #f0f0f0'
                    }}
                  >
                    <span style={{ color: '#666' }}>下单后剩余</span>
                    <span
                      style={{
                        fontWeight: 600,
                        color: isOverBudget ? '#ff4d4f' : '#52c41a'
                      }}
                    >
                      ¥{previewResult.remainingQuotaAfterOrder}
                    </span>
                  </div>

                  <Divider style={{ margin: '16px 0' }} />

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 18,
                      fontWeight: 600
                    }}
                  >
                    <span>应付金额</span>
                    <span style={{ color: '#ff4d4f' }}>¥{totalPrice}</span>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: '#999', padding: 20 }}>
                  请先选择收货地址
                </div>
              )}
            </Card>

            <Button
              type="primary"
              size="large"
              icon={<ShoppingOutlined />}
              onClick={handleSubmit}
              disabled={!selectedAddress || isOverBudget || createOrderMutation.isPending}
              loading={createOrderMutation.isPending}
              style={{
                width: '100%',
                height: 48,
                marginTop: 16,
                fontSize: 16
              }}
            >
              {isOverBudget ? '超出预算，无法提交' : '提交订单'}
            </Button>
          </div>
        </Col>
      </Row>

      <Modal
        title="确认提交订单"
        open={confirmModalOpen}
        onCancel={() => setConfirmModalOpen(false)}
        onOk={handleConfirmOrder}
        okText="确认提交"
        cancelText="取消"
        confirmLoading={createOrderMutation.isPending}
        width={520}
      >
        {previewResult && (
          <div>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="礼盒名称">
                {previewResult.giftboxName}
              </Descriptions.Item>
              <Descriptions.Item label="商品数量">
                {previewResult.items.length} 件
              </Descriptions.Item>
              <Descriptions.Item label="订单金额">
                <span style={{ color: '#ff4d4f', fontWeight: 600 }}>
                  ¥{previewResult.totalPrice}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="可用额度">
                ¥{previewResult.availableQuota}
              </Descriptions.Item>
              <Descriptions.Item label="下单后剩余">
                <span
                  style={{
                    color:
                      previewResult.remainingQuotaAfterOrder >= 0
                        ? '#52c41a'
                        : '#ff4d4f',
                    fontWeight: 600
                  }}
                >
                  ¥{previewResult.remainingQuotaAfterOrder}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="收货人">
                {previewResult.address.recipientName} ·{' '}
                {previewResult.address.phone}
              </Descriptions.Item>
              <Descriptions.Item label="收货地址">
                {previewResult.address.province} {previewResult.address.city}{' '}
                {previewResult.address.district} {previewResult.address.detail}
              </Descriptions.Item>
            </Descriptions>

            <div
              style={{
                marginTop: 16,
                padding: 12,
                background: '#fff7e6',
                border: '1px solid #ffd591',
                borderRadius: 6
              }}
            >
              <div style={{ fontWeight: 500, marginBottom: 4 }}>温馨提示</div>
              <div style={{ color: '#666', fontSize: 12 }}>
                订单提交后将进入审核流程，审核通过后将安排发货。
                请确认收货地址正确无误。
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default OrderPreview
