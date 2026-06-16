import React, { useState } from 'react'
import {
  Button,
  Space,
  Card,
  Typography,
  Descriptions,
  Form,
  Input,
  message,
  Modal,
  Avatar,
  Row,
  Col,
  Statistic,
  Divider
} from 'antd'
import {
  EditOutlined,
  SaveOutlined,
  UserOutlined,
  BuildingOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  LockOutlined,
  FileTextOutlined
} from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import StatusBadge from '@/components/StatusBadge'
import { getSupplierInfo, updateSupplierInfo, changePassword } from '@/api/auth'
import { useAuthStore } from '@/store/useAuthStore'
import { Supplier } from '@/types'

const { Title, Text } = Typography

const SupplierInfoPage: React.FC = () => {
  const [editMode, setEditMode] = useState(false)
  const [passwordModal, setPasswordModal] = useState(false)
  const [form] = Form.useForm()
  const [passwordForm] = Form.useForm()
  const { user } = useAuthStore()
  const queryClient = useQueryClient()

  const { data: supplier, isLoading } = useQuery({
    queryKey: ['supplier-info'],
    queryFn: getSupplierInfo
  })

  const updateMutation = useMutation({
    mutationFn: (data: Partial<Supplier>) => updateSupplierInfo(data),
    onSuccess: () => {
      message.success('信息更新成功')
      setEditMode(false)
      queryClient.invalidateQueries({ queryKey: ['supplier-info'] })
      queryClient.invalidateQueries({ queryKey: ['auth'] })
    }
  })

  const passwordMutation = useMutation({
    mutationFn: (data: { oldPassword: string; newPassword: string }) => changePassword(data),
    onSuccess: () => {
      message.success('密码修改成功')
      setPasswordModal(false)
      passwordForm.resetFields()
    }
  })

  const handleUpdateSubmit = (values: Partial<Supplier>) => {
    updateMutation.mutate(values)
  }

  const handlePasswordSubmit = (values: { oldPassword: string; newPassword: string; confirmPassword: string }) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error('两次输入的密码不一致')
      return
    }
    passwordMutation.mutate({
      oldPassword: values.oldPassword,
      newPassword: values.newPassword
    })
  }

  if (isLoading) return <Card loading />

  return (
    <div>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Title level={4} style={{ margin: 0 }}>
            <BuildingOutlined /> 供应商信息
          </Title>
          <Space>
            {!editMode ? (
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={() => {
                  form.setFieldsValue(supplier)
                  setEditMode(true)
                }}
              >
                编辑信息
              </Button>
            ) : (
              <Space>
                <Button onClick={() => setEditMode(false)}>取消</Button>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  onClick={() => form.submit()}
                  loading={updateMutation.isPending}
                >
                  保存
                </Button>
              </Space>
            )}
            <Button
              icon={<LockOutlined />}
              onClick={() => setPasswordModal(true)}
            >
              修改密码
            </Button>
          </Space>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Card style={{ textAlign: 'center', borderRadius: 8 }}>
              <Avatar
                size={100}
                icon={<UserOutlined />}
                style={{ marginBottom: 16, background: '#1890ff' }}
              >
                {supplier?.name?.charAt(0)}
              </Avatar>
              <Title level={4} style={{ margin: 0 }}>{supplier?.name}</Title>
              <div style={{ marginTop: 8 }}>
                <StatusBadge status={supplier?.status || ''} type="order" />
              </div>
              <Divider />
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text type="secondary">联系人</Text>
                  <Text strong>{supplier?.contactName}</Text>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text type="secondary">联系电话</Text>
                  <Text strong>{supplier?.contactPhone}</Text>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text type="secondary">邮箱</Text>
                  <Text strong>{supplier?.email}</Text>
                </div>
              </Space>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 8 }}>
              <Statistic
                title={
                  <Space>
                    <FileTextOutlined />
                    <span>营业执照</span>
                  </Space>
                }
                value={supplier?.businessLicense}
                valueStyle={{ fontSize: 18 }}
              />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card style={{ borderRadius: 8 }}>
              <Statistic
                title={
                  <Space>
                    <UserOutlined />
                    <span>关联账号</span>
                  </Space>
                }
                value={user?.username}
                valueStyle={{ fontSize: 18 }}
                suffix={user?.role && <Tag color="blue">{user.role}</Tag>}
              />
            </Card>
          </Col>
        </Row>

        <Card title="详细信息" style={{ borderRadius: 8 }}>
          {editMode ? (
            <Form
              form={form}
              layout="vertical"
              onFinish={handleUpdateSubmit}
              initialValues={supplier}
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="name"
                    label="供应商名称"
                    rules={[{ required: true, message: '请输入供应商名称' }]}
                  >
                    <Input placeholder="请输入供应商名称" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="contactName"
                    label="联系人"
                    rules={[{ required: true, message: '请输入联系人' }]}
                  >
                    <Input placeholder="请输入联系人" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="contactPhone"
                    label="联系电话"
                    rules={[
                      { required: true, message: '请输入联系电话' },
                      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
                    ]}
                  >
                    <Input placeholder="请输入联系电话" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="email"
                    label="邮箱"
                    rules={[
                      { required: true, message: '请输入邮箱' },
                      { type: 'email', message: '请输入正确的邮箱地址' }
                    ]}
                  >
                    <Input placeholder="请输入邮箱" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="businessLicense"
                    label="营业执照号"
                    rules={[{ required: true, message: '请输入营业执照号' }]}
                  >
                    <Input placeholder="请输入营业执照号" />
                  </Form.Item>
                </Col>
                <Col xs={24}>
                  <Form.Item
                    name="address"
                    label="详细地址"
                    rules={[{ required: true, message: '请输入详细地址' }]}
                  >
                    <Input.TextArea
                      rows={3}
                      placeholder="请输入详细地址"
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          ) : (
            <Descriptions column={2}>
              <Descriptions.Item
                label={
                  <Space>
                    <BuildingOutlined />
                    供应商名称
                  </Space>
                }
                span={2}
              >
                {supplier?.name}
              </Descriptions.Item>
              <Descriptions.Item
                label={
                  <Space>
                    <UserOutlined />
                    联系人
                  </Space>
                }
              >
                {supplier?.contactName}
              </Descriptions.Item>
              <Descriptions.Item
                label={
                  <Space>
                    <PhoneOutlined />
                    联系电话
                  </Space>
                }
              >
                {supplier?.contactPhone}
              </Descriptions.Item>
              <Descriptions.Item
                label={
                  <Space>
                    <MailOutlined />
                    邮箱
                  </Space>
                }
              >
                {supplier?.email}
              </Descriptions.Item>
              <Descriptions.Item
                label={
                  <Space>
                    <FileTextOutlined />
                    营业执照
                  </Space>
                }
              >
                {supplier?.businessLicense}
              </Descriptions.Item>
              <Descriptions.Item
                label={
                  <Space>
                    <EnvironmentOutlined />
                    详细地址
                  </Space>
                }
                span={2}
              >
                {supplier?.address}
              </Descriptions.Item>
              <Descriptions.Item label="供应商状态">
                <StatusBadge status={supplier?.status || ''} type="order" />
              </Descriptions.Item>
              <Descriptions.Item label="创建时间">
                {dayjs(supplier?.createdAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
              <Descriptions.Item label="最后更新">
                {dayjs(supplier?.updatedAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            </Descriptions>
          )}
        </Card>
      </Space>

      <Modal
        title="修改密码"
        open={passwordModal}
        onCancel={() => {
          setPasswordModal(false)
          passwordForm.resetFields()
        }}
        footer={null}
      >
        <Form
          form={passwordForm}
          layout="vertical"
          onFinish={handlePasswordSubmit}
        >
          <Form.Item
            name="oldPassword"
            label="原密码"
            rules={[{ required: true, message: '请输入原密码' }]}
          >
            <Input.Password placeholder="请输入原密码" />
          </Form.Item>
          <Form.Item
            name="newPassword"
            label="新密码"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 6, message: '密码长度不能少于6位' }
            ]}
          >
            <Input.Password placeholder="请输入新密码（至少6位）" />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="确认新密码"
            rules={[
              { required: true, message: '请再次输入新密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve()
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'))
                }
              })
            ]}
          >
            <Input.Password placeholder="请再次输入新密码" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={passwordMutation.isPending}
              >
                确定修改
              </Button>
              <Button onClick={() => {
                setPasswordModal(false)
                passwordForm.resetFields()
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default SupplierInfoPage
