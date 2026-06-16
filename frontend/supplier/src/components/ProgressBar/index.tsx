import React from 'react'
import { Progress, Tooltip } from 'antd'
import dayjs from 'dayjs'

interface ProgressBarProps {
  percent: number
  status?: 'normal' | 'success' | 'exception' | 'active'
  showInfo?: boolean
  size?: 'default' | 'small'
  label?: string
  startDate?: string
  estimatedDate?: string
  currentDate?: string
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  percent,
  status = 'normal',
  showInfo = true,
  size = 'default',
  label,
  startDate,
  estimatedDate,
  currentDate
}) => {
  const getStatus = () => {
    if (percent >= 100) return 'success'
    if (estimatedDate && currentDate && dayjs(currentDate).isAfter(dayjs(estimatedDate)) && percent < 100) {
      return 'exception'
    }
    return status === 'normal' && percent > 0 && percent < 100 ? 'active' : status
  }

  const getTooltipContent = () => {
    if (!startDate && !estimatedDate) return undefined
    const parts = []
    if (startDate) parts.push(`开始: ${dayjs(startDate).format('YYYY-MM-DD')}`)
    if (estimatedDate) parts.push(`预计: ${dayjs(estimatedDate).format('YYYY-MM-DD')}`)
    return parts.join(' | ')
  }

  const content = (
    <div style={{ width: '100%' }}>
      {label && (
        <div style={{ marginBottom: 4, fontSize: 12, color: '#666' }}>{label}</div>
      )}
      <Progress
        percent={Math.min(percent, 100)}
        status={getStatus()}
        showInfo={showInfo}
        size={size}
        strokeColor={{
          '0%': '#108ee9',
          '100%': '#87d068'
        }}
      />
    </div>
  )

  const tooltipContent = getTooltipContent()
  if (tooltipContent) {
    return <Tooltip title={tooltipContent}>{content}</Tooltip>
  }

  return content
}

export const BatchProgress: React.FC<{
  batches: Array<{
    id: string
    batchNo: string
    status: string
    shippedQuantity: number
    totalQuantity: number
  }>
  totalQuantity: number
}> = ({ batches, totalQuantity }) => {
  const shippedTotal = batches.reduce((sum, b) => sum + b.shippedQuantity, 0)
  const overallPercent = totalQuantity > 0 ? Math.round((shippedTotal / totalQuantity) * 100) : 0

  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: '#666' }}>
          已发货 {shippedTotal}/{totalQuantity}
        </span>
        <span style={{ fontSize: 12, color: '#666' }}>
          {overallPercent}%
        </span>
      </div>
      <Progress
        percent={overallPercent}
        status={overallPercent >= 100 ? 'success' : 'active'}
        showInfo={false}
        size="small"
      />
      {batches.length > 0 && (
        <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {batches.map(batch => (
            <span
              key={batch.id}
              style={{
                padding: '2px 8px',
                borderRadius: 4,
                fontSize: 11,
                background: batch.status === 'shipped' ? '#f6ffed' : '#e6f7ff',
                color: batch.status === 'shipped' ? '#52c41a' : '#1890ff',
                border: `1px solid ${batch.status === 'shipped' ? '#b7eb8f' : '#91d5ff'}`
              }}
            >
              {batch.batchNo}: {batch.shippedQuantity}/{batch.totalQuantity}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export default ProgressBar
