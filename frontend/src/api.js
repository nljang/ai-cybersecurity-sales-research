const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export async function generateProspectContent(prospect, onEvent) {
  const response = await fetch(`${API_BASE_URL}/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prospect }),
  });

  if (!response.ok) {
    let detail = 'Request failed. Check the backend and try again.';
    try {
      const errorBody = await response.json();
      detail = errorBody.detail || detail;
    } catch {
      // Keep the default message for non-JSON errors.
    }
    throw new Error(Array.isArray(detail) ? detail.map((item) => item.msg).join(' ') : detail);
  }

  if (!response.body) {
    throw new Error('The backend did not return a stream.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.trim()) {
        continue;
      }
      const event = JSON.parse(line);
      onEvent(event);
      if (event.type === 'error') {
        throw new Error(event.message || 'Generation failed.');
      }
    }
  }

  if (buffer.trim()) {
    const event = JSON.parse(buffer);
    onEvent(event);
    if (event.type === 'error') {
      throw new Error(event.message || 'Generation failed.');
    }
  }
}
