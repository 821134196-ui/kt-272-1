import React, { useState } from 'react'
import {
  Card,
  Button,
  Descriptions,
  Radio,
  Form,
  Input,
  Upload,
  message,
  Spin,
  Empty,
  Row,
  Col,
  Modal,
  Alert
} from 'antd'
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  WarningOutlined,
  UploadOutlined
} from '@ant-design/icons'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import { selfApi, SignOffRequest } from '../../api/self'
import { SignOffRecord } from '../../types'

const { TextArea } = Input

const SignOffConfirm: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [signType, setSignType] = useState<SignOffRequest['type']>('normal')
  const [damagePhotos, setDamagePhotos] = useState<string[]>([])
  const [form] = Form.useForm()

  const { data: record, isLoading, refetch } = useQuery({
    queryKey: ['sign-off-detail', id],
    queryFn: () => selfApi.getSignOffDetail(id!),
    enabled: !!id
  })

  const signOffMutation = useMutation({
    mutationFn: (data: SignOffRequest) => selfApi.signOff(data),
    onSuccess: () => {
      message.success('签收操作成功')
      refetch()
      navigate('/sign-off')
    }
  })

  const handleUploadChange = (fileList: any[]) => {
    const urls = fileList
      .filter((file) => file.status === 'done')
      .map((file) => file.response?.url || file.url)
      .filter(Boolean)
    setDamagePhotos(urls)
  }

  const handleSubmit = async () => {
    if (!id || !record) return

    if (record.status !== 'pending') {
      message.warning('该订单已完成签收操作')
      return
    }

    try {
      const values = await form.validateFields()

      const requestData: SignOffRequest = {
        orderId: record.orderId,
        type: signType
      }

      if (signType === 'damaged') {
        if (damagePhotos.length === 0) {
          message.warning('请上传破损照片')
          return
        }
        if (!values.damageDescription?.trim()) {
          message.warning('请填写破损描述')
          return
        }
        requestData.damagePhotos = damagePhotos
        requestData.damageDescription = values.damageDescription
      }

      if (signType === 'rejected') {
        if (!values.rejectReason?.trim()) {
          message.warning('请填写拒收原因')
          return
        }
        requestData.rejectReason = values.rejectReason
      }

      Modal.confirm({
        title: '确认操作',
        content:
          signType === 'normal'
            ? '确认正常签收该订单吗？'
            : signType === 'damaged'
            ? '确认以破损方式签收该订单吗？请确保已上传破损照片并详细描述问题。'
            : '确认拒收该订单吗？拒收后将进入售后流程。',
        okText: '确认',
        cancelText: '取消',
        onOk: () => signOffMutation.mutateAsync(requestData)
      })
    } catch (error) {
      console.error('Validation error:', error)
    }
  }

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 60 }}>
        <Spin tip="加载中..." size="large" />
      </div>
    )
  }

  if (!record) {
    return <Empty description="签收记录不存在" style={{ padding: 60 }} />
  }

  const isCompleted = record.status !== 'pending'

  const signTypeOptions = [
    {
      value: 'normal',
      label: '正常签收',
      icon: <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 20 }} />,
      description: '商品完好无损，确认签收'
    },
    {
      value: 'damaged',
      label: '破损签收',
      icon: <WarningOutlined style={{ color: '#faad14', fontSize: 20 }} />,
      description: '商品有破损，签收并申请售后'
    },
    {
      value: 'rejected',
      label: '拒收',
      icon: <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />,
      description: '拒绝签收，商品退回'
    }
  ]

  const getStatusBadge = (status: SignOffRecord['status']) => {
    const statusMap: Record<SignOffRecord['status'], { text: string; color: string }> = {
      pending: { text: '待签收', color: 'orange' },
      signed: { text: '已正常签收', color: 'green' },
      damaged: { text: '已破损签收', color: 'red' },
      rejected: { text: '已拒收', color: 'default' }
    }
    return statusMap[status]
  }

  const statusBadge = getStatusBadge(record.status)

  return (
    <div>
      <Card style={{ marginBottom: 24 }}>
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/sign-off')}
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
            <h2 style={{ margin: 0 }}>签收确认</h2>
            <p style={{ margin: '8px 0 0 0', color: '#999' }}>
              订单号: {record.orderNo}
            </p>
          </div>
          <div
            style={{
              padding: '8px 16px',
              background: isCompleted ? '#f6ffed' : '#fff7e6',
              borderRadius: 20,
              color: statusBadge.color,
              fontWeight: 500
            }}
          >
            {statusBadge.text}
          </div>
        </div>
      </Card>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={14}>
          <Card title="订单信息" style={{ marginBottom: 24 }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="礼盒名称">
                {record.giftboxName}
              </Descriptions.Item>
              <Descriptions.Item label="收货人">
                {record.recipientName} · {record.recipientPhone}
              </Descriptions.Item>
              <Descriptions.Item label="收货地址">
                {record.address}
              </Descriptions.Item>
              <Descriptions.Item label="物流公司">
                {record.courier}
              </Descriptions.Item>
              <Descriptions.Item label="物流单号">
                <span style={{ fontFamily: 'monospace' }}>{record.trackingNo}</span>
              </Descriptions.Item>
              <Descriptions.Item label="预计送达">
                {dayjs(record.estimatedDelivery).format('YYYY-MM-DD')}
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {!isCompleted && (
            <Card title="签收方式">
              <Form form={form} layout="vertical">
                <Radio.Group
                  value={signType}
                  onChange={(e) => setSignType(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {signTypeOptions.map((option) => (
                      <Radio.Button
                        key={option.value}
                        value={option.value}
                        style={{
                          width: '100%',
                          height: 'auto',
                          padding: 16,
                          textAlign: 'left',
                          border:
                            signType === option.value
                              ? '1px solid #1677ff'
                              : '1px solid #d9d9d9'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                          {option.icon}
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 500 }}>{option.label}</div>
                            <div style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
                              {option.description}
                            </div>
                          </div>
                        </div>
                      </Radio.Button>
                    ))}
                  </div>
                </Radio.Group>

                {signType === 'damaged' && (
                  <div style={{ marginTop: 24 }}>
                    <Alert
                      message="请上传破损照片并详细描述问题"
                      type="warning"
                      showIcon
                      style={{ marginBottom: 16 }}
                    />

                    <Form.Item
                      name="damagePhotos"
                      label="破损照片"
                      rules={[{ required: true, message: '请上传破损照片' }]}
                    >
                      <Upload
                        listType="picture-card"
                        multiple
                        maxCount={5}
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
                    </Form.Item>

                    <Form.Item
                      name="damageDescription"
                      label="破损描述"
                      rules={[
                        { required: true, message: '请填写破损描述' },
                        { min: 10, message: '描述至少10个字符' }
                      ]}
                    >
                      <TextArea
                        rows={4}
                        placeholder="请详细描述破损情况，包括破损位置、程度等..."
                        maxLength={500}
                        showCount
                      />
                    </Form.Item>
                  </div>
                )}

                {signType === 'rejected' && (
                  <div style={{ marginTop: 24 }}>
                    <Alert
                      message="拒收后将进入售后审核流程，请认真填写拒收原因"
                      type="error"
                      showIcon
                      style={{ marginBottom: 16 }}
                    />

                    <Form.Item
                      name="rejectReason"
                      label="拒收原因"
                      rules={[
                        { required: true, message: '请填写拒收原因' },
                        { min: 10, message: '原因至少10个字符' }
                      ]}
                    >
                      <TextArea
                        rows={4}
                        placeholder="请详细说明拒收原因..."
                        maxLength={500}
                        showCount
                      />
                    </Form.Item>
                  </div>
                )}

                {signType === 'normal' && (
                  <div style={{ marginTop: 24 }}>
                    <Alert
                      message="请确认商品完好无损后再签收"
                      type="success"
                      showIcon
                    />
                  </div>
                )}

                <Button
                  type="primary"
                  size="large"
                  onClick={handleSubmit}
                  loading={signOffMutation.isPending}
                  style={{ width: '100%', height: 48, marginTop: 24, fontSize: 16 }}
                  danger={signType === 'rejected'}
                >
                  {signType === 'normal'
                    ? '确认正常签收'
                    : signType === 'damaged'
                    ? '确认破损签收'
                    : '确认拒收'}
                </Button>
              </Form>
            </Card>
          )}

          {isCompleted && (
            <Card title="签收结果">
              <Descriptions column={1} bordered size="small">
                <Descriptions.Item label="签收状态">
                  <span style={{ color: statusBadge.color, fontWeight: 500 }}>
                    {statusBadge.text}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label="签收时间">
                  {dayjs().format('YYYY-MM-DD HH:mm')}
                </Descriptions.Item>
                {record.status === 'damaged' && (
                  <Descriptions.Item label="破损描述">
                    已记录破损信息，将进入售后流程
                  </Descriptions.Item>
                )}
                {record.status === 'rejected' && (
                  <Descriptions.Item label="拒收原因">
                    已记录拒收原因，将进入售后审核流程
                  </Descriptions.Item>
                )}
              </Descriptions>

              <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
                {record.status === 'damaged' && (
                  <Button
                    type="primary"
                    onClick={() => navigate(`/after-sales/apply?orderId=${record.orderId}`)}
                  >
                    申请售后
                  </Button>
                )}
                <Button onClick={() => navigate('/sign-off')}>
                  返回列表
                </Button>
              </div>
            </Card>
          )}
        </Col>

        <Col xs={24} lg={10}>
          <div style={{ position: 'sticky', top: 24 }}>
            <Card title="签收须知">
              <div style={{ color: '#666', lineHeight: 2 }}>
                <p style={{ margin: 0 }}>
                  <strong>正常签收：</strong>请在签收前仔细检查外包装是否完好，商品是否齐全。
                </p>
                <p style={{ margin: '12px 0 0 0' }}>
                  <strong>破损签收：</strong>如发现商品有破损，请选择破损签收并上传照片，
                  我们将尽快为您处理售后。
                </p>
                <p style={{ margin: '12px 0 0 0' }}>
                  <strong>拒收：</strong>如商品严重损坏或与订单不符，可选择拒收，
                  商品将退回仓库。
                </p>
                <p style={{ margin: '12px 0 0 0', color: '#999', fontSize: 12 }}>
                  如有任何问题，请联系客服：400-XXX-XXXX
                </p>
              </div>
            </Card>
          </div>
        </Col>
      </Row>
    </div>
  )
}

export default SignOffConfirm
