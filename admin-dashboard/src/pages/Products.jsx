import { useEffect, useMemo, useState } from "react";
import { Alert, Button, Card, Space, Table, Tag, Typography } from "antd";
import api from "../services/api";

function formatMaybeDate(value) {
  if (typeof value !== "string") return null;
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) return null;
  const date = new Date(ms);
  return date.toLocaleString();
}

function formatMaybeCurrency(value) {
  if (typeof value !== "number") return null;
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(value);
}

function buildColumns(rows, preferredKeys) {
  if (!rows.length) return [];
  const first = rows[0];
  if (!first || typeof first !== "object") return [];

  const keys = preferredKeys.filter((k) => k in first);
  if (!keys.length) keys.push(...Object.keys(first).slice(0, 6));

  return keys.map((key) => ({
    title: key,
    dataIndex: key,
    key,
    render: (value) => {
      if (key.toLowerCase().includes("status")) {
        const text = String(value ?? "");
        return text ? <Tag>{text}</Tag> : "";
      }

      if (key.toLowerCase().includes("price") || key.toLowerCase().includes("amount")) {
        const currency = formatMaybeCurrency(value);
        if (currency) return currency;
      }

      if (key.toLowerCase().includes("created") || key.toLowerCase().includes("updated")) {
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
      return String(value ?? "");
    },
  }));
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const rows = useMemo(() => (Array.isArray(products) ? products : []), [products]);
  const columns = useMemo(
    () =>
      buildColumns(rows, [
        "id",
        "name",
        "sku",
        "price",
        "stock",
        "quantity",
        "status",
        "createdAt",
      ]),
    [rows],
  );

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/admin/products");
        if (!cancelled) setProducts(res.data);
      } catch (e) {
        if (!cancelled) setError(e?.message || "Failed to load products");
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
      <Space style={{ width: "100%", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>Products</h1>
          <div style={{ color: "rgba(0,0,0,0.45)", marginTop: 4 }}>
            Manage your catalog.
          </div>
        </div>
        <Button type="primary">New product</Button>
      </Space>

      <div style={{ height: 16 }} />

      <Card>
        {error ? (
          <Alert type="error" message={error} showIcon style={{ marginBottom: 12 }} />
        ) : null}
        <Table
          loading={loading}
          rowKey={(row, idx) => row?.id ?? idx}
          columns={columns}
          dataSource={rows}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: "No products found." }}
        />

        {!loading && !rows.length ? (
          <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>{JSON.stringify(products, null, 2)}</pre>
        ) : null}
      </Card>
    </div>
  );
}
