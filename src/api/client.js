import axios from "axios"
import { getErrorMessage } from "./errors.js"

export const client = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 8000,
  headers: { Accept: "application/json" },
})

// Re-exported so the UI can check for cancelled requests without importing axios itself
export const isCancel = axios.isCancel

// Log every request, but only while developing
client.interceptors.request.use((config) => {
  if (import.meta.env.DEV) {
    console.log(`${config.method.toUpperCase()} ${config.url}`)
  }
  return config
})

// Send the login token with every request when there is one
client.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Give every failed request a friendly message, and send the user to log in on 401
client.interceptors.response.use(
  (response) => response,
  (error) => {
    error.userMessage = getErrorMessage(error)
    if (error.response?.status === 401) {
      window.location.href = "/login.html"
    }
    return Promise.reject(error)
  }
)
