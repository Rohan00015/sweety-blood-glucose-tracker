const SESSION_KEY = 'sweety-session';

export const loadSession = () => JSON.parse(localStorage.getItem(SESSION_KEY));
export const saveSession = (session) => localStorage.setItem(SESSION_KEY, JSON.stringify(session));
export const clearSession = () => localStorage.removeItem(SESSION_KEY);

/** Calls the API. Throws an Error whose message can be shown to the user. */
export async function api(method, path, body) {
  const token = loadSession()?.token;

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  if (response.status === 401 && token) {
    // The login has expired, so go back to the login screen.
    clearSession();
    window.location.reload();
  }
  if (response.status === 204) return null;

  // The dev proxy answers with an empty body when the API is not running.
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error ?? 'Could not reach the server. Please try again.');
  }
  return data;
}
