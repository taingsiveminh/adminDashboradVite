import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { Button, Card, Checkbox, Form, Input, Space, Typography, message } from "antd";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";

function decodeJwtPayload(token) {
  try {
    const parts = String(token || "").split(".");
    if (parts.length < 2) return null;
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64.padEnd(b64.length + ((4 - (b64.length % 4)) % 4), "=");
    const json = atob(padded);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Optional SSO handoff: /login#token=... (token is in URL fragment, not sent to server)
    const hash = String(window.location.hash || "");
    const match = hash.match(/token=([^&]+)/);
    const incomingToken = match ? decodeURIComponent(match[1]) : "";

    if (incomingToken) {
      const payload = decodeJwtPayload(incomingToken);
      const role = String(payload?.role || "").toUpperCase();

      if (role !== "ADMIN") {
        message.error("Token is not an admin token");
      } else {
        localStorage.setItem("token", incomingToken);
        // Clean the URL so the token isn't left in history
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
        navigate("/dashboard", { replace: true });
        return;
      }
    }

    const token = localStorage.getItem("token");
    if (token) navigate("/dashboard", { replace: true });
  }, [navigate]);

  const handleFinish = async (values) => {
    setSubmitting(true);
    try {
      const email = String(values?.email || "").trim();
      const password = String(values?.password || "");
      const remember = Boolean(values?.remember);

      const res = await api.post("/auth/login", { email, password });
      const token = res?.data?.token;
      const role = String(res?.data?.role || "").toUpperCase();

      if (!token) {
        throw new Error("Login succeeded but no token was returned.");
      }

      if (role !== "ADMIN") {
        throw new Error("This account is not an admin.");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("remember", remember ? "1" : "0");
      localStorage.setItem("user", JSON.stringify({ email: res?.data?.email || email, role: res?.data?.role }));

      message.success("Signed in");
      const fromPath = location.state?.from?.pathname;
      navigate(fromPath || "/dashboard", { replace: true });
    } catch (e) {
      message.error(e?.response?.data?.message || e?.message || "Sign in failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 16 }}>
      <Card style={{ width: 420 }}>
        <Space direction="vertical" size={4} style={{ width: "100%" }}>
          <Typography.Title level={3} style={{ margin: 0 }}>
            Sign in
          </Typography.Title>
          <Typography.Text type="secondary">
            Sign in with an admin account.
          </Typography.Text>
        </Space>

        <div style={{ height: 16 }} />

        <Form
          layout="vertical"
          onFinish={handleFinish}
          initialValues={{ email: "admin@local.com", password: "admin123", remember: true }}
          requiredMark={false}
        >
          <Form.Item
            label="Email"
            name="email"
            rules={[{ required: true, message: "Email is required" }]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="admin@example.com"
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Password is required" }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item name="remember" valuePropName="checked" style={{ marginBottom: 12 }}>
            <Checkbox>Remember me</Checkbox>
          </Form.Item>

          <Button type="primary" htmlType="submit" block loading={submitting}>
            Sign in
          </Button>
        </Form>
      </Card>
    </div>
  );
}
