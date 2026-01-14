import { ReloadOutlined } from "@ant-design/icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { Alert, Button, Card, Space, Table, Typography } from "antd";
import PageContainer from "../components/PageContainer.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusTag from "../components/StatusTag.jsx";

function formatMaybeDate(value) {
  if (typeof value !== "string") return null;
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toLocaleString();
}

function formatMaybeCurrency(value) {
  if (typeof value !== "number") return null;
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(value);
}

function pickFirstAvailable(obj, keys) {
  for (const key of keys) {
    if (obj && typeof obj === "object" && key in obj) return obj[key];
  }
  return undefined;
}

function safeNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function buildOrderColumns(rows) {
  if (!rows.length) return [];
  const first = rows[0];
  if (!first || typeof first !== "object") return [];

  const preferred = ["id", "orderId", "customer", "customerName", "total", "amount", "status", "createdAt"];
  const keys = preferred.filter((k) => k in first);
  const finalKeys = keys.length ? keys : Object.keys(first).slice(0, 6);

  return finalKeys.map((key) => {
    const lower = key.toLowerCase();

    if (lower === "status") {
      return {
        title: "Status",
        dataIndex: key,
        key,
        render: (value) => <StatusTag value={value} />,
      };
    }

    if (lower.includes("total") || lower.includes("amount")) {
      return {
        title: key,
        dataIndex: key,
        key,
        align: "right",
        render: (value) => formatMaybeCurrency(value) ?? "—",
      };
    }

    return {
      title: key,
      dataIndex: key,
      key,
      render: (value, row) => {
        if (lower === "customer" && value && typeof value === "object") {
          const name = pickFirstAvailable(value, ["name", "fullName", "email", "id"]);
          return String(name ?? "");
        }

        if (lower.includes("created") || lower.includes("updated")) {
          const dt = formatMaybeDate(value);
          if (dt) return dt;
        }

        if (value && typeof value === "object") {
          return (
            <Typography.Text code style={{ fontSize: 12 }}>
              {JSON.stringify(value)}
            </Typography.Text>
          );
        }

        if (lower === "id" || lower === "orderid") {
          return String(value ?? row?.id ?? "");
        }

        return String(value ?? "");
      },
    };
  });
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const rows = useMemo(() => {
    return Array.isArray(orders) ? orders : [];
  }, [orders]);

  const columns = useMemo(() => {
    return buildOrderColumns(rows);
  }, [rows]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/orders");
      const data = Array.isArray(res.data) ? res.data : [];
      data.sort((a, b) => {
        const aId = Number(pickFirstAvailable(a, ["id", "orderId"]) ?? 0);
        const bId = Number(pickFirstAvailable(b, ["id", "orderId"]) ?? 0);
        return (Number.isFinite(bId) ? bId : 0) - (Number.isFinite(aId) ? aId : 0);
      });
      setOrders(data);
    } catch (e) {
      setError(e?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  const summary = useMemo(() => {
    const totalRevenue = rows.reduce((sum, o) => {
      const total = pickFirstAvailable(o, ["total", "amount", "grandTotal", "totalAmount"]);
      return sum + safeNumber(total);
    }, 0);
    return { totalRevenue };
  }, [rows]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <PageContainer>
      <PageHeader
        title="Orders"
        subtitle={`Latest orders from your store • Revenue: ${new Intl.NumberFormat(undefined, {
          style: "currency",
          currency: "USD",
        }).format(summary.totalRevenue)}`}
        breadcrumbItems={[{ title: "Home" }, { title: "Orders" }]}
        extra={
          <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>
            Refresh
          </Button>
        }
      />

      <Card>
        {error ? <Alert type="error" message={error} showIcon style={{ marginBottom: 12 }} /> : null}

        <Table
          loading={loading}
          rowKey={(row, idx) => String(pickFirstAvailable(row, ["id", "orderId"]) ?? idx)}
          columns={columns}
          dataSource={rows}
          pagination={{ pageSize: 10 }}
          scroll={{ x: true }}
          expandable={{
            expandedRowRender: (row) => (
              <Space direction="vertical" size={6} style={{ width: "100%" }}>
                <Typography.Text type="secondary">Raw payload</Typography.Text>
                <Typography.Text code style={{ fontSize: 12, whiteSpace: "pre-wrap" }}>
                  {JSON.stringify(row, null, 2)}
                </Typography.Text>
              </Space>
            ),
          }}
          locale={{ emptyText: "No orders found." }}
        />
      </Card>
    </PageContainer>
  );
}
