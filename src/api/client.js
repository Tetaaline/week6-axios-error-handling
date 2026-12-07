import axios from "axios"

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
