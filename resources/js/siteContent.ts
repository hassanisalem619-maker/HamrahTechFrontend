import type { Language, TranslationSchema } from './i18n/translations';
import { translations } from './i18n/translations';

export const SITE_TRANSLATIONS_STORAGE_KEY = 'hamrah-site-translations';
const IMAGE_DATABASE_NAME = 'hamrah-site-content';
const IMAGE_DATABASE_VERSION = 1;
const IMAGE_STORE_NAME = 'replacements';

const imageModules = import.meta.glob<string>('./assets/images/*.{jpg,jpeg,png,webp,svg}', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const SITE_IMAGE_ASSETS = Object.entries(imageModules)
  .map(([id, url]) => ({
    id,
    name: id.split('/').pop() ?? id,
    url,
  }))
  .sort((first, second) => first.name.localeCompare(second.name));

const imageIdByUrl = new Map(SITE_IMAGE_ASSETS.map((asset) => [asset.url, asset.id]));

export interface TranslationEntry {
  path: string;
  value: string;
}

export type TranslationOverrides = Record<Language, Record<string, string>>;
export type SiteImageOverrides = Record<string, string>;

const languages: Language[] = ['en', 'prs', 'pus'];

export function readTranslationOverrides(): TranslationOverrides {
  const empty: TranslationOverrides = { en: {}, prs: {}, pus: {} };

  try {
    const stored = window.localStorage.getItem(SITE_TRANSLATIONS_STORAGE_KEY);
    if (!stored) return empty;

    const parsed: unknown = JSON.parse(stored);
    if (typeof parsed !== 'object' || parsed === null) {
      throw new Error('Stored site translations have an invalid format.');
    }

    for (const language of languages) {
      const entries = (parsed as Record<string, unknown>)[language];
      if (entries === undefined) continue;
      if (typeof entries !== 'object' || entries === null || Array.isArray(entries)
        || !Object.values(entries).every((value) => typeof value === 'string')) {
        throw new Error(`Stored ${language} translations have an invalid format.`);
      }
      empty[language] = entries as Record<string, string>;
    }

    return empty;
  } catch (error) {
    console.error('Unable to load site translations from browser storage.', error);
    return empty;
  }
}

export function getTranslationEntries(value: unknown, prefix = ''): TranslationEntry[] {
  if (typeof value === 'string') {
    return prefix ? [{ path: prefix, value }] : [];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item, index) => getTranslationEntries(item, `${prefix}.${index}`));
  }

  if (typeof value !== 'object' || value === null) return [];

  return Object.entries(value).flatMap(([key, child]) =>
    getTranslationEntries(child, prefix ? `${prefix}.${key}` : key));
}

function setTranslationPath(
  target: Record<string, unknown> | unknown[],
  path: string[],
  value: string,
): void {
  const [segment, ...remaining] = path;
  if (!segment) throw new Error('A translation path cannot be empty.');

  const index = Array.isArray(target) ? Number(segment) : segment;
  if (Array.isArray(target) && (typeof index !== 'number' || !Number.isInteger(index) || index < 0 || index >= target.length)) {
    throw new Error(`Translation array index "${segment}" is invalid.`);
  }

  if (remaining.length === 0) {
    Reflect.set(target, index, value);
    return;
  }

  const child: unknown = Reflect.get(target, index);
  if (typeof child !== 'object' || child === null) {
    throw new Error(`Translation path "${path.join('.')}" does not exist.`);
  }
  setTranslationPath(child as Record<string, unknown> | unknown[], remaining, value);
}

export function applyTranslationOverrides(
  base: TranslationSchema,
  overrides: Record<string, string>,
): TranslationSchema {
  const translated = JSON.parse(JSON.stringify(base)) as TranslationSchema;
  const entries = getTranslationEntries(base);

  for (const [path, value] of Object.entries(overrides)) {
    if (typeof value !== 'string' || !entries.some((entry) => entry.path === path)) {
      console.error(`Ignoring an invalid site translation override: ${path}`);
      continue;
    }
    setTranslationPath(translated as unknown as Record<string, unknown>, path.split('.'), value);
  }

  return translated;
}

export function saveTranslationOverrides(overrides: TranslationOverrides): void {
  window.localStorage.setItem(SITE_TRANSLATIONS_STORAGE_KEY, JSON.stringify(overrides));
}

export function getSiteImageId(source: string): string | null {
  return imageIdByUrl.get(source) ?? null;
}

function openImageDatabase(): Promise<IDBDatabase> {
  if (!('indexedDB' in window)) {
    return Promise.reject(new Error('This browser does not support local image storage.'));
  }

  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(IMAGE_DATABASE_NAME, IMAGE_DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(IMAGE_STORE_NAME)) {
        database.createObjectStore(IMAGE_STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Unable to open local image storage.'));
    request.onblocked = () => reject(new Error('Local image storage is blocked by another tab.'));
  });
}

export async function readSiteImageOverrides(): Promise<Record<string, Blob>> {
  const database = await openImageDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(IMAGE_STORE_NAME, 'readonly');
      const store = transaction.objectStore(IMAGE_STORE_NAME);
      const keysRequest = store.getAllKeys();
      const valuesRequest = store.getAll();

      transaction.oncomplete = () => {
        const overrides: Record<string, Blob> = {};
        keysRequest.result.forEach((key, index) => {
          const value = valuesRequest.result[index];
          if (typeof key === 'string' && value instanceof Blob) overrides[key] = value;
        });
        resolve(overrides);
      };
      transaction.onerror = () => reject(transaction.error ?? new Error('Unable to read local image replacements.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Reading local image replacements was aborted.'));
    });
  } finally {
    database.close();
  }
}

export async function writeSiteImageOverride(assetId: string, image: File): Promise<void> {
  if (!image.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (!SITE_IMAGE_ASSETS.some((asset) => asset.id === assetId)) {
    throw new Error('The selected site image is not available.');
  }

  const database = await openImageDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(IMAGE_STORE_NAME, 'readwrite');
      transaction.objectStore(IMAGE_STORE_NAME).put(image, assetId);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('Unable to save the image replacement.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Saving the image replacement was aborted.'));
    });
  } finally {
    database.close();
  }
}

export async function deleteSiteImageOverride(assetId: string): Promise<void> {
  const database = await openImageDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(IMAGE_STORE_NAME, 'readwrite');
      transaction.objectStore(IMAGE_STORE_NAME).delete(assetId);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('Unable to remove the image replacement.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Removing the image replacement was aborted.'));
    });
  } finally {
    database.close();
  }
}

export function getDefaultTranslation(language: Language, path: string): string | null {
  const entry = getTranslationEntries(translations[language]).find((item) => item.path === path);
  return entry?.value ?? null;
}
