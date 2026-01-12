import { Breadcrumb, Space, Typography } from "antd";

export default function PageHeader({ title, subtitle, breadcrumbItems, extra }) {
  return (
    <div className="page-header">
      <div>
        {Array.isArray(breadcrumbItems) && breadcrumbItems.length ? (
          <Breadcrumb items={breadcrumbItems} style={{ marginBottom: 6 }} />
        ) : null}

        <Space direction="vertical" size={2}>
          <Typography.Title level={3} style={{ margin: 0 }}>
            {title}
          </Typography.Title>
          {subtitle ? <Typography.Text type="secondary">{subtitle}</Typography.Text> : null}
        </Space>
      </div>

      {extra ? <div className="page-header-extra">{extra}</div> : null}
    </div>
  );
}
