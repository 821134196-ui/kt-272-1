import React from 'react'
import {
  Card,
  Button,
  Descriptions,
  List,
  Tag,
  Spin,
  Empty,
  Timeline,
  Badge,
  Row,
  Col,
  Image,
  Divider,
  Modal,
  message
} from 'antd'
import {
  ArrowLeftOutlined,
  CloseOutlined,
  CheckCircleOutlined
} from '@ant-design/icons'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import { afterSalesApi } from '../../api/aftersales'
import { AfterSalesRecord } from '../../types'

const AfterSalesDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data: record, isLoading, refetch } = useQuery({
    queryKey: ['after-sales-detail', id],
    queryFn: () => afterSalesApi.getDetail(id!),
    enabled: !!id
  })

  const cancelMutation = useMutation({
    mutationFn: () => afterSalesApi.cancel(id!),
    onSuccess: () => {
      message.success('售后申请已取消')
      refetch()
    }
  })

  const handleCancel = () => {
    Modal.confirm({
      title: '确认取消',
      content: '确认取消该售后申请吗？取消后将无法恢复。',
      okText: '确认取消',
      cancelText: '继续申请',
      okButtonProps: { danger: true },
      onOk: () => cancelMutation.mutateAsync()
    })
  }

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Spin tip="加载中..." size="large" />
      </div>
    )
  }

  if (!record) {
    return <Empty description="售后记录不存在" style={{ padding: 60 }} />
  }

  const getStatusInfo = (status: AfterSalesRecord['status']) => {
    const statusMap: Record<
      AfterSalesRecord['status'],
      { text: string; color: string; status: string }
    > = {
      pending: { text: '待处理', color: 'orange', status: 'warning' },
      processing: { text: '处理中', color: 'blue', status: 'processing' },
      approved: { text: '已通过', color: 'green', status: 'success' },
      rejected: { text: '已拒绝', color: 'red', status: 'error' },
      completed: { text: '已完成', color: 'green', status: 'success' }
    }
    return statusMap[status]
  }

  const getTypeInfo = (type: AfterSalesRecord['type']) => {
    const typeMap: Record<AfterSalesRecord['type'], { text: string; color: string }> = {
      reissue: { text: '补发', color: 'blue' },
      exchange: { text: '换货', color: 'orange' },
      return: { text: '退货', color: 'red' }
    }
    return typeMap[type]
  }

  const statusInfo = getStatusInfo(record.status)
  const typeInfo = getTypeInfo(record.type)
  const canCancel = record.status === 'pending' || record.status === 'processing'

  const getTimelineItems = (record: AfterSalesRecord) => {
    const items: { color: string; label: string; children: string }[] = [
      {
        color: 'blue',
        label: '申请提交',
        children: dayjs(record.createdAt).format('YYYY-MM-DD HH:mm')
      }
    ]

    if (record.status === 'processing') {
      items.push({
        color: 'blue',
        label: '处理中',
        children: '售后专员正在处理您的申请'
      })
    }

    if (record.status === 'approved' || record.status === 'completed') {
      items.push({
        color: 'green',
        label: '审核通过',
        children: record.processNote || '申请已通过审核'
      })
    }

    if (record.status === 'rejected') {
      items.push({
        color: 'red',
        label: '申请被拒绝',
        children: record.processNote || '申请未通过审核'
      })
    }

    if (record.processedAt) {
      items.push({
        color: 'green',
        label: '处理完成',
        children: dayjs(record.processedAt).format('YYYY-MM-DD HH:mm')
      })
    }

    return items
  }

  const timelineItems = getTimelineItems(record)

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
            <h2 style={{ margin: 0 }}>售后详情</h2>
            <p style={{ margin: '8px 0 0 0', color: '#999' }}>
              售后单号: {record.afterSalesNo}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Tag color={typeInfo.color}>{typeInfo.text}</Tag>
            <Badge status={statusInfo.status as any} text={statusInfo.text} />
            {canCancel && (
              <Button
                icon={<CloseOutlined />}
                onClick={handleCancel}
                loading={cancelMutation.isPending}
                danger
              >
                取消申请
              </Button>
            )}
          </div>
        </div>
      </Card>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card title="处理进度" style={{ marginBottom: 24 }}>
            <Timeline
              items={timelineItems.map((item) => ({
                color: item.color,
                children: (
                  <div>
                    <div style={{ fontWeight: 500 }}>{item.label}</div>
                    <div style={{ color: '#999', fontSize: 12 }}>{item.children}</div>
                  </div>
                )
              }))}
            />
          </Card>

          <Card title="商品信息" style={{ marginBottom: 24 }}>
            <List
              dataSource={record.items}
              renderItem={(item) => (
                <List.Item
                  style={{
                  padding: '12px 0',
                  borderBottom: '1px solid #f0f0f0'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      background: '#f0f0f0',
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 24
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
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ color: '#ff4d4f', fontWeight: 500 }}>
                      ¥{item.price}
                    </div>
                    <div style={{ color: '#999', fontSize: 12 }}>
                      小计: ¥{item.price * item.quantity}
                    </div>
                  </div>
                </div>
              </List.Item>
            )}
          </Card>

          <Card title="申请信息" style={{ marginBottom: 24 }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="关联订单">
                <a onClick={() => navigate(`/orders/${record.orderId}`)}>
                  {record.orderNo}
                </a>
              </Descriptions.Item>
              <Descriptions.Item label="售后类型">
                <Tag color={typeInfo.color}>{typeInfo.text}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="问题原因">
                {record.reason}
              </Descriptions.Item>
              <Descriptions.Item label="详细描述">
                {record.description}
              </Descriptions.Item>
            </Descriptions>

            {record.photos && record.photos.length > 0 && (
              <>
                <Divider />
                <div style={{ marginTop: 16 }}>
                  <h4 style={{ margin: '0 0 12px 0' }}>凭证照片</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    {record.photos.map((photo, index) => (
                      <Image
                        key={index}
                        width={100}
                        height={100}
                        src={photo}
                        style={{ borderRadius: 8, objectFit: 'cover' }}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <div style={{ position: 'sticky', top: 24 }}>
            {record.refundAmount !== undefined && (
              <Card title="退款信息" style={{ marginBottom: 24 }}>
                <div
                  style={{
                    padding: 20,
                    background: '#f6ffed',
                    borderRadius: 8,
                    textAlign: 'center'
                  }}
                >
                  <div style={{ color: '#999', fontSize: 14 }}>退款金额</div>
                  <div
                    style={{
                      fontSize: 32,
                      fontWeight: 600,
                      color: '#52c41a',
                      marginTop: 8
                    }}
                  >
                    ¥{record.refundAmount}
                  </div>
                </div>
              </Card>
            )}

            {record.status === 'rejected' && record.processNote && (
              <Card title="拒绝原因" style={{ marginBottom: 24 }}>
              <div
                style={{
                  padding: 16,
                  background: '#fff2f0',
                  border: '1px solid #ffccc7',
                  borderRadius: 8,
                  color: '#cf1322'
                }}
                >
                  {record.processNote}
                </div>
              </Card>
            )}

            {record.status === 'approved' && (
              <Card title="处理结果" style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 20 }} />
                  <div>
                    <div style={{ fontWeight: 500 }}>申请已通过</div>
                    {record.processNote && (
                      <div style={{ color: '#666', fontSize: 12, marginTop: 4 }}>
                        {record.processNote}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            )}

            <Card title="申请时间">
              <div style={{ color: '#999', fontSize: 14 }}>
                {dayjs(record.createdAt).format('YYYY-MM-DD HH:mm:ss')}
              </div>
            </Card>
          </div>
        </Col>
      </Row>
    </div>
  )
}

export default AfterSalesDetail
