export function getStoredSession() {
  const storage = localStorage.getItem("token") ? localStorage : sessionStorage;
  const token = storage.getItem("token");
  if (!token) return null;

  return {
    storage,
    token,
    role: storage.getItem("role") || "user",
    userId: storage.getItem("userId") || "",
  };
}

export function clearStoredSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  localStorage.removeItem("username");
  localStorage.removeItem("role");
  localStorage.removeItem("profileImage");
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("userId");
  sessionStorage.removeItem("username");
  sessionStorage.removeItem("role");
  sessionStorage.removeItem("profileImage");
  window.dispatchEvent(new Event("narasi-auth-change"));
}

export function notifySessionChanged() {
  window.dispatchEvent(new Event("narasi-auth-change"));
}
