const endpoint = 'https://br-odd-dream-brg5m5mn-inbox.compute.c-6.ap-southeast-1.aws.neon.tech/';

export async function inboxRequest(data, token, signal) {
  let response;
  let result;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: JSON.stringify(data),
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(30000)]) : AbortSignal.timeout(30000),
    });
    result = await response.json();
  } catch {
    throw new Error('Could not reach the inbox. Please try again.');
  }
  if (!response.ok) {
    const error = new Error(result.error || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }
  return result;
}
