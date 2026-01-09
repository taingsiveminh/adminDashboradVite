import {
  AppstoreOutlined,
  DashboardOutlined,
  LogoutOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";
import { Button, Layout, Menu, Space, Typography } from "antd";
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Products from "./pages/Products.jsx";
import Orders from "./pages/Orders.jsx";

function ProtectedRoute() {
  const location = useLocation();
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const selectedKey =
    location.pathname.startsWith("/products")
      ? "/products"
      : location.pathname.startsWith("/orders")
        ? "/orders"
        : "/dashboard";

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Layout.Sider width={240} collapsible theme="light">
        <div style={{ padding: 16 }}>
          <Space direction="vertical" size={2}>
            <Typography.Text strong>Admin Dashboard</Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              E-commerce
            </Typography.Text>
          </Space>
        </div>

        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          onClick={({ key }) => navigate(String(key))}
          items={[
            {
              key: "/dashboard",
              icon: <DashboardOutlined />,
              label: "Dashboard",
            },
            {
              key: "/products",
              icon: <AppstoreOutlined />,
              label: "Products",
            },
            {
              key: "/orders",
              icon: <ShoppingCartOutlined />,
              label: "Orders",
            },
          ]}
        />
      </Layout.Sider>

      <Layout>
        <Layout.Header
          style={{
            background: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
            borderBottom: "1px solid rgba(0,0,0,0.06)",
          }}
        >
          <Space align="center" size={10}>
            <ShoppingCartOutlined />
            <Typography.Text strong>Admin</Typography.Text>
          </Space>

          {token ? (
            <Button icon={<LogoutOutlined />} onClick={logout}>
              Logout
            </Button>
          ) : (
            <Button onClick={() => navigate("/login")}>Login</Button>
          )}
        </Layout.Header>

        <Layout.Content style={{ padding: 16 }}>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/orders" element={<Orders />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
