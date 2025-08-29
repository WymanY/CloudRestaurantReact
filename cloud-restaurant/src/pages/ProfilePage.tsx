import { useEffect, useRef, useState } from 'react'
import { api } from '../api/client'
import type { ApiResponse } from '../api/client'
import { Card, Descriptions, Button, Form, Input, message, Space, Avatar } from 'antd'
import { useAuthStore } from '../store/auth'
import type { UserProfile } from '../store/auth'

const ProfilePage = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [editing, setEditing] = useState(false)
  const [form] = Form.useForm()
  const setAuth = useAuthStore((s) => s.setAuth)
  const auth = useAuthStore()

  const loadProfile = async () => {
    try {
      const { data } = await api.get<ApiResponse<UserProfile>>('/api/v1/auth/profile')
      if (data.success) {
        setProfile(data.data)
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

  const saveProfile = async () => {
    const values = await form.validateFields()
    try {
      const { data } = await api.put<ApiResponse<UserProfile>>('/api/v1/auth/profile', values)
      if (data.success) {
        setProfile(data.data)
        if (auth.token) setAuth(auth.token, auth.sessionId, data.data)
        message.success('保存成功')
        setEditing(false)
      } else {
        message.error(data.message || '保存失败')
      }
    } catch (e: any) {
      message.error(e?.response?.data?.message || '保存失败')
    }
  }

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [uploading, setUploading] = useState(false)

  const pickAvatar = () => {
    fileInputRef.current?.click()
  }

  const onPickAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      message.warning('请选择图片文件')
      return
    }
    const toBase64 = (f: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = reject
        reader.readAsDataURL(f)
      })
    try {
      setUploading(true)
      const dataUrl = await toBase64(file)
      // Try to persist avatar to backend if it accepts avatar_url
      const payload: Partial<UserProfile> = { avatar_url: dataUrl }
      let updated: UserProfile | null = null
      try {
        const { data } = await api.put<ApiResponse<UserProfile>>('/api/v1/auth/profile', payload)
        if (data.success) {
          updated = data.data
        }
      } catch {
        // backend may not accept avatar_url; fallback to local update only
      }
      const newProfile = updated || { ...(profile as UserProfile), avatar_url: dataUrl }
      setProfile(newProfile)
      if (auth.token) setAuth(auth.token, auth.sessionId, newProfile)
      message.success(updated ? '头像已更新' : '已更新头像（本地）')
    } catch (err) {
      message.error('选择头像失败')
    } finally {
      setUploading(false)
      // reset input to allow reselect same file
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Card className="glass-card" title={<span className="neon-title">我的资料</span>} extra={!editing && <Button onClick={() => { setEditing(true); form.setFieldsValue(profile || {}) }}>编辑</Button>}>
        <div className="flex items-center gap-4 mb-4">
          <Avatar size={80} src={profile?.avatar_url}>
            {!profile?.avatar_url && (profile?.username?.[0]?.toUpperCase() || 'U')}
          </Avatar>
          <div>
            <Button onClick={pickAvatar} loading={uploading}>更换头像</Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onPickAvatar}
            />
          </div>
        </div>
        {!editing ? (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="用户ID">{profile?.id}</Descriptions.Item>
            <Descriptions.Item label="用户名">{profile?.username}</Descriptions.Item>
            <Descriptions.Item label="邮箱">{profile?.email || '-'}</Descriptions.Item>
          </Descriptions>
        ) : (
          <Form form={form} layout="vertical" initialValues={profile || {}}>
            <Form.Item name="username" label="用户名" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="email" label="邮箱" rules={[{ type: 'email' }] }>
              <Input />
            </Form.Item>
            <Space>
              <Button type="primary" onClick={saveProfile}>
                保存
              </Button>
              <Button onClick={() => setEditing(false)}>取消</Button>
            </Space>
          </Form>
        )}
      </Card>
    </div>
  )
}

export default ProfilePage
