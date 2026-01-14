import axios from "axios";

const LOCAL_API = "http://localhost:8080/api";
const RENDER_API = "https://spring-posgresttestapiecoomer-3.onrender.com/api";

const inferredBaseUrl = (typeof window !== "undefined" && window.location && window.location.hostname === "localhost")
  ? LOCAL_API
  : RENDER_API;

const baseURL =
  (import.meta && import.meta.env && import.meta.env.VITE_API_URL)
  || localStorage.getItem("API_URL")
  || inferredBaseUrl;

const api = axios.create({
  baseURL
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
