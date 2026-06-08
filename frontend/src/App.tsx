import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Layout, Menu, Typography } from 'antd';
import { EnvironmentOutlined } from '@ant-design/icons';
import HomePage from './pages/HomePage';
import RidePage from './pages/RidePage';

const { Header, Content } = Layout;

const NAV_ITEMS = [{ key: '/', label: <Link to="/">我的骑行</Link> }];

export default function App() {
  const location = useLocation();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          background: '#001529',
        }}
      >
        <EnvironmentOutlined style={{ fontSize: 24, color: '#52c41a', marginRight: 12 }} />
        <Typography.Title level={4} style={{ color: '#fff', margin: 0 }}>
          骑行分析系统
        </Typography.Title>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={NAV_ITEMS}
          style={{ flex: 1, minWidth: 0, marginLeft: 32 }}
        />
      </Header>
      <Content style={{ padding: location.pathname === '/' ? '24px' : 0 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/rides/:id" element={<RidePage />} />
        </Routes>
      </Content>
    </Layout>
  );
}
