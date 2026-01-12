import {
  AppstoreOutlined,
  DashboardOutlined,
  LogoutOutlined,
  ReloadOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Button, ConfigProvider, Dropdown, Layout, Menu, Space, Typography } from "antd";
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

  const userMenu = {
    items: [
      {
        key: "refresh",
        icon: <ReloadOutlined />,
        label: "Reload",
        onClick: () => window.location.reload(),
      },
      { type: "divider" },
      {
        key: "logout",
        icon: <LogoutOutlined />,
        label: "Logout",
        onClick: logout,
      },
    ],
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Layout.Sider
        width={260}
        collapsible
        breakpoint="lg"
        collapsedWidth={72}
        theme="light"
        style={{ borderRight: "1px solid rgba(5,5,5,0.06)" }}
      >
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
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {selectedKey === "/dashboard"
                ? "Dashboard"
                : selectedKey === "/products"
                  ? "Products"
                  : "Orders"}
            </Typography.Text>
          </Space>

          {token ? (
            <Dropdown menu={userMenu} trigger={["click"]}>
              <Button icon={<UserOutlined />}>Account</Button>
            </Dropdown>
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
  const token = localStorage.getItem("token");

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#1677ff",
          borderRadius: 12,
        },
      }}
    >
      <Routes>
        <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} replace />} />
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/orders" element={<Orders />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to={token ? "/dashboard" : "/login"} replace />} />
      </Routes>
    </ConfigProvider>
  );
}
