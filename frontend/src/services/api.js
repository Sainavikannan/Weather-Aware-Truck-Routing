
import axios from "axios";

const api = axios.create({
  baseURL: "https://weather-truck-routing-api-sainu.onrender.com/api/",
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;


