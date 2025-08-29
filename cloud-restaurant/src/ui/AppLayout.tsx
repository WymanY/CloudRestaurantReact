import { ConfigProvider, theme, Layout, Menu, Button } from 'antd'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/auth'

const { Header, Content, Footer } = Layout

const AppLayout = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, clear } = useAuthStore()

  const selectedKey = location.pathname.startsWith('/orders')
    ? 'orders'
    : location.pathname.startsWith('/profile')
    ? 'profile'
    : 'menu'

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          colorBgBase: '#f7f8fa',
          colorTextBase: '#1f1f1f',
          borderRadius: 8,
        },
        components: {
          Layout: {
            headerBg: '#ffffff',
            bodyBg: 'transparent',
          },
          Card: {
            colorBgContainer: '#ffffff',
            colorBorderSecondary: 'rgba(0,0,0,0.06)'
          },
        },
      }}
    >
      <Layout style={{ minHeight: '100%' }}>
        <Header style={{ display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <div className="text-white text-lg font-semibold mr-4">
            <Link to="/" className="text-white no-underline">
              Cloud Restaurant
            </Link>
          </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[selectedKey]}
          items={[
            { key: 'menu', label: <Link to="/menu">菜单</Link> },
            { key: 'orders', label: <Link to="/orders">订单</Link> },
            { key: 'profile', label: <Link to="/profile">我的</Link> },
          ]}
          style={{ flex: 1 }}
        />
        {user ? (
          <div className="flex items-center gap-3">
            <span className="text-white">{user.username}</span>
            <Button
              onClick={() => {
                clear()
                navigate('/login')
              }}
            >
              退出
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button type="primary">登录</Button>
            </Link>
            <Link to="/register">
              <Button>注册</Button>
            </Link>
          </div>
        )}
        </Header>
        <Content style={{ padding: 24 }}>
          <Outlet />
        </Content>
        <Footer style={{ textAlign: 'center', background: 'transparent' }}>
          © {new Date().getFullYear()} Cloud Restaurant
        </Footer>
      </Layout>
    </ConfigProvider>
  )
}

export default AppLayout
