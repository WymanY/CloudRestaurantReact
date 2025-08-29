import { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'
import type { ApiResponse } from '../api/client'
import { Card, Table, Typography, Button, Divider, message } from 'antd'
import { useCartStore } from '../store/cart'

type OrderItem = { menu_id: number; quantity: number; name?: string; price?: number }
type Order = { id: number; customer_name: string; items: OrderItem[]; status: string; total_amount?: number }

const OrdersPage = () => {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const cart = useCartStore()

  const total = useMemo(
    () => cart.items.reduce((sum, i) => sum + i.price * (i.quantity || 1), 0),
    [cart.items],
  )

  const loadOrders = async () => {
    try {
      const { data } = await api.get<ApiResponse<Order[]>>('/api/v1/orders')
      if (data.success) setOrders(data.data)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const placeOrder = async () => {
    if (!cart.items.length) {
      message.info('购物车为空')
      return
    }
    setLoading(true)
    try {
      const payload = {
        customer_name: 'Web User',
        items: cart.items.map((i) => ({ menu_id: i.id, quantity: i.quantity || 1 })),
      }
      const { data } = await api.post<ApiResponse<Order>>('/api/v1/orders', payload)
      if (data.success) {
        message.success('下单成功')
        cart.clear()
        loadOrders()
      } else {
        message.error(data.message || '下单失败')
      }
    } catch (e: any) {
      message.error(e?.response?.data?.message || '下单失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="lg:col-span-2 glass-card" title={<span className="neon-title">我的订单</span>}>
        <Table
          rowKey="id"
          dataSource={orders}
          columns={[
            { title: '订单号', dataIndex: 'id' },
            { title: '客户', dataIndex: 'customer_name' },
            { title: '状态', dataIndex: 'status' },
            {
              title: '明细',
              render: (_, r) => (
                <ul className="m-0 p-0 list-disc pl-5">
                  {r.items.map((it, idx) => (
                    <li key={idx}>菜品#{it.menu_id} × {it.quantity}</li>
                  ))}
                </ul>
              ),
            },
          ]}
          pagination={{ pageSize: 5 }}
        />
      </Card>
      <Card className="glass-card" title={<span className="neon-title">购物车</span>}>
        {cart.items.length === 0 ? (
          <Typography.Text type="secondary">购物车为空</Typography.Text>
        ) : (
          <>
            <ul className="m-0 p-0 list-none">
              {cart.items.map((i) => (
                <li key={i.id} className="flex justify-between py-2">
                  <span>
                    {i.name} × {i.quantity}
                  </span>
                  <span>¥ {(i.price * (i.quantity || 1)).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <Divider />
            <div className="flex justify-between items-center">
              <Typography.Title level={4} className="!m-0">
                合计：¥ {total.toFixed(2)}
              </Typography.Title>
              <Button type="primary" onClick={placeOrder} loading={loading}>
                下单
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}

export default OrdersPage
