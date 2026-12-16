import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bell,
  Check,
  CircleHelp,
  ExternalLink,
  FileText,
  Globe2,
  Image,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { translations, type Language } from '../i18n/translations';
import {
  ADMIN_LOCAL_STORAGE,
  MAX_ADMIN_IMAGE_BYTES,
  adminApi,
  readAdminMedia,
  writeAdminMedia,
  type AdminMediaItem,
  type AdminPageId,
  type ApiPage,
  type AdminDashboardSummary,
} from '../API';
import { getTranslationEntries, SITE_IMAGE_ASSETS } from '../siteContent';
import { SiteImage } from '../components/SiteImage';
import founderImage from '../assets/images/founder.jpg';
import logoImage from '../assets/images/logo.jpg';
import portfolioImage from '../assets/images/portfolio_mockup.jpg';
import insightsImage from '../assets/images/insights_mockup.jpg';
import teamImage from '../assets/images/team_meeting.jpg';
import designImage from '../assets/images/design_sketch.jpg';

type AdminSection = 'overview' | 'content' | 'media' | 'site-images' | 'translations' | 'settings';
type MediaFilter = 'all' | 'uploaded' | 'Team' | 'Projects';
type PageDrafts = Record<AdminPageId, { title: string; description: string; imageUrl: string }>;

const pageIds: AdminPageId[] = ['home', 'about', 'services', 'gallery', 'faqs'];

function readSettingObject(value: unknown): Record<string, string> {
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value);
      return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
        ? parsed as Record<string, string>
        : {};
    } catch {
      return {};
    }
  }
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, string>
    : {};
}

const initialDrafts: PageDrafts = {
  home: {
    title: 'Full-Service Digital Solutions To Get You More Leads & Growth',
    description: translations.en.hero.description1,
    imageUrl: '',
  },
  about: {
    title: translations.en.aboutUs.title,
    description: translations.en.aboutUs.desc1,
    imageUrl: '',
  },
  services: {
    title: 'Optimize and transform your business',
    description: '',
    imageUrl: '',
  },
  gallery: {
    title: 'Explore Our Products & Client Masterpieces',
    description: 'Discover high-performance SaaS portals, e-commerce platforms, cutting-edge UI/UX designs, and growth-driven marketing products engineered by Hamrah Tech.',
    imageUrl: '',
  },
  faqs: {
    title: 'Learn more from FAQs',
    description: '',
    imageUrl: '',
  },
};

const mediaLibrary = [
  { name: 'Founder portrait', url: founderImage, category: 'Team' },
  { name: 'Portfolio preview', url: portfolioImage, category: 'Projects' },
  { name: 'Insights dashboard', url: insightsImage, category: 'Projects' },
  { name: 'Team meeting', url: teamImage, category: 'Team' },
  { name: 'Design sketch', url: designImage, category: 'Projects' },
];

const copy = {
  en: {
    admin: 'Admin panel preview',
    overview: 'Overview',
    content: 'Page content',
    media: 'Media library',
    siteImages: 'Site images',
    translations: 'Translations',
    settings: 'Settings',
    website: 'Website',
    welcome: 'Website content',
    summary: 'Edit the pages and images shown in this browser preview.',
    apiOffline: 'Content API not connected',
    logout: 'Sign out',
    logoutError: 'The API could not end your session. You are still signed in; please retry.',
    viewWebsite: 'View website',
    pages: 'Pages in editor',
    assets: 'Media assets',
    edits: 'Pending edits',
    visits: 'Website visits',
    thisMonth: 'This month',
    quickActions: 'Quick actions',
    editHomepage: 'Edit homepage',
    uploadImage: 'Upload an image',
    reviewPages: 'Review page content',
    localPreview: 'Local preview',
    contentTitle: 'Manage page content',
    contentIntro: 'Update page headings, descriptions and featured imagery.',
    selectPage: 'Select a page',
    heading: 'Page heading',
    description: 'Short description',
    featuredImage: 'Featured image',
    chooseImage: 'Choose from media',
    saveDraft: 'Save & apply preview',
    saved: 'Saved. The website preview in this browser is updated.',
    saveError: 'Could not save your draft. Check browser storage and try again.',
    draftNotice: 'Changes affect the website preview in this browser only. They are not published or shared with other visitors.',
    home: 'Home',
    about: 'About',
    services: 'Services',
    gallery: 'Gallery',
    faqs: 'FAQs',
    mediaTitle: 'Your media library',
    mediaIntro: 'Browse existing website images or add a new image preview.',
    upload: 'Upload image',
    imageOnly: 'Please choose an image file.',
    fileTooLarge: 'Choose an image smaller than 256 KB.',
    uploadFailed: 'The image could not be read. Please try another file.',
    uploaded: 'Uploaded',
    allMedia: 'All media',
    searchMedia: 'Search images...',
    noMedia: 'No images match your search.',
    removeMedia: 'Remove uploaded image',
    team: 'Team',
    projects: 'Projects',
    settingsTitle: 'Workspace settings',
    settingsIntro: 'Manage the appearance and language of this admin workspace.',
    appearance: 'Appearance',
    light: 'Light',
    dark: 'Dark',
    language: 'Language',
    siteAddress: 'Website address',
    apiStatus: 'Content API',
    notConfigured: 'Not configured',
    apiNotice: 'The admin API is not connected. Changes remain local to this browser and are not published to the public website.',
    help: 'Need help?',
    helpText: 'Your changes are not published to the public site until an API is connected.',
    search: 'Search',
    notifications: 'Notifications',
    add: 'Add new',
    cancel: 'Cancel',
    navigation: 'Navigation',
    translationIntro: 'Edit every translated site text, including contact details, in English, Dari and Pashto.',
    translationSearch: 'Search text or translation key...',
    translationCategory: 'Page or section',
    translationSaved: 'Translation saved in this browser.',
    resetTranslation: 'Reset to original',
    siteImagesTitle: 'Replace any site image',
    siteImagesIntro: 'Choose an image used anywhere on the website, replace it, or restore the original.',
    replaceImage: 'Replace image',
    restoreImage: 'Restore original',
    imageSaved: 'Site image replaced in this browser.',
    imageRestored: 'Original image restored.',
    imageStorageNotice: 'Image replacements are saved only in this browser and are not deployed to the public site.',
    siteImageTooLarge: 'Choose an image smaller than 10 MB.',
    noTranslations: 'No text matches your search.',
    saving: 'Saving...',
  },
  prs: {
    admin: 'پیش‌نمایش پنل مدیریت',
    overview: 'نمای کلی',
    content: 'محتوای صفحات',
    media: 'کتابخانه رسانه',
    siteImages: 'تصاویر وب‌سایت',
    translations: 'ترجمه‌ها',
    settings: 'تنظیمات',
    website: 'وب‌سایت',
    welcome: 'مدیریت محتوای وب‌سایت',
    summary: 'صفحه‌ها و تصویرهایی را که در پیش‌نمایش این مرورگر دیده می‌شوند ویرایش کنید.',
    apiOffline: 'API محتوا وصل نیست',
    logout: 'خروج مدیر',
    logoutError: 'پایان نشست از طرف API انجام نشد. شما هنوز وارد هستید؛ دوباره تلاش کنید.',
    viewWebsite: 'دیدن وب‌سایت',
    pages: 'صفحات قابل ویرایش',
    assets: 'فایل‌های رسانه‌ای',
    edits: 'تغییرات ذخیره‌نشده',
    visits: 'بازدید وب‌سایت',
    thisMonth: 'این ماه',
    quickActions: 'دسترسی سریع',
    editHomepage: 'ویرایش صفحه اصلی',
    uploadImage: 'بارگذاری تصویر',
    reviewPages: 'مدیریت محتوای صفحات',
    localPreview: 'پیش‌نمایش محلی',
    contentTitle: 'مدیریت محتوای صفحات',
    contentIntro: 'عنوان، توضیحات و تصویر شاخص هر صفحه را ویرایش کنید.',
    selectPage: 'انتخاب صفحه',
    heading: 'عنوان صفحه',
    description: 'توضیحات کوتاه',
    featuredImage: 'تصویر شاخص',
    chooseImage: 'انتخاب از رسانه‌ها',
    saveDraft: 'ذخیره و اعمال در پیش‌نمایش',
    saved: 'ذخیره شد؛ پیش‌نمایش سایت در همین مرورگر به‌روز است.',
    saveError: 'ذخیره انجام نشد. فضای مرورگر را بررسی و دوباره تلاش کنید.',
    draftNotice: 'تغییرات فقط روی پیش‌نمایش سایت در همین مرورگر اعمال می‌شوند؛ برای بازدیدکنندگان دیگر منتشر نمی‌شوند.',
    home: 'صفحه اصلی',
    about: 'درباره ما',
    services: 'خدمات',
    gallery: 'گالری',
    faqs: 'پرسش‌های متداول',
    mediaTitle: 'کتابخانه رسانه',
    mediaIntro: 'تصاویر فعلی سایت را ببینید یا تصویر تازه‌ای برای پیش‌نمایش اضافه کنید.',
    upload: 'بارگذاری تصویر',
    imageOnly: 'لطفاً یک فایل تصویری انتخاب کنید.',
    fileTooLarge: 'حجم تصویر باید کمتر از ۲۵۶ کیلوبایت باشد.',
    uploadFailed: 'خواندن تصویر ناموفق بود. لطفاً تصویر دیگری انتخاب کنید.',
    uploaded: 'بارگذاری‌شده',
    allMedia: 'همه رسانه‌ها',
    searchMedia: 'جستجوی تصویرها...',
    noMedia: 'تصویری با این جستجو پیدا نشد.',
    removeMedia: 'حذف تصویر بارگذاری‌شده',
    team: 'تیم',
    projects: 'پروژه‌ها',
    settingsTitle: 'تنظیمات محیط کار',
    settingsIntro: 'ظاهر و زبان پنل مدیریت را تنظیم کنید.',
    appearance: 'ظاهر پنل',
    light: 'روشن',
    dark: 'تاریک',
    language: 'زبان',
    siteAddress: 'نشانی وب‌سایت',
    apiStatus: 'API محتوا',
    notConfigured: 'تنظیم نشده',
    apiNotice: 'API مدیریت وصل نیست. تغییرات فقط در همین مرورگر می‌مانند و در وب‌سایت عمومی منتشر نمی‌شوند.',
    help: 'کمک لازم دارید؟',
    helpText: 'تا زمان اتصال API، تغییرات در سایت عمومی منتشر نمی‌شوند.',
    search: 'جستجو',
    notifications: 'اعلان‌ها',
    add: 'افزودن',
    cancel: 'انصراف',
    navigation: 'ناوبری',
    translationIntro: 'تمام متن‌های ترجمه‌شده، از جمله اطلاعات تماس، را به انگلیسی، دری و پشتو ویرایش کنید.',
    translationSearch: 'جستجوی متن یا کلید ترجمه...',
    translationCategory: 'صفحه یا بخش',
    translationSaved: 'ترجمه در همین مرورگر ذخیره شد.',
    resetTranslation: 'بازگردانی متن اصلی',
    siteImagesTitle: 'جایگزینی تمام تصاویر سایت',
    siteImagesIntro: 'هر تصویری را که در وب‌سایت استفاده شده انتخاب و جایگزین کنید یا به تصویر اصلی برگردانید.',
    replaceImage: 'جایگزینی تصویر',
    restoreImage: 'بازگردانی تصویر اصلی',
    imageSaved: 'تصویر جایگزین در همین مرورگر ذخیره شد.',
    imageRestored: 'تصویر اصلی بازگردانی شد.',
    imageStorageNotice: 'جایگزینی تصاویر فقط در همین مرورگر ذخیره می‌شود و در سایت عمومی منتشر نمی‌شود.',
    siteImageTooLarge: 'تصویری کوچک‌تر از ۱۰ مگابایت انتخاب کنید.',
    noTranslations: 'متنی با این جستجو پیدا نشد.',
    saving: 'در حال ذخیره...',
  },
  pus: {
    admin: 'د ادارې پینل مخکتنه',
    overview: 'لنډیز',
    content: 'د پاڼو منځپانګه',
    media: 'د رسنیو کتابتون',
    siteImages: 'د وېب‌پاڼې انځورونه',
    translations: 'ژباړې',
    settings: 'امستنې',
    website: 'وېب‌پاڼه',
    welcome: 'د وېب‌پاڼې منځپانګه',
    summary: 'هغه پاڼې او انځورونه سم کړئ چې په همدې براوزر کې ښکاري.',
    apiOffline: 'د منځپانګې API ندی نښلول شوی',
    logout: 'وتل',
    logoutError: 'API ستاسو ناسته پای ته ونه رسوله. تاسو لا هم ننوتلي یاست؛ بیا هڅه وکړئ.',
    viewWebsite: 'وېب‌پاڼه وګورئ',
    pages: 'د سمون پاڼې',
    assets: 'د رسنیو فایلونه',
    edits: 'نه‌خوندي شوي بدلونونه',
    visits: 'د وېب‌پاڼې لیدنې',
    thisMonth: 'دا میاشت',
    quickActions: 'چټک لاسرسی',
    editHomepage: 'کورپاڼه سمول',
    uploadImage: 'انځور پورته کول',
    reviewPages: 'د پاڼو منځپانګه',
    localPreview: 'ځايي مخکتنه',
    contentTitle: 'د پاڼو منځپانګه اداره کړئ',
    contentIntro: 'د هرې پاڼې سرلیک، تشریح او انځور بدل کړئ.',
    selectPage: 'پاڼه وټاکئ',
    heading: 'د پاڼې سرلیک',
    description: 'لنډه تشریح',
    featuredImage: 'ځانګړی انځور',
    chooseImage: 'له رسنیو څخه وټاکئ',
    saveDraft: 'خوندي او په مخکتنه کې پلي کړئ',
    saved: 'خوندي شو؛ په همدې براوزر کې د وېب‌پاڼې مخکتنه تازه شوه.',
    saveError: 'مسوده خوندي نه شوه. د براوزر زېرمه وګورئ او بیا هڅه وکړئ.',
    draftNotice: 'بدلونونه یوازې د همدې براوزر د مخکتنې لپاره دي؛ نورو لیدونکو ته نه خپرېږي.',
    home: 'کورپاڼه',
    about: 'زموږ په اړه',
    services: 'خدمتونه',
    gallery: 'ګالري',
    faqs: 'عامې پوښتنې',
    mediaTitle: 'د رسنیو کتابتون',
    mediaIntro: 'د وېب‌پاڼې انځورونه وګورئ یا د مخکتنې لپاره نوی انځور ورزیات کړئ.',
    upload: 'انځور پورته کړئ',
    imageOnly: 'مهرباني وکړئ د انځور فایل وټاکئ.',
    fileTooLarge: 'د انځور اندازه باید له ۲۵۶ KB څخه کمه وي.',
    uploadFailed: 'د انځور لوستل ناکام شول. بل انځور وازمویئ.',
    uploaded: 'پورته شوی',
    allMedia: 'ټولې رسنۍ',
    searchMedia: 'انځورونه ولټوئ...',
    noMedia: 'د لټون له مخې انځور ونه موندل شو.',
    removeMedia: 'پورته شوی انځور لرې کړئ',
    team: 'ډله',
    projects: 'پروژې',
    settingsTitle: 'د کاري ځای امستنې',
    settingsIntro: 'د ادارې پینل بڼه او ژبه تنظیم کړئ.',
    appearance: 'بڼه',
    light: 'روښانه',
    dark: 'تیاره',
    language: 'ژبه',
    siteAddress: 'د وېب‌پاڼې پته',
    apiStatus: 'د منځپانګې API',
    notConfigured: 'نه دی تنظیم شوی',
    apiNotice: 'د ادارې API ندی نښلول شوی. بدلونونه یوازې په همدې براوزر کې دي او عامه وېب‌پاڼې ته نه خپرېږي.',
    help: 'مرستې ته اړتیا لرئ؟',
    helpText: 'تر API نښلولو پورې بدلونونه په عامه وېب‌پاڼه کې نه خپرېږي.',
    search: 'لټون',
    notifications: 'خبرتیاوې',
    add: 'زیاتول',
    cancel: 'لغوه کول',
    navigation: 'لارښود',
    translationIntro: 'د اړیکو معلوماتو په ګډون د وېب‌پاڼې ټولې ژباړل شوې لیکنې په انګلیسي، دري او پښتو سمې کړئ.',
    translationSearch: 'متن یا د ژباړې کلیمه ولټوئ...',
    translationCategory: 'پاڼه یا برخه',
    translationSaved: 'ژباړه په همدې براوزر کې خوندي شوه.',
    resetTranslation: 'اصلي متن بېرته وګرځوئ',
    siteImagesTitle: 'د وېب‌پاڼې هر انځور بدل کړئ',
    siteImagesIntro: 'د وېب‌پاڼې هر کارېدونکی انځور وټاکئ، بدل یې کړئ یا اصلي بڼه بېرته راوګرځوئ.',
    replaceImage: 'انځور بدل کړئ',
    restoreImage: 'اصلي انځور راوګرځوئ',
    imageSaved: 'بدیل انځور په همدې براوزر کې خوندي شو.',
    imageRestored: 'اصلي انځور بېرته راوګرځېد.',
    imageStorageNotice: 'د انځور بدلون یوازې په همدې براوزر کې خوندي کېږي او عامه وېب‌پاڼې ته نه خپرېږي.',
    siteImageTooLarge: 'له ۱۰ MB څخه کوچنی انځور وټاکئ.',
    noTranslations: 'د لټون له مخې متن ونه موندل شو.',
    saving: 'خوندي کېږي...',
  },
} as const;

const pageLabels: Record<AdminPageId, keyof typeof copy.en> = {
  home: 'home',
  about: 'about',
  services: 'services',
  gallery: 'gallery',
  faqs: 'faqs',
};

function isPageDrafts(value: unknown): value is PageDrafts {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;

  return pageIds.every((id) => {
    const draft = record[id];
    if (typeof draft !== 'object' || draft === null) return false;
    const fields = draft as Record<string, unknown>;
    return typeof fields.title === 'string'
      && typeof fields.description === 'string'
      && typeof fields.imageUrl === 'string';
  });
}

function loadDrafts(): PageDrafts {
  try {
    const stored = window.localStorage.getItem(ADMIN_LOCAL_STORAGE.pageDrafts);
    if (!stored) return initialDrafts;
    const parsed: unknown = JSON.parse(stored);
    if (isPageDrafts(parsed)) return parsed;
    console.error('Stored admin drafts have an invalid format. Using initial drafts.');
    return initialDrafts;
  } catch (error) {
    console.error('Unable to load admin drafts from browser storage.', error);
    return initialDrafts;
  }
}

export const AdminView: React.FC = () => {
  const { theme, toggleTheme } = useApp();
  const {
    translationOverrides,
    updateTranslation,
    siteImageOverrides,
    replaceSiteImage,
    removeSiteImageReplacement,
  } = useApp();
  const { user, logout, isDevelopmentPreview } = useAuth();
  const navigate = useNavigate();
  const [adminLanguage, setAdminLanguage] = useState<Language>('en');
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [activePage, setActivePage] = useState<AdminPageId>('home');
  const [translationCategory, setTranslationCategory] = useState('hero');
  const [translationSearch, setTranslationSearch] = useState('');
  const [apiPages, setApiPages] = useState<ApiPage[]>([]);
  const [serverTranslationOverrides, setServerTranslationOverrides] = useState<Record<string, string>>({});
  const [dashboardSummary, setDashboardSummary] = useState<AdminDashboardSummary | null>(null);
  const [apiConnectionStatus, setApiConnectionStatus] = useState<
  'loading' | 'connected' | 'disconnected' | 'preview'
  >('loading');
  const [drafts, setDrafts] = useState<PageDrafts>(loadDrafts);
  const [uploadedImages, setUploadedImages] = useState<AdminMediaItem[]>(readAdminMedia);
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all');
  const [mediaSearch, setMediaSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pendingPageIds, setPendingPageIds] = useState<Set<AdminPageId>>(() => new Set());
  const [feedback, setFeedback] = useState('');
  const [selectedSiteImageId, setSelectedSiteImageId] = useState<string | null>(null);
  const [busySiteImageId, setBusySiteImageId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const siteImageInputRef = useRef<HTMLInputElement>(null);
  const translationSaveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    let cancelled = false;

    const loadAdminData = async () => {
        if (isDevelopmentPreview) {
            setApiConnectionStatus('preview');
            return;
        }

            setApiConnectionStatus('loading');

            try {
        const [pages, media, dashboard] = await Promise.all([
          adminApi.pages.list(),
          adminApi.media.list(),
          adminApi.dashboard.summary(),
        ]);

        if (cancelled) return;

        setApiPages(pages);
        setDashboardSummary(dashboard);

        setDrafts((current) => {
          const updated = { ...current };

          pages.forEach((page) => {
            if (!pageIds.includes(page.slug as AdminPageId)) return;

            const pageId = page.slug as AdminPageId;
            const metadata = page.metadata ?? {};

            updated[pageId] = {
              title: page.title ?? '',
              description: page.content ?? '',
              imageUrl:
                typeof metadata.imageUrl === 'string'
                  ? metadata.imageUrl
                  : '',
            };
          });

          return updated;
        });

        setUploadedImages(
          media.map((item) => ({
            id: String(item.id),
            name: item.name || item.title || 'Image',
            url: item.url,
            type: item.mime_type,
            size: item.size,
          }))
        );
        setApiConnectionStatus('connected');
        setFeedback('');
      } catch (error) {
        if (!cancelled) {
          console.error('Unable to load admin data from Laravel.', error);
          setFeedback(
            error instanceof Error
              ? error.message
              : 'Could not load admin data.'
          );setApiConnectionStatus('disconnected');
        }
      }
    };

    void loadAdminData();

    return () => {
      cancelled = true;
    };
  }, [isDevelopmentPreview]);

  useEffect(() => {
    if (isDevelopmentPreview) {
      setServerTranslationOverrides({});
      return;
    }

    let cancelled = false;
    adminApi.translations.list(adminLanguage).then((items) => {
      if (cancelled) return;
      const values: Record<string, string> = {};
      items.forEach((item) => {
        if (typeof item.value === 'string') {
          values[`${item.group}.${item.key}`] = item.value;
        }
      });
      setServerTranslationOverrides(values);
    }).catch((error) => {
      console.error('Unable to load translations from Laravel.', error);
    });

    return () => {
      cancelled = true;
    };
  }, [adminLanguage, isDevelopmentPreview]);

  const t = copy[adminLanguage];
  const isRtl = adminLanguage !== 'en';
  const selectedDraft = drafts[activePage];
  const siteTranslationEntries = getTranslationEntries(translations[adminLanguage]).map((entry) => ({
    ...entry,
    value: translationOverrides[adminLanguage]?.[entry.path]
      ?? serverTranslationOverrides[entry.path]
      ?? entry.value,
  }));
  const translationCategories = Array.from(new Set(siteTranslationEntries.map((entry) => entry.path.split('.')[0])));
  const filteredTranslationEntries = siteTranslationEntries.filter((entry) => {
    const matchesSearch = `${entry.path} ${entry.value}`.toLowerCase().includes(translationSearch.trim().toLowerCase());
    return matchesSearch && (translationSearch.trim() !== '' || entry.path.startsWith(`${translationCategory}.`));
  });
  const availableMedia = [
    ...uploadedImages.map((item) => ({ ...item, category: 'uploaded' as const })),
    ...mediaLibrary.map((item) => ({ ...item, category: item.category as 'Team' | 'Projects' })),
  ];
  const filteredMedia = availableMedia.filter((item) => {
    const matchesCategory = mediaFilter === 'all' || item.category === mediaFilter;
    const matchesSearch = item.name.toLowerCase().includes(mediaSearch.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const markPagePending = (pageId: AdminPageId = activePage) => {
    setPendingPageIds((current) => new Set(current).add(pageId));
    setSaved(false);
  };

  const navigation: Array<{ id: AdminSection; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: t.overview, icon: <LayoutDashboard size={18} /> },
    { id: 'content', label: t.content, icon: <FileText size={18} /> },
    { id: 'media', label: t.media, icon: <Image size={18} /> },
    { id: 'site-images', label: t.siteImages, icon: <Image size={18} /> },
    { id: 'translations', label: t.translations, icon: <Languages size={18} /> },
    { id: 'settings', label: t.settings, icon: <Settings size={18} /> },
  ];

  // Save page drafts to Laravel in production mode and to local storage in preview mode.
  const handleSaveDraft = async () => {
    if (isDevelopmentPreview) {
      try {
        const stored = window.localStorage.getItem(ADMIN_LOCAL_STORAGE.pageDrafts);
        const savedPageIds: AdminPageId[] = [];
        let existingDrafts: Record<string, unknown> = {};
        if (stored) {
          const parsed: unknown = JSON.parse(stored);
          if (typeof parsed !== 'object' || parsed === null || !isPageDrafts(parsed)) {
            throw new Error('Stored admin drafts have an invalid format.');
          }
          existingDrafts = parsed as Record<string, unknown>;
          if (Array.isArray(existingDrafts.savedPageIds)) {
            for (const id of existingDrafts.savedPageIds) {
              const pageId = pageIds.find((candidate) => candidate === id);
              if (pageId) savedPageIds.push(pageId);
            }
          }
        }
        const pagesToSave = Array.from(new Set([...savedPageIds, activePage]));
        window.localStorage.setItem(ADMIN_LOCAL_STORAGE.pageDrafts, JSON.stringify({
          ...existingDrafts,
          [activePage]: drafts[activePage],
          savedPageIds: pagesToSave,
        }));
        setSaved(true);
        setPendingPageIds((current) => {
          const remaining = new Set(current);
          remaining.delete(activePage);
          return remaining;
        });
        setFeedback('');
      } catch (error) {
        console.error('Unable to save admin drafts to browser storage.', error);
        setSaved(false);
        setFeedback(t.saveError);
      }
      return;
    }

    try {
      const existingPage = apiPages.find((page) => page.slug === activePage);
      const currentDraft = drafts[activePage];
      const pageData: Partial<ApiPage> = {
        slug: activePage,
        title: currentDraft.title,
        content: currentDraft.description,
        template: existingPage?.template ?? 'default',
        metadata: {
          ...(existingPage?.metadata ?? {}),
          imageUrl: currentDraft.imageUrl,
        },
        sort_order: existingPage?.sort_order ?? pageIds.indexOf(activePage),
        is_published: true,
      };

      if (existingPage) {
        await adminApi.pages.update(existingPage.id, pageData);
      } else {
        await adminApi.pages.create(pageData);
      }

      const refreshedPages = await adminApi.pages.list();
      setApiPages(refreshedPages);
      window.dispatchEvent(new Event('hamrah-pages-updated'));
      setSaved(true);
      setPendingPageIds((current) => {
        const remaining = new Set(current);
        remaining.delete(activePage);
        return remaining;
      });
      setFeedback('');
    } catch (error) {
      console.error('Unable to save page content through Laravel API.', error);
      setSaved(false);
      setFeedback(error instanceof Error ? error.message : t.saveError);
    }
  };

  // Upload media to Laravel for authenticated users, or keep a local preview copy.
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setFeedback('');
    setSaved(false);
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFeedback(t.imageOnly);
      return;
    }
    if (file.size > MAX_ADMIN_IMAGE_BYTES) {
      setFeedback(t.fileTooLarge);
      return;
    }

    if (!isDevelopmentPreview) {
      try {
        const uploaded = await adminApi.media.upload(file, '', file.name, 'uploads');
        const newImage: AdminMediaItem = {
          id: String(uploaded.id),
          name: uploaded.name || uploaded.title || file.name,
          url: uploaded.url,
          type: uploaded.mime_type || file.type,
          size: uploaded.size ?? file.size,
        };

        setUploadedImages((current) => [newImage, ...current]);
        setDrafts((current) => ({
          ...current,
          [activePage]: { ...current[activePage], imageUrl: newImage.url },
        }));
        markPagePending();
        setFeedback('');
      } catch (error) {
        console.error('Unable to upload admin media to Laravel.', error);
        setFeedback(error instanceof Error ? error.message : t.uploadFailed);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setFeedback(t.uploadFailed);
        return;
      }
      const newImage: AdminMediaItem = {
        id: `${Date.now()}-${file.name}`,
        name: file.name,
        url: reader.result,
        type: file.type,
        size: file.size,
      };
      const updatedImages = [newImage, ...uploadedImages];
      try {
        writeAdminMedia(updatedImages);
        setUploadedImages(updatedImages);
        setDrafts((current) => ({
          ...current,
          [activePage]: { ...current[activePage], imageUrl: newImage.url },
        }));
        markPagePending();
        setFeedback('');
      } catch (error) {
        console.error('Unable to save uploaded admin media.', error);
        setFeedback(t.uploadFailed);
      }
    };
    reader.onerror = () => setFeedback(t.uploadFailed);
    reader.readAsDataURL(file);
  };

  const handleSiteImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !selectedSiteImageId) return;

    if (!file.type.startsWith('image/')) {
      setFeedback(t.imageOnly);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFeedback(t.siteImageTooLarge);
      return;
    }

    setBusySiteImageId(selectedSiteImageId);
    setFeedback('');
    try {
      if (isDevelopmentPreview) {
        await replaceSiteImage(selectedSiteImageId, file);
        setFeedback(t.imageSaved);
        return;
      }
      const uploaded = await adminApi.media.upload(file, selectedSiteImageId, file.name, 'site-images');
      const currentSettings = await adminApi.settings.list();
      const existing = currentSettings.find((setting) => setting.key === 'site_images');
      const imageMap = readSettingObject(existing?.value);
      imageMap[selectedSiteImageId] = uploaded.url;
      await adminApi.settings.save([{ key: 'site_images', value: imageMap, type: 'json', group: 'media', label: 'Site image overrides', is_public: true }]);
      window.dispatchEvent(new Event('hamrah-site-settings-updated'));
      setFeedback(t.imageSaved);
    } catch (error) {
      console.error('Unable to replace a site image through Laravel API.', error);
      setFeedback(error instanceof Error ? error.message : t.uploadFailed);
    } finally {
      setBusySiteImageId(null);
      setSelectedSiteImageId(null);
    }
  };

  const handleRestoreSiteImage = async (assetId: string) => {
    setBusySiteImageId(assetId);
    setFeedback('');
    try {
      if (isDevelopmentPreview) {
        await removeSiteImageReplacement(assetId);
        setFeedback(t.imageRestored);
        return;
      }
      const currentSettings = await adminApi.settings.list();
      const existing = currentSettings.find((setting) => setting.key === 'site_images');
      const imageMap = readSettingObject(existing?.value);
      delete imageMap[assetId];
      await adminApi.settings.save([{ key: 'site_images', value: imageMap, type: 'json', group: 'media', label: 'Site image overrides', is_public: true }]);
      window.dispatchEvent(new Event('hamrah-site-settings-updated'));
      setFeedback(t.imageRestored);
    } catch (error) {
      console.error('Unable to restore the original site image.', error);
      setFeedback(error instanceof Error ? error.message : t.uploadFailed);
    } finally {
      setBusySiteImageId(null);
    }
  };

  const handleTranslationUpdate = (path: string, value: string | null) => {
    try {
      updateTranslation(adminLanguage, path, value);

      if (isDevelopmentPreview) {
        setFeedback(t.translationSaved);
        return;
      }

      const targetLanguage = adminLanguage;
      const targetText = t;
      const timerKey = `${targetLanguage}:${path}`;
      const previousTimer = translationSaveTimers.current[timerKey];
      if (previousTimer) clearTimeout(previousTimer);

      translationSaveTimers.current[timerKey] = setTimeout(async () => {
        try {
          const [group, ...keyParts] = path.split('.');
          await adminApi.translations.save([{
            locale: targetLanguage,
            group,
            key: keyParts.join('.'),
            value,
          }]);
          window.dispatchEvent(new Event('hamrah-translations-updated'));
          setServerTranslationOverrides((current) => {
            const next = { ...current };
            if (value === null) delete next[path];
            else next[path] = value;
            return next;
          });
          setFeedback(targetText.translationSaved);
        } catch (error) {
          console.error('Unable to save a site translation through Laravel API.', error);
          setFeedback(error instanceof Error ? error.message : targetText.saveError);
        } finally {
          delete translationSaveTimers.current[timerKey];
        }
      }, 500);

      setFeedback(t.saving);
    } catch (error) {
      console.error('Unable to update a site translation.', error);
      setFeedback(error instanceof Error ? error.message : t.saveError);
    }
  };

  // Delete uploaded media from Laravel and clear any page metadata using that image.
  const handleRemoveUploadedImage = async (image: AdminMediaItem) => {
    const affectedPages = pageIds.filter((pageId) => drafts[pageId].imageUrl === image.url);

    try {
      if (isDevelopmentPreview) {
        const updatedImages = uploadedImages.filter((item) => item.id !== image.id);
        writeAdminMedia(updatedImages);
        setUploadedImages(updatedImages);
      } else {
        const mediaId = Number(image.id);
        if (!Number.isInteger(mediaId) || mediaId <= 0) {
          throw new Error('The selected media item has an invalid server ID.');
        }

        // Clear page references first so no page keeps pointing to a deleted media file.
        for (const pageId of affectedPages) {
          const existingPage = apiPages.find((page) => page.slug === pageId);
          if (existingPage) {
            await adminApi.pages.update(existingPage.id, {
              metadata: {
                ...(existingPage.metadata ?? {}),
                imageUrl: '',
              },
            });
          }
        }

        await adminApi.media.delete(mediaId);

        const [refreshedPages, refreshedMedia] = await Promise.all([
          adminApi.pages.list(),
          adminApi.media.list(),
        ]);
        setApiPages(refreshedPages);
        setUploadedImages(
          refreshedMedia.map((item) => ({
            id: String(item.id),
            name: item.name || item.title || 'Image',
            url: item.url,
            type: item.mime_type,
            size: item.size,
          }))
        );
      }

      if (affectedPages.length > 0) {
        setDrafts((current) => pageIds.reduce<PageDrafts>((updated, pageId) => {
          const draft = current[pageId];
          updated[pageId] = draft.imageUrl === image.url ? { ...draft, imageUrl: '' } : draft;
          return updated;
        }, { ...current }));
        setPendingPageIds((current) => new Set([...current, ...affectedPages]));
        setSaved(false);
      }
      setFeedback('');
    } catch (error) {
      console.error('Unable to remove uploaded admin media.', error);
      setFeedback(error instanceof Error ? error.message : t.uploadFailed);
    }
  };

  const openSection = (section: AdminSection) => {
    setActiveSection(section);
    setMenuOpen(false);
    setFeedback('');
  };

  const handleLogout = async () => {
    setFeedback('');
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Unable to end the administrator session.', error);
      setActiveSection('settings');
      setFeedback(t.logoutError);
    }
  };

  const sectionName = navigation.find((item) => item.id === activeSection)?.label ?? t.overview;
  const directionClass = isRtl ? 'text-right' : 'text-left';

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} style={isRtl ? { fontFamily: "'Vazirmatn', 'Plus Jakarta Sans', system-ui, sans-serif" } : undefined} className="min-h-screen bg-[#F6F8FC] text-[#0B1F3A] dark:bg-[#08172B] dark:text-white">
      {menuOpen && <button aria-label={t.cancel} onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 bg-[#07172D]/45 lg:hidden" />}

      <div className="flex min-h-screen">
        <aside className={`fixed inset-y-0 z-50 flex w-[278px] flex-col border-[#E5EAF1] bg-white px-5 py-6 shadow-2xl transition-transform dark:border-white/10 dark:bg-[#0B1F3A] lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0 lg:shadow-none ${isRtl ? 'right-0 border-l' : 'left-0 border-r'} ${menuOpen ? 'translate-x-0' : isRtl ? 'translate-x-full lg:translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3" aria-label={t.website}>
              <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#E5EAF1] bg-white p-0.5 shadow-sm dark:border-white/10">
                <SiteImage src={logoImage} alt="Hamrah Tech" className="h-full w-full object-contain" />
              </span>
              <span>
                <span className="block text-base font-black tracking-tight">Hamrah<span className="text-[#00BFA5]">Tech</span></span>
                <span className="mt-0.5 block text-[11px] font-semibold text-slate-400">{t.admin}</span>
              </span>
            </Link>
            <button onClick={() => setMenuOpen(false)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 lg:hidden" aria-label={t.cancel}><X size={18} /></button>
          </div>

          <div className={`mt-10 px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 ${directionClass}`}>{t.navigation}</div>
          <nav className="mt-3 space-y-1.5">
            {navigation.map((item) => (
              <button
                key={item.id}
                onClick={() => openSection(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-bold transition ${activeSection === item.id ? 'bg-[#0B1F3A] text-white shadow-lg shadow-[#0B1F3A]/10 dark:bg-[#00BFA5] dark:text-[#0B1F3A]' : 'text-slate-500 hover:bg-slate-50 hover:text-[#0B1F3A] dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'}`}
              >
                {item.icon}
                <span className="flex-1">{item.label}</span>
                {activeSection === item.id && <span className="h-1.5 w-1.5 rounded-full bg-[#00BFA5] dark:bg-[#0B1F3A]" />}
              </button>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-[#E7EDF3] bg-[#F8FAFC] p-4 dark:border-white/10 dark:bg-[#102B4D]">
            <div className="flex items-center gap-2 text-sm font-extrabold"><CircleHelp size={17} className="text-[#00A992]" />{t.help}</div>
            <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-300">{t.helpText}</p>
            <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-amber-700 dark:text-amber-300"><span className={`h-1.5 w-1.5 rounded-full ${apiConnectionStatus === 'connected' ? 'bg-emerald-500' : 'bg-amber-400'}`} />{apiConnectionStatus === 'connected' ? 'API connected' : t.localPreview}</div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#E7ECF2] bg-white/90 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#0B1F3A]/90 sm:px-7 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button onClick={() => setMenuOpen(true)} className="rounded-xl border border-slate-200 p-2 text-slate-600 dark:border-white/10 dark:text-white lg:hidden" aria-label={t.navigation}><Menu size={19} /></button>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-400">{t.admin} <span className="mx-1">/</span> {sectionName}</p>
                <p className="mt-1 truncate text-sm font-extrabold sm:text-base">{sectionName}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-3">
              <div className="hidden max-w-48 items-center gap-2 truncate rounded-full bg-[#E8F8F5] px-3 py-2 text-xs font-bold text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB] sm:flex">
                <span className={`h-2 w-2 shrink-0 rounded-full ${isDevelopmentPreview ? 'bg-amber-400' : 'bg-[#00BFA5]'}`} />{isDevelopmentPreview ? t.localPreview : user?.email}
              </div>
              <button onClick={() => openSection('media')} className="hidden rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5 sm:block" aria-label={t.search}><Search size={18} /></button>
              <button onClick={() => openSection(pendingPageIds.size > 0 ? 'content' : 'settings')} className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5" aria-label={t.notifications}>
                <Bell size={18} />
                {(pendingPageIds.size > 0 || !isDevelopmentPreview) && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-400" />}
              </button>
              <span className="mx-0.5 h-8 w-px bg-slate-200 dark:bg-white/10" />
              <select aria-label={t.language} value={adminLanguage} onChange={(event) => setAdminLanguage(event.target.value as Language)} className="max-w-[88px] rounded-xl border-0 bg-transparent py-2 text-xs font-extrabold outline-none dark:text-white sm:max-w-none">
                <option value="prs">دری</option>
                <option value="pus">پښتو</option>
                <option value="en">English</option>
              </select>
              <button onClick={toggleTheme} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5" aria-label={theme === 'dark' ? t.light : t.dark}>
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button onClick={() => void handleLogout()} className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-2.5 py-2 text-[10px] font-extrabold text-red-600 transition hover:bg-red-50 dark:border-red-400/20 dark:text-red-300 dark:hover:bg-red-400/10 sm:px-3" aria-label={t.logout}>
                <LogOut size={15} /><span className="hidden md:inline">{t.logout}</span>
              </button>
              <span className="hidden rounded-full bg-[#E8F8F5] px-3 py-2 text-[10px] font-extrabold text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB] sm:inline-flex">{apiConnectionStatus === 'connected' ? 'API connected' : t.localPreview}</span>
            </div>
          </header>

          <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
            {activeSection === 'overview' && (
              <div className="space-y-7">
                <div className={`flex flex-col justify-between gap-5 sm:flex-row sm:items-end ${directionClass}`}>
                  <div>
                    <p className="inline-flex items-center gap-2 rounded-full bg-[#E8F8F5] px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-[#008F7D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]"><span className="h-1.5 w-1.5 rounded-full bg-[#00BFA5]" />{apiConnectionStatus === 'connected' ? 'API connected' : t.localPreview}</p>
                    <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{t.welcome}</h1>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{t.summary}</p>
                  </div>
                  <Link to="/" className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDE5ED] bg-white px-4 py-3 text-xs font-extrabold transition hover:border-[#00BFA5] dark:border-white/10 dark:bg-white/5">
                    <Globe2 size={16} />{t.viewWebsite}<ExternalLink size={14} className="text-slate-400" />
                  </Link>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    { label: t.pages, value: String(dashboardSummary?.publishedPages ?? apiPages.filter((page) => page.is_published).length).padStart(2, '0'), note: t.localPreview, icon: <FileText size={19} />, color: 'bg-[#E8F8F5] text-[#008F7D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]' },
                    { label: t.assets, value: String(dashboardSummary?.mediaItems ?? uploadedImages.length).padStart(2, '0'), note: t.siteImages, icon: <Image size={19} />, color: 'bg-[#EDF2FF] text-[#4965B0] dark:bg-blue-400/10 dark:text-blue-300' },
                    { label: t.edits, value: String(dashboardSummary?.pendingChanges ?? pendingPageIds.size).padStart(2, '0'), note: t.content, icon: <FileText size={19} />, color: 'bg-[#FFF5E6] text-[#C47A16] dark:bg-amber-400/10 dark:text-amber-300' },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-2xl border border-[#E7ECF2] bg-white p-5 dark:border-white/10 dark:bg-[#0B1F3A]">
                      <div className="flex items-center justify-between"><span className={`grid h-10 w-10 place-items-center rounded-xl ${stat.color}`}>{stat.icon}</span><span className="text-[10px] font-bold text-slate-400">{stat.note}</span></div>
                      <p className={`mt-5 text-2xl font-black ${directionClass}`}>{stat.value}</p>
                      <p className={`mt-1 text-xs font-semibold text-slate-500 dark:text-slate-300 ${directionClass}`}>{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
                  <section className={`rounded-2xl border border-[#E7ECF2] bg-white p-5 dark:border-white/10 dark:bg-[#0B1F3A] sm:p-6 ${directionClass}`}>
                    <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FFF5E6] text-[#C47A16] dark:bg-amber-400/10 dark:text-amber-300"><Globe2 size={18} /></span><div><h2 className="text-base font-black">{t.apiStatus}</h2><p className="mt-1 text-xs text-slate-400">{apiConnectionStatus === 'connected' ? 'API connected' : t.apiOffline}</p></div></div>
                    <p className="mt-4 text-xs leading-6 text-slate-500 dark:text-slate-300">{apiConnectionStatus === 'connected' ? 'Website data is connected to Laravel and saved on the server.' : t.apiNotice}</p>
                    <button onClick={() => openSection('settings')} className="mt-4 text-xs font-extrabold text-[#008F7D] hover:text-[#00BFA5]">{t.settings}<ArrowUpRight className="ms-1 inline" size={14} /></button>
                  </section>
                  <section className="rounded-2xl bg-[#0B1F3A] p-5 text-white dark:bg-[#102B4D] sm:p-6">
                    <div className={`flex items-center justify-between ${directionClass}`}><h2 className="text-base font-black">{t.quickActions}</h2><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-[#00D7BB]"><Plus size={18} /></span></div>
                    <div className="mt-5 space-y-3">
                      <button onClick={() => openSection('content')} className={`flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm font-bold transition hover:border-[#00BFA5]/60 hover:bg-white/10 ${directionClass}`}><FileText size={18} className="text-[#00D7BB]" /><span className="flex-1">{t.editHomepage}</span><ArrowUpRight size={15} className="text-slate-400" /></button>
                      <button onClick={() => openSection('media')} className={`flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm font-bold transition hover:border-[#00BFA5]/60 hover:bg-white/10 ${directionClass}`}><Upload size={18} className="text-[#00D7BB]" /><span className="flex-1">{t.uploadImage}</span><ArrowUpRight size={15} className="text-slate-400" /></button>
                      <button onClick={() => openSection('content')} className={`flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5 text-sm font-bold transition hover:border-[#00BFA5]/60 hover:bg-white/10 ${directionClass}`}><Globe2 size={18} className="text-[#00D7BB]" /><span className="flex-1">{t.reviewPages}</span><ArrowUpRight size={15} className="text-slate-400" /></button>
                    </div>
                  </section>
                </div>

                {apiConnectionStatus !== 'connected' && <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs leading-5 text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/5 dark:text-amber-100 sm:flex-row sm:items-center">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />
                  <p>{t.apiNotice}</p>
                  <button onClick={() => openSection('settings')} className="font-extrabold underline underline-offset-2 sm:ms-auto">{t.settings}</button>
                </div>}
              </div>
            )}

            {activeSection === 'content' && (
              <div className="space-y-6">
                <div className={`flex flex-col justify-between gap-4 sm:flex-row sm:items-end ${directionClass}`}>
                  <div><p className="text-xs font-black uppercase tracking-[0.16em] text-[#00A991]">{t.content}</p><h1 className="mt-2 text-2xl font-black">{t.contentTitle}</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{t.contentIntro}</p></div>
                  <button onClick={handleSaveDraft} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-3 text-xs font-extrabold text-white shadow-lg transition hover:bg-[#123258] dark:bg-[#00BFA5] dark:text-[#0B1F3A] dark:hover:bg-[#00D7BB]">{saved ? <Check size={16} /> : null}{saved ? t.saved : t.saveDraft}</button>
                </div>

                <div className="grid gap-6 xl:grid-cols-[250px_minmax(0,1fr)]">
                  <section className="h-fit rounded-2xl border border-[#E7ECF2] bg-white p-3 dark:border-white/10 dark:bg-[#0B1F3A]">
                    <p className={`px-3 py-2 text-[10px] font-black uppercase tracking-wider text-slate-400 ${directionClass}`}>{t.selectPage}</p>
                    {pageIds.map((id) => (
                      <button key={id} onClick={() => { setActivePage(id); setSaved(false); setFeedback(''); }} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${activePage === id ? 'bg-[#E8F8F5] text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]' : 'text-slate-500 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-white/5'} ${directionClass}`}>
                        <FileText size={16} /><span className="flex-1">{t[pageLabels[id]]}</span>{activePage === id && <span className="h-1.5 w-1.5 rounded-full bg-[#00BFA5]" />}
                      </button>
                    ))}
                  </section>

                  <section className="rounded-2xl border border-[#E7ECF2] bg-white p-5 dark:border-white/10 dark:bg-[#0B1F3A] sm:p-7">
                    <div className={`flex items-center justify-between gap-4 ${directionClass}`}>
                      <div><span className="rounded-full bg-[#E8F8F5] px-3 py-1 text-[10px] font-black text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]">{t[pageLabels[activePage]]}</span><h2 className="mt-3 text-lg font-black">{t.contentTitle}</h2></div>
                      <span className="hidden rounded-xl bg-[#F5F7FA] p-3 text-slate-500 dark:bg-white/5 dark:text-slate-300 sm:block"><FileText size={20} /></span>
                    </div>

                    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(260px,0.8fr)]">
                      <div className="space-y-5">
                        <label className={`block ${directionClass}`}><span className="mb-2 block text-xs font-extrabold">{t.heading}</span><input value={selectedDraft.title} onChange={(event) => { setDrafts((current) => ({ ...current, [activePage]: { ...current[activePage], title: event.target.value } })); markPagePending(); }} className="w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#00BFA5] focus:ring-4 focus:ring-[#00BFA5]/10 dark:border-white/10 dark:bg-[#102B4D]" /></label>
                        <label className={`block ${directionClass}`}><span className="mb-2 block text-xs font-extrabold">{t.description}</span><textarea rows={4} value={selectedDraft.description} onChange={(event) => { setDrafts((current) => ({ ...current, [activePage]: { ...current[activePage], description: event.target.value } })); markPagePending(); }} className="w-full resize-y rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm leading-6 outline-none transition focus:border-[#00BFA5] focus:ring-4 focus:ring-[#00BFA5]/10 dark:border-white/10 dark:bg-[#102B4D]" /></label>
                        <div className="rounded-xl border border-dashed border-[#C9D6E1] bg-[#F8FAFC] p-4 dark:border-white/15 dark:bg-white/[0.03]">
                          <div className={`flex items-center justify-between gap-3 ${directionClass}`}><div><p className="text-xs font-extrabold">{t.featuredImage}</p><p className="mt-1 text-[10px] text-slate-400">{t.chooseImage}</p></div><button onClick={() => openSection('media')} className="rounded-lg border border-[#DDE5ED] bg-white px-3 py-2 text-[10px] font-extrabold dark:border-white/10 dark:bg-white/5">{t.media}</button></div>
                        </div>
                      </div>

                      <div className={`space-y-3 ${directionClass}`}>
                        <div className="flex items-center justify-between"><p className="text-xs font-extrabold">{t.featuredImage}</p><button onClick={() => openSection('media')} className="text-[10px] font-extrabold text-[#008F7D]">{t.chooseImage}</button></div>
                        <div className="overflow-hidden rounded-2xl border border-[#E7ECF2] bg-[#F4F7FA] dark:border-white/10 dark:bg-[#102B4D]">
                          {selectedDraft.imageUrl ? <SiteImage src={selectedDraft.imageUrl} alt={t.featuredImage} className="h-52 w-full object-cover" /> : <div className="grid h-52 place-items-center text-xs font-semibold text-slate-400">{t.chooseImage}</div>}
                          {selectedDraft.imageUrl && <div className="p-3 text-[10px] font-semibold text-slate-400">{mediaLibrary.find((image) => image.url === selectedDraft.imageUrl)?.name ?? uploadedImages.find((image) => image.url === selectedDraft.imageUrl)?.name ?? t.uploaded}</div>}
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {mediaLibrary.slice(0, 3).map((image) => <button key={image.url} onClick={() => { setDrafts((current) => ({ ...current, [activePage]: { ...current[activePage], imageUrl: image.url } })); markPagePending(); }} className={`overflow-hidden rounded-xl border-2 transition ${selectedDraft.imageUrl === image.url ? 'border-[#00BFA5]' : 'border-transparent'}`}><SiteImage src={image.url} alt={image.name} className="h-16 w-full object-cover" /></button>)}
                        </div>
                      </div>
                    </div>
                    {(saved || feedback) && <p role="status" className={`mt-5 rounded-xl px-4 py-3 text-xs font-bold ${feedback ? 'bg-red-50 text-red-700 dark:bg-red-400/10 dark:text-red-200' : 'bg-[#E8F8F5] text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]'}`}>{feedback || t.saved}</p>}
                    <p className={`mt-5 rounded-xl bg-[#F6F8FB] px-4 py-3 text-[11px] leading-5 text-slate-500 dark:bg-white/[0.03] dark:text-slate-300 ${directionClass}`}>{t.draftNotice}</p>
                  </section>
                </div>
              </div>
            )}

            {activeSection === 'media' && (
              <div className="space-y-6">
                <div className={`flex flex-col justify-between gap-4 sm:flex-row sm:items-end ${directionClass}`}>
                  <div><p className="text-xs font-black uppercase tracking-[0.16em] text-[#00A991]">{t.media}</p><h1 className="mt-2 text-2xl font-black">{t.mediaTitle}</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{t.mediaIntro}</p></div>
                  <button onClick={() => fileInputRef.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#123258] dark:bg-[#00BFA5] dark:text-[#0B1F3A]"><Upload size={16} />{t.upload}</button>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </div>
                <div className={`flex flex-col gap-4 rounded-2xl border border-[#E7ECF2] bg-white p-4 dark:border-white/10 dark:bg-[#0B1F3A] ${directionClass}`}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {([
                        { id: 'all', label: t.allMedia },
                        { id: 'uploaded', label: t.uploaded },
                        { id: 'Team', label: t.team },
                        { id: 'Projects', label: t.projects },
                      ] as const).map((filter) => (
                        <button key={filter.id} onClick={() => setMediaFilter(filter.id)} className={`rounded-full px-3 py-2 text-[10px] font-extrabold transition ${mediaFilter === filter.id ? 'bg-[#E8F8F5] text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]' : 'bg-[#F4F6F9] text-slate-500 hover:bg-slate-100 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'}`}>
                          {filter.label} · {availableMedia.filter((item) => filter.id === 'all' || item.category === filter.id).length}
                        </button>
                      ))}
                    </div>
                    <label className="relative block w-full sm:max-w-xs">
                      <Search size={15} className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-slate-400 ${isRtl ? 'right-3' : 'left-3'}`} />
                      <input type="search" value={mediaSearch} onChange={(event) => setMediaSearch(event.target.value)} placeholder={t.searchMedia} className={`w-full rounded-xl border border-[#E2E8F0] bg-white py-2.5 text-xs outline-none transition focus:border-[#00BFA5] focus:ring-4 focus:ring-[#00BFA5]/10 dark:border-white/10 dark:bg-[#102B4D] ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'}`} />
                    </label>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-400"><span className="h-2 w-2 rounded-full bg-[#00BFA5]" />{apiConnectionStatus === 'connected' ? 'API connected' : t.apiOffline}</div>
                </div>
                {feedback && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-700 dark:bg-red-400/10 dark:text-red-200">{feedback}</p>}
                {filteredMedia.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[#C9D6E1] px-5 py-12 text-center text-sm font-semibold text-slate-400 dark:border-white/15">{t.noMedia}</p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredMedia.map((image) => (
                      <article key={'id' in image ? image.id : image.url} className="group relative overflow-hidden rounded-2xl border border-[#E7ECF2] bg-white transition hover:-translate-y-1 hover:border-[#00BFA5]/50 hover:shadow-lg dark:border-white/10 dark:bg-[#0B1F3A]">
                        <button onClick={() => { setDrafts((current) => ({ ...current, [activePage]: { ...current[activePage], imageUrl: image.url } })); setActiveSection('content'); markPagePending(); }} className="block w-full text-start">
                          <div className="relative h-48 overflow-hidden bg-slate-100 dark:bg-[#102B4D]"><SiteImage src={image.url} alt={image.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><span className="absolute bottom-3 left-3 rounded-lg bg-[#0B1F3A]/80 px-2.5 py-1.5 text-[9px] font-bold text-white backdrop-blur-sm">{image.category === 'uploaded' ? t.uploaded : image.category === 'Team' ? t.team : t.projects}</span></div>
                          <div className="flex items-center justify-between gap-3 p-4"><div className="min-w-0"><p className="truncate text-xs font-extrabold">{image.name}</p><p className="mt-1 text-[10px] text-slate-400">{t.chooseImage}</p></div><ArrowUpRight size={16} className="shrink-0 text-[#008F7D]" /></div>
                        </button>
                        {'id' in image && <button type="button" onClick={() => void handleRemoveUploadedImage(image)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl bg-white/95 text-red-600 shadow-md transition hover:bg-red-50 dark:bg-[#0B1F3A]/90 dark:text-red-300 dark:hover:bg-red-400/10" aria-label={`${t.removeMedia}: ${image.name}`} title={t.removeMedia}><Trash2 size={16} /></button>}
                      </article>
                    ))}
                  </div>
                )}
                <p className="rounded-xl bg-[#F6F8FB] px-4 py-3 text-[11px] leading-5 text-slate-500 dark:bg-white/[0.03] dark:text-slate-300">{t.draftNotice}</p>
              </div>
            )}

            {activeSection === 'site-images' && (
              <div className="space-y-6">
                <div className={directionClass}>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-[#00A991]">{t.siteImages}</p>
                  <h1 className="mt-2 text-2xl font-black">{t.siteImagesTitle}</h1>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{t.siteImagesIntro}</p>
                </div>
                <input ref={siteImageInputRef} type="file" accept="image/*" className="hidden" onChange={handleSiteImageUpload} />
                {feedback && <p role="status" className="rounded-xl bg-[#E8F8F5] px-4 py-3 text-xs font-bold text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]">{feedback}</p>}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {SITE_IMAGE_ASSETS.map((asset) => {
                    const isBusy = busySiteImageId === asset.id;
                    const isReplaced = Boolean(siteImageOverrides[asset.id]);
                    return (
                      <article key={asset.id} className="overflow-hidden rounded-2xl border border-[#E7ECF2] bg-white dark:border-white/10 dark:bg-[#0B1F3A]">
                        <div className="h-48 bg-slate-100 dark:bg-[#102B4D]">
                          <SiteImage src={asset.url} alt={asset.name} className="h-full w-full object-cover" />
                        </div>
                        <div className="space-y-3 p-4">
                          <div className={`flex items-center justify-between gap-3 ${directionClass}`}>
                            <h2 className="truncate text-sm font-extrabold" title={asset.name}>{asset.name}</h2>
                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[9px] font-bold ${isReplaced ? 'bg-[#E8F8F5] text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]' : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400'}`}>
                              {isReplaced ? t.uploaded : t.projects}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                setSelectedSiteImageId(asset.id);
                                siteImageInputRef.current?.click();
                              }}
                              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-3 py-2.5 text-[10px] font-extrabold text-white transition hover:bg-[#17375F] disabled:opacity-50 dark:bg-[#00BFA5] dark:text-[#061327] dark:hover:bg-[#00D7BB]"
                            >
                              <Upload size={14} />{isBusy ? t.saving : t.replaceImage}
                            </button>
                            {isReplaced && (
                              <button type="button" disabled={isBusy} onClick={() => handleRestoreSiteImage(asset.id)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-[10px] font-extrabold text-slate-600 transition hover:border-red-200 hover:text-red-600 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:text-red-300">
                                <Trash2 size={14} />{t.restoreImage}
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
                <p className="rounded-xl bg-amber-50 px-4 py-3 text-[11px] leading-5 text-amber-800 dark:bg-amber-400/10 dark:text-amber-200">{isDevelopmentPreview ? t.imageStorageNotice : 'Site image replacements are stored on the server and shared with website visitors.'}</p>
              </div>
            )}

            {activeSection === 'translations' && (
              <div className="space-y-6">
                <div className={directionClass}>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-[#00A991]">{t.translations}</p>
                  <h1 className="mt-2 text-2xl font-black">{t.translations}</h1>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{t.translationIntro}</p>
                </div>
                <div className="rounded-2xl border border-[#E7ECF2] bg-white p-4 dark:border-white/10 dark:bg-[#0B1F3A] sm:p-5">
                  <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                    <label className="text-[10px] font-extrabold text-slate-500">
                      {t.language}
                      <select value={adminLanguage} onChange={(event) => setAdminLanguage(event.target.value as Language)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-bold text-slate-800 outline-none focus:border-[#00BFA5] dark:border-white/10 dark:bg-[#102B4D] dark:text-white">
                        <option value="en">English</option>
                        <option value="prs">دری</option>
                        <option value="pus">پښتو</option>
                      </select>
                    </label>
                    <label className="text-[10px] font-extrabold text-slate-500">
                      {t.translationCategory}
                      <select value={translationCategory} onChange={(event) => setTranslationCategory(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-bold text-slate-800 outline-none focus:border-[#00BFA5] dark:border-white/10 dark:bg-[#102B4D] dark:text-white">
                        {translationCategories.map((category) => <option key={category} value={category}>{category}</option>)}
                      </select>
                    </label>
                  </div>
                  <label className="relative mt-3 block">
                    <Search size={15} className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-slate-400 ${isRtl ? 'right-3' : 'left-3'}`} />
                    <input type="search" value={translationSearch} onChange={(event) => setTranslationSearch(event.target.value)} placeholder={t.translationSearch} className={`w-full rounded-xl border border-slate-200 bg-white py-3 text-xs outline-none focus:border-[#00BFA5] dark:border-white/10 dark:bg-[#102B4D] ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'}`} />
                  </label>
                </div>
                {feedback && <p role="status" className="rounded-xl bg-[#E8F8F5] px-4 py-3 text-xs font-bold text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]">{feedback}</p>}
                {filteredTranslationEntries.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[#C9D6E1] px-5 py-12 text-center text-sm font-semibold text-slate-400 dark:border-white/15">{t.noTranslations}</p>
                ) : (
                  <div className="space-y-3">
                    {filteredTranslationEntries.map((entry) => {
                      const hasOverride = translationOverrides[adminLanguage]?.[entry.path] !== undefined || serverTranslationOverrides[entry.path] !== undefined;
                      return (
                        <div key={entry.path} className="rounded-2xl border border-[#E7ECF2] bg-white p-4 dark:border-white/10 dark:bg-[#0B1F3A]">
                          <span className={`mb-2 flex items-center justify-between gap-3 text-[10px] font-extrabold text-slate-500 ${directionClass}`}>
                            <span dir="ltr" className="truncate">{entry.path}</span>
                            {hasOverride && <button type="button" onClick={() => handleTranslationUpdate(entry.path, null)} className="shrink-0 text-[#008F7D] hover:underline">{t.resetTranslation}</button>}
                          </span>
                          {entry.value.length > 140 ? (
                            <textarea aria-label={entry.path} value={entry.value} rows={3} onChange={(event) => handleTranslationUpdate(entry.path, event.target.value)} className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm leading-6 outline-none focus:border-[#00BFA5] dark:border-white/10 dark:bg-[#102B4D]" />
                          ) : (
                            <input aria-label={entry.path} value={entry.value} onChange={(event) => handleTranslationUpdate(entry.path, event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#00BFA5] dark:border-white/10 dark:bg-[#102B4D]" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeSection === 'settings' && (
              <div className="mx-auto max-w-3xl space-y-6">
                <div className={directionClass}><p className="text-xs font-black uppercase tracking-[0.16em] text-[#00A991]">{t.settings}</p><h1 className="mt-2 text-2xl font-black">{t.settingsTitle}</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{t.settingsIntro}</p></div>
                <section className="rounded-2xl border border-[#E7ECF2] bg-white p-5 dark:border-white/10 dark:bg-[#0B1F3A] sm:p-6">
                  <div className={`flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-white/5 ${directionClass}`}><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#E8F8F5] text-[#008F7D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]"><Sun size={19} /></span><div><h2 className="text-sm font-black">{t.appearance}</h2><p className="mt-1 text-[10px] text-slate-400">{t.settingsIntro}</p></div></div>
                  <div className={`mt-5 flex flex-wrap gap-3 ${isRtl ? 'justify-start' : ''}`}>
                    <button onClick={() => theme === 'dark' && toggleTheme()} className={`flex min-w-32 items-center gap-2 rounded-xl border px-4 py-3 text-xs font-extrabold ${theme === 'light' ? 'border-[#00BFA5] bg-[#E8F8F5] text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]' : 'border-slate-200 dark:border-white/10'}`}><Sun size={16} />{t.light}</button>
                    <button onClick={() => theme === 'light' && toggleTheme()} className={`flex min-w-32 items-center gap-2 rounded-xl border px-4 py-3 text-xs font-extrabold ${theme === 'dark' ? 'border-[#00BFA5] bg-[#E8F8F5] text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]' : 'border-slate-200 dark:border-white/10'}`}><Moon size={16} />{t.dark}</button>
                  </div>
                </section>
                <section className="rounded-2xl border border-[#E7ECF2] bg-white p-5 dark:border-white/10 dark:bg-[#0B1F3A] sm:p-6">
                  <div className={`flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-white/5 ${directionClass}`}><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#EDF2FF] text-[#4965B0] dark:bg-blue-400/10 dark:text-blue-300"><Globe2 size={19} /></span><div><h2 className="text-sm font-black">{t.language}</h2><p className="mt-1 text-[10px] text-slate-400">{t.settingsIntro}</p></div></div>
                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    {([{ code: 'en', label: 'English' }, { code: 'prs', label: 'دری' }, { code: 'pus', label: 'پښتو' }] as const).map((item) => <button key={item.code} onClick={() => setAdminLanguage(item.code)} className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-extrabold ${adminLanguage === item.code ? 'border-[#00BFA5] bg-[#E8F8F5] text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]' : 'border-slate-200 dark:border-white/10'}`}>{item.label}{adminLanguage === item.code && <Check size={15} />}</button>)}
                  </div>
                </section>
                <section className="rounded-2xl border border-[#E7ECF2] bg-white p-5 dark:border-white/10 dark:bg-[#0B1F3A] sm:p-6">
                  <div className={`flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-white/5 ${directionClass}`}><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FFF5E6] text-[#C47A16] dark:bg-amber-400/10 dark:text-amber-300"><Globe2 size={19} /></span><div><h2 className="text-sm font-black">{t.apiStatus}</h2><p className="mt-1 text-[10px] text-slate-400">{t.siteAddress}: hamrahtech.com</p></div></div>
                  <div className={`mt-5 flex flex-col gap-3 rounded-xl bg-[#F8FAFC] p-4 dark:bg-white/[0.03] sm:flex-row sm:items-center ${directionClass}`}><span className="inline-flex items-center gap-2 text-xs font-extrabold"><span className={`h-2 w-2 rounded-full ${apiConnectionStatus === 'connected' ? 'bg-emerald-500' : 'bg-amber-400'}`} />{apiConnectionStatus === 'connected' ? 'Connected' : t.notConfigured}</span><p className="text-[11px] leading-5 text-slate-500 dark:text-slate-300">{apiConnectionStatus === 'connected' ? 'Website data is connected to Laravel and saved on the server.' : t.apiNotice}</p></div>
                </section>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
