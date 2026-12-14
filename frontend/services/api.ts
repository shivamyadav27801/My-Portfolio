import type { AdminRole, ContactMessage, PortfolioData } from '../types/portfolio';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export interface AuthStatusResponse {
  initialized: boolean;
  configuredViaEnv: boolean;
  adminEmail: string;
}

export interface AuthSessionResponse {
  token: string;
  session: {
    email: string;
    role: AdminRole;
    exp: number;
  };
  message?: string;
}

export async function fetchPublicPortfolio(): Promise<Omit<PortfolioData, 'messages'> & { unreadMessageCount?: number }> {
  const res = await fetch(apiUrl('/api/portfolio'));
  return parseJsonResponse(res);
}

export async function submitContactInquiry(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ ok: boolean; id: string; createdAt: string }> {
  const res = await fetch(apiUrl('/api/contact'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function getAuthStatus(): Promise<AuthStatusResponse> {
  const res = await fetch(apiUrl('/api/auth/status'));
  return parseJsonResponse(res);
}

export async function setupFirstAdminAccount(payload: {
  email: string;
  passcode: string;
}): Promise<AuthSessionResponse> {
  const res = await fetch(apiUrl('/api/auth/setup'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function loginAdminAccount(payload: {
  email: string;
  passcode: string;
}): Promise<AuthSessionResponse> {
  const res = await fetch(apiUrl('/api/auth/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function updateAdminCredentialsOnBackend(
  token: string,
  payload: {
    currentPassword: string;
    newEmail: string;
    newPassword?: string;
  }
): Promise<AuthSessionResponse> {
  const res = await fetch(apiUrl('/api/auth/credentials'), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse(res);
}

export async function logoutAdminAccount(token: string): Promise<void> {
  await fetch(apiUrl('/api/auth/logout'), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).catch(() => undefined);
}

export async function savePortfolioToBackend(
  token: string,
  portfolio: PortfolioData
): Promise<Omit<PortfolioData, 'messages'>> {
  const res = await fetch(apiUrl('/api/admin/portfolio'), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(portfolio),
  });
  return parseJsonResponse(res);
}

export async function resetPortfolioOnBackend(
  token: string
): Promise<{ portfolio: Omit<PortfolioData, 'messages'>; messages: ContactMessage[] }> {
  const res = await fetch(apiUrl('/api/admin/reset'), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseJsonResponse(res);
}

export async function fetchAdminMessages(token: string): Promise<{ messages: ContactMessage[] }> {
  const res = await fetch(apiUrl('/api/admin/messages'), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseJsonResponse(res);
}

export async function updateMessageReadOnBackend(
  token: string,
  id: string,
  read: boolean
): Promise<{ messages: ContactMessage[] }> {
  const res = await fetch(apiUrl(`/api/admin/messages/${encodeURIComponent(id)}`), {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ read }),
  });
  return parseJsonResponse(res);
}

export async function deleteMessageOnBackend(
  token: string,
  id: string
): Promise<{ messages: ContactMessage[] }> {
  const res = await fetch(apiUrl(`/api/admin/messages/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseJsonResponse(res);
}
