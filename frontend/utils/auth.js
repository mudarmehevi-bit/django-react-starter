export function getJwtToken() {
  if (typeof window === "undefined") {
    return null;
  }

  const storedToken = window.localStorage.getItem("jwt_token");
  if (storedToken) {
    return storedToken;
  }

  const cookieString = document.cookie || "";
  const match = cookieString.match(/(?:^|;\s*)jwt_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function setJwtToken(token, username) {
  if (typeof window === "undefined") {
    return;
  }

  if (token) {
    window.localStorage.setItem("jwt_token", token);
  }
  if (username) {
    window.localStorage.setItem("jwt_user", username);
  }
}

export function clearJwtToken() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem("jwt_token");
  window.localStorage.removeItem("jwt_user");
}
