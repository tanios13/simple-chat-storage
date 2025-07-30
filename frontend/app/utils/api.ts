// Centralized API utility for all HTTP requests
// You can add more methods as needed (get, put, delete, etc.)

const BASE_URL = "http://192.168.1.2:8000";

export async function apiPost(endpoint: string, body: any, headers: any = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(body),
  });
  return res;
}

export async function apiGet(endpoint: string, headers: any = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  });
  return res;
}

// Add more methods as needed (put, delete, etc.)
