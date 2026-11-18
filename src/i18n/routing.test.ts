import { localizePath, languageFromPath, routeSlugs } from './routing';

test('uses the supplied URL names, including native Arabic text', () => {
  expect(localizePath('/Rezerwacje', 'pl')).toBe('/rezerwacje');
  expect(localizePath('/Kontakt', 'en')).toBe('/en/contact');
  expect(localizePath('/Szlaki', 'de')).toBe('/de/wanderwege');
  expect(localizePath('/Apartament/6', 'ar')).toBe('/ar/شقة/6');
  expect(localizePath('/Rezerwacje', 'ar')).toBe('/ar/الحجوزات');
  expect(localizePath('/Kontakt', 'ar')).toBe('/ar/اتصل-بنا');
  expect(localizePath('/Szlaki', 'ar')).toBe('/ar/مسارات-المشي');
});

test('switches between every language while retaining the page, ID, dates and anchor', () => {
  for (const from of Object.keys(routeSlugs)) {
    for (const to of Object.keys(routeSlugs)) {
      for (const page of ['/Rezerwacje', '/Kontakt', '/Szlaki', '/Apartament/3', '/']) {
        const suffix = '?dateFrom=2026-12-10&dateTo=2026-12-14#details';
        const initial = localizePath(page, from) + suffix;
        expect(localizePath(initial, to)).toBe(localizePath(page, to) + suffix);
        expect(languageFromPath(localizePath(initial, to))).toBe(to);
      }
    }
  }
});

test('handles encoded Arabic and legacy URLs without double prefixes', () => {
  expect(localizePath(encodeURI('/ar/شقة/2'), 'en')).toBe('/en/apartment/2');
  expect(localizePath('/en/Rezerwacje?id_room=123#booking', 'en')).toBe('/en/reservations?id_room=123#booking');
  expect(localizePath('/de/ferienwohnung/2', 'pl')).toBe('/apartament/2');
  expect(localizePath('/?a=1#apartments', 'lt')).toBe('/lt/?a=1#apartments');
  expect(localizePath('/en/contact', 'en')).toBe('/en/contact');
  expect(localizePath('/de/ferienwohnung/2/', 'de')).toBe('/de/ferienwohnung/2');
  expect(localizePath('/en/contact/', 'en')).toBe('/en/contact');
});

test('leaves external links, hashes and unknown paths alone', () => {
  for (const url of ['https://example.com/Kontakt', '//example.com/Kontakt', '#apartments', 'mailto:hello@example.com']) {
    expect(localizePath(url, 'en')).toBe(url);
  }
  expect(localizePath('/en/missing%20page', 'en')).toBe('/en/missing%20page');
});
