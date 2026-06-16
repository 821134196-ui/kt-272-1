import React from 'react'
import {
  Card,
  Row,
  Col,
  Button,
  Tag,
  Descriptions,
  List,
  Spin,
  Empty,
  Divider,
  message
} from 'antd'
import { ArrowLeftOutlined, EditOutlined } from '@ant-design/icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { giftboxApi } from '../../api/giftbox'
import { useSelfStore } from '../../store/useSelfStore'

const GiftboxDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { setSelectedTemplate } = useSelfStore()

  const { data: template, isLoading } = useQuery({
    queryKey: ['giftbox-detail', id],
    queryFn: () => giftboxApi.getDetail(id!),
    enabled: !!id
  })

  const handleCustomize = () => {
    if (template) {
      setSelectedTemplate(template)
      navigate(`/giftbox/${id}/customize`)
    } else {
      message.error('礼盒数据加载失败')
    }
  }

  const getGroupTypeTag = (type: string) => {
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

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Spin tip="加载中..." size="large" />
      </div>
    )
  }

  if (!template) {
    return <Empty description="礼盒不存在" style={{ padding: 60 }} />
  }

  return (
    <div>
      <Card style={{ marginBottom: 24 }}>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/giftbox')}
          style={{ marginBottom: 16 }}
        >
          返回列表
        </Button>

        <Row gutter={[24, 24]}>
          <Col xs={24} md={10}>
            <div
              style={{
                height: 300,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 80
              }}
            >
              🎁
            </div>
          </Col>
          <Col xs={24} md={14}>
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 16
                }}
              >
                <h1 style={{ margin: 0 }}>{template.name}</h1>
                {template.status === 'active' ? (
                  <Tag color="green">进行中</Tag>
                ) : (
                  <Tag color="gray">已结束</Tag>
                )}
              </div>
              <p style={{ color: '#666', fontSize: 16, marginBottom: 24 }}>
                {template.description}
              </p>

              <Descriptions column={2} size="small" style={{ marginBottom: 24 }}>
                <Descriptions.Item label="基础价格">
                  <span style={{ color: '#ff4d4f', fontSize: 20, fontWeight: 600 }}>
                    ¥{template.basePrice}
                  </span>{' '}
                  起
                </Descriptions.Item>
                <Descriptions.Item label="最高价格">
                  ¥{template.maxPrice}
                </Descriptions.Item>
                <Descriptions.Item label="分组数量">
                  {template.groups.length} 组
                </Descriptions.Item>
                <Descriptions.Item label="商品总数">
                  {template.groups.reduce((sum, g) => sum + g.items.length, 0)} 件
                </Descriptions.Item>
              </Descriptions>

              <Button
                type="primary"
                size="large"
                icon={<EditOutlined />}
                onClick={handleCustomize}
                disabled={template.status !== 'active'}
                style={{ height: 48, padding: '0 32px', fontSize: 16 }}
              >
                {template.status === 'active' ? '开始定制' : '活动已结束'}
              </Button>
            </div>
          </Col>
        </Row>
      </Card>

      <Card title="礼盒内容物">
        {template.groups.map((group, groupIndex) => (
          <div key={group.id} style={{ marginBottom: groupIndex < template.groups.length - 1 ? 24 : 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                marginBottom: 16
              }}
            >
              <h3 style={{ margin: 0 }}>{group.name}</h3>
              {getGroupTypeTag(group.type)}
              <span style={{ color: '#999', fontSize: 12 }}>
                {group.type === 'required' &&
                  `至少选择 ${group.minSelect} 项，最多选择 ${group.maxSelect} 项`}
                {group.type === 'optional' &&
                  `最多选择 ${group.maxSelect} 项`}
                {group.type === 'mutuallyExclusive' && '只能选择其中 1 项'}
              </span>
            </div>

            <List
              grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4 }}
              dataSource={group.items}
              renderItem={(item) => (
                <List.Item>
                  <Card
                    size="small"
                    cover={
                      <div
                        style={{
                          height: 120,
                          background: '#f0f0f0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 36
                        }}
                      >
                        🎀
                      </div>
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
                          <span style={{ fontSize: 14 }}>{item.name}</span>
                          <span style={{ color: '#ff4d4f', fontSize: 14 }}>
                            {item.price > 0 ? `+¥${item.price}` : '免费'}
                          </span>
                        </div>
                      }
                      description={
                        <div>
                          <div style={{ fontSize: 12, color: '#999' }}>
                            {item.category}
                          </div>
                          <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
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
                      }
                    />
                  </Card>
                </List.Item>
              )}
            />

            {groupIndex < template.groups.length - 1 && <Divider />}
          </div>
        ))}
      </Card>
    </div>
  )
}

export default GiftboxDetail
