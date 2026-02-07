import axios from "axios";

const API_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${API_URL}/api`;

const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  // Auth
  signup: (data) => axios.post(`${API}/auth/signup`, data),
  login: (data) => axios.post(`${API}/auth/login`, data),
  getMe: () => axios.get(`${API}/auth/me`, { headers: getAuthHeader() }),

  // Tasks
  getTasks: () => axios.get(`${API}/tasks`, { headers: getAuthHeader() }),
  createTask: (data) => axios.post(`${API}/tasks`, data, { headers: getAuthHeader() }),
  updateTask: (id, data) => axios.put(`${API}/tasks/${id}`, data, { headers: getAuthHeader() }),
  toggleTask: (id, field, value) =>
    axios.patch(`${API}/tasks/${id}/toggle`, { field, value }, { headers: getAuthHeader() }),
  deleteTask: (id) => axios.delete(`${API}/tasks/${id}`, { headers: getAuthHeader() }),
};
