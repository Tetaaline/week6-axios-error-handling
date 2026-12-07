export function renderError(container, message, onRetry) {
  const box = document.createElement("div")
  box.setAttribute("role", "alert")
  box.className = "col-span-full rounded border border-red-300 bg-red-50 p-4 text-red-700"

  const text = document.createElement("p")
  text.textContent = message

  const button = document.createElement("button")
  button.textContent = "Try again"
  button.className = "mt-3 rounded bg-red-600 px-3 py-1 text-white"
  button.addEventListener("click", onRetry)

  box.append(text, button)
  container.replaceChildren(box)
}
