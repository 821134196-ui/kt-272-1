import React from 'react'
import { Tag } from 'antd'
import { OrderStatus } from '@/types'

interface StatusBadgeProps {
  status: OrderStatus | string
  type?: 'order' | 'batch' | 'stock' | 'tracking' | 'replacement' | 'production'
}

const statusConfig: Record<string, { color: string; text: string }> = {
  pending_accept: { color: 'orange', text: '待接单' },
  accepted: { color: 'blue', text: '已接单' },
  stocking: { color: 'cyan', text: '备货中' },
  ready_to_ship: { color: 'purple', text: '可发货' },
  partial_shipped: { color: 'gold', text: '部分发货' },
  shipped: { color: 'green', text: '已发货' },
  completed: { color: 'success', text: '已完成' },
  cancelled: { color: 'red', text: '已取消' },
  draft: { color: 'default', text: '草稿' },
  pending: { color: 'orange', text: '待处理' },
  shipping: { color: 'blue', text: '发货中' },
  in_progress: { color: 'blue', text: '进行中' },
  planning: { color: 'default', text: '计划中' },
  delayed: { color: 'red', text: '已延迟' },
  low: { color: 'yellow', text: '低' },
  medium: { color: 'orange', text: '中' },
  high: { color: 'red', text: '高' },
  urgent: { color: 'magenta', text: '紧急' },
  picked: { color: 'blue', text: '已揽收' },
  in_transit: { color: 'cyan', text: '运输中' },
  out_for_delivery: { color: 'purple', text: '派送中' },
  delivered: { color: 'green', text: '已签收' },
  exception: { color: 'red', text: '异常' },
  approved: { color: 'green', text: '已批准' },
  rejected: { color: 'red', text: '已拒绝' },
  perfect: { color: 'green', text: '完全兼容' },
  good: { color: 'blue', text: '良好兼容' },
  partial: { color: 'orange', text: '部分兼容' },
  active: { color: 'green', text: '正常' },
  inactive: { color: 'default', text: '停用' }
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'order' }) => {
  const config = statusConfig[status] || { color: 'default', text: status }

  const getIcon = () => {
    if (type === 'order') {
      if (status === 'completed') return '✓'
      if (status === 'cancelled') return '✕'
      if (status === 'urgent') return '!'
    }
    return undefined
  }

  return (
    <Tag color={config.color} icon={getIcon()}>
      {config.text}
    </Tag>
  )
}

export default StatusBadge
