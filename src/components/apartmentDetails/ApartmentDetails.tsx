import React, {useEffect, useRef, useState} from 'react';
import { useParams } from 'react-router-dom';
import ImageGallery from 'react-image-gallery';
import { FiArrowRight, FiCheck, FiChevronLeft, FiChevronRight, FiMaximize, FiMinimize, FiUsers } from 'react-icons/fi';
import { LuTag } from 'react-icons/lu';
import list from '../../lists/apartmentList.json';
import accessoryList from '../../lists/accessoryList.json';
import { Navbar, Room, ScrollToTop} from '../../elements';
import type { Arrangement } from '../../elements/room/Room';
import { useI18n, LangLink } from '../../i18n';
import { Footer } from '../';
import ErrorPage from '../errorPage/ErrorPage';
import PageMeta, { SITE_URL } from '../../seo/PageMeta';
import { apartmentJsonLd } from '../../seo/structuredData';
import ApartmentDescription from './ApartmentDescription';
import ApartmentEquipment from './ApartmentEquipment';
import ApartmentLinks from '../apartmentLinks/ApartmentLinks';
import whenIdle from '../../elements/whenIdle';
import { preloadBookingWidget } from '../reservation/bookingWidget';
import 'react-image-gallery/styles/css/image-gallery.css';
import './apartmentDetails.css';
import './apartmentOverview.css';

type Item = {
  apartmentId: number;
  sohisRoomId?: number;
  photo: string;
  capacity: string;
  noOfRooms: number;
  price: number;
};

// Prices in apartmentList.json are the direct-booking prices; the crossed-out price is that price plus this discount
const DIRECT_DISCOUNT_PERCENT = 19;

const ApartmentDetails = () => {
  const { t, tp, intl, messages, photoAlt, path, apartment: apartmentText } = useI18n();
  const { id } = useParams<{ id: string }>();
  const apartmentId = id ? parseInt(id, 10) : null;
  const apartment = list.find((item: Item & { visible?: boolean }) => item.apartmentId === apartmentId && item.visible !== false);
  const [isWideScreen, setIsWideScreen] = useState(window.innerWidth);
  const galleryRef = useRef<HTMLDivElement>(null);
  const photos = apartment ? [
    apartment.photo, apartment.photo2, apartment.photo3, apartment.photo4,
    apartment.photo5, apartment.photo6, apartment.photo7,
  ].filter((photo): photo is string => typeof photo === 'string' && photo.length > 0) : [];

  useEffect(() => whenIdle(preloadBookingWidget), []);

  useEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    // The gallery library hard-codes these labels without translation props.
    // Relabel any new slides when its internal layout or fullscreen state changes.
    const localizeLabels = () => {
      gallery.querySelectorAll('[aria-label^="Go to Slide "], [data-gallery-photo]').forEach(element => {
        const current = Number(element.getAttribute('data-gallery-photo') || element.getAttribute('aria-label')?.match(/\d+$/)?.[0]);
        if (current) {
          element.setAttribute('data-gallery-photo', String(current));
          element.setAttribute('aria-label', t('card.photoOf', { current, total: photos.length }));
        }
      });
      gallery.querySelectorAll('.image-gallery-thumbnails-container').forEach(element => {
        element.setAttribute('aria-label', t('details.photoNavigation'));
      });
    };
    localizeLabels();
    const observer = new MutationObserver(localizeLabels);
    observer.observe(gallery, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [t, apartmentId, photos.length]);

useEffect(() => {
  const handleResize = () => {
    setIsWideScreen(window.innerWidth);
  };

  window.addEventListener('resize', handleResize);

  return () => {
    window.removeEventListener('resize', handleResize);
  };
}, []);



  if (!apartment) {
    return <ErrorPage />;
  }
    const sohisRoomId = (apartment as Item).sohisRoomId;
    const text = apartmentText(apartment.apartmentId);
    const meta = messages.meta.apartments[apartment.apartmentId];
    const amenities = [
      t('details.amenities.bathroom'),
      t('details.amenities.kitchen'),
      t('details.amenities.parking'),
      ...(apartment.balcony ? [t('details.amenities.balcony')] : []),
      tp('details.amenities.rooms', apartment.noOfRooms),
    ];
    const originalPrice = Math.round(apartment.price / (1 - DIRECT_DISCOUNT_PERCENT / 100));
    const formatPrice = (price: number) => t('common.price', { price: price.toLocaleString(intl) });
    const savingAmount = formatPrice(originalPrice - apartment.price);
    const savingText = t('details.directSavings', { price: savingAmount });
    const savingParts = savingText.split(savingAmount);
    const mountainView = accessoryList.find(accessory => accessory.accessoryId === 10);
    const images = photos.map((photo, index) => ({
        original: photo,
        thumbnail: photo,
        originalTitle: text.title,
        originalAlt: photoAlt(apartment.apartmentId, index, text.title),
        thumbnailAlt: t('details.thumbnailAlt', { title: text.title, number: index + 1 }),
      }));
    return (

      <div>
        <PageMeta
          title={meta.title}
          description={meta.description}
          path={`/Apartament/${apartment.apartmentId}`}
          image={apartment.photo}
          jsonLd={apartmentJsonLd(apartment, text, new URL(path(`/Apartament/${apartment.apartmentId}`), SITE_URL).href, intl)}
        />
        <div className='details-container'>
          <Navbar />
          <ScrollToTop />
          <div className="details-container_content">
            <div ref={galleryRef} className='details-container_content-photos apartment-gallery-card'>
              <ImageGallery
                items={images}
                additionalClass='apartment-gallery'
                showPlayButton={false}
                thumbnailPosition={isWideScreen > 1200 ? 'right' : 'bottom'}
                renderLeftNav={(onClick, disabled) => (
                  <button type='button' className='apartment-gallery__nav apartment-gallery__nav--previous' onClick={onClick} disabled={disabled} aria-label={t('details.previousPhoto')}>
                    <FiChevronLeft aria-hidden='true' />
                  </button>
                )}
                renderRightNav={(onClick, disabled) => (
                  <button type='button' className='apartment-gallery__nav apartment-gallery__nav--next' onClick={onClick} disabled={disabled} aria-label={t('details.nextPhoto')}>
                    <FiChevronRight aria-hidden='true' />
                  </button>
                )}
                renderFullscreenButton={(onClick, isFullscreen) => (
                  <button type='button' className='apartment-gallery__fullscreen' onClick={onClick} aria-label={isFullscreen ? t('details.closeFullscreen') : t('details.openFullscreen')} aria-pressed={isFullscreen}>
                    {isFullscreen ? <FiMinimize aria-hidden='true' /> : <FiMaximize aria-hidden='true' />}
                  </button>
                )}
              />
            </div>
            <section className='apartment-summary' aria-labelledby='apartment-title'>
              <h1 id='apartment-title'>{text.title}</h1>
              <ul className='apartment-summary__facts' aria-label={t('details.factsLabel')}>
                <li><FiUsers aria-hidden='true' /><span>{t('details.capacity', { count: apartment.capacity })}</span></li>
                <li><FiMaximize aria-hidden='true' /><span>{text.size}</span></li>
                {mountainView && <li><img src='/img/icon-mountain.png' alt='' aria-hidden='true' draggable={false} /><span>{t('details.mountainView')}</span></li>}
              </ul>
              <ul className='apartment-summary__features' aria-label={t('details.amenitiesLabel')}>
                {amenities.map(amenity => <li key={amenity}><FiCheck aria-hidden='true' /><span>{amenity}</span></li>)}
              </ul>
              <div className='apartment-summary__reservation'>
                <div className='apartment-promo'>
                  <p className='apartment-promo__was'>
                    <span className='apartment-promo__tag'><LuTag aria-hidden='true' />{`−${DIRECT_DISCOUNT_PERCENT}%`}</span>
                    <s>{formatPrice(originalPrice)}</s>
                  </p>
                  <p className='apartment-summary__price'>
                    <span>{t('details.priceFrom')}</span><strong>{formatPrice(apartment.price)}</strong><span>{t('details.perNight')}</span>
                  </p>
                  <p className='apartment-promo__saving'>{savingParts.length === 2
                    ? <>{savingParts[0]}<strong>{savingAmount}</strong>{savingParts[1]}</>
                    : savingText}</p>
                </div>
                <LangLink to={sohisRoomId ? `/Rezerwacje?id_room=${sohisRoomId}` : '/Rezerwacje'} className='apartment-summary__booking'>{t('details.bookOnline')} <FiArrowRight aria-hidden='true' /></LangLink>
              </div>
            </section>
          </div>
        </div>
        <section className='apartment-overview' aria-labelledby='apartment-overview-heading'>
          <div className='apartment-overview__inner'>
            <header className='apartment-overview__description'>
              <h2 id='apartment-overview-heading'>{t('details.about')}</h2>
              <ApartmentDescription key={apartment.apartmentId} description={text.description} />
            </header>
            <section className='apartment-overview__block' aria-labelledby='sleeping-heading'>
              <h3 id='sleeping-heading'>{t('details.sleeping')}</h3>
              <Room capacity={Number(apartment.capacity)} arrangements={apartment.sleepingArrangements as Arrangement[]} />
            </section>
            <section className='apartment-overview__block' aria-labelledby='amenities-heading'>
              <h3 id='amenities-heading'>{t('details.whatYouFind')}</h3>
              <ApartmentEquipment groups={text.equipment} />
            </section>
          </div>
        </section>
        <div className='apartment-more'>
          <ApartmentLinks heading={t('details.otherApartments')} excludeId={apartment.apartmentId} />
        </div>
        <Footer visible={true}/>
      </div>
    )
}

export default ApartmentDetails
