import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { ApiResponse } from '../api/client'
import { Card, Row, Col, Input, Select, Typography, Button, message } from 'antd'
import { ShoppingCartOutlined } from '@ant-design/icons'
import { useCartStore } from '../store/cart'

type MenuItem = {
  id: number
  name: string
  description?: string
  price: number
  category?: string
  image_url?: string
}

const MenuPage = () => {
  const [items, setItems] = useState<MenuItem[]>([])
  const [filtered, setFiltered] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<string | undefined>()
  const { addItem } = useCartStore()

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get<ApiResponse<MenuItem[]>>('/api/v1/menus')
        if (data.success) {
          setItems(data.data)
          const cset = Array.from(new Set((data.data || []).map((i) => i.category).filter(Boolean))) as string[]
          setCategories(cset)
          setFiltered(data.data)
        }
      } catch {
        // ignore
      }
    }
    load()
  }, [])

  useEffect(() => {
    let data = items
    if (cat) data = data.filter((i) => i.category === cat)
    if (q) data = data.filter((i) => i.name.toLowerCase().includes(q.toLowerCase()))
    setFiltered(data)
  }, [q, cat, items])

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Input.Search placeholder="搜索菜品" onSearch={setQ} allowClear style={{ maxWidth: 320 }} />
        <Select
          placeholder="按分类筛选"
          allowClear
          style={{ width: 200 }}
          value={cat}
          options={categories.map((c) => ({ value: c, label: c }))}
          onChange={(v) => setCat(v)}
        />
      </div>
      <Row gutter={[16, 16]}>
        {filtered.map((item) => (
          <Col xs={24} sm={12} md={8} lg={6} key={item.id}>
            <Card
              hoverable
              className="glass-card"
              cover={
                item.image_url ? (
                  <img src={item.image_url} alt={item.name} style={{ height: 160, objectFit: 'cover' }} />
                ) : undefined
              }
            >
              <Typography.Title level={5}>{item.name}</Typography.Title>
              <Typography.Paragraph ellipsis={{ rows: 2 }}>
                {item.description || '美味可口，欢迎品尝'}
              </Typography.Paragraph>
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-red-500">¥ {item.price.toFixed(2)}</span>
                <Button
                  type="primary"
                  icon={<ShoppingCartOutlined />}
                  onClick={() => {
                    addItem({ id: item.id, name: item.name, price: item.price })
                    message.success('已加入购物车')
                  }}
                >
                  加入
                </Button>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  )
}

export default MenuPage
