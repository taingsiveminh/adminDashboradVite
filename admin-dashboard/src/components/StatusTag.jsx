import { Tag } from "antd";

function pickColor(status) {
  const s = String(status ?? "").toLowerCase();

  if (!s) return "default";
  if (["paid", "completed", "success", "delivered", "active"].some((k) => s.includes(k))) {
    return "green";
  }
  if (["pending", "processing", "in_progress", "in-progress"].some((k) => s.includes(k))) {
    return "blue";
  }
  if (["cancel", "canceled", "cancelled", "failed", "error", "inactive"].some((k) => s.includes(k))) {
    return "red";
  }
  if (["refund", "refunded", "returned"].some((k) => s.includes(k))) {
    return "orange";
  }
  if (["low", "warning"].some((k) => s.includes(k))) {
    return "gold";
  }

  return "default";
}

export default function StatusTag({ value }) {
  const text = String(value ?? "");
  if (!text) return null;
  return <Tag color={pickColor(text)}>{text}</Tag>;
}
