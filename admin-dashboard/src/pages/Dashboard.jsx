import { ReloadOutlined } from "@ant-design/icons";
import { Alert, Button, Card, Divider, List, Space, Statistic, Table, Typography } from "antd";
import { useCallback, useEffect, useMemo, useState } from "react";
import PageContainer from "../components/PageContainer.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusTag from "../components/StatusTag.jsx";
import api from "../services/api";

function safeNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function pickFirst(obj, keys) {
  if (!obj || typeof obj !== "object") return undefined;
  for (const k of keys) {
    if (k in obj) return obj[k];
  }
  return undefined;
}

function formatCurrency(value) {
  const n = safeNumber(value);
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n);
}

function formatMaybeDate(value) {
  if (typeof value !== "string") return "";
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) return "";
  return new Date(ms).toLocaleString();
}

const demoOrders = [
  { id: "A-1001", customerName: "Alex Johnson", status: "paid", total: 129.99, createdAt: new Date().toISOString() },
  { id: "A-1002", customerName: "Mina Tran", status: "processing", total: 58.5, createdAt: new Date(Date.now() - 3600e3).toISOString() },
  { id: "A-1003", customerName: "Chris Lee", status: "pending", total: 310.0, createdAt: new Date(Date.now() - 7200e3).toISOString() },
  { id: "A-1004", customerName: "Sam Patel", status: "failed", total: 44.25, createdAt: new Date(Date.now() - 8600e3).toISOString() },
  { id: "A-1005", customerName: "Nora Kim", status: "paid", total: 89.0, createdAt: new Date(Date.now() - 11200e3).toISOString() },
];

const demoProducts = [
  { id: "P-001", name: "Wireless Headphones", sku: "WH-100", price: 79.99, stock: 4, status: "active" },
  { id: "P-002", name: "USB-C Charger", sku: "UC-20", price: 19.99, stock: 28, status: "active" },
  { id: "P-003", name: "Laptop Stand", sku: "LS-01", price: 34.5, stock: 9, status: "active" },
  { id: "P-004", name: "Mechanical Keyboard", sku: "MK-87", price: 99.0, stock: 2, status: "active" },
];

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [usingDemo, setUsingDemo] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    setUsingDemo(false);

    try {
      const [ordersRes, productsRes] = await Promise.all([
        api.get("/admin/orders"),
        api.get("/admin/products"),
      ]);

      const o = Array.isArray(ordersRes.data) ? ordersRes.data : [];
      const p = Array.isArray(productsRes.data) ? productsRes.data : [];
      setOrders(o);
      setProducts(p);
    } catch (e) {
      setError(e?.message || "Failed to load dashboard data");
      setUsingDemo(true);
      setOrders(demoOrders);
      setProducts(demoProducts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const metrics = useMemo(() => {
    const orderCount = Array.isArray(orders) ? orders.length : 0;

    const revenue = (Array.isArray(orders) ? orders : []).reduce((sum, o) => {
      const total = pickFirst(o, ["total", "amount", "grandTotal", "totalAmount"]);
      return sum + safeNumber(total);
    }, 0);

    const productCount = Array.isArray(products) ? products.length : 0;

    const lowStockCount = (Array.isArray(products) ? products : []).reduce((count, p) => {
      const stock = pickFirst(p, ["stock", "quantity", "qty", "inventory"]);
      return count + (safeNumber(stock) > 0 && safeNumber(stock) <= 5 ? 1 : 0);
    }, 0);

    const pendingOrders = (Array.isArray(orders) ? orders : []).reduce((count, o) => {
      const s = String(pickFirst(o, ["status", "state"]) ?? "").toLowerCase();
      return count + (s.includes("pending") || s.includes("processing") ? 1 : 0);
    }, 0);

    return { orderCount, revenue, productCount, lowStockCount, pendingOrders };
  }, [orders, products]);

  const recentOrders = useMemo(() => {
    const rows = Array.isArray(orders) ? orders : [];
    const withDate = rows
      .map((o) => ({
        raw: o,
        ts: Date.parse(String(pickFirst(o, ["createdAt", "created", "created_on"]) ?? "")) || 0,
      }))
      .sort((a, b) => b.ts - a.ts)
      .slice(0, 6)
      .map((x) => x.raw);
    return withDate;
  }, [orders]);

  const lowStockProducts = useMemo(() => {
    const rows = Array.isArray(products) ? products : [];
    return rows
      .map((p) => {
        const stock = pickFirst(p, ["stock", "quantity", "qty", "inventory"]);
        return { p, stock: safeNumber(stock) };
      })
      .filter((x) => x.stock > 0 && x.stock <= 10)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 6);
  }, [products]);

  const orderColumns = useMemo(
    () => [
      {
        title: "Order",
        key: "id",
        render: (_, row) => String(pickFirst(row, ["id", "orderId"]) ?? ""),
      },
      {
        title: "Customer",
        key: "customer",
        render: (_, row) => {
          const customer = pickFirst(row, ["customer", "user"]) ?? row;
          const name =
            pickFirst(customer, ["customerName", "name", "fullName", "email"]) ??
            pickFirst(row, ["customerName", "name", "email"]);
          return String(name ?? "");
        },
      },
      {
        title: "Status",
        key: "status",
        render: (_, row) => <StatusTag value={pickFirst(row, ["status", "state"]) ?? ""} />,
      },
      {
        title: "Total",
        key: "total",
        align: "right",
        render: (_, row) => {
          const total = pickFirst(row, ["total", "amount", "grandTotal", "totalAmount"]);
          return formatCurrency(safeNumber(total));
        },
      },
      {
        title: "Created",
        key: "createdAt",
        render: (_, row) =>
          formatMaybeDate(pickFirst(row, ["createdAt", "created", "created_on"]) ?? ""),
      },
    ],
    [],
  );

  return (
    <PageContainer>
      <PageHeader
        title="Dashboard"
        subtitle="Key metrics + quick visibility into orders and inventory."
        breadcrumbItems={[{ title: "Home" }, { title: "Dashboard" }]}
        extra={
          <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>
            Refresh
          </Button>
        }
      />

      {error ? (
        <Alert
          type={usingDemo ? "warning" : "error"}
          showIcon
          message={usingDemo ? "Backend not reachable — showing demo data" : "Failed to load data"}
          description={error}
          style={{ marginBottom: 12 }}
        />
      ) : null}

      <div className="kpi-grid">
        <div className="kpi-col">
          <Card loading={loading}>
            <Statistic title="Orders" value={metrics.orderCount} />
            <div className="card-muted">All-time (current dataset)</div>
          </Card>
        </div>
        <div className="kpi-col">
          <Card loading={loading}>
            <Statistic title="Revenue" value={metrics.revenue} precision={2} prefix="$" />
            <div className="card-muted">Sum of order totals</div>
          </Card>
        </div>
        <div className="kpi-col">
          <Card loading={loading}>
            <Statistic title="Products" value={metrics.productCount} />
            <div className="card-muted">Catalog size</div>
          </Card>
        </div>
      </div>

      <Divider />

      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
        <Card
          title={
            <Space size={8}>
              <Typography.Text strong>Recent orders</Typography.Text>
              <Typography.Text type="secondary">({metrics.pendingOrders} pending)</Typography.Text>
            </Space>
          }
        >
          <Table
            size="small"
            loading={loading}
            rowKey={(row, idx) => String(pickFirst(row, ["id", "orderId"]) ?? idx)}
            columns={orderColumns}
            dataSource={recentOrders}
            pagination={false}
            scroll={{ x: true }}
            locale={{ emptyText: "No orders found." }}
          />
        </Card>

        <Card
          title={
            <Space size={8}>
              <Typography.Text strong>Low stock</Typography.Text>
              <Typography.Text type="secondary">({metrics.lowStockCount} items ≤ 5)</Typography.Text>
            </Space>
          }
        >
          <List
            loading={loading}
            dataSource={lowStockProducts}
            locale={{ emptyText: "No low-stock products 🎉" }}
            renderItem={({ p, stock }) => (
              <List.Item>
                <List.Item.Meta
                  title={String(pickFirst(p, ["name", "title"]) ?? "Unnamed product")}
                  description={
                    <Space size={10} wrap>
                      <Typography.Text type="secondary">
                        SKU: {String(pickFirst(p, ["sku", "code"]) ?? "—")}
                      </Typography.Text>
                      <Typography.Text type="secondary">
                        Stock: <Typography.Text strong>{stock}</Typography.Text>
                      </Typography.Text>
                      <StatusTag value={pickFirst(p, ["status"]) ?? ""} />
                    </Space>
                  }
                />
              </List.Item>
            )}
          />
        </Card>
      </div>
    </PageContainer>
  );
}
