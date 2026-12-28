import { useId } from 'react';
import apartmentList from '../../lists/apartmentList.json';
import { LangLink, useI18n } from '../../i18n';
import './apartmentLinks.css';

type Props = {
  heading: string;
  excludeId?: number; // the apartment whose page is being shown
};

// Compact links to the apartments, shown on the guide, trails and apartment pages
const ApartmentLinks = ({ heading, excludeId }: Props) => {
  const { t, apartment: apartmentText } = useI18n();
  const headingId = useId();
  return (
    <section className='apartment-links' aria-labelledby={headingId}>
      <h2 id={headingId}>{heading}</h2>
      <ul>
        {apartmentList.filter(item => item.visible !== false && item.apartmentId !== excludeId).map(item => {
          const text = apartmentText(item.apartmentId);
          return (
            <li key={item.apartmentId}>
              <LangLink to={`/Apartament/${item.apartmentId}`}>
                <img src={item.photo.replace(/\.\w+$/, '-640.webp')} alt='' width={640} height={480} loading='lazy' decoding='async' />
                <strong>{text.title}</strong>
                <span>{t('card.capacity', { count: item.capacity })} · {text.size}</span>
              </LangLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default ApartmentLinks;
