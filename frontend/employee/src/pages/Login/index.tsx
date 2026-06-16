import React, { useState } from 'react'
import { Form, Input, Button, Card, Typography, message } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { selfApi } from '../../api/self'
import { useAuthStore } from '../../store/useAuthStore'

const { Title } = Typography

const Login: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()

  const loginMutation = useMutation({
    mutationFn: (data: { employeeNo: string; password: string }) =>
      selfApi.login(data.employeeNo, data.password)
  })

  const handleSubmit = async (values: { employeeNo: string; password: string }) => {
    setLoading(true)
    try {
      const response = await loginMutation.mutateAsync(values)
      setAuth(response.token, response.user, response.quota)
      message.success('登录成功')
      navigate('/')
    } catch (error) {
      console.error('Login error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: 20
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth: 400,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🎁</div>
          <Title level={3} style={{ margin: 0 }}>
            员工福利礼盒系统
          </Title>
          <p style={{ color: '#999', marginTop: 8 }}>请使用员工账号登录</p>
        </div>

        <Form
          name="login"
          initialValues={{ remember: true }}
          onFinish={handleSubmit}
          size="large"
        >
          <Form.Item
            name="employeeNo"
            rules={[{ required: true, message: '请输入员工工号' }]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="员工工号"
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="密码"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              style={{ width: '100%', height: 44 }}
            >
              登录
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center', color: '#999', fontSize: 12 }}>
          <p style={{ margin: 0 }}>
            测试账号: E001 / 123456
          </p>
        </div>
      </Card>
    </div>
  )
}

export default Login
