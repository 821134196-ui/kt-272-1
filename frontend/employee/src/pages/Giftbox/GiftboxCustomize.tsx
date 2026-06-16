import React, { useState, useEffect } from 'react'
import {
  Card,
  Row,
  Col,
  Button,
  Tag,
  Checkbox,
  Radio,
  Spin,
  message,
  Divider,
  Modal
} from 'antd'
import {
  ArrowLeftOutlined,
  ShoppingCartOutlined,
  InfoCircleOutlined
} from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { giftboxApi } from '../../api/giftbox'
import { useSelfStore } from '../../store/useSelfStore'
import { useAuthStore } from '../../store/useAuthStore'
import CombinationPreview from '../../components/CombinationPreview'
import { GiftboxGroup, GiftboxItem } from '../../types'

const { CheckboxGroup } = Checkbox
const { RadioGroup } = Radio

const GiftboxCustomize: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [isValid, setIsValid] = useState(false)
  const [previewModalOpen, setPreviewModalOpen] = useState(false)

  const { selectedTemplate, customization, updateSelectedItems, resetCustomization } =
    useSelfStore()
  const { quota } = useAuthStore()

  const { data: template, isLoading } = useQuery({
    queryKey: ['giftbox-detail', id],
    queryFn: () => giftboxApi.getDetail(id!),
    enabled: !!id
  })

  useEffect(() => {
    if (template && !selectedTemplate) {
      useSelfStore.getState().setSelectedTemplate(template)
    }
  }, [template])

  const handleItemChange = (groupId: string, itemIds: string[]) => {
    updateSelectedItems(groupId, itemIds)
  }

  const handleRadioChange = (groupId: string, itemId: string) => {
    updateSelectedItems(groupId, itemId ? [itemId] : [])
  }

  const handlePreviewOrder = () => {
    if (!isValid) {
      message.warning('请先完成正确的商品选择')
      return
    }
    if (
      quota &&
      customization &&
      customization.totalPrice > quota.remainingQuota
    ) {
      message.error('超出预算额度，请调整选择')
      return
    }
    setPreviewModalOpen(true)
  }

  const handleConfirmOrder = () => {
    setPreviewModalOpen(false)
    navigate(`/order/preview`, {
      state: {
        templateId: id,
        selectedItems: customization?.selectedItems,
        totalPrice: customization?.totalPrice
      }
    })
  }

  const renderGroupSelector = (group: GiftboxGroup) => {
    const selected = customization?.selectedItems[group.id] || []

    if (group.type === 'mutuallyExclusive') {
      return (
        <RadioGroup
          value={selected[0]}
          onChange={(e) => handleRadioChange(group.id, e.target.value)}
          style={{ width: '100%' }}
        >
          <Row gutter={[12, 12]}>
            {group.items.map((item) => (
              <Col xs={24} sm={12} key={item.id}>
                <Radio.Button
                  value={item.id}
                  style={{
                    width: '100%',
                    height: 'auto',
                    padding: 12,
                    textAlign: 'left',
                    border: selected.includes(item.id)
                      ? '1px solid #1677ff'
                      : '1px solid #d9d9d9'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start'
                    }}
                  >
                    <div style={{ flex: 1, marginRight: 12 }}>
                      <div style={{ fontWeight: 500 }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                        {item.description}
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          marginTop: 4,
                          color: item.stock > 0 ? '#52c41a' : '#ff4d4f'
                        }}
                      >
                        库存: {item.stock}
                      </div>
                    </div>
                    <div style={{ color: '#ff4d4f', fontWeight: 500 }}>
                      {item.price > 0 ? `+¥${item.price}` : '免费'}
                    </div>
                  </div>
                </Radio.Button>
              </Col>
            ))}
          </Row>
        </RadioGroup>
      )
    }

    return (
      <CheckboxGroup
        value={selected}
        onChange={(values) =>
          handleItemChange(group.id, values as string[])
        }
        style={{ width: '100%' }}
      >
        <Row gutter={[12, 12]}>
          {group.items.map((item) => (
            <Col xs={24} sm={12} key={item.id}>
              <Checkbox
                value={item.id}
                disabled={item.stock === 0}
                style={{
                  width: '100%',
                  padding: 12,
                  border: selected.includes(item.id)
                    ? '1px solid #1677ff'
                    : '1px solid #d9d9d9',
                  borderRadius: 6,
                  marginInlineEnd: 0,
                  background: selected.includes(item.id) ? '#e6f4ff' : '#fff'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    width: '100%',
                    marginLeft: 8
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                      {item.description}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        marginTop: 4,
                        color: item.stock > 0 ? '#52c41a' : '#ff4d4f'
                      }}
                    >
                      库存: {item.stock}
                    </div>
                  </div>
                  <div style={{ color: '#ff4d4f', fontWeight: 500 }}>
                    {item.price > 0 ? `+¥${item.price}` : '免费'}
                  </div>
                </div>
              </Checkbox>
            </Col>
          ))}
        </Row>
      </CheckboxGroup>
    )
  }

  const getGroupTypeLabel = (type: GiftboxGroup['type']) => {
    switch (type) {
      case 'required':
        return <Tag color="red">必选组</Tag>
      case 'optional':
        return <Tag color="blue">可选组</Tag>
      case 'mutuallyExclusive':
        return <Tag color="orange">互斥组</Tag>
      default:
        return null
    }
  }

  const handleBack = () => {
    Modal.confirm({
      title: '确认返回',
      content: '返回后已选内容将被清空，确定要返回吗？',
      onOk: () => {
        resetCustomization()
        navigate(`/giftbox/${id}`)
      }
    })
  }

  if (isLoading || !template || !customization) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Spin tip="加载中..." size="large" />
      </div>
    )
  }

  const isOverBudget =
    quota && customization.totalPrice > quota.remainingQuota

  return (
    <div>
      <Card style={{ marginBottom: 24 }}>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={handleBack}
          style={{ marginBottom: 16 }}
        >
          返回详情
        </Button>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16
          }}
        >
          <div>
            <h2 style={{ margin: 0 }}>{template.name}</h2>
            <p style={{ margin: '8px 0 0 0', color: '#666' }}>
              {template.description}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#999', fontSize: 12 }}>当前总价</div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 600,
                color: isOverBudget ? '#ff4d4f' : '#52c41a'
              }}
            >
              ¥{customization.totalPrice}
            </div>
            {isOverBudget && (
              <div style={{ color: '#ff4d4f', fontSize: 12 }}>
                超出预算 ¥{customization.totalPrice - quota!.remainingQuota}
              </div>
            )}
          </div>
        </div>
      </Card>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card title="选择内容物">
            {template.groups.map((group, groupIndex) => (
              <div
                key={group.id}
                style={{
                  marginBottom:
                    groupIndex < template.groups.length - 1 ? 24 : 0
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 16
                  }}
                >
                  <h3 style={{ margin: 0 }}>{group.name}</h3>
                  {getGroupTypeLabel(group.type)}
                  <span
                    style={{
                      color:
                        (customization.selectedItems[group.id]?.length || 0) >=
                        group.minSelect
                          ? '#52c41a'
                          : '#faad14'
                    }}
                  >
                    ({customization.selectedItems[group.id]?.length || 0}/
                    {group.maxSelect})
                  </span>
                  <InfoCircleOutlined
                    style={{ color: '#1890ff', cursor: 'pointer' }}
                    title={
                      group.type === 'required'
                        ? `至少选择 ${group.minSelect} 项，最多选择 ${group.maxSelect} 项`
                        : group.type === 'optional'
                        ? `最多选择 ${group.maxSelect} 项`
                        : '只能选择其中 1 项'
                    }
                  />
                </div>

                {renderGroupSelector(group)}

                {groupIndex < template.groups.length - 1 && <Divider />}
              </div>
            ))}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <div style={{ position: 'sticky', top: 24 }}>
            <CombinationPreview
              template={template}
              selectedItems={customization.selectedItems}
              onValidationChange={setIsValid}
            />

            <Button
              type="primary"
              size="large"
              icon={<ShoppingCartOutlined />}
              onClick={handlePreviewOrder}
              disabled={!isValid || isOverBudget}
              style={{ width: '100%', height: 48, marginTop: 16, fontSize: 16 }}
            >
              {isOverBudget ? '超出预算，无法下单' : '下一步：确认订单'}
            </Button>
          </div>
        </Col>
      </Row>

      <Modal
        title="确认订单"
        open={previewModalOpen}
        onCancel={() => setPreviewModalOpen(false)}
        onOk={handleConfirmOrder}
        okText="去填写收货地址"
        cancelText="继续修改"
        width={520}
      >
        <div style={{ marginBottom: 16 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 8
            }}
          >
            <span style={{ color: '#666' }}>礼盒名称</span>
            <span>{template.name}</span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 8
            }}
          >
            <span style={{ color: '#666' }}>已选商品</span>
            <span>
              {Object.values(customization.selectedItems).flat().length} 件
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 18,
              fontWeight: 600
            }}
          >
            <span>订单总价</span>
            <span style={{ color: '#ff4d4f' }}>¥{customization.totalPrice}</span>
          </div>
        </div>
        <p style={{ color: '#999', fontSize: 12, margin: 0 }}>
          下一步您将选择收货地址并确认订单信息
        </p>
      </Modal>
    </div>
  )
}

export default GiftboxCustomize
