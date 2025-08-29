import { useEffect, useMemo, useRef, useState } from 'react'
import { Card, Tabs, Form, Input, Button, message, Space, Image } from 'antd'
import { api } from '../api/client'
import type { ApiResponse } from '../api/client'
import { useAuthStore } from '../store/auth'
import type { UserProfile } from '../store/auth'
import { useLocation, useNavigate } from 'react-router-dom'

type LoginResp = {
  token: string
  session_id: string
  user: UserProfile
}

type CaptchaResp = {
  captcha_id: string
  image_base64: string
}

const PasswordLogin = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [captcha, setCaptcha] = useState<CaptchaResp | null>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const setAuth = useAuthStore((s) => s.setAuth)

  const fetchCaptcha = async () => {
    setCaptcha(null)
    try {
      const { data } = await api.post<ApiResponse<CaptchaResp>>('/api/v1/captcha/generate', {})
      if (data.success) setCaptcha(data.data)
    } catch {
      message.error('获取验证码失败')
    }
  }

  useEffect(() => {
    fetchCaptcha()
  }, [])

  const onFinish = async (values: any) => {
    setLoading(true)
    try {
      const { data } = await api.post<ApiResponse<LoginResp>>('/api/v1/auth/login', {
        username: values.username,
        password: values.password,
        // Pass captcha to backend for server-side validation
        captcha_id: captcha?.captcha_id,
        solution: values.captcha_solution,
      })
      if (data.success) {
        setAuth(data.data.token, data.data.session_id, data.data.user)
        message.success('登录成功')
        const to = (location.state as any)?.from?.pathname || '/'
        navigate(to, { replace: true })
      } else {
        message.error(data.message || '登录失败')
        fetchCaptcha()
      }
    } catch (e: any) {
      message.error(e?.response?.data?.message || '登录失败')
      fetchCaptcha()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form layout="vertical" form={form} onFinish={onFinish} autoComplete="off">
      <Form.Item name="username" label="用户名" rules={[{ required: true }] }>
        <Input placeholder="输入用户名" />
      </Form.Item>
      <Form.Item name="password" label="密码" rules={[{ required: true }] }>
        <Input.Password placeholder="输入密码" />
      </Form.Item>
      <Form.Item label="图形验证码">
        <Space align="center">
          <Form.Item name="captcha_solution" noStyle rules={[{ required: true }] }>
            <Input placeholder="输入验证码" style={{ width: 160 }} />
          </Form.Item>
          <div className="flex items-center gap-2">
            {captcha && (
              <Image
                src={
                  captcha.image_base64?.startsWith('data:image')
                    ? captcha.image_base64
                    : `data:image/png;base64,${captcha.image_base64}`
                }
                alt="captcha"
                width={120}
                preview={false}
                style={{ borderRadius: 4, border: '1px solid #eee', height: 60, objectFit: 'cover' }}
              />
            )}
            <Button onClick={fetchCaptcha} type="link">
              换一张
            </Button>
          </div>
        </Space>
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" block loading={loading}>
          登录
        </Button>
      </Form.Item>
    </Form>
  )
}

const SmsLogin = () => {
  const [form] = Form.useForm()
  const [sending, setSending] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const timerRef = useRef<number | null>(null)
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (cooldown > 0) {
      timerRef.current = window.setTimeout(() => setCooldown((s) => s - 1), 1000)
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [cooldown])

  const phone = Form.useWatch('phone', form)
  const canSend = useMemo(() => /^\d{11}$/.test(phone || ''), [phone])

  const sendCode = async () => {
    if (!canSend) {
      message.warning('请输入 11 位手机号')
      return
    }
    setSending(true)
    try {
      const { data } = await api.post<ApiResponse<{ sent: boolean }>>('/api/v1/sms/send', {
        phone,
        purpose: 'phone_verify',
      })
      if (data.success) {
        message.success('验证码已发送')
        setCooldown(60)
      } else {
        message.error(data.message || '发送失败')
      }
    } catch (e: any) {
      message.error(e?.response?.data?.message || '发送失败')
    } finally {
      setSending(false)
    }
  }

  const loginWithSms = async () => {
    const smsLoginPath = import.meta.env.VITE_SMS_LOGIN_PATH as string | undefined
    if (!smsLoginPath) {
      message.info('已完成短信验证。如需免密登录，请配置 VITE_SMS_LOGIN_PATH 后端登录接口。')
      return
    }
    setLoginLoading(true)
    try {
      const values = await form.validateFields(['phone', 'code'])
      const { data } = await api.post<ApiResponse<LoginResp>>(smsLoginPath, {
        phone: values.phone,
        code: values.code,
      })
      if (data.success) {
        setAuth(data.data.token, data.data.session_id, data.data.user)
        message.success('登录成功')
        const to = (location.state as any)?.from?.pathname || '/'
        navigate(to, { replace: true })
      } else {
        message.error(data.message || '登录失败')
      }
    } catch (e: any) {
      message.error(e?.response?.data?.message || '登录失败')
    } finally {
      setLoginLoading(false)
    }
  }

  return (
    <Form layout="vertical" form={form} autoComplete="off" initialValues={{ phone: '' }}>
      <Form.Item name="phone" label="手机号" rules={[{ required: true, pattern: /^\d{11}$/, message: '请输入11位手机号' }]}>
        <Input placeholder="请输入手机号" />
      </Form.Item>
      <Form.Item label="短信验证码" required>
        <Space.Compact style={{ width: '100%' }}>
          <Form.Item name="code" noStyle rules={[{ required: true, len: 6, message: '请输入6位验证码' }] }>
            <Input placeholder="6位验证码" maxLength={6} />
          </Form.Item>
          <Button onClick={sendCode} disabled={!canSend || cooldown > 0} loading={sending}>
            {cooldown > 0 ? `${cooldown}s` : '发送验证码'}
          </Button>
        </Space.Compact>
      </Form.Item>
      <Form.Item>
        <Button type="primary" block onClick={loginWithSms} loading={loginLoading}>
          短信登录
        </Button>
      </Form.Item>
    </Form>
  )
}

const Login = () => {
  return (
    <div className="max-w-md mx-auto mt-12">
      <Card className="glass-card" title={<span className="neon-title">登录到 Cloud Restaurant</span>}>
        <Tabs
          items={[
            { key: 'password', label: '账号密码', children: <PasswordLogin /> },
            { key: 'sms', label: '短信验证码登录', children: <SmsLogin /> },
          ]}
        />
      </Card>
    </div>
  )
}

export default Login
