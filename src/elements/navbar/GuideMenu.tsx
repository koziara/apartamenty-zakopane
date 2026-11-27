import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { RiArrowDownSLine } from 'react-icons/ri';
import { LangLink, useI18n } from '../../i18n';
import { decodeSegment } from '../../i18n/routing';
import { guideKeys, guides } from '../../components/guides/guides';

// "Guide" menu: a dropdown in the desktop bar, an always-open group in the mobile menu
const GuideMenu = ({ inMenu }: { inMenu: boolean }) => {
  const { t, messages, path } = useI18n();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLLIElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const current = decodeSegment(pathname).replace(/\/$/, '');
  const links = [
    { to: '/Szlaki', label: messages.nearbyTrails.navLabel },
    ...guideKeys.map(key => ({ to: guides[key].path, label: messages.guides[key].navLabel })),
  ];
  const active = links.some(link => current === path(link.to));

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const items = links.map(link => (
    <li key={link.to}>
      <LangLink to={link.to} className={inMenu ? 'navbar-links guide-menu__link' : 'guide-menu__link'} aria-current={current === path(link.to) ? 'page' : undefined}>{link.label}</LangLink>
    </li>
  ));

  if (inMenu) {
    return (
      <li className='guide-menu guide-menu--inline'>
        <span className='navbar-links'>{t('nav.guide')}</span>
        <ul>{items}</ul>
      </li>
    );
  }

  return (
    <li className='guide-menu' ref={container}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false); }}>
      <button ref={trigger} type='button' className={`navbar-links hover-underline-animation guide-menu__trigger${active ? ' is-active' : ''}`}
        aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => setOpen(value => !value)}>
        {t('nav.guide')} <RiArrowDownSLine aria-hidden='true' className={open ? 'is-open' : undefined} />
      </button>
      {open && <ul className='guide-menu__panel' id={panelId}>{items}</ul>}
    </li>
  );
};

export default GuideMenu;
