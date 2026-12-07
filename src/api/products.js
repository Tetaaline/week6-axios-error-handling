import { client } from "./client.js"

export async function getProducts({ limit = 12, skip = 0 } = {}) {
  const { data } = await client.get("/products", { params: { limit, skip } })
  return data
}

export async function searchProducts(q, signal) {
  const { data } = await client.get("/products/search", { params: { q }, signal })
  return data.products
}

export async function getProduct(id) {
  const { data } = await client.get(`/products/${id}`)
  return data
}

export async function getCategories() {
  const { data } = await client.get("/products/category-list")
  return data
}

export async function getProductsByCategory(slug) {
  const { data } = await client.get(`/products/category/${slug}`)
  return data.products
}
