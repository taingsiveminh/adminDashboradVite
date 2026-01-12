import { PlusOutlined, ReloadOutlined } from "@ant-design/icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Button, Card, Input, Space, Table, Typography } from "antd";
import PageContainer from "../components/PageContainer.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusTag from "../components/StatusTag.jsx";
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

function pickFirst(obj, keys) {
  if (!obj || typeof obj !== "object") return undefined;
  for (const k of keys) {
    if (k in obj) return obj[k];
  }
  return undefined;
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => (Array.isArray(products) ? products : []), [products]);
  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;

    return rows.filter((p) => {
      const name = String(pickFirst(p, ["name", "title"]) ?? "").toLowerCase();
      const sku = String(pickFirst(p, ["sku", "code"]) ?? "").toLowerCase();
      const id = String(pickFirst(p, ["id"]) ?? "").toLowerCase();
      return name.includes(q) || sku.includes(q) || id.includes(q);
    });
  }, [rows, query]);

  const columns = useMemo(
    () => [
      {
        title: "Product",
        key: "name",
        render: (_, row) => (
          <Space direction="vertical" size={0}>
            <Typography.Text strong>
              {String(pickFirst(row, ["name", "title"]) ?? "Unnamed product")}
            </Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              ID: {String(pickFirst(row, ["id"]) ?? "—")} • SKU: {String(pickFirst(row, ["sku", "code"]) ?? "—")}
            </Typography.Text>
          </Space>
        ),
      },
      {
        title: "Price",
        key: "price",
        align: "right",
        render: (_, row) => {
          const price = pickFirst(row, ["price", "amount", "unitPrice"]);
          const currency = formatMaybeCurrency(price);
          return currency ?? "—";
        },
      },
      {
        title: "Stock",
        key: "stock",
        align: "right",
        render: (_, row) => {
          const stock = pickFirst(row, ["stock", "quantity", "qty", "inventory"]);
          return String(stock ?? "—");
        },
      },
      {
        title: "Status",
        key: "status",
        render: (_, row) => <StatusTag value={pickFirst(row, ["status", "state"]) ?? ""} />,
      },
      {
        title: "Updated",
        key: "updatedAt",
        render: (_, row) => {
          const dt =
            formatMaybeDate(pickFirst(row, ["updatedAt", "updated", "createdAt", "created"]) ?? "");
          return dt || "—";
        },
      },
    ],
    [],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/admin/products");
      setProducts(res.data);
    } catch (e) {
      setError(e?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <PageContainer>
      <PageHeader
        title="Products"
        subtitle="Manage your catalog and inventory."
        breadcrumbItems={[{ title: "Home" }, { title: "Products" }]}
        extra={
          <>
            <Input.Search
              allowClear
              placeholder="Search name / SKU / ID"
              style={{ width: 260 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Button icon={<ReloadOutlined />} onClick={load} loading={loading}>
              Refresh
            </Button>
            <Button type="primary" icon={<PlusOutlined />}>
              New product
            </Button>
          </>
        }
      />

      <Card>
        {error ? <Alert type="error" message={error} showIcon style={{ marginBottom: 12 }} /> : null}

        <Table
          loading={loading}
          rowKey={(row, idx) => String(pickFirst(row, ["id"]) ?? idx)}
          columns={columns}
          dataSource={filteredRows}
          pagination={{ pageSize: 10 }}
          scroll={{ x: true }}
          expandable={{
            expandedRowRender: (row) => (
              <Typography.Paragraph style={{ margin: 0 }}>
                <Typography.Text code style={{ fontSize: 12 }}>
                  {JSON.stringify(row, null, 2)}
                </Typography.Text>
              </Typography.Paragraph>
            ),
          }}
          locale={{ emptyText: "No products found." }}
        />
      </Card>
    </PageContainer>
  );
}
