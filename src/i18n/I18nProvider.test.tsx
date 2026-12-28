import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { I18nProvider, useI18n } from './I18nProvider';
import { languages, Lang } from './languages';
import type { PluralMessage } from './types';
import LanguageSwitcher from '../elements/languageSwitcher/LanguageSwitcher';
import routeSlugs from './routeSlugs.json';

const Probe = () => {
  const { t, tp, path, dateLocale, lang } = useI18n();
  const location = useLocation();
  return <>
    <LanguageSwitcher />
    <h1>{t('hero.titleLine1')}</h1>
    <output data-testid='url'>{location.pathname + location.search + location.hash}</output>
    <a href={path('/Rezerwacje')}>Book</a>
    <span data-testid='plural'>{tp('rooms.guests', 5)}</span>
    <span data-testid='calendar'>{dateLocale === languages[lang].dateLocale ? 'localized' : 'missing'}</span>
  </>;
};

const renderAt = (url: string) => render(
  <MemoryRouter initialEntries={[url]}><I18nProvider><Probe /></I18nProvider></MemoryRouter>
);

const openSwitcher = () => fireEvent.click(screen.getByRole('button', { expanded: false }));

test.each(Object.keys(languages) as Lang[])('%s URLs load translated messages, plurals and calendars', lang => {
  renderAt(lang === 'pl' ? '/' : `/${lang}/`);
  const language = languages[lang];
  expect(screen.getByRole('heading')).toHaveTextContent(language.messages.hero.titleLine1);
  expect(screen.getByRole('button', { expanded: false })).toHaveAccessibleName(`${language.messages.language.label}: ${language.name}`);
  openSwitcher();
  expect(screen.getByRole('group')).toHaveAccessibleName(language.messages.language.label);
  expect(screen.getByRole('link', { name: language.name })).toHaveAttribute('aria-current', 'true');
  expect(within(screen.getByRole('group')).getAllByRole('link')).toHaveLength(10);
  expect(document.documentElement.lang).toBe(lang);
  expect(document.documentElement.dir).toBe(language.direction);
  expect(screen.getByRole('link', { name: 'Book' })).toHaveAttribute('href', `${lang === 'pl' ? '' : `/${lang}`}/${routeSlugs[lang].reservations}`);
  expect(screen.getByTestId('calendar')).toHaveTextContent('localized');
  const forms: PluralMessage = language.messages.rooms.guests;
  const category = new Intl.PluralRules(language.intl).select(5);
  expect(screen.getByTestId('plural')).toHaveTextContent((forms[category] ?? forms.other).replace('{count}', '5'));
});

test('switching languages preserves apartment, booking dates and anchor, and resets RTL', () => {
  renderAt('/de/ferienwohnung/3?dateFrom=2026-12-10&dateTo=2026-12-14#details');
  openSwitcher();
  fireEvent.click(screen.getByRole('link', { name: 'العربية' }));
  expect(screen.getByTestId('url')).toHaveTextContent('/ar/شقة/3?dateFrom=2026-12-10&dateTo=2026-12-14#details');
  expect(document.documentElement.dir).toBe('rtl');
  openSwitcher();
  fireEvent.click(screen.getByRole('link', { name: 'Polski' }));
  expect(screen.getByTestId('url')).toHaveTextContent('/apartament/3?dateFrom=2026-12-10&dateTo=2026-12-14#details');
  expect(document.documentElement.dir).toBe('ltr');
});

test('the closed switcher still holds a link to the same page in every language', () => {
  renderAt('/de/ferienwohnung/3');
  const links = Array.from(document.querySelectorAll('.language-switcher__panel a'), link => decodeURI(link.getAttribute('href')!));
  expect(links).toEqual(Object.entries(routeSlugs).map(([lang, slugs]) => `${lang === 'pl' ? '' : `/${lang}`}/${slugs.apartment}/3`));
});

test('the flag dropdown closes on Escape and outside clicks', () => {
  renderAt('/');
  openSwitcher();
  screen.getByRole('link', { name: 'Deutsch' }).focus();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('group')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { expanded: false })).toHaveFocus();
  openSwitcher();
  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole('group')).not.toBeInTheDocument();
});

const placeholders = (text: string) => Array.from(text.matchAll(/\{\w+\}/g), match => match[0]).sort();

// Catch incomplete imports and lost interpolation variables anywhere in the supplied files.
test('translations preserve required keys and interpolation variables', () => {
  const check = (source: any, translated: any) => {
    if (typeof source === 'string') {
      expect(typeof translated).toBe('string');
      expect(translated.trim()).not.toBe('');
      expect(placeholders(translated)).toEqual(placeholders(source));
    } else if (Array.isArray(source)) {
      expect(translated).toHaveLength(source.length);
      source.forEach((item, index) => check(item, translated[index]));
    } else if (typeof source.other === 'string') {
      expect(translated.other).toBeTruthy();
      Object.values(translated).forEach(form => check(source.other, form));
    } else {
      Object.keys(source).forEach(key => {
        expect(translated).toHaveProperty([key]);
        check(source[key], translated[key]);
      });
    }
  };
  Object.values(languages).forEach(language => check(languages.en.messages, language.messages));
});

test('all website messages use ordinary hyphens instead of long dashes', () => {
  const check = (value: unknown) => {
    if (typeof value === 'string') {
      expect(value).not.toMatch(/[\u2013\u2014]/);
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(check);
    }
  };
  Object.values(languages).forEach(language => check(language.messages));
});
