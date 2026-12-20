
export interface AuthUser {
  id: number | string;
  name: string;
  email: string;
  role?: string;
  roles?: string[];
  permissions?: string[];
}

export class ApiRequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://127.0.0.1:8000/api' : `${window.location.origin}/api`);

const CSRF_COOKIE_URL =
  import.meta.env.VITE_API_CSRF_URL ||
  new URL('/sanctum/csrf-cookie', API_BASE_URL).toString();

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
  settings: '/admin/settings',
  translations: '/admin/translations',
} as const;

export const ADMIN_LOCAL_STORAGE = {
  pageDrafts: 'hamrah-admin-page-drafts',
  media: 'hamrah-admin-media',
} as const;

export const MAX_ADMIN_IMAGE_BYTES = 256 * 1024;
const MAX_ADMIN_MEDIA_BYTES = 1536 * 1024;

export type AdminPageId =
  | 'home'
  | 'about'
  | 'services'
  | 'gallery'
  | 'faqs';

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

export interface ApiPage {
  id: number;
  slug: string;
  title: string;
  content: string | null;
  template?: string | null;
  metadata?: Record<string, unknown> | null;
  sort_order: number;
  is_published: boolean;
  published_at?: string | null;
}

export interface ApiMedia {
  id: number;
  name: string;
  url: string;
  mime_type: string;
  size: number;
  alt_text?: string | null;
  title?: string | null;
  folder?: string;
  width?: number | null;
  height?: number | null;
}

export interface ApiTranslation {
  id?: number;
  locale: 'en' | 'prs' | 'pus' | 'fa' | 'ps';
  group: string;
  key: string;
  value: string | null;
}

export interface ApiSetting {
  id?: number;
  key: string;
  value: unknown;
  type: string;
  group: string;
  label?: string;
  is_public: boolean;
}

function getApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return new URL(
    path.replace(/^\/+/, ''),
    `${API_BASE_URL.replace(/\/+$/, '')}/`
  ).toString();
}

function getXsrfToken(): string | null {
  const xsrfCookie = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith('XSRF-TOKEN='));

  if (!xsrfCookie) {
    return null;
  }

  try {
    return decodeURIComponent(
      xsrfCookie.slice('XSRF-TOKEN='.length)
    );
  } catch (error) {
    console.error('Unable to decode the Laravel XSRF cookie.', error);
    return null;
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers);

  headers.set('Accept', 'application/json');

  // Do not set Content-Type manually for FormData uploads.
  if (typeof init.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  const method = (init.method || 'GET').toUpperCase();

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const xsrfToken = getXsrfToken();

    if (xsrfToken) {
      headers.set('X-XSRF-TOKEN', xsrfToken);
    }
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
    console.error(
      `API request failed: ${method} ${path}`,
      error
    );

    throw new ApiRequestError(
      'Cannot connect to the API. Check the backend URL and CORS configuration.',
      0
    );
  }

  const contentType = response.headers.get('content-type') || '';
  let data: unknown = null;

  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch (error) {
      console.error(
        `API returned invalid JSON: ${method} ${path}`,
        error
      );

      throw new ApiRequestError(
        'The API returned an invalid response.',
        response.status
      );
    }
  }

  if (!response.ok) {
    const responseData =
      typeof data === 'object' && data !== null
        ? data as Record<string, unknown>
        : {};

    const validationErrors =
      typeof responseData.errors === 'object' &&
      responseData.errors !== null
        ? Object.values(
            responseData.errors as Record<string, unknown>
          )
            .flat()
            .filter((item): item is string => typeof item === 'string')
            .join(' ')
        : '';

    const message =
      validationErrors ||
      (typeof responseData.message === 'string'
        ? responseData.message
        : response.status === 401
          ? 'Your session has expired. Please sign in again.'
          : response.status === 403
            ? 'You do not have permission to perform this action.'
            : `The API request failed (${response.status}).`);

    throw new ApiRequestError(message, response.status);
  }

  return data as T;
}

function parseAuthUser(response: unknown): AuthUser {
  if (typeof response !== 'object' || response === null) {
    throw new ApiRequestError(
      'The authentication API returned an invalid user.',
      502
    );
  }

  const payload = response as Record<string, unknown>;

  const candidate =
    typeof payload.user === 'object' && payload.user !== null
      ? payload.user as Record<string, unknown>
      : payload;

  if (
    (typeof candidate.id !== 'string' &&
      typeof candidate.id !== 'number') ||
    typeof candidate.name !== 'string' ||
    typeof candidate.email !== 'string'
  ) {
    throw new ApiRequestError(
      'The authentication API returned an invalid user.',
      502
    );
  }

  const roles = Array.isArray(candidate.roles)
    ? candidate.roles.flatMap((item): string[] => {
        if (typeof item === 'string') {
          return [item];
        }

        if (typeof item === 'object' && item !== null) {
          const roleItem = item as Record<string, unknown>;

          if (typeof roleItem.slug === 'string') {
            return [roleItem.slug];
          }

          if (typeof roleItem.name === 'string') {
            return [roleItem.name];
          }
        }

        return [];
      })
    : [];

  const role =
    typeof candidate.role === 'string'
      ? candidate.role
      : roles[0];

  return {
    id: candidate.id,
    name: candidate.name,
    email: candidate.email,
    ...(role ? { role } : {}),
    ...(roles.length > 0 ? { roles } : {}),
    ...(Array.isArray(candidate.permissions) &&
    candidate.permissions.every(
      (permission) => typeof permission === 'string'
    )
      ? { permissions: candidate.permissions as string[] }
      : {}),
  };
}

export const authApi = {
  async login(email: string, password: string): Promise<AuthUser> {
    await request<void>(AUTH_API.csrfCookie, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    await request<unknown>(AUTH_API.login, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    return this.currentUser();
  },

  async currentUser(): Promise<AuthUser> {
    return parseAuthUser(
      await request<unknown>(AUTH_API.user)
    );
  },

  async logout(): Promise<void> {
    await request<void>(AUTH_API.logout, {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },
};

// Normalize Laravel paginated and non-paginated responses.
function getList<T>(response: unknown): T[] {
  if (Array.isArray(response)) {
    return response as T[];
  }

  if (typeof response !== 'object' || response === null) {
    return [];
  }

  const payload = response as Record<string, unknown>;
  const data = payload.data;

  if (Array.isArray(data)) {
    return data as T[];
  }

  if (typeof data === 'object' && data !== null) {
    const nested = (data as Record<string, unknown>).data;

    if (Array.isArray(nested)) {
      return nested as T[];
    }
  }

  return [];
}

function getObjectData<T>(response: unknown): T {
  if (typeof response === 'object' && response !== null) {
    const payload = response as Record<string, unknown>;

    if (
      typeof payload.data === 'object' &&
      payload.data !== null
    ) {
      return payload.data as T;
    }
  }

  return response as T;
}

// Admin API: protected by Laravel Sanctum and admin role middleware.
export const adminApi = {
  dashboard: {
    async summary(): Promise<AdminDashboardSummary> {
      return getObjectData<AdminDashboardSummary>(await request<unknown>(ADMIN_API.dashboard));
    },
  },

  pages: {
    async list(): Promise<ApiPage[]> {
      return getList<ApiPage>(
        await request<unknown>(`${ADMIN_API.pages}?per_page=100`)
      );
    },

    create(data: Partial<ApiPage>): Promise<unknown> {
      return request(ADMIN_API.pages, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },

    update(
      id: number | string,
      data: Partial<ApiPage>
    ): Promise<unknown> {
      return request(
        `${ADMIN_API.pages}/${encodeURIComponent(String(id))}`,
        {
          method: 'PUT',
          body: JSON.stringify(data),
        }
      );
    },

    delete(id: number | string): Promise<void> {
      return request(
        `${ADMIN_API.pages}/${encodeURIComponent(String(id))}`,
        { method: 'DELETE' }
      );
    },
  },

  media: {
    async list(): Promise<ApiMedia[]> {
      return getList<ApiMedia>(
        await request<unknown>(`${ADMIN_API.media}?per_page=100`)
      );
    },

    async upload(
      file: File,
      altText = '',
      title = '',
      folder = 'uploads'
    ): Promise<ApiMedia> {
      const form = new FormData();

      form.append('file', file);
      form.append('alt_text', altText);
      form.append('title', title);
      form.append('folder', folder);

      const response = await request<unknown>(
        `${ADMIN_API.media}/upload`,
        {
          method: 'POST',
          body: form,
        }
      );

      return getObjectData<ApiMedia>(response);
    },

    update(
      id: number | string,
      data: Partial<ApiMedia>
    ): Promise<unknown> {
      return request(
        `${ADMIN_API.media}/${encodeURIComponent(String(id))}`,
        {
          method: 'PUT',
          body: JSON.stringify(data),
        }
      );
    },

    delete(id: number | string): Promise<void> {
      return request(
        `${ADMIN_API.media}/${encodeURIComponent(String(id))}`,
        { method: 'DELETE' }
      );
    },
  },

  translations: {
    async list(locale?: string): Promise<ApiTranslation[]> {
      const query = locale
        ? `?locale=${encodeURIComponent(locale)}&per_page=500`
        : '';

      return getList<ApiTranslation>(
        await request<unknown>(
          `${ADMIN_API.translations}${query}`
        )
      );
    },

    save(translations: ApiTranslation[]): Promise<unknown> {
      return request(
        `${ADMIN_API.translations}/bulk`,
        {
          method: 'PUT',
          body: JSON.stringify({ translations }),
        }
      );
    },
  },

  settings: {
    async list(): Promise<ApiSetting[]> {
      return getList<ApiSetting>(
        await request<unknown>(ADMIN_API.settings)
      );
    },

    save(settings: ApiSetting[]): Promise<unknown> {
      return request(
        `${ADMIN_API.settings}/bulk`,
        {
          method: 'PUT',
          body: JSON.stringify({ settings }),
        }
      );
    },
  },
};

// Public API: no authentication required.
export const publicApi = {
  async pages(): Promise<ApiPage[]> {
    return getList<ApiPage>(
      await request<unknown>('/pages')
    );
  },

  async page(slug: string): Promise<ApiPage> {
    return getObjectData<ApiPage>(
      await request<unknown>(
        `/pages/${encodeURIComponent(slug)}`
      )
    );
  },

  async translations(locale: string): Promise<unknown> {
    const backendLocale = locale === 'prs' ? 'fa' : locale === 'pus' ? 'ps' : locale;
    return getObjectData(
      await request<unknown>(`/translations?locale=${encodeURIComponent(backendLocale)}`)
    );
  },

  async settings(): Promise<Record<string, unknown>> {
    return getObjectData<Record<string, unknown>>(await request<unknown>('/settings'));
  },

  async submitContact(data: { name: string; email: string; message: string; newsletter: boolean }): Promise<void> {
    await request<void>(AUTH_API.csrfCookie, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    await request<unknown>('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

export function readAdminPageContent(
  id: AdminPageId
): AdminPageContent | null {
  try {
    const stored = window.localStorage.getItem(
      ADMIN_LOCAL_STORAGE.pageDrafts
    );

    if (!stored) return null;

    const parsed: unknown = JSON.parse(stored);

    if (typeof parsed !== 'object' || parsed === null) {
      console.error('Stored admin page drafts have an invalid format.');
      return null;
    }

    const storedDrafts = parsed as Record<string, unknown>;
    const savedPageIds = storedDrafts.savedPageIds;

    if (
      Array.isArray(savedPageIds) &&
      !savedPageIds.includes(id)
    ) {
      return null;
    }

    const draft = storedDrafts[id];

    if (typeof draft !== 'object' || draft === null) {
      return null;
    }

    const fields = draft as Record<string, unknown>;

    if (
      typeof fields.title !== 'string' ||
      typeof fields.description !== 'string' ||
      typeof fields.imageUrl !== 'string'
    ) {
      return null;
    }

    return {
      id,
      title: fields.title,
      description: fields.description,
      imageUrl: fields.imageUrl,
    };
  } catch (error) {
    console.error(
      'Unable to read admin page content from browser storage.',
      error
    );

    return null;
  }
}

export function readAdminMedia(): AdminMediaItem[] {
  try {
    const stored = window.localStorage.getItem(
      ADMIN_LOCAL_STORAGE.media
    );

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    if (
      !Array.isArray(parsed) ||
      !parsed.every((item): item is AdminMediaItem => {
        if (typeof item !== 'object' || item === null) {
          return false;
        }

        const media = item as Record<string, unknown>;

        return (
          typeof media.id === 'string' &&
          typeof media.name === 'string' &&
          typeof media.url === 'string' &&
          typeof media.type === 'string' &&
          typeof media.size === 'number'
        );
      })
    ) {
      console.error('Stored admin media has an invalid format.');
      return [];
    }

    return parsed;
  } catch (error) {
    console.error(
      'Unable to read admin media from browser storage.',
      error
    );

    return [];
  }
}

export function writeAdminMedia(media: AdminMediaItem[]): void {
  const totalBytes = media.reduce(
    (total, item) => total + item.size,
    0
  );

  if (totalBytes > MAX_ADMIN_MEDIA_BYTES) {
    throw new Error(
      'The local admin media storage limit has been reached.'
    );
  }

  window.localStorage.setItem(
    ADMIN_LOCAL_STORAGE.media,
    JSON.stringify(media)
  );
}
