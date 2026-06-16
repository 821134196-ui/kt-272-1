import React, { useMemo, useEffect, useState } from 'react'
import { Card, List, Tag, Alert, Divider } from 'antd'
import { WarningOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { GiftboxTemplate, CombinationRuleValidation, GiftboxGroup } from '../../types'
import { giftboxApi } from '../../api/giftbox'
import { useAuthStore } from '../../store/useAuthStore'

interface CombinationPreviewProps {
  template: GiftboxTemplate
  selectedItems: Record<string, string[]>
  onValidationChange?: (isValid: boolean) => void
}

const CombinationPreview: React.FC<CombinationPreviewProps> = ({
  template,
  selectedItems,
  onValidationChange
}) => {
  const [validation, setValidation] = useState<CombinationRuleValidation | null>(null)
  const { quota } = useAuthStore()

  const { data: priceData } = useQuery({
    queryKey: ['calculate-price', template.id, selectedItems],
    queryFn: () => giftboxApi.calculatePrice(template.id, selectedItems),
    enabled: !!template.id
  })

  const { data: validationData } = useQuery({
    queryKey: ['validate-combination', template.id, selectedItems],
    queryFn: () => giftboxApi.validateCombination(template.id, selectedItems),
    enabled: !!template.id
  })

  useEffect(() => {
    if (validationData) {
      setValidation(validationData)
      onValidationChange?.(validationData.isValid)
    }
  }, [validationData])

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

  const getGroupRuleDescription = (group: GiftboxGroup) => {
    switch (group.type) {
      case 'required':
        return `至少选择 ${group.minSelect} 项，最多选择 ${group.maxSelect} 项`
      case 'optional':
        return group.minSelect > 0
          ? `至少选择 ${group.minSelect} 项，最多选择 ${group.maxSelect} 项`
          : `最多选择 ${group.maxSelect} 项`
      case 'mutuallyExclusive':
        return '只能选择其中 1 项'
      default:
        return ''
    }
  }

  const totalPrice = priceData?.totalPrice || template.basePrice
  const isWithinBudget = quota ? totalPrice <= quota.remainingQuota : true

  const selectedItemsList = useMemo(() => {
    const items: { name: string; price: number; groupName: string }[] = []
    template.groups.forEach((group) => {
      const selected = selectedItems[group.id] || []
      selected.forEach((itemId) => {
        const item = group.items.find((i) => i.id === itemId)
        if (item) {
          items.push({
            name: item.name,
            price: item.price,
            groupName: group.name
          })
        }
      })
    })
    return items
  }, [template, selectedItems])

  return (
    <div>
      <Card title="组合预览" size="small">
        {validation && validation.errors.length > 0 && (
          <Alert
            message="搭配规则错误"
            description={
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {validation.errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            }
            type="error"
            showIcon
            icon={<WarningOutlined />}
            style={{ marginBottom: 16 }}
          />
        )}

        {validation && validation.warnings.length > 0 && (
          <Alert
            message="搭配提示"
            description={
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {validation.warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            }
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        {validation && validation.isValid && (
          <Alert
            message="搭配规则校验通过"
            type="success"
            showIcon
            icon={<CheckCircleOutlined />}
            style={{ marginBottom: 16 }}
          />
        )}

        <div style={{ marginBottom: 16 }}>
          <h4 style={{ marginBottom: 12 }}>分组规则</h4>
          {template.groups.map((group) => (
            <div
              key={group.id}
              style={{
                padding: '12px',
                background: '#fafafa',
                borderRadius: 8,
                marginBottom: 8
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontWeight: 500 }}>{group.name}</span>
                {getGroupTypeLabel(group.type)}
                <span
                  style={{
                    color: selectedItems[group.id]?.length >= group.minSelect ? '#52c41a' : '#faad14'
                  }}
                >
                  ({selectedItems[group.id]?.length || 0}/{group.maxSelect})
                </span>
              </div>
              <div style={{ fontSize: 12, color: '#999' }}>
                {getGroupRuleDescription(group)}
              </div>
            </div>
          ))}
        </div>

        <Divider style={{ margin: '16px 0' }} />

        <div>
          <h4 style={{ marginBottom: 12 }}>已选商品</h4>
          {selectedItemsList.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#999', padding: '20px 0' }}>
              请选择商品
            </div>
          ) : (
            <List
              size="small"
              dataSource={selectedItemsList}
              renderItem={(item) => (
                <List.Item
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <span>{item.name}</span>
                    <Tag style={{ marginLeft: 8 }}>{item.groupName}</Tag>
                  </div>
                  <span style={{ color: '#ff4d4f' }}>+¥{item.price}</span>
                </List.Item>
              )}
            />
          )}
        </div>

        <Divider style={{ margin: '16px 0' }} />

        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 8,
              fontSize: 14
            }}
          >
            <span style={{ color: '#666' }}>基础价格</span>
            <span>¥{template.basePrice}</span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 8,
              fontSize: 14
            }}
          >
            <span style={{ color: '#666' }}>选品加价</span>
            <span style={{ color: '#ff4d4f' }}>+¥{totalPrice - template.basePrice}</span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontWeight: 600,
              fontSize: 18
            }}
          >
            <span>总价</span>
            <span style={{ color: isWithinBudget ? '#52c41a' : '#ff4d4f' }}>
              ¥{totalPrice}
            </span>
          </div>

          {quota && (
            <div
              style={{
                marginTop: 16,
                padding: 12,
                background: isWithinBudget ? '#f6ffed' : '#fff2f0',
                borderRadius: 8,
                border: `1px solid ${isWithinBudget ? '#b7eb8f' : '#ffccc7'}`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span>可用额度</span>
                <span style={{ fontWeight: 600 }}>¥{quota.remainingQuota}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span>下单后剩余</span>
                <span
                  style={{
                    fontWeight: 600,
                    color: isWithinBudget ? '#52c41a' : '#ff4d4f'
                  }}
                >
                  ¥{quota.remainingQuota - totalPrice}
                </span>
              </div>
              {!isWithinBudget && (
                <div style={{ color: '#ff4d4f', marginTop: 8, fontSize: 12 }}>
                  超出预算 ¥{totalPrice - quota.remainingQuota}，请调整选择
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

export default CombinationPreview
