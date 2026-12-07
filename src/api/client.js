import axios from "axios"

export const client = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 8000,
  headers: { Accept: "application/json" },
})

// Re-exported so the UI can check for cancelled requests without importing axios itself
export const isCancel = axios.isCancel
