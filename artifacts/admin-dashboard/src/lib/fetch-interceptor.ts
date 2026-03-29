/**
 * Intercepts all fetch requests to automatically inject the adminToken
 * This allows us to use the generated API hooks without modifying them.
 */
const originalFetch = window.fetch;

window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const token = localStorage.getItem("adminToken");
  
  // Create a new headers object based on the existing one or a new one
  const headers = new Headers(init?.headers);
  
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  
  // Reconstruct init with our updated headers
  const modifiedInit: RequestInit = {
    ...init,
    headers,
  };

  return originalFetch(input, modifiedInit);
};

export function setToken(token: string) {
  localStorage.setItem("adminToken", token);
}

export function clearToken() {
  localStorage.removeItem("adminToken");
}

export function hasToken() {
  return !!localStorage.getItem("adminToken");
}
