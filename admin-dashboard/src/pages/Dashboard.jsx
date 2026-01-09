import { Card, Col, Row, Statistic } from "antd";

export default function Dashboard() {
  return (
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Dashboard</h1>
        <div style={{ color: "rgba(0,0,0,0.45)", marginTop: 4 }}>
          Overview of today’s activity.
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Orders" value={0} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Revenue" value={0} prefix="$" />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Products" value={0} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
