export const SESSION_ENDED = 'bricks:session-ended';

export const apiFetch = async (endpoint, options = {}) => {
  let response;
  try {
    response = await fetch(`/api${endpoint}`, {
      ...options,
      headers: { ...(options.body && { 'Content-Type': 'application/json' }), ...options.headers },
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && !endpoint.startsWith('/auth/')) {
      window.dispatchEvent(new Event(SESSION_ENDED));
    }
    throw new Error(data?.message || 'The server is not responding properly. Please try again shortly.');
  }
  return data;
};

export const post = (endpoint, body = {}) => apiFetch(endpoint, { method: 'POST', body: JSON.stringify(body) });
export const put = (endpoint, body = {}) => apiFetch(endpoint, { method: 'PUT', body: JSON.stringify(body) });
