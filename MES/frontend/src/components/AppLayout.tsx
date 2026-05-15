import React from 'react'
import { Layout, Menu } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  DashboardOutlined,
  ThunderboltOutlined,
  SettingOutlined,
  SafetyOutlined,
  LogoutOutlined
} from '@ant-design/icons'

const { Header, Sider } = Layout

interface AppLayoutProps {
  children: React.ReactNode
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '数据看板'
    },
    {
      key: '/production',
      icon: <ThunderboltOutlined />,
      label: '生产管理'
    },
    {
      key: '/equipment',
      icon: <SettingOutlined />,
      label: '设备管理'
    },
    {
      key: '/quality',
      icon: <SafetyOutlined />,
      label: '质量管理'
    }
  ]

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.reload()
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={200}>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18, fontWeight: 'bold' }}>
          MES系统
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: 16, fontWeight: 500 }}>
            制造业执行系统
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span>欢迎, {JSON.parse(localStorage.getItem('user') || '{}').name || '用户'}</span>
            <LogoutOutlined onClick={handleLogout} style={{ cursor: 'pointer' }} />
          </div>
        </Header>
        {children}
      </Layout>
    </Layout>
  )
}

export default AppLayout