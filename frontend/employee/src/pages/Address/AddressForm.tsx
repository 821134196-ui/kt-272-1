import React from 'react'
import { Form, Input, Button, Checkbox, Row, Col, message } from 'antd'
import { useMutation } from '@tanstack/react-query'
import { selfApi, AddressFormData } from '../../api/self'
import { Address } from '../../types'

interface AddressFormProps {
  initialValues?: Address
  onSuccess?: () => void
  onCancel?: () => void
}

const AddressForm: React.FC<AddressFormProps> = ({
  initialValues,
  onSuccess,
  onCancel
}) => {
  const [form] = Form.useForm<AddressFormData>()

  const createMutation = useMutation({
    mutationFn: (data: AddressFormData) => selfApi.createAddress(data),
    onSuccess: () => {
      message.success('地址创建成功')
      onSuccess?.()
    }
  })

  const updateMutation = useMutation({
    mutationFn: (data: { id: string; values: AddressFormData }) =>
      selfApi.updateAddress(data.id, data.values),
    onSuccess: () => {
      message.success('地址更新成功')
      onSuccess?.()
    }
  })

  const handleSubmit = async (values: AddressFormData) => {
    if (initialValues) {
      await updateMutation.mutateAsync({ id: initialValues.id, values })
    } else {
      await createMutation.mutateAsync(values)
    }
  }

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={initialValues}
      onFinish={handleSubmit}
      size="large"
    >
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="recipientName"
            label="收货人姓名"
            rules={[
              { required: true, message: '请输入收货人姓名' },
              { max: 50, message: '姓名不能超过50个字符' }
            ]}
          >
            <Input placeholder="请输入收货人姓名" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="phone"
            label="手机号码"
            rules={[
              { required: true, message: '请输入手机号码' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码' }
            ]}
          >
            <Input placeholder="请输入手机号码" maxLength={11} />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={8}>
          <Form.Item
            name="province"
            label="省份"
            rules={[{ required: true, message: '请输入省份' }]}
          >
            <Input placeholder="请输入省份" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={8}>
          <Form.Item
            name="city"
            label="城市"
            rules={[{ required: true, message: '请输入城市' }]}
          >
            <Input placeholder="请输入城市" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={8}>
          <Form.Item
            name="district"
            label="区县"
            rules={[{ required: true, message: '请输入区县' }]}
          >
            <Input placeholder="请输入区县" />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item
        name="detail"
        label="详细地址"
        rules={[
          { required: true, message: '请输入详细地址' },
          { max: 200, message: '详细地址不能超过200个字符' }
        ]}
      >
        <Input.TextArea
          placeholder="请输入详细地址，如街道、门牌号、小区、楼栋号等"
          rows={3}
          maxLength={200}
          showCount
        />
      </Form.Item>

      <Form.Item name="isDefault" valuePropName="checked">
        <Checkbox>设为默认地址</Checkbox>
      </Form.Item>

      <Form.Item style={{ marginBottom: 0, marginTop: 24 }}>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          {onCancel && (
            <Button onClick={onCancel}>
              取消
            </Button>
          )}
          <Button
            type="primary"
            htmlType="submit"
            loading={createMutation.isPending || updateMutation.isPending}
          >
            {initialValues ? '保存修改' : '新增地址'}
          </Button>
        </div>
      </Form.Item>
    </Form>
  )
}

export default AddressForm
