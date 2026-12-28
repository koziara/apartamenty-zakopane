import { MouseEvent, useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Lang, languages, useI18n } from '../../i18n';
import { localizePath } from '../../i18n/routing';
import './languageSwitcher.css';

const LanguageSwitcher = () => {
  const { lang, setLang, t } = useI18n();
  const { pathname, search, hash } = useLocation();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  const choose = (event: MouseEvent, code: Lang) => {
    // let the browser handle "open in a new tab"
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setLang(code);
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <div className='language-switcher' ref={container} onClick={event => event.stopPropagation()}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false); }}>
      <button
        ref={trigger}
        className='language-switcher__trigger'
        type='button'
        aria-label={`${t('language.label')}: ${languages[lang].name}`}
        aria-expanded={open}
        aria-controls={panelId}
        title={languages[lang].name}
        onClick={() => setOpen(value => !value)}
      >
        <span aria-hidden='true'>{languages[lang].flag}</span>
      </button>
      {/* always rendered, so search engines can follow the links to every language */}
      <div className='language-switcher__panel' id={panelId} role='group' aria-label={t('language.label')} dir='ltr' hidden={!open}>
        {(Object.keys(languages) as Lang[]).map(code => (
          <Link
            key={code}
            to={localizePath(pathname, code) + search + hash}
            lang={code}
            hrefLang={code}
            title={languages[code].name}
            aria-label={languages[code].name}
            aria-current={code === lang ? 'true' : undefined}
            onClick={event => choose(event, code)}
          >
            <span aria-hidden='true'>{languages[code].flag}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default LanguageSwitcher;
