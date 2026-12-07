import axios from "axios"

const STATUS_MESSAGES = {
  400: "The request was not valid. Please check and try again.",
  401: "Please log in to continue.",
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: "This clashes with existing data. Refresh and try again.",
  422: "Some of the information you sent is not valid.",
  429: "Too many requests. Please wait a moment and try again.",
}

export function getErrorMessage(error) {
  // A cancelled request is not a real error, so there is nothing to show
  if (axios.isCancel(error)) return null

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "The server took too long to answer. Please try again."
  }

  if (!navigator.onLine) return "You are offline. Check your internet connection."
  if (!error.response) return "Could not reach the server. Please try again."

  const { status, data } = error.response
  if (status === 422 && data?.message) return data.message
  if (STATUS_MESSAGES[status]) return STATUS_MESSAGES[status]
  if (status >= 500) return "The server had a problem. Please try again later."

  return "Something went wrong. Please try again."
}
