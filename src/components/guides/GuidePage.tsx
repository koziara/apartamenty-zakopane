import { FiArrowDown, FiArrowRight, FiArrowUpRight, FiCheck, FiClock, FiInfo, FiMapPin, FiTrendingUp } from 'react-icons/fi';
import { Navbar, ScrollToTop } from '../../elements';
import { photoSizes, photoSrcSet } from '../../elements/photoSrcSet';
import { LangLink, useI18n } from '../../i18n';
import PageMeta from '../../seo/PageMeta';
import Footer from '../footer/Footer';
import ApartmentLinks from '../apartmentLinks/ApartmentLinks';
import TrailIllustration from '../nearbyTrails/TrailIllustration';
import { GuideKey, guideItemUrl, guideKeys, guides } from './guides';
import '../nearbyTrails/nearbyTrails.css';
import './guides.css';

// Shared layout of the guide pages, styled like the trails page
const GuidePage = ({ guide }: { guide: GuideKey }) => {
  const { messages, t } = useI18n();
  const common = messages.guides.common;
  const copy = messages.guides[guide];
  const data = guides[guide];
  const infoLink = (copy as { infoLink?: string }).infoLink;
  return (
    <div className='trails-page guide-page navbar-theme-home'>
      <PageMeta title={copy.metaTitle} description={copy.metaDescription} path={data.path} />
      <ScrollToTop />
      <Navbar dark />
      <main>
        <header className='trails-hero trails-page__container'>
          <div className='trails-hero__content'>
            <div className='trails-hero__copy'>
              <h1>{copy.heroLine1}<br /><em>{copy.heroLine2}</em></h1>
              <p className='trails-hero__intro'>{copy.intro}</p>
              <a className='trails-button' href='#lista'>{copy.explore} <FiArrowDown aria-hidden='true' /></a>
            </div>
            <div className='guide-hero__visual'>
              {data.heroPhoto ? <img src={data.heroPhoto} srcSet={photoSrcSet(data.heroPhoto)} sizes={photoSizes('55vw')} alt={copy.heroPhotoAlt} width={1536} height={1024} /> : <TrailIllustration variant={data.heroIllustration} />}
            </div>
          </div>
          <div className='trails-hero__location'><FiMapPin aria-hidden='true' /><span>{copy.locationIntro}</span><span className='trails-hero__address'>Strążyska 4A · Zakopane</span></div>
        </header>

        <section id='lista' className='trails-collection' aria-labelledby='guide-heading'>
          <div className='trails-page__container'>
            <div className='trails-collection__heading'>
              <h2 id='guide-heading'>{copy.heading}</h2>
            </div>
            <div className='trails-grid'>
              {data.items.map((item, index) => {
                const text = copy.items[index];
                const linkLabel = 'linkLabel' in text ? text.linkLabel : item.url ? common.websiteLink : copy.mapLink;
                return (
                  <article key={item.id} className={`trail-card${index === 0 ? ' trail-card--featured' : ''}`}>
                    <div className='trail-card__visual'>
                      {item.photo ? <img className='trail-card__photo' src={item.photo} srcSet={photoSrcSet(item.photo)} sizes={photoSizes(index === 0 ? '50vw' : '33vw')} alt={text.name} loading='lazy' width={800} height={560} /> : <TrailIllustration variant={item.illustration} />}
                      <span className='trail-card__number'>{String(index + 1).padStart(2, '0')}</span>
                      {index === 0 && <span className='trail-card__tag'>{copy.featured}</span>}
                    </div>
                    <div className='trail-card__body'>
                      <div className='trail-card__heading'>
                        <h3>{text.name}</h3>
                        {'difficulty' in text && <span className='trail-card__difficulty'><FiTrendingUp aria-hidden='true' /><span className='trails-sr-only'>{common.difficultyLabel}: </span>{text.difficulty}</span>}                      </div>
                      <p className='trail-card__description'>{text.description}</p>
                      <div className='trail-card__meta'>
                        <span><FiClock aria-hidden='true' /><span><strong>{text.fact1Label}:</strong> {text.fact1}</span></span>
                        <span><FiInfo aria-hidden='true' /><span><strong>{text.fact2Label}:</strong> {text.fact2}</span></span>
                      </div>
                      <a className='trail-card__link' href={guideItemUrl(item)} target='_blank' rel='noopener noreferrer' aria-label={`${text.name} - ${linkLabel} (${common.newTab})`}>{linkLabel} <FiArrowUpRight aria-hidden='true' /></a>
                    </div>
                  </article>
                );
              })}
            </div>
            <aside className='guide-tips' aria-labelledby='guide-tips-heading'>
              <h3 id='guide-tips-heading'>{copy.tipsHeading}</h3>
              <ul>
                {copy.tips.map(tip => <li key={tip.text}><FiCheck aria-hidden='true' /><span><strong>{tip.title}{/[?؟]$/.test(tip.title) ? '' : ':'}</strong> {tip.text}</span></li>)}
              </ul>
            </aside>
            {'timeNote' in copy && (
              <div className='guide-notes'>
                <p>{copy.timeNote}</p>
                <p>{copy.conditionsNote}</p>
              </div>
            )}
            {infoLink && data.infoUrl && (
              <a className='guide-info-link' href={data.infoUrl} target='_blank' rel='noopener noreferrer' aria-label={`${infoLink} (${common.newTab})`}>{infoLink} <FiArrowUpRight aria-hidden='true' /></a>
            )}
          </div>
        </section>

        <nav className='guide-more trails-page__container' aria-labelledby='guide-more-heading'>
          <h2 id='guide-more-heading'>{copy.moreGuides}</h2>
          <ul>
            <li><LangLink to='/Szlaki'>{messages.nearbyTrails.navLabel} <FiArrowRight aria-hidden='true' /></LangLink></li>
            {guideKeys.filter(key => key !== guide).map(key => (
              <li key={key}><LangLink to={guides[key].path}>{messages.guides[key].navLabel} <FiArrowRight aria-hidden='true' /></LangLink></li>
            ))}
          </ul>
        </nav>

        <section className='trails-stay trails-page__container' aria-labelledby='guide-stay-heading'>
          <div className='trails-stay__inner'>
            <img className='trails-stay__icon' src='/img/location-icons/02_dolina_strazyska_gory.svg' alt='' width={68} height={68} aria-hidden='true' />
            <div className='trails-stay__copy'>
              <h2 id='guide-stay-heading'>{copy.stayHeading}</h2>
              <p>{copy.stayText}</p>
            </div>
            <LangLink className='trails-button' to='/' state={{ scrollTo: 'apartments' }}>{copy.viewApartments} <FiArrowRight aria-hidden='true' /></LangLink>
          </div>
        </section>
        <ApartmentLinks heading={t('apartmentsSection.title')} />
      </main>
      <Footer visible />
    </div>
  );
};

export default GuidePage;
