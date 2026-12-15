import React, { useEffect, useRef, useState } from 'react';
import { translations, type Language } from '../i18n/translations';
import { useApp } from '../context/AppContext';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowUpRight,
  Bell,
  CircleHelp,
  ExternalLink,
  FileText,
  Globe2,
  Image,
  Languages,
  LayoutDashboard,
  LogOut,
  Moon,
  Search,
  Settings,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ADMIN_LOCAL_STORAGE,
  MAX_ADMIN_IMAGE_BYTES,
  adminApi,
  readAdminMedia,
  type AdminMediaItem,
  type AdminPageId,
  type ApiPage,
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
    admin: 'Ù¾ÛŒØ´â€ŒÙ†Ù…Ø§ÛŒØ´ Ù¾Ù†Ù„ Ù…Ø¯ÛŒØ±ÛŒØª',
    overview: 'Ù†Ù…Ø§ÛŒ Ú©Ù„ÛŒ',
    content: 'Ù…Ø­ØªÙˆØ§ÛŒ ØµÙØ­Ø§Øª',
    media: 'Ú©ØªØ§Ø¨Ø®Ø§Ù†Ù‡ Ø±Ø³Ø§Ù†Ù‡',
    siteImages: 'ØªØµØ§ÙˆÛŒØ± ÙˆØ¨â€ŒØ³Ø§ÛŒØª',
    translations: 'ØªØ±Ø¬Ù…Ù‡â€ŒÙ‡Ø§',
    settings: 'ØªÙ†Ø¸ÛŒÙ…Ø§Øª',
    website: 'ÙˆØ¨â€ŒØ³Ø§ÛŒØª',
    welcome: 'Ù…Ø¯ÛŒØ±ÛŒØª Ù…Ø­ØªÙˆØ§ÛŒ ÙˆØ¨â€ŒØ³Ø§ÛŒØª',
    summary: 'ØµÙØ­Ù‡â€ŒÙ‡Ø§ Ùˆ ØªØµÙˆÛŒØ±Ù‡Ø§ÛŒÛŒ Ø±Ø§ Ú©Ù‡ Ø¯Ø± Ù¾ÛŒØ´â€ŒÙ†Ù…Ø§ÛŒØ´ Ø§ÛŒÙ† Ù…Ø±ÙˆØ±Ú¯Ø± Ø¯ÛŒØ¯Ù‡ Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯ ÙˆÛŒØ±Ø§ÛŒØ´ Ú©Ù†ÛŒØ¯.',
    apiOffline: 'API Ù…Ø­ØªÙˆØ§ ÙˆØµÙ„ Ù†ÛŒØ³Øª',
    logout: 'Ø®Ø±ÙˆØ¬ Ù…Ø¯ÛŒØ±',
    logoutError: 'Ù¾Ø§ÛŒØ§Ù† Ù†Ø´Ø³Øª Ø§Ø² Ø·Ø±Ù API Ø§Ù†Ø¬Ø§Ù… Ù†Ø´Ø¯. Ø´Ù…Ø§ Ù‡Ù†ÙˆØ² ÙˆØ§Ø±Ø¯ Ù‡Ø³ØªÛŒØ¯Ø› Ø¯ÙˆØ¨Ø§Ø±Ù‡ ØªÙ„Ø§Ø´ Ú©Ù†ÛŒØ¯.',
    viewWebsite: 'Ø¯ÛŒØ¯Ù† ÙˆØ¨â€ŒØ³Ø§ÛŒØª',
    pages: 'ØµÙØ­Ø§Øª Ù‚Ø§Ø¨Ù„ ÙˆÛŒØ±Ø§ÛŒØ´',
    assets: 'ÙØ§ÛŒÙ„â€ŒÙ‡Ø§ÛŒ Ø±Ø³Ø§Ù†Ù‡â€ŒØ§ÛŒ',
    edits: 'ØªØºÛŒÛŒØ±Ø§Øª Ø°Ø®ÛŒØ±Ù‡â€ŒÙ†Ø´Ø¯Ù‡',
    visits: 'Ø¨Ø§Ø²Ø¯ÛŒØ¯ ÙˆØ¨â€ŒØ³Ø§ÛŒØª',
    thisMonth: 'Ø§ÛŒÙ† Ù…Ø§Ù‡',
    quickActions: 'Ø¯Ø³ØªØ±Ø³ÛŒ Ø³Ø±ÛŒØ¹',
    editHomepage: 'ÙˆÛŒØ±Ø§ÛŒØ´ ØµÙØ­Ù‡ Ø§ØµÙ„ÛŒ',
    uploadImage: 'Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒ ØªØµÙˆÛŒØ±',
    reviewPages: 'Ù…Ø¯ÛŒØ±ÛŒØª Ù…Ø­ØªÙˆØ§ÛŒ ØµÙØ­Ø§Øª',
    localPreview: 'Ù¾ÛŒØ´â€ŒÙ†Ù…Ø§ÛŒØ´ Ù…Ø­Ù„ÛŒ',
    contentTitle: 'Ù…Ø¯ÛŒØ±ÛŒØª Ù…Ø­ØªÙˆØ§ÛŒ ØµÙØ­Ø§Øª',
    contentIntro: 'Ø¹Ù†ÙˆØ§Ù†ØŒ ØªÙˆØ¶ÛŒØ­Ø§Øª Ùˆ ØªØµÙˆÛŒØ± Ø´Ø§Ø®Øµ Ù‡Ø± ØµÙØ­Ù‡ Ø±Ø§ ÙˆÛŒØ±Ø§ÛŒØ´ Ú©Ù†ÛŒØ¯.',
    selectPage: 'Ø§Ù†ØªØ®Ø§Ø¨ ØµÙØ­Ù‡',
    heading: 'Ø¹Ù†ÙˆØ§Ù† ØµÙØ­Ù‡',
    description: 'ØªÙˆØ¶ÛŒØ­Ø§Øª Ú©ÙˆØªØ§Ù‡',
    featuredImage: 'ØªØµÙˆÛŒØ± Ø´Ø§Ø®Øµ',
    chooseImage: 'Ø§Ù†ØªØ®Ø§Ø¨ Ø§Ø² Ø±Ø³Ø§Ù†Ù‡â€ŒÙ‡Ø§',
    saveDraft: 'Ø°Ø®ÛŒØ±Ù‡ Ùˆ Ø§Ø¹Ù…Ø§Ù„ Ø¯Ø± Ù¾ÛŒØ´â€ŒÙ†Ù…Ø§ÛŒØ´',
    saved: 'Ø°Ø®ÛŒØ±Ù‡ Ø´Ø¯Ø› Ù¾ÛŒØ´â€ŒÙ†Ù…Ø§ÛŒØ´ Ø³Ø§ÛŒØª Ø¯Ø± Ù‡Ù…ÛŒÙ† Ù…Ø±ÙˆØ±Ú¯Ø± Ø¨Ù‡â€ŒØ±ÙˆØ² Ø§Ø³Øª.',
    saveError: 'Ø°Ø®ÛŒØ±Ù‡ Ø§Ù†Ø¬Ø§Ù… Ù†Ø´Ø¯. ÙØ¶Ø§ÛŒ Ù…Ø±ÙˆØ±Ú¯Ø± Ø±Ø§ Ø¨Ø±Ø±Ø³ÛŒ Ùˆ Ø¯ÙˆØ¨Ø§Ø±Ù‡ ØªÙ„Ø§Ø´ Ú©Ù†ÛŒØ¯.',
    draftNotice: 'ØªØºÛŒÛŒØ±Ø§Øª ÙÙ‚Ø· Ø±ÙˆÛŒ Ù¾ÛŒØ´â€ŒÙ†Ù…Ø§ÛŒØ´ Ø³Ø§ÛŒØª Ø¯Ø± Ù‡Ù…ÛŒÙ† Ù…Ø±ÙˆØ±Ú¯Ø± Ø§Ø¹Ù…Ø§Ù„ Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯Ø› Ø¨Ø±Ø§ÛŒ Ø¨Ø§Ø²Ø¯ÛŒØ¯Ú©Ù†Ù†Ø¯Ú¯Ø§Ù† Ø¯ÛŒÚ¯Ø± Ù…Ù†ØªØ´Ø± Ù†Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯.',
    home: 'ØµÙØ­Ù‡ Ø§ØµÙ„ÛŒ',
    about: 'Ø¯Ø±Ø¨Ø§Ø±Ù‡ Ù…Ø§',
    services: 'Ø®Ø¯Ù…Ø§Øª',
    gallery: 'Ú¯Ø§Ù„Ø±ÛŒ',
    faqs: 'Ù¾Ø±Ø³Ø´â€ŒÙ‡Ø§ÛŒ Ù…ØªØ¯Ø§ÙˆÙ„',
    mediaTitle: 'Ú©ØªØ§Ø¨Ø®Ø§Ù†Ù‡ Ø±Ø³Ø§Ù†Ù‡',
    mediaIntro: 'ØªØµØ§ÙˆÛŒØ± ÙØ¹Ù„ÛŒ Ø³Ø§ÛŒØª Ø±Ø§ Ø¨Ø¨ÛŒÙ†ÛŒØ¯ ÛŒØ§ ØªØµÙˆÛŒØ± ØªØ§Ø²Ù‡â€ŒØ§ÛŒ Ø¨Ø±Ø§ÛŒ Ù¾ÛŒØ´â€ŒÙ†Ù…Ø§ÛŒØ´ Ø§Ø¶Ø§ÙÙ‡ Ú©Ù†ÛŒØ¯.',
    upload: 'Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒ ØªØµÙˆÛŒØ±',
    imageOnly: 'Ù„Ø·ÙØ§Ù‹ ÛŒÚ© ÙØ§ÛŒÙ„ ØªØµÙˆÛŒØ±ÛŒ Ø§Ù†ØªØ®Ø§Ø¨ Ú©Ù†ÛŒØ¯.',
    fileTooLarge: 'Ø­Ø¬Ù… ØªØµÙˆÛŒØ± Ø¨Ø§ÛŒØ¯ Ú©Ù…ØªØ± Ø§Ø² Û²ÛµÛ¶ Ú©ÛŒÙ„ÙˆØ¨Ø§ÛŒØª Ø¨Ø§Ø´Ø¯.',
    uploadFailed: 'Ø®ÙˆØ§Ù†Ø¯Ù† ØªØµÙˆÛŒØ± Ù†Ø§Ù…ÙˆÙÙ‚ Ø¨ÙˆØ¯. Ù„Ø·ÙØ§Ù‹ ØªØµÙˆÛŒØ± Ø¯ÛŒÚ¯Ø±ÛŒ Ø§Ù†ØªØ®Ø§Ø¨ Ú©Ù†ÛŒØ¯.',
    uploaded: 'Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒâ€ŒØ´Ø¯Ù‡',
    allMedia: 'Ù‡Ù…Ù‡ Ø±Ø³Ø§Ù†Ù‡â€ŒÙ‡Ø§',
    searchMedia: 'Ø¬Ø³ØªØ¬ÙˆÛŒ ØªØµÙˆÛŒØ±Ù‡Ø§...',
    noMedia: 'ØªØµÙˆÛŒØ±ÛŒ Ø¨Ø§ Ø§ÛŒÙ† Ø¬Ø³ØªØ¬Ùˆ Ù¾ÛŒØ¯Ø§ Ù†Ø´Ø¯.',
    removeMedia: 'Ø­Ø°Ù ØªØµÙˆÛŒØ± Ø¨Ø§Ø±Ú¯Ø°Ø§Ø±ÛŒâ€ŒØ´Ø¯Ù‡',
    team: 'ØªÛŒÙ…',
    projects: 'Ù¾Ø±ÙˆÚ˜Ù‡â€ŒÙ‡Ø§',
    settingsTitle: 'ØªÙ†Ø¸ÛŒÙ…Ø§Øª Ù…Ø­ÛŒØ· Ú©Ø§Ø±',
    settingsIntro: 'Ø¸Ø§Ù‡Ø± Ùˆ Ø²Ø¨Ø§Ù† Ù¾Ù†Ù„ Ù…Ø¯ÛŒØ±ÛŒØª Ø±Ø§ ØªÙ†Ø¸ÛŒÙ… Ú©Ù†ÛŒØ¯.',
    appearance: 'Ø¸Ø§Ù‡Ø± Ù¾Ù†Ù„',
    light: 'Ø±ÙˆØ´Ù†',
    dark: 'ØªØ§Ø±ÛŒÚ©',
    language: 'Ø²Ø¨Ø§Ù†',
    siteAddress: 'Ù†Ø´Ø§Ù†ÛŒ ÙˆØ¨â€ŒØ³Ø§ÛŒØª',
    apiStatus: 'API Ù…Ø­ØªÙˆØ§',
    notConfigured: 'ØªÙ†Ø¸ÛŒÙ… Ù†Ø´Ø¯Ù‡',
    apiNotice: 'API Ù…Ø¯ÛŒØ±ÛŒØª ÙˆØµÙ„ Ù†ÛŒØ³Øª. ØªØºÛŒÛŒØ±Ø§Øª ÙÙ‚Ø· Ø¯Ø± Ù‡Ù…ÛŒÙ† Ù…Ø±ÙˆØ±Ú¯Ø± Ù…ÛŒâ€ŒÙ…Ø§Ù†Ù†Ø¯ Ùˆ Ø¯Ø± ÙˆØ¨â€ŒØ³Ø§ÛŒØª Ø¹Ù…ÙˆÙ…ÛŒ Ù…Ù†ØªØ´Ø± Ù†Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯.',
    help: 'Ú©Ù…Ú© Ù„Ø§Ø²Ù… Ø¯Ø§Ø±ÛŒØ¯ØŸ',
    helpText: 'ØªØ§ Ø²Ù…Ø§Ù† Ø§ØªØµØ§Ù„ APIØŒ ØªØºÛŒÛŒØ±Ø§Øª Ø¯Ø± Ø³Ø§ÛŒØª Ø¹Ù…ÙˆÙ…ÛŒ Ù…Ù†ØªØ´Ø± Ù†Ù…ÛŒâ€ŒØ´ÙˆÙ†Ø¯.',
    search: 'Ø¬Ø³ØªØ¬Ùˆ',
    notifications: 'Ø§Ø¹Ù„Ø§Ù†â€ŒÙ‡Ø§',
    add: 'Ø§ÙØ²ÙˆØ¯Ù†',
    cancel: 'Ø§Ù†ØµØ±Ø§Ù',
    navigation: 'Ù†Ø§ÙˆØ¨Ø±ÛŒ',
    translationIntro: 'ØªÙ…Ø§Ù… Ù…ØªÙ†â€ŒÙ‡Ø§ÛŒ ØªØ±Ø¬Ù…Ù‡â€ŒØ´Ø¯Ù‡ØŒ Ø§Ø² Ø¬Ù…Ù„Ù‡ Ø§Ø·Ù„Ø§Ø¹Ø§Øª ØªÙ…Ø§Ø³ØŒ Ø±Ø§ Ø¨Ù‡ Ø§Ù†Ú¯Ù„ÛŒØ³ÛŒØŒ Ø¯Ø±ÛŒ Ùˆ Ù¾Ø´ØªÙˆ ÙˆÛŒØ±Ø§ÛŒØ´ Ú©Ù†ÛŒØ¯.',
    translationSearch: 'Ø¬Ø³ØªØ¬ÙˆÛŒ Ù…ØªÙ† ÛŒØ§ Ú©Ù„ÛŒØ¯ ØªØ±Ø¬Ù…Ù‡...',
    translationCategory: 'ØµÙØ­Ù‡ ÛŒØ§ Ø¨Ø®Ø´',
    translationSaved: 'ØªØ±Ø¬Ù…Ù‡ Ø¯Ø± Ù‡Ù…ÛŒÙ† Ù…Ø±ÙˆØ±Ú¯Ø± Ø°Ø®ÛŒØ±Ù‡ Ø´Ø¯.',
    resetTranslation: 'Ø¨Ø§Ø²Ú¯Ø±Ø¯Ø§Ù†ÛŒ Ù…ØªÙ† Ø§ØµÙ„ÛŒ',
    siteImagesTitle: 'Ø¬Ø§ÛŒÚ¯Ø²ÛŒÙ†ÛŒ ØªÙ…Ø§Ù… ØªØµØ§ÙˆÛŒØ± Ø³Ø§ÛŒØª',
    siteImagesIntro: 'Ù‡Ø± ØªØµÙˆÛŒØ±ÛŒ Ø±Ø§ Ú©Ù‡ Ø¯Ø± ÙˆØ¨â€ŒØ³Ø§ÛŒØª Ø§Ø³ØªÙØ§Ø¯Ù‡ Ø´Ø¯Ù‡ Ø§Ù†ØªØ®Ø§Ø¨ Ùˆ Ø¬Ø§ÛŒÚ¯Ø²ÛŒÙ† Ú©Ù†ÛŒØ¯ ÛŒØ§ Ø¨Ù‡ ØªØµÙˆÛŒØ± Ø§ØµÙ„ÛŒ Ø¨Ø±Ú¯Ø±Ø¯Ø§Ù†ÛŒØ¯.',
    replaceImage: 'Ø¬Ø§ÛŒÚ¯Ø²ÛŒÙ†ÛŒ ØªØµÙˆÛŒØ±',
    restoreImage: 'Ø¨Ø§Ø²Ú¯Ø±Ø¯Ø§Ù†ÛŒ ØªØµÙˆÛŒØ± Ø§ØµÙ„ÛŒ',
    imageSaved: 'ØªØµÙˆÛŒØ± Ø¬Ø§ÛŒÚ¯Ø²ÛŒÙ† Ø¯Ø± Ù‡Ù…ÛŒÙ† Ù…Ø±ÙˆØ±Ú¯Ø± Ø°Ø®ÛŒØ±Ù‡ Ø´Ø¯.',
    imageRestored: 'ØªØµÙˆÛŒØ± Ø§ØµÙ„ÛŒ Ø¨Ø§Ø²Ú¯Ø±Ø¯Ø§Ù†ÛŒ Ø´Ø¯.',
    imageStorageNotice: 'Ø¬Ø§ÛŒÚ¯Ø²ÛŒÙ†ÛŒ ØªØµØ§ÙˆÛŒØ± ÙÙ‚Ø· Ø¯Ø± Ù‡Ù…ÛŒÙ† Ù…Ø±ÙˆØ±Ú¯Ø± Ø°Ø®ÛŒØ±Ù‡ Ù…ÛŒâ€ŒØ´ÙˆØ¯ Ùˆ Ø¯Ø± Ø³Ø§ÛŒØª Ø¹Ù…ÙˆÙ…ÛŒ Ù…Ù†ØªØ´Ø± Ù†Ù…ÛŒâ€ŒØ´ÙˆØ¯.',
    siteImageTooLarge: 'ØªØµÙˆÛŒØ±ÛŒ Ú©ÙˆÚ†Ú©â€ŒØªØ± Ø§Ø² Û±Û° Ù…Ú¯Ø§Ø¨Ø§ÛŒØª Ø§Ù†ØªØ®Ø§Ø¨ Ú©Ù†ÛŒØ¯.',
    noTranslations: 'Ù…ØªÙ†ÛŒ Ø¨Ø§ Ø§ÛŒÙ† Ø¬Ø³ØªØ¬Ùˆ Ù¾ÛŒØ¯Ø§ Ù†Ø´Ø¯.',
    saving: 'Ø¯Ø± Ø­Ø§Ù„ Ø°Ø®ÛŒØ±Ù‡...',
  },
  pus: {
    admin: 'Ø¯ Ø§Ø¯Ø§Ø±Û Ù¾ÛŒÙ†Ù„ Ù…Ø®Ú©ØªÙ†Ù‡',
    overview: 'Ù„Ù†Ú‰ÛŒØ²',
    content: 'Ø¯ Ù¾Ø§Ú¼Ùˆ Ù…Ù†ÚÙ¾Ø§Ù†Ú«Ù‡',
    media: 'Ø¯ Ø±Ø³Ù†ÛŒÙˆ Ú©ØªØ§Ø¨ØªÙˆÙ†',
    siteImages: 'Ø¯ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Û Ø§Ù†ÚÙˆØ±ÙˆÙ†Ù‡',
    translations: 'Ú˜Ø¨Ø§Ú“Û',
    settings: 'Ø§Ù…Ø³ØªÙ†Û',
    website: 'ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Ù‡',
    welcome: 'Ø¯ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Û Ù…Ù†ÚÙ¾Ø§Ù†Ú«Ù‡',
    summary: 'Ù‡ØºÙ‡ Ù¾Ø§Ú¼Û Ø§Ùˆ Ø§Ù†ÚÙˆØ±ÙˆÙ†Ù‡ Ø³Ù… Ú©Ú“Ø¦ Ú†Û Ù¾Ù‡ Ù‡Ù…Ø¯Û Ø¨Ø±Ø§ÙˆØ²Ø± Ú©Û ÚšÚ©Ø§Ø±ÙŠ.',
    apiOffline: 'Ø¯ Ù…Ù†ÚÙ¾Ø§Ù†Ú«Û API Ù†Ø¯ÛŒ Ù†ÚšÙ„ÙˆÙ„ Ø´ÙˆÛŒ',
    logout: 'ÙˆØªÙ„',
    logoutError: 'API Ø³ØªØ§Ø³Ùˆ Ù†Ø§Ø³ØªÙ‡ Ù¾Ø§ÛŒ ØªÙ‡ ÙˆÙ†Ù‡ Ø±Ø³ÙˆÙ„Ù‡. ØªØ§Ø³Ùˆ Ù„Ø§ Ù‡Ù… Ù†Ù†ÙˆØªÙ„ÙŠ ÛŒØ§Ø³ØªØ› Ø¨ÛŒØ§ Ù‡Ú…Ù‡ ÙˆÚ©Ú“Ø¦.',
    viewWebsite: 'ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Ù‡ ÙˆÚ«ÙˆØ±Ø¦',
    pages: 'Ø¯ Ø³Ù…ÙˆÙ† Ù¾Ø§Ú¼Û',
    assets: 'Ø¯ Ø±Ø³Ù†ÛŒÙˆ ÙØ§ÛŒÙ„ÙˆÙ†Ù‡',
    edits: 'Ù†Ù‡â€ŒØ®ÙˆÙ†Ø¯ÙŠ Ø´ÙˆÙŠ Ø¨Ø¯Ù„ÙˆÙ†ÙˆÙ†Ù‡',
    visits: 'Ø¯ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Û Ù„ÛŒØ¯Ù†Û',
    thisMonth: 'Ø¯Ø§ Ù…ÛŒØ§Ø´Øª',
    quickActions: 'Ú†Ù¼Ú© Ù„Ø§Ø³Ø±Ø³ÛŒ',
    editHomepage: 'Ú©ÙˆØ±Ù¾Ø§Ú¼Ù‡ Ø³Ù…ÙˆÙ„',
    uploadImage: 'Ø§Ù†ÚÙˆØ± Ù¾ÙˆØ±ØªÙ‡ Ú©ÙˆÙ„',
    reviewPages: 'Ø¯ Ù¾Ø§Ú¼Ùˆ Ù…Ù†ÚÙ¾Ø§Ù†Ú«Ù‡',
    localPreview: 'ÚØ§ÙŠÙŠ Ù…Ø®Ú©ØªÙ†Ù‡',
    contentTitle: 'Ø¯ Ù¾Ø§Ú¼Ùˆ Ù…Ù†ÚÙ¾Ø§Ù†Ú«Ù‡ Ø§Ø¯Ø§Ø±Ù‡ Ú©Ú“Ø¦',
    contentIntro: 'Ø¯ Ù‡Ø±Û Ù¾Ø§Ú¼Û Ø³Ø±Ù„ÛŒÚ©ØŒ ØªØ´Ø±ÛŒØ­ Ø§Ùˆ Ø§Ù†ÚÙˆØ± Ø¨Ø¯Ù„ Ú©Ú“Ø¦.',
    selectPage: 'Ù¾Ø§Ú¼Ù‡ ÙˆÙ¼Ø§Ú©Ø¦',
    heading: 'Ø¯ Ù¾Ø§Ú¼Û Ø³Ø±Ù„ÛŒÚ©',
    description: 'Ù„Ù†Ú‰Ù‡ ØªØ´Ø±ÛŒØ­',
    featuredImage: 'ÚØ§Ù†Ú«Ú“ÛŒ Ø§Ù†ÚÙˆØ±',
    chooseImage: 'Ù„Ù‡ Ø±Ø³Ù†ÛŒÙˆ Ú…Ø®Ù‡ ÙˆÙ¼Ø§Ú©Ø¦',
    saveDraft: 'Ø®ÙˆÙ†Ø¯ÙŠ Ø§Ùˆ Ù¾Ù‡ Ù…Ø®Ú©ØªÙ†Ù‡ Ú©Û Ù¾Ù„ÙŠ Ú©Ú“Ø¦',
    saved: 'Ø®ÙˆÙ†Ø¯ÙŠ Ø´ÙˆØ› Ù¾Ù‡ Ù‡Ù…Ø¯Û Ø¨Ø±Ø§ÙˆØ²Ø± Ú©Û Ø¯ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Û Ù…Ø®Ú©ØªÙ†Ù‡ ØªØ§Ø²Ù‡ Ø´ÙˆÙ‡.',
    saveError: 'Ù…Ø³ÙˆØ¯Ù‡ Ø®ÙˆÙ†Ø¯ÙŠ Ù†Ù‡ Ø´ÙˆÙ‡. Ø¯ Ø¨Ø±Ø§ÙˆØ²Ø± Ø²ÛØ±Ù…Ù‡ ÙˆÚ«ÙˆØ±Ø¦ Ø§Ùˆ Ø¨ÛŒØ§ Ù‡Ú…Ù‡ ÙˆÚ©Ú“Ø¦.',
    draftNotice: 'Ø¨Ø¯Ù„ÙˆÙ†ÙˆÙ†Ù‡ ÛŒÙˆØ§Ø²Û Ø¯ Ù‡Ù…Ø¯Û Ø¨Ø±Ø§ÙˆØ²Ø± Ø¯ Ù…Ø®Ú©ØªÙ†Û Ù„Ù¾Ø§Ø±Ù‡ Ø¯ÙŠØ› Ù†ÙˆØ±Ùˆ Ù„ÛŒØ¯ÙˆÙ†Ú©Ùˆ ØªÙ‡ Ù†Ù‡ Ø®Ù¾Ø±ÛÚ–ÙŠ.',
    home: 'Ú©ÙˆØ±Ù¾Ø§Ú¼Ù‡',
    about: 'Ø²Ù…ÙˆÚ– Ù¾Ù‡ Ø§Ú“Ù‡',
    services: 'Ø®Ø¯Ù…ØªÙˆÙ†Ù‡',
    gallery: 'Ú«Ø§Ù„Ø±ÙŠ',
    faqs: 'Ø¹Ø§Ù…Û Ù¾ÙˆÚšØªÙ†Û',
    mediaTitle: 'Ø¯ Ø±Ø³Ù†ÛŒÙˆ Ú©ØªØ§Ø¨ØªÙˆÙ†',
    mediaIntro: 'Ø¯ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Û Ø§Ù†ÚÙˆØ±ÙˆÙ†Ù‡ ÙˆÚ«ÙˆØ±Ø¦ ÛŒØ§ Ø¯ Ù…Ø®Ú©ØªÙ†Û Ù„Ù¾Ø§Ø±Ù‡ Ù†ÙˆÛŒ Ø§Ù†ÚÙˆØ± ÙˆØ±Ø²ÛŒØ§Øª Ú©Ú“Ø¦.',
    upload: 'Ø§Ù†ÚÙˆØ± Ù¾ÙˆØ±ØªÙ‡ Ú©Ú“Ø¦',
    imageOnly: 'Ù…Ù‡Ø±Ø¨Ø§Ù†ÙŠ ÙˆÚ©Ú“Ø¦ Ø¯ Ø§Ù†ÚÙˆØ± ÙØ§ÛŒÙ„ ÙˆÙ¼Ø§Ú©Ø¦.',
    fileTooLarge: 'Ø¯ Ø§Ù†ÚÙˆØ± Ø§Ù†Ø¯Ø§Ø²Ù‡ Ø¨Ø§ÛŒØ¯ Ù„Ù‡ Û²ÛµÛ¶ KB Ú…Ø®Ù‡ Ú©Ù…Ù‡ ÙˆÙŠ.',
    uploadFailed: 'Ø¯ Ø§Ù†ÚÙˆØ± Ù„ÙˆØ³ØªÙ„ Ù†Ø§Ú©Ø§Ù… Ø´ÙˆÙ„. Ø¨Ù„ Ø§Ù†ÚÙˆØ± ÙˆØ§Ø²Ù…ÙˆÛŒØ¦.',
    uploaded: 'Ù¾ÙˆØ±ØªÙ‡ Ø´ÙˆÛŒ',
    allMedia: 'Ù¼ÙˆÙ„Û Ø±Ø³Ù†Û',
    searchMedia: 'Ø§Ù†ÚÙˆØ±ÙˆÙ†Ù‡ ÙˆÙ„Ù¼ÙˆØ¦...',
    noMedia: 'Ø¯ Ù„Ù¼ÙˆÙ† Ù„Ù‡ Ù…Ø®Û Ø§Ù†ÚÙˆØ± ÙˆÙ†Ù‡ Ù…ÙˆÙ†Ø¯Ù„ Ø´Ùˆ.',
    removeMedia: 'Ù¾ÙˆØ±ØªÙ‡ Ø´ÙˆÛŒ Ø§Ù†ÚÙˆØ± Ù„Ø±Û Ú©Ú“Ø¦',
    team: 'Ú‰Ù„Ù‡',
    projects: 'Ù¾Ø±ÙˆÚ˜Û',
    settingsTitle: 'Ø¯ Ú©Ø§Ø±ÙŠ ÚØ§ÛŒ Ø§Ù…Ø³ØªÙ†Û',
    settingsIntro: 'Ø¯ Ø§Ø¯Ø§Ø±Û Ù¾ÛŒÙ†Ù„ Ø¨Ú¼Ù‡ Ø§Ùˆ Ú˜Ø¨Ù‡ ØªÙ†Ø¸ÛŒÙ… Ú©Ú“Ø¦.',
    appearance: 'Ø¨Ú¼Ù‡',
    light: 'Ø±ÙˆÚšØ§Ù†Ù‡',
    dark: 'ØªÛŒØ§Ø±Ù‡',
    language: 'Ú˜Ø¨Ù‡',
    siteAddress: 'Ø¯ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Û Ù¾ØªÙ‡',
    apiStatus: 'Ø¯ Ù…Ù†ÚÙ¾Ø§Ù†Ú«Û API',
    notConfigured: 'Ù†Ù‡ Ø¯ÛŒ ØªÙ†Ø¸ÛŒÙ… Ø´ÙˆÛŒ',
    apiNotice: 'Ø¯ Ø§Ø¯Ø§Ø±Û API Ù†Ø¯ÛŒ Ù†ÚšÙ„ÙˆÙ„ Ø´ÙˆÛŒ. Ø¨Ø¯Ù„ÙˆÙ†ÙˆÙ†Ù‡ ÛŒÙˆØ§Ø²Û Ù¾Ù‡ Ù‡Ù…Ø¯Û Ø¨Ø±Ø§ÙˆØ²Ø± Ú©Û Ø¯ÙŠ Ø§Ùˆ Ø¹Ø§Ù…Ù‡ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Û ØªÙ‡ Ù†Ù‡ Ø®Ù¾Ø±ÛÚ–ÙŠ.',
    help: 'Ù…Ø±Ø³ØªÛ ØªÙ‡ Ø§Ú“ØªÛŒØ§ Ù„Ø±Ø¦ØŸ',
    helpText: 'ØªØ± API Ù†ÚšÙ„ÙˆÙ„Ùˆ Ù¾ÙˆØ±Û Ø¨Ø¯Ù„ÙˆÙ†ÙˆÙ†Ù‡ Ù¾Ù‡ Ø¹Ø§Ù…Ù‡ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Ù‡ Ú©Û Ù†Ù‡ Ø®Ù¾Ø±ÛÚ–ÙŠ.',
    search: 'Ù„Ù¼ÙˆÙ†',
    notifications: 'Ø®Ø¨Ø±ØªÛŒØ§ÙˆÛ',
    add: 'Ø²ÛŒØ§ØªÙˆÙ„',
    cancel: 'Ù„ØºÙˆÙ‡ Ú©ÙˆÙ„',
    navigation: 'Ù„Ø§Ø±ÚšÙˆØ¯',
    translationIntro: 'Ø¯ Ø§Ú“ÛŒÚ©Ùˆ Ù…Ø¹Ù„ÙˆÙ…Ø§ØªÙˆ Ù¾Ù‡ Ú«Ú‰ÙˆÙ† Ø¯ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Û Ù¼ÙˆÙ„Û Ú˜Ø¨Ø§Ú“Ù„ Ø´ÙˆÛ Ù„ÛŒÚ©Ù†Û Ù¾Ù‡ Ø§Ù†Ú«Ù„ÛŒØ³ÙŠØŒ Ø¯Ø±ÙŠ Ø§Ùˆ Ù¾ÚšØªÙˆ Ø³Ù…Û Ú©Ú“Ø¦.',
    translationSearch: 'Ù…ØªÙ† ÛŒØ§ Ø¯ Ú˜Ø¨Ø§Ú“Û Ú©Ù„ÛŒÙ…Ù‡ ÙˆÙ„Ù¼ÙˆØ¦...',
    translationCategory: 'Ù¾Ø§Ú¼Ù‡ ÛŒØ§ Ø¨Ø±Ø®Ù‡',
    translationSaved: 'Ú˜Ø¨Ø§Ú“Ù‡ Ù¾Ù‡ Ù‡Ù…Ø¯Û Ø¨Ø±Ø§ÙˆØ²Ø± Ú©Û Ø®ÙˆÙ†Ø¯ÙŠ Ø´ÙˆÙ‡.',
    resetTranslation: 'Ø§ØµÙ„ÙŠ Ù…ØªÙ† Ø¨ÛØ±ØªÙ‡ ÙˆÚ«Ø±ÚÙˆØ¦',
    siteImagesTitle: 'Ø¯ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Û Ù‡Ø± Ø§Ù†ÚÙˆØ± Ø¨Ø¯Ù„ Ú©Ú“Ø¦',
    siteImagesIntro: 'Ø¯ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Û Ù‡Ø± Ú©Ø§Ø±ÛØ¯ÙˆÙ†Ú©ÛŒ Ø§Ù†ÚÙˆØ± ÙˆÙ¼Ø§Ú©Ø¦ØŒ Ø¨Ø¯Ù„ ÛŒÛ Ú©Ú“Ø¦ ÛŒØ§ Ø§ØµÙ„ÙŠ Ø¨Ú¼Ù‡ Ø¨ÛØ±ØªÙ‡ Ø±Ø§ÙˆÚ«Ø±ÚÙˆØ¦.',
    replaceImage: 'Ø§Ù†ÚÙˆØ± Ø¨Ø¯Ù„ Ú©Ú“Ø¦',
    restoreImage: 'Ø§ØµÙ„ÙŠ Ø§Ù†ÚÙˆØ± Ø±Ø§ÙˆÚ«Ø±ÚÙˆØ¦',
    imageSaved: 'Ø¨Ø¯ÛŒÙ„ Ø§Ù†ÚÙˆØ± Ù¾Ù‡ Ù‡Ù…Ø¯Û Ø¨Ø±Ø§ÙˆØ²Ø± Ú©Û Ø®ÙˆÙ†Ø¯ÙŠ Ø´Ùˆ.',
    imageRestored: 'Ø§ØµÙ„ÙŠ Ø§Ù†ÚÙˆØ± Ø¨ÛØ±ØªÙ‡ Ø±Ø§ÙˆÚ«Ø±ÚÛØ¯.',
    imageStorageNotice: 'Ø¯ Ø§Ù†ÚÙˆØ± Ø¨Ø¯Ù„ÙˆÙ† ÛŒÙˆØ§Ø²Û Ù¾Ù‡ Ù‡Ù…Ø¯Û Ø¨Ø±Ø§ÙˆØ²Ø± Ú©Û Ø®ÙˆÙ†Ø¯ÙŠ Ú©ÛÚ–ÙŠ Ø§Ùˆ Ø¹Ø§Ù…Ù‡ ÙˆÛØ¨â€ŒÙ¾Ø§Ú¼Û ØªÙ‡ Ù†Ù‡ Ø®Ù¾Ø±ÛÚ–ÙŠ.',
    siteImageTooLarge: 'Ù„Ù‡ Û±Û° MB Ú…Ø®Ù‡ Ú©ÙˆÚ†Ù†ÛŒ Ø§Ù†ÚÙˆØ± ÙˆÙ¼Ø§Ú©Ø¦.',
    noTranslations: 'Ø¯ Ù„Ù¼ÙˆÙ† Ù„Ù‡ Ù…Ø®Û Ù…ØªÙ† ÙˆÙ†Ù‡ Ù…ÙˆÙ†Ø¯Ù„ Ø´Ùˆ.',
    saving: 'Ø®ÙˆÙ†Ø¯ÙŠ Ú©ÛÚ–ÙŠ...',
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
    t: siteTranslations,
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
  const [drafts, setDrafts] = useState<PageDrafts>(loadDrafts);
  const [apiPages, setApiPages] = useState<ApiPage[]>([]);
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
  useEffect(() => {
    let cancelled = false;

    const loadAdminData = async () => {
      if (isDevelopmentPreview) return;

      try {
        const [pages, media] = await Promise.all([
          adminApi.pages.list(),
          adminApi.media.list(),
        ]);

        if (cancelled) return;

        setApiPages(pages);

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

        setFeedback('');
      } catch (error) {
        if (!cancelled) {
          console.error('Unable to load admin data from Laravel.', error);
          setFeedback(
            error instanceof Error ? error.message : 'Could not load admin data.'
          );
        }
      }
    };

    void loadAdminData();

    return () => {
      cancelled = true;
    };
  }, [isDevelopmentPreview]);
  const t = copy[adminLanguage];
  const isRtl = adminLanguage !== 'en';
  const selectedDraft = drafts[activePage];
  const siteTranslationEntries = getTranslationEntries(siteTranslations);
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

  const handleSaveDraft = async () => {
    setSaved(false);
    setFeedback('');

    try {
      const existingPage = apiPages.find(
        (page) => page.slug === activePage
      );

      const currentDraft = drafts[activePage];

      const pageData = {
        slug: activePage,
        title: currentDraft.title,
        content: currentDraft.description,
        metadata: {
          ...(existingPage?.metadata ?? {}),
          imageUrl: currentDraft.imageUrl,
        },
        template: existingPage?.template ?? null,
        sort_order: existingPage?.sort_order ?? pageIds.indexOf(activePage),
        is_published: existingPage?.is_published ?? false,
      };

      if (existingPage) {
        await adminApi.pages.update(existingPage.id, pageData);
      } else {
        await adminApi.pages.create(pageData);
      }

      const updatedPages = await adminApi.pages.list();
      setApiPages(updatedPages);

      setSaved(true);
      setPendingPageIds((current) => {
        const remaining = new Set(current);
        remaining.delete(activePage);
        return remaining;
      });
      setFeedback('');
    } catch (error) {
      console.error('Unable to save page to Laravel.', error);
      setSaved(false);
      setFeedback(
        error instanceof Error ? error.message : t.saveError
      );
    }
  };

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

    try {
      const uploaded = await adminApi.media.upload(
        file,
        file.name,
        file.name,
        'uploads'
      );

      const newImage: AdminMediaItem = {
        id: String(uploaded.id),
        name: uploaded.name || file.name,
        url: uploaded.url,
        type: uploaded.mime_type,
        size: uploaded.size,
      };

      setUploadedImages((current) => [newImage, ...current]);

      setDrafts((current) => ({
        ...current,
        [activePage]: {
          ...current[activePage],
          imageUrl: newImage.url,
        },
      }));

      markPagePending();
      setFeedback('');
    } catch (error) {
      console.error('Unable to upload media to Laravel.', error);
      setFeedback(
        error instanceof Error ? error.message : t.uploadFailed
      );
    }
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
      await replaceSiteImage(selectedSiteImageId, file);
      setFeedback(t.imageSaved);
    } catch (error) {
      console.error('Unable to replace a site image in browser storage.', error);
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
      await removeSiteImageReplacement(assetId);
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
      setFeedback(t.translationSaved);
    } catch (error) {
      console.error('Unable to save a site translation in browser storage.', error);
      setFeedback(error instanceof Error ? error.message : t.saveError);
    }
  };

  const handleRemoveUploadedImage = async (image: AdminMediaItem) => {
    try {
      const mediaId = Number(image.id);

      if (!Number.isFinite(mediaId)) {
        throw new Error('Invalid server media ID.');
      }

      await adminApi.media.delete(mediaId);

      setUploadedImages((current) =>
        current.filter((item) => item.id !== image.id)
      );

      const affectedPages = pageIds.filter(
        (pageId) => drafts[pageId].imageUrl === image.url
      );

      if (affectedPages.length > 0) {
        setDrafts((current) =>
          pageIds.reduce<PageDrafts>((updated, pageId) => {
            const draft = current[pageId];

            updated[pageId] =
              draft.imageUrl === image.url
                ? { ...draft, imageUrl: '' }
                : draft;

            return updated;
          }, { ...current })
        );

        setPendingPageIds(
          (current) => new Set([...current, ...affectedPages])
        );
        setSaved(false);
      }

      setFeedback('');
    } catch (error) {
      console.error('Unable to delete media from Laravel.', error);
      setFeedback(
        error instanceof Error ? error.message : t.uploadFailed
      );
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
            <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-amber-700 dark:text-amber-300"><span className="h-1.5 w-1.5 rounded-full bg-amber-400" />{t.localPreview}</div>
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
                <option value="prs">Ø¯Ø±ÛŒ</option>
                <option value="pus">Ù¾ÚšØªÙˆ</option>
                <option value="en">English</option>
              </select>
              <button onClick={toggleTheme} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5" aria-label={theme === 'dark' ? t.light : t.dark}>
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button onClick={() => void handleLogout()} className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-2.5 py-2 text-[10px] font-extrabold text-red-600 transition hover:bg-red-50 dark:border-red-400/20 dark:text-red-300 dark:hover:bg-red-400/10 sm:px-3" aria-label={t.logout}>
                <LogOut size={15} /><span className="hidden md:inline">{t.logout}</span>
              </button>
              <span className="hidden rounded-full bg-[#E8F8F5] px-3 py-2 text-[10px] font-extrabold text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB] sm:inline-flex">{t.localPreview}</span>
            </div>
          </header>

          <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
            {activeSection === 'overview' && (
              <div className="space-y-7">
                <div className={`flex flex-col justify-between gap-5 sm:flex-row sm:items-end ${directionClass}`}>
                  <div>
                    <p className="inline-flex items-center gap-2 rounded-full bg-[#E8F8F5] px-3 py-1 text-[10px] font-black uppercase tracking-[0.12em] text-[#008F7D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]"><span className="h-1.5 w-1.5 rounded-full bg-[#00BFA5]" />{t.localPreview}</p>
                    <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{t.welcome}</h1>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{t.summary}</p>
                  </div>
                  <Link to="/" className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDE5ED] bg-white px-4 py-3 text-xs font-extrabold transition hover:border-[#00BFA5] dark:border-white/10 dark:bg-white/5">
                    <Globe2 size={16} />{t.viewWebsite}<ExternalLink size={14} className="text-slate-400" />
                  </Link>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    { label: t.pages, value: String(pageIds.length).padStart(2, '0'), note: t.localPreview, icon: <FileText size={19} />, color: 'bg-[#E8F8F5] text-[#008F7D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]' },
                    { label: t.assets, value: String(SITE_IMAGE_ASSETS.length).padStart(2, '0'), note: t.siteImages, icon: <Image size={19} />, color: 'bg-[#EDF2FF] text-[#4965B0] dark:bg-blue-400/10 dark:text-blue-300' },
                    { label: t.edits, value: String(pendingPageIds.size).padStart(2, '0'), note: t.content, icon: <FileText size={19} />, color: 'bg-[#FFF5E6] text-[#C47A16] dark:bg-amber-400/10 dark:text-amber-300' },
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
                    <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FFF5E6] text-[#C47A16] dark:bg-amber-400/10 dark:text-amber-300"><Globe2 size={18} /></span><div><h2 className="text-base font-black">{t.apiStatus}</h2><p className="mt-1 text-xs text-slate-400">{t.apiOffline}</p></div></div>
                    <p className="mt-4 text-xs leading-6 text-slate-500 dark:text-slate-300">{t.apiNotice}</p>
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

                <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs leading-5 text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/5 dark:text-amber-100 sm:flex-row sm:items-center">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />
                  <p>{t.apiNotice}</p>
                  <button onClick={() => openSection('settings')} className="font-extrabold underline underline-offset-2 sm:ms-auto">{t.settings}</button>
                </div>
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
                          {filter.label} Â· {availableMedia.filter((item) => filter.id === 'all' || item.category === filter.id).length}
                        </button>
                      ))}
                    </div>
                    <label className="relative block w-full sm:max-w-xs">
                      <Search size={15} className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-slate-400 ${isRtl ? 'right-3' : 'left-3'}`} />
                      <input type="search" value={mediaSearch} onChange={(event) => setMediaSearch(event.target.value)} placeholder={t.searchMedia} className={`w-full rounded-xl border border-[#E2E8F0] bg-white py-2.5 text-xs outline-none transition focus:border-[#00BFA5] focus:ring-4 focus:ring-[#00BFA5]/10 dark:border-white/10 dark:bg-[#102B4D] ${isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'}`} />
                    </label>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-400"><span className="h-2 w-2 rounded-full bg-[#00BFA5]" />{t.apiOffline}</div>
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
                        {'id' in image && <button type="button" onClick={() => handleRemoveUploadedImage(image)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl bg-white/95 text-red-600 shadow-md transition hover:bg-red-50 dark:bg-[#0B1F3A]/90 dark:text-red-300 dark:hover:bg-red-400/10" aria-label={`${t.removeMedia}: ${image.name}`} title={t.removeMedia}><Trash2 size={16} /></button>}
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
                <p className="rounded-xl bg-amber-50 px-4 py-3 text-[11px] leading-5 text-amber-800 dark:bg-amber-400/10 dark:text-amber-200">{t.imageStorageNotice}</p>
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
                        <option value="prs">Ø¯Ø±ÛŒ</option>
                        <option value="pus">Ù¾ÚšØªÙˆ</option>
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
                      const hasOverride = translationOverrides[adminLanguage]?.[entry.path] !== undefined;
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
                    {([{ code: 'en', label: 'English' }, { code: 'prs', label: 'Ø¯Ø±ÛŒ' }, { code: 'pus', label: 'Ù¾ÚšØªÙˆ' }] as const).map((item) => <button key={item.code} onClick={() => setAdminLanguage(item.code)} className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-extrabold ${adminLanguage === item.code ? 'border-[#00BFA5] bg-[#E8F8F5] text-[#087A6D] dark:bg-[#00BFA5]/10 dark:text-[#00D7BB]' : 'border-slate-200 dark:border-white/10'}`}>{item.label}{adminLanguage === item.code && <Check size={15} />}</button>)}
                  </div>
                </section>
                <section className="rounded-2xl border border-[#E7ECF2] bg-white p-5 dark:border-white/10 dark:bg-[#0B1F3A] sm:p-6">
                  <div className={`flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-white/5 ${directionClass}`}><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#FFF5E6] text-[#C47A16] dark:bg-amber-400/10 dark:text-amber-300"><Globe2 size={19} /></span><div><h2 className="text-sm font-black">{t.apiStatus}</h2><p className="mt-1 text-[10px] text-slate-400">{t.siteAddress}: hamrahtech.com</p></div></div>
                  <div className={`mt-5 flex flex-col gap-3 rounded-xl bg-[#F8FAFC] p-4 dark:bg-white/[0.03] sm:flex-row sm:items-center ${directionClass}`}><span className="inline-flex items-center gap-2 text-xs font-extrabold"><span className="h-2 w-2 rounded-full bg-amber-400" />{t.notConfigured}</span><p className="text-[11px] leading-5 text-slate-500 dark:text-slate-300">{t.apiNotice}</p></div>
                </section>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};








