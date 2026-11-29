export interface AuthUser {
  id: number | string;
  name: string;
  email: string;
  role?: string;
  permissions?: string[];
}

export class ApiRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
const CSRF_COOKIE_URL = import.meta.env.VITE_API_CSRF_URL
  || new URL('/sanctum/csrf-cookie', API_BASE_URL).toString();

export const AUTH_API = {
  csrfCookie: CSRF_COOKIE_URL,
  login: '/login',
  logout: '/logout',
  user: '/user',
} as const;

export const ADMIN_API = {
  dashboard: '/admin/dashboard',
  pages: '/admin/pages',
  page: (id: string) => `/admin/pages/${encodeURIComponent(id)}`,
  media: '/admin/media',
  mediaItem: (id: string) => `/admin/media/${encodeURIComponent(id)}`,
  services: '/admin/services',
  faqs: '/admin/faqs',
  settings: '/admin/settings',
} as const;

export const ADMIN_LOCAL_STORAGE = {
  pageDrafts: 'hamrah-admin-page-drafts',
  media: 'hamrah-admin-media',
} as const;

export const MAX_ADMIN_IMAGE_BYTES = 256 * 1024;
const MAX_ADMIN_MEDIA_BYTES = 1536 * 1024;

export type AdminPageId = 'home' | 'about' | 'services' | 'gallery' | 'faqs';

export interface AdminPageContent {
  id: AdminPageId;
  title: string;
  description: string;
  imageUrl: string;
}

export interface AdminMediaItem {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface AdminDashboardSummary {
  publishedPages: number;
  mediaItems: number;
  pendingChanges: number;
  recentActivity: Array<{
    id: string;
    description: string;
    updatedAt: string;
  }>;
}

function getApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return new URL(path.replace(/^\/+/, ''), `${API_BASE_URL.replace(/\/+$/, '')}/`).toString();
}

function getXsrfToken(): string | null {
  const xsrfCookie = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith('XSRF-TOKEN='));
  if (!xsrfCookie) return null;

  try {
    return decodeURIComponent(xsrfCookie.slice('XSRF-TOKEN='.length));
  } catch (error) {
    console.error('Unable to decode the Laravel XSRF cookie.', error);
    return null;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body) headers.set('Content-Type', 'application/json');

  const method = (init.method || 'GET').toUpperCase();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const xsrfToken = getXsrfToken();
    if (xsrfToken) headers.set('X-XSRF-TOKEN', xsrfToken);
  }

  let response: Response;
  try {
    response = await fetch(getApiUrl(path), {
      ...init,
      method,
      headers,
      credentials: 'include',
    });
  } catch (error) {
    console.error(`API request failed before receiving a response: ${method} ${path}`, error);
    throw new ApiRequestError('Cannot connect to the API. Check the backend URL and CORS configuration.', 0);
  }

  const contentType = response.headers.get('content-type') || '';
  let data: unknown = null;
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch (error) {
      console.error(`API returned invalid JSON: ${method} ${path}`, error);
      throw new ApiRequestError('The API returned an invalid response.', response.status);
    }
  }

  if (!response.ok) {
    const responseData = typeof data === 'object' && data !== null ? data as Record<string, unknown> : {};
    const message = typeof responseData.message === 'string'
      ? responseData.message
      : response.status === 401
        ? 'Your session has expired. Please sign in again.'
        : response.status === 403
          ? 'You do not have permission to perform this action.'
          : `The API request failed (${response.status}).`;
    throw new ApiRequestError(message, response.status);
  }

  return data as T;
}

function parseAuthUser(response: unknown): AuthUser {
  if (typeof response !== 'object' || response === null) {
    throw new ApiRequestError('The authentication API returned an invalid user.', 502);
  }

  const payload = response as Record<string, unknown>;
  const candidate = typeof payload.user === 'object' && payload.user !== null
    ? payload.user as Record<string, unknown>
    : payload;

  if ((typeof candidate.id !== 'string' && typeof candidate.id !== 'number')
    || typeof candidate.name !== 'string'
    || typeof candidate.email !== 'string') {
    throw new ApiRequestError('The authentication API returned an invalid user.', 502);
  }

  return {
    id: candidate.id,
    name: candidate.name,
    email: candidate.email,
    ...(typeof candidate.role === 'string' ? { role: candidate.role } : {}),
    ...(Array.isArray(candidate.permissions) && candidate.permissions.every((permission) => typeof permission === 'string')
      ? { permissions: candidate.permissions }
      : {}),
  };
}

export const authApi = {
  async login(email: string, password: string): Promise<AuthUser> {
    await request<void>(AUTH_API.csrfCookie, { method: 'GET', headers: { Accept: 'application/json' } });
    await request<unknown>(AUTH_API.login, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return this.currentUser();
  },

  async currentUser(): Promise<AuthUser> {
    return parseAuthUser(await request<unknown>(AUTH_API.user));
  },

  async logout(): Promise<void> {
    await request<void>(AUTH_API.logout, { method: 'POST', body: JSON.stringify({}) });
  },
};

export function readAdminPageContent(id: AdminPageId): AdminPageContent | null {
  try {
    const stored = window.localStorage.getItem(ADMIN_LOCAL_STORAGE.pageDrafts);
    if (!stored) return null;

    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== 'object' || parsed === null) {
      console.error('Stored admin page drafts have an invalid format.');
      return null;
    }

    const storedDrafts = parsed as Record<string, unknown>;
    const savedPageIds = storedDrafts.savedPageIds;
    if (Array.isArray(savedPageIds) && !savedPageIds.includes(id)) return null;

    const draft = storedDrafts[id];
    if (typeof draft !== 'object' || draft === null) {
      console.error(`Stored admin page draft "${id}" has an invalid format.`);
      return null;
    }

    const fields = draft as Record<string, unknown>;
    if (typeof fields.title !== 'string'
      || typeof fields.description !== 'string'
      || typeof fields.imageUrl !== 'string') {
      console.error(`Stored admin page draft "${id}" has invalid fields.`);
      return null;
    }

    return { id, title: fields.title, description: fields.description, imageUrl: fields.imageUrl };
  } catch (error) {
    console.error('Unable to read admin page content from browser storage.', error);
    return null;
  }
}

export function readAdminMedia(): AdminMediaItem[] {
  try {
    const stored = window.localStorage.getItem(ADMIN_LOCAL_STORAGE.media);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed) || !parsed.every((item): item is AdminMediaItem => {
      if (typeof item !== 'object' || item === null) return false;
      const media = item as Record<string, unknown>;
      return typeof media.id === 'string'
        && typeof media.name === 'string'
        && typeof media.url === 'string'
        && typeof media.type === 'string'
        && typeof media.size === 'number';
    })) {
      console.error('Stored admin media has an invalid format.');
      return [];
    }

    return parsed;
  } catch (error) {
    console.error('Unable to read admin media from browser storage.', error);
    return [];
  }
}

export function writeAdminMedia(media: AdminMediaItem[]): void {
  const totalBytes = media.reduce((total, item) => total + item.size, 0);
  if (totalBytes > MAX_ADMIN_MEDIA_BYTES) {
    throw new Error('The local admin media storage limit has been reached.');
  }
  window.localStorage.setItem(ADMIN_LOCAL_STORAGE.media, JSON.stringify(media));
}
