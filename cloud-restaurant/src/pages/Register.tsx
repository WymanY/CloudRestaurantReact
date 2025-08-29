import { useState } from 'react'
import { Card, Form, Input, Button, message } from 'antd'
import { api } from '../api/client'
import type { ApiResponse } from '../api/client'

const Register = () => {
  const [loading, setLoading] = useState(false)

  const onFinish = async (values: any) => {
    setLoading(true)
    try {
      const { data } = await api.post<ApiResponse<{ id: number }>>(
        '/api/v1/register',
        values,
      )
      if (data.success) {
        message.success('注册成功，请登录')
      } else {
        message.error(data.message || '注册失败')
      }
    } catch (e: any) {
      message.error(e?.response?.data?.message || '注册失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-12">
      <Card className="glass-card" title={<span className="neon-title">注册新用户</span>}>
        <Form layout="vertical" onFinish={onFinish} autoComplete="off">
          <Form.Item name="username" label="用户名" rules={[{ required: true }] }>
            <Input placeholder="输入用户名" />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="输入邮箱" />
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, min: 6 }] }>
            <Input.Password placeholder="至少6位" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              注册
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default Register
