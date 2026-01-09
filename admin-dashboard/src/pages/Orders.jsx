import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { Alert, Card, Table, Typography } from "antd";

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

function buildOrderColumns(rows) {
  if (!rows.length) return [];
  const first = rows[0];
  if (!first || typeof first !== "object") return [];

  const preferred = ["id", "orderId", "customer", "customerName", "total", "amount", "status", "createdAt"];
  const keys = preferred.filter((k) => k in first);
  const finalKeys = keys.length ? keys : Object.keys(first).slice(0, 6);

  return finalKeys.map((key) => ({
    title: key,
    dataIndex: key,
    key,
    render: (value, row) => {
      const lower = key.toLowerCase();

      if (lower === "customer" && value && typeof value === "object") {
        const name = pickFirstAvailable(value, ["name", "fullName", "email", "id"]);
        return String(name ?? "");
      }

      if (lower.includes("total") || lower.includes("amount")) {
        const currency = formatMaybeCurrency(value);
        if (currency) return currency;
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

      if (lower === "status") {
        return String(value ?? "");
      }

      if (lower === "id" || lower === "orderid") {
        return String(value ?? row?.id ?? "");
      }

      return String(value ?? "");
    },
  }));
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

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/admin/orders");
        if (!cancelled) setOrders(res.data);
      } catch (e) {
        if (!cancelled) setError(e?.message || "Failed to load orders");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Orders</h1>
        <div style={{ color: "rgba(0,0,0,0.45)", marginTop: 4 }}>
          Latest orders from your store.
        </div>
      </div>

      <Card>
        {error ? <Alert type="error" message={error} showIcon style={{ marginBottom: 12 }} /> : null}
        <Table
          loading={loading}
          rowKey={(row, idx) => row?.id ?? idx}
          columns={columns}
          dataSource={rows}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: "No orders found." }}
        />

        {!loading && !rows.length ? (
          <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
            {JSON.stringify(orders, null, 2)}
          </pre>
        ) : null}
      </Card>
    </div>
  );
}
