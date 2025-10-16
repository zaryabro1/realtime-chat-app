import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: "http://localhost:6002/",
  timeout: 10000, // 10 seconds timeout
  headers: { "Content-Type": "application/json" },
});
