import "./style.css"
import {
  getProducts,
  getCategories,
  getProductsByCategory,
  searchProducts,
  getProduct,
} from "./api/products.js"
import { isCancel } from "./api/client.js"
import { renderError } from "./components/renderError.js"

const grid = document.querySelector("#grid")
const categorySelect = document.querySelector("#category")
const searchInput = document.querySelector("#search")
const loadMoreButton = document.querySelector("#load-more")
const loadMoreError = document.querySelector("#load-more-error")
const dialog = document.querySelector("#details")
const dialogBody = document.querySelector("#details-body")

let loadedCount = 0

const skeletonCard = `
  <div class="animate-pulse rounded-lg bg-white p-4 shadow">
    <div class="h-32 rounded bg-gray-200"></div>
    <div class="mt-3 h-4 w-3/4 rounded bg-gray-200"></div>
    <div class="mt-2 h-4 w-1/2 rounded bg-gray-200"></div>
  </div>
`

const productCard = ({ id, title, price, thumbnail, rating }) => `
  <button data-id="${id}" class="rounded-lg bg-white p-4 text-left shadow hover:shadow-md">
    <img src="${thumbnail}" alt="${title}" class="h-32 w-full object-contain" />
    <h3 class="mt-3 font-semibold">${title}</h3>
    <p class="text-sm text-gray-600">$${price} · ⭐ ${rating}</p>
  </button>
`

function showSkeleton() {
  grid.innerHTML = skeletonCard.repeat(12)
}

function showProducts(products) {
  if (products.length === 0) {
    grid.innerHTML = `<p class="col-span-full text-gray-500">No products found.</p>`
    return
  }
  grid.innerHTML = products.map(productCard).join("")
}

// Remembers how far we got and hides the button once every product is shown
function updateLoadMore({ products, total, skip }) {
  loadedCount = skip + products.length
  loadMoreButton.hidden = loadedCount >= total
}

async function loadFirstPage() {
  showSkeleton()
  try {
    const data = await getProducts()
    showProducts(data.products)
    updateLoadMore(data)
  } catch (error) {
    renderError(grid, error.userMessage, loadFirstPage)
  }
}

// Categories and the first products load at the same time
async function start() {
  showSkeleton()
  try {
    const [categories, data] = await Promise.all([getCategories(), getProducts()])
    categorySelect.innerHTML += categories
      .map((slug) => `<option value="${slug}">${slug}</option>`)
      .join("")
    showProducts(data.products)
    updateLoadMore(data)
  } catch (error) {
    renderError(grid, error.userMessage, start)
  }
}

async function loadCategory(slug) {
  showSkeleton()
  try {
    showProducts(await getProductsByCategory(slug))
  } catch (error) {
    renderError(grid, error.userMessage, () => loadCategory(slug))
  }
}

categorySelect.addEventListener("change", () => {
  const slug = categorySelect.value
  searchInput.value = ""
  loadMoreButton.hidden = true
  if (searchController) searchController.abort()
  if (!slug) return loadFirstPage()
  loadCategory(slug)
})

// Each keystroke cancels the previous search so an old, slow answer can't replace a newer one
let searchController = null

async function runSearch(query) {
  if (searchController) searchController.abort()
  searchController = new AbortController()
  showSkeleton()
  try {
    showProducts(await searchProducts(query, searchController.signal))
  } catch (error) {
    if (isCancel(error)) return
    renderError(grid, error.userMessage, () => runSearch(query))
  }
}

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim()
  categorySelect.value = ""
  loadMoreButton.hidden = true
  if (!query) {
    if (searchController) searchController.abort()
    return loadFirstPage()
  }
  runSearch(query)
})

async function loadMore() {
  loadMoreButton.disabled = true
  loadMoreButton.textContent = "Loading..."
  loadMoreError.replaceChildren()
  try {
    const data = await getProducts({ skip: loadedCount })
    grid.insertAdjacentHTML("beforeend", data.products.map(productCard).join(""))
    updateLoadMore(data)
  } catch (error) {
    renderError(loadMoreError, error.userMessage, loadMore)
  } finally {
    loadMoreButton.disabled = false
    loadMoreButton.textContent = "Load more"
  }
}

loadMoreButton.addEventListener("click", loadMore)

const productDetails = ({ title, description, price, rating, brand, category, stock, images }) => `
  <img src="${images[0]}" alt="${title}" class="h-48 w-full object-contain" />
  <h2 class="mt-4 text-2xl font-bold">${title}</h2>
  <p class="text-sm text-gray-500">${brand || "No brand"} · ${category}</p>
  <p class="mt-3">${description}</p>
  <p class="mt-3 font-semibold">$${price} · ⭐ ${rating} · ${stock} in stock</p>
`

async function showDetails(id) {
  dialogBody.innerHTML = "<p>Loading...</p>"
  try {
    dialogBody.innerHTML = productDetails(await getProduct(id))
  } catch (error) {
    renderError(dialogBody, error.userMessage, () => showDetails(id))
  }
}

// One listener on the grid works for every card, even ones added later by Load more
grid.addEventListener("click", (event) => {
  const card = event.target.closest("[data-id]")
  if (!card) return
  dialog.showModal()
  showDetails(card.dataset.id)
})

start()

// Offline banner
const offlineBanner = document.querySelector("#offline-banner")
offlineBanner.hidden = navigator.onLine
window.addEventListener("offline", () => {
  offlineBanner.hidden = false
})
window.addEventListener("online", () => {
  offlineBanner.hidden = true
})
