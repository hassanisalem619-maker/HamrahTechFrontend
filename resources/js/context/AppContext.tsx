import React, { createContext, useCallback, useContext, useMemo, useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Language, translations, TranslationSchema } from '../i18n/translations';
import { publicApi, type AdminPageContent, type AdminPageId } from '../API';
import {
  applyTranslationOverrides,
  deleteSiteImageOverride,
  getTranslationEntries,
  getSiteImageId,
  readSiteImageOverrides,
  readTranslationOverrides,
  saveTranslationOverrides,
  TranslationOverrides,
  writeSiteImageOverride,
} from '../siteContent';

export type PageView = 'home' | 'about-us' | 'services' | 'gallery' | 'faqs' | 'contact';
export type ThemeMode = 'dark' | 'light';

type ApiTranslationOverrides = Record<string, Record<string, string>>;

interface AppContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  currentPage: PageView;
  setCurrentPage: (page: PageView) => void;
  t: TranslationSchema;
  translationOverrides: TranslationOverrides;
  pageOverrides: Partial<Record<AdminPageId, AdminPageContent>>;
  updateTranslation: (language: Language, path: string, value: string | null) => void;
  siteImageOverrides: Record<string, string>;
  replaceSiteImage: (assetId: string, image: File) => Promise<void>;
  removeSiteImageReplacement: (assetId: string) => Promise<void>;
  resolveSiteImage: (source: string) => string;
  isRtl: boolean;
  isConsultationModalOpen: boolean;
  openConsultationModal: () => void;
  closeConsultationModal: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Convert the API translation response into valid frontend translation paths.
function extractApiTranslationOverrides(
  data: unknown,
  language: Language,
): Record<string, string> {
  const validPaths = new Set(
    getTranslationEntries(translations[language]).map((entry) => entry.path),
  );

  const overrides: Record<string, string> = {};

  const visit = (value: unknown, prefix = ''): void => {
    if (typeof value === 'string') {
      if (prefix && validPaths.has(prefix)) {
        overrides[prefix] = value;
      }
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        visit(item, prefix ? `${prefix}.${index}` : String(index));
      });
      return;
    }

    if (typeof value !== 'object' || value === null) {
      return;
    }

    Object.entries(value).forEach(([key, child]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      visit(child, path);
    });
  };

  visit(data);

  return overrides;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);

  const [translationOverrides, setTranslationOverrides] =
    useState<TranslationOverrides>(readTranslationOverrides);

  const [apiTranslationOverrides, setApiTranslationOverrides] =
    useState<ApiTranslationOverrides>({
      en: {},
      prs: {},
      pus: {},
    });

  const [siteImageOverrides, setSiteImageOverrides] = useState<Record<string, string>>({});
  const [pageOverrides, setPageOverrides] = useState<Partial<Record<AdminPageId, AdminPageContent>>>({});

  const siteImageUrls = useRef<string[]>([]);
  const isMounted = useRef(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Derive current page from URL path.
  const getPageFromPath = (path: string): PageView => {
    const cleanPath = path.replace(/^\//, '');

    if (!cleanPath || cleanPath === 'home') return 'home';
    if (cleanPath === 'about-us' || cleanPath === 'about') return 'about-us';
    if (cleanPath === 'services' || cleanPath === 'our-services') return 'services';
    if (cleanPath === 'gallery' || cleanPath === 'products') return 'gallery';
    if (cleanPath === 'faqs' || cleanPath === 'faq') return 'faqs';
    if (cleanPath === 'contact') return 'contact';

    return 'home';
  };

  const currentPage = getPageFromPath(location.pathname);

  const setCurrentPage = (page: PageView) => {
    const targetPath = page === 'home' ? '/' : `/${page}`;

    if (location.pathname !== targetPath) {
      navigate(targetPath);
    }
  };

  const isRtl = language === 'prs' || language === 'pus';

  // Local browser overrides take priority over backend translations.
  const t = useMemo(
    () =>
      applyTranslationOverrides(translations[language], {
        ...translationOverrides[language],
        ...apiTranslationOverrides[language],
      }),
    [language, apiTranslationOverrides, translationOverrides],
  );

  const updateTranslation = useCallback(
    (targetLanguage: Language, path: string, value: string | null) => {
      if (
        !getTranslationEntries(translations[targetLanguage]).some(
          (entry) => entry.path === path,
        )
      ) {
        throw new Error(`Unknown translation path: ${path}`);
      }

      const updatedOverrides: TranslationOverrides = {
        ...translationOverrides,
        [targetLanguage]: { ...translationOverrides[targetLanguage] },
      };

      if (value === null) {
        delete updatedOverrides[targetLanguage][path];
      } else {
        updatedOverrides[targetLanguage][path] = value;
      }

      saveTranslationOverrides(updatedOverrides);
      setTranslationOverrides(updatedOverrides);
    },
    [translationOverrides],
  );

  // Load public translations and shared site image overrides from Laravel.
  useEffect(() => {
    let cancelled = false;

    const loadApiTranslations = async () => {
      try {
        const [response, settings, pages] = await Promise.all([publicApi.translations(language), publicApi.settings(), publicApi.pages()]);

        const serverImages = settings.site_images;
        if (!cancelled && typeof serverImages === 'object' && serverImages !== null && !Array.isArray(serverImages)) {
          setSiteImageOverrides(serverImages as Record<string, string>);
        }

        const pageData: Partial<Record<AdminPageId, AdminPageContent>> = {};
        pages.forEach((page) => {
          const pageId = page.slug as AdminPageId;
          if (!['home', 'about', 'services', 'gallery', 'faqs'].includes(pageId)) return;
          const metadata = page.metadata ?? {};
          pageData[pageId] = {
            id: pageId,
            title: page.title ?? '',
            description: page.content ?? '',
            imageUrl: typeof metadata.imageUrl === 'string' ? metadata.imageUrl : '',
          };
        });
        if (!cancelled) setPageOverrides(pageData);

        const overrides = extractApiTranslationOverrides(response, language);

        if (!cancelled) {
          setApiTranslationOverrides((previous) => ({
            ...previous,
            [language]: overrides,
          }));
        }
      } catch (error: unknown) {
        if (!cancelled) {
          console.warn(
            `Unable to load ${language} translations from the backend. Using local translations.`,
            error,
          );
        }
      }
    };

    void loadApiTranslations();

    return () => {
      cancelled = true;
    };
  }, [language]);

  useEffect(() => {
    const refreshServerPages = async () => {
      try {
        const pages = await publicApi.pages();
        const pageData: Partial<Record<AdminPageId, AdminPageContent>> = {};
        pages.forEach((page) => {
          const pageId = page.slug as AdminPageId;
          if (!['home', 'about', 'services', 'gallery', 'faqs'].includes(pageId)) return;
          const metadata = page.metadata ?? {};
          pageData[pageId] = {
            id: pageId,
            title: page.title ?? '',
            description: page.content ?? '',
            imageUrl: typeof metadata.imageUrl === 'string' ? metadata.imageUrl : '',
          };
        });
        setPageOverrides(pageData);
      } catch (error) {
        console.warn('Unable to refresh public pages from Laravel.', error);
      }
    };

    window.addEventListener('hamrah-pages-updated', refreshServerPages);
    return () => window.removeEventListener('hamrah-pages-updated', refreshServerPages);
  }, []);

  useEffect(() => {
    const refreshServerTranslations = async () => {
      try {
        const response = await publicApi.translations(language);
        const overrides = extractApiTranslationOverrides(response, language);
        setApiTranslationOverrides((previous) => ({ ...previous, [language]: overrides }));
      } catch (error) {
        console.warn('Unable to refresh public translations from Laravel.', error);
      }
    };

    window.addEventListener('hamrah-translations-updated', refreshServerTranslations);
    return () => window.removeEventListener('hamrah-translations-updated', refreshServerTranslations);
  }, [language]);

  useEffect(() => {
    const refreshServerImages = async () => {
      try {
        const settings = await publicApi.settings();
        const images = settings.site_images;
        setSiteImageOverrides(
          typeof images === 'object' && images !== null && !Array.isArray(images)
            ? images as Record<string, string>
            : {},
        );
      } catch (error) {
        console.warn('Unable to refresh site image settings from Laravel.', error);
      }
    };

    window.addEventListener('hamrah-site-settings-updated', refreshServerImages);
    return () => window.removeEventListener('hamrah-site-settings-updated', refreshServerImages);
  }, []);

  const reloadSiteImageOverrides = useCallback(async () => {
    const blobs = await readSiteImageOverrides();

    if (!isMounted.current) return;

    const imageUrls = Object.fromEntries(
      Object.entries(blobs).map(([assetId, blob]) => [
        assetId,
        URL.createObjectURL(blob),
      ]),
    );

    siteImageUrls.current.forEach((url) => URL.revokeObjectURL(url));
    siteImageUrls.current = Object.values(imageUrls);

    setSiteImageOverrides(imageUrls);
  }, []);

  const replaceSiteImage = useCallback(
    async (assetId: string, image: File) => {
      await writeSiteImageOverride(assetId, image);
      await reloadSiteImageOverrides();
    },
    [reloadSiteImageOverrides],
  );

  const removeSiteImageReplacement = useCallback(
    async (assetId: string) => {
      await deleteSiteImageOverride(assetId);
      await reloadSiteImageOverrides();
    },
    [reloadSiteImageOverrides],
  );

  const resolveSiteImage = useCallback(
    (source: string) => {
      const assetId = getSiteImageId(source);
      return assetId ? siteImageOverrides[assetId] ?? source : source;
    },
    [siteImageOverrides],
  );

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);

    const dir = lang === 'en' ? 'ltr' : 'rtl';

    document.documentElement.dir = dir;
    document.documentElement.lang =
      lang === 'en' ? 'en' : lang === 'prs' ? 'fa' : 'ps';
  };

  const setTheme = (mode: ThemeMode) => {
    // Smooth cross-fade visual transition effect.
    const overlay = document.createElement('div');

    overlay.className =
      'fixed inset-0 z-[9999] pointer-events-none transition-opacity duration-300 bg-black/15 dark:bg-white/15 opacity-0';

    document.body.appendChild(overlay);

    requestAnimationFrame(() => {
      overlay.style.opacity = '1';
    });

    setThemeState(mode);

    if (mode === 'dark') {
      document.documentElement.classList.add('dark');
      document.body.className =
        'bg-[#0A1224] text-[#F3F4F6] antialiased transition-colors duration-500';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.className =
        'bg-[#F8F9FF] text-[#0D1C2E] antialiased transition-colors duration-500';
    }

    setTimeout(() => {
      overlay.style.opacity = '0';

      setTimeout(() => {
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
      }, 300);
    }, 150);
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    setLanguage('en');
    setTheme('light');
  }, []);

  useEffect(() => {
    isMounted.current = true;

    const handleTranslationStorage = (event: StorageEvent) => {
      if (event.key === 'hamrah-site-translations') {
        setTranslationOverrides(readTranslationOverrides());
      }
    };

    window.addEventListener('storage', handleTranslationStorage);

    return () => {
      isMounted.current = false;

      window.removeEventListener('storage', handleTranslationStorage);

      siteImageUrls.current.forEach((url) => URL.revokeObjectURL(url));
      siteImageUrls.current = [];
    };
  }, [reloadSiteImageOverrides]);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        theme,
        setTheme,
        toggleTheme,
        currentPage,
        setCurrentPage,
        t,
        translationOverrides,
        pageOverrides,
        updateTranslation,
        siteImageOverrides,
        replaceSiteImage,
        removeSiteImageReplacement,
        resolveSiteImage,
        isRtl,
        isConsultationModalOpen,
        openConsultationModal: () => setIsConsultationModalOpen(true),
        closeConsultationModal: () => setIsConsultationModalOpen(false),
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }

  return context;
};
