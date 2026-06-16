import React from 'react'
import { Card, Tag, Button } from 'antd'
import { GiftboxTemplate } from '../../types'
import { useNavigate } from 'react-router-dom'

interface GiftboxCardProps {
  template: GiftboxTemplate
  showAction?: boolean
}

const GiftboxCard: React.FC<GiftboxCardProps> = ({ template, showAction = true }) => {
  const navigate = useNavigate()

  const getStatusTag = (status: string) => {
    switch (status) {
      case 'active':
        return <Tag color="green">进行中</Tag>
      case 'inactive':
        return <Tag color="gray">已结束</Tag>
      default:
        return null
    }
  }

  const handleViewDetail = () => {
    navigate(`/giftbox/${template.id}`)
  }

  return (
    <Card
      hoverable
      cover={
        <div
          style={{
            height: 200,
            background: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 48
          }}
        >
          🎁
        </div>
      }
      actions={
        showAction
          ? [
              <Button type="link" onClick={handleViewDetail} key="view">
                查看详情
              </Button>
            ]
          : []
      }
    >
      <Card.Meta
        title={
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <span>{template.name}</span>
            {getStatusTag(template.status)}
          </div>
        }
        description={
          <div>
            <p style={{ margin: '8px 0', color: '#666' }}>{template.description}</p>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 12
              }}
            >
              <span style={{ color: '#999', fontSize: 12 }}>
                {template.groups.length} 个分类
              </span>
              <div>
                <span style={{ color: '#ff4d4f', fontSize: 16, fontWeight: 600 }}>
                  ¥{template.basePrice}
                </span>
                <span style={{ color: '#999', fontSize: 12 }}> 起</span>
              </div>
            </div>
          </div>
        }
      />
    </Card>
  )
}

export default GiftboxCard
