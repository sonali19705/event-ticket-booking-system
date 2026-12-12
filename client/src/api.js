const base = import.meta.env.VITE_API_URL || '/api';
export function createApi(token, onExpired) {
  return async (path, { method = 'GET', data, signal } = {}) => {
    const response = await fetch(base + path, {
      method, signal,
      headers: { ...(data !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      ...(data !== undefined ? { body: JSON.stringify(data) } : {})
    });
    if (response.status === 204) return null;
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401 && token) onExpired?.();
      throw new Error(body.message || 'Request failed. Please try again.');
    }
    return body;
  };
}
