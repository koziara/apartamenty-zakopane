import type { DayPickerProps } from 'react-day-picker';
import { pl as plDateLocale } from 'date-fns/locale/pl';
import pl from './locales/pl';
import languageConfig from './languageConfig.json';
import type { Messages } from './types';

export type Lang = keyof typeof languageConfig;

type LanguageDefinition = {
  name: string;          // shown in the switcher's tooltip
  short: string;         // shown on the switcher button
  flag: string;
  intl: string;          // BCP 47 tag for dates, numbers and plural rules
  direction: string;
  dateLocale: DayPickerProps['locale'];    // react-day-picker calendar locale
  messages: Messages;
};

// The supplied JSON files omit legal document bodies and untranslated guide pages. Keep the English
// versions until approved translations are provided; all other keys are required.
type Guides = Messages['guides'];
type Translation = Omit<Messages, 'documents' | 'guides'> & {
  documents: Omit<Messages['documents'], 'terms' | 'privacy'> & Partial<Pick<Messages['documents'], 'terms' | 'privacy'>>;
  guides?: { [K in keyof Guides]?: Partial<Guides[K]> };
};
const withDocuments = (messages: Translation, en: Messages): Messages => ({
  ...messages,
  documents: { ...en.documents, ...messages.documents },
  guides: {
    common: { ...en.guides.common, ...messages.guides?.common },
    winter: { ...en.guides.winter, ...messages.guides?.winter },
    attractions: { ...en.guides.attractions, ...messages.guides?.attractions },
    morskieOko: { ...en.guides.morskieOko, ...messages.guides?.morskieOko },
    thermalPools: { ...en.guides.thermalPools, ...messages.guides?.thermalPools },
  },
});

type LanguageData = { messages: Messages; dateLocale: DayPickerProps['locale'] };

// Polish is the fallback for missing keys, so it ships with the page; every other language is its own chunk
const translated = (
  json: () => Promise<{ default: Translation }>,
  dateLocale: () => Promise<DayPickerProps['locale']>,
) => async (): Promise<LanguageData> => {
  const [{ default: translation }, { default: en }, locale] = await Promise.all([json(), import('./locales/en'), dateLocale()]);
  return { messages: withDocuments(translation, en), dateLocale: locale };
};

const loaders: Record<Exclude<Lang, 'pl'>, () => Promise<LanguageData>> = {
  en: async () => {
    const [{ default: messages }, { enGB }] = await Promise.all([import('./locales/en'), import('date-fns/locale/en-GB')]);
    return { messages, dateLocale: enGB };
  },
  sk: translated(() => import('./locales/sk.json'), () => import('date-fns/locale/sk').then(m => m.sk)),
  hu: translated(() => import('./locales/hu.json'), () => import('date-fns/locale/hu').then(m => m.hu)),
  cs: translated(() => import('./locales/cs.json'), () => import('date-fns/locale/cs').then(m => m.cs)),
  de: translated(() => import('./locales/de.json'), () => import('date-fns/locale/de').then(m => m.de)),
  uk: translated(() => import('./locales/uk.json'), () => import('date-fns/locale/uk').then(m => m.uk)),
  lt: translated(() => import('./locales/lt.json'), () => import('date-fns/locale/lt').then(m => m.lt)),
  lv: translated(() => import('./locales/lv.json'), () => import('date-fns/locale/lv').then(m => m.lv)),
  ar: translated(() => import('./locales/ar.json'), () => import('date-fns/locale/ar').then(m => m.ar)),
};

export const DEFAULT_LANG: Lang = 'pl';

const loaded: Partial<Record<Lang, LanguageData>> = { pl: { messages: pl, dateLocale: plDateLocale } };

export const isLanguageLoaded = (lang: Lang) => Boolean(loaded[lang]);

// must finish before the language is rendered (index.tsx waits for it, the switcher waits for it)
export const loadLanguage = async (lang: Lang) => {
  if (!loaded[lang] && lang !== 'pl') loaded[lang] = await loaders[lang]();
};

export const loadAllLanguages = () => Promise.all((Object.keys(languageConfig) as Lang[]).map(loadLanguage));

// Shared metadata also drives static routes and sitemap generation in postbuild.
// messages and dateLocale are read lazily, a language that is not loaded yet shows the default one.
export const languages = Object.fromEntries((Object.keys(languageConfig) as Lang[]).map(lang => [lang, {
  ...languageConfig[lang],
  get messages() { return (loaded[lang] ?? loaded[DEFAULT_LANG]!).messages; },
  get dateLocale() { return (loaded[lang] ?? loaded[DEFAULT_LANG]!).dateLocale; },
}])) as unknown as Record<Lang, LanguageDefinition>;

export const isLang = (value: unknown): value is Lang =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(languageConfig, value);
