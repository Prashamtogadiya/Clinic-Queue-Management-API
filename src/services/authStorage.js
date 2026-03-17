const TOKEN_KEY = "cms.token";
const USER_KEY = "cms.user";
const LEGACY_TOKEN_KEY = "token";

function parseStoredUser(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY) || "";
}

export function getStoredUser() {
  const value = localStorage.getItem(USER_KEY);
  return value ? parseStoredUser(value) : null;
}

export function storeAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.removeItem(LEGACY_TOKEN_KEY);
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(LEGACY_TOKEN_KEY);
}

export { TOKEN_KEY, USER_KEY };