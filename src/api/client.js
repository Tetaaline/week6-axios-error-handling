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

// Retry GET requests that may work a moment later: up to 3 retries, waiting 500ms, 1s, then 2s
const RETRY_STATUSES = [429, 502, 503, 504]
const MAX_RETRIES = 3

function shouldRetry(error) {
  if (axios.isCancel(error)) return false
  if (!error.config || error.config.method !== "get") return false
  // No response means a network error or a timeout
  if (!error.response) return true
  return RETRY_STATUSES.includes(error.response.status)
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!shouldRetry(error)) return Promise.reject(error)

    const config = error.config
    config.retryCount = (config.retryCount || 0) + 1
    if (config.retryCount > MAX_RETRIES) return Promise.reject(error)

    const delay = 500 * 2 ** (config.retryCount - 1)
    console.warn(`Retry ${config.retryCount} of ${MAX_RETRIES} for ${config.url} in ${delay}ms`)
    await new Promise((resolve) => setTimeout(resolve, delay))
    return client(config)
  }
)
