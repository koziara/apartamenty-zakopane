// Every guide and trail photo has a phone-sized "-800.webp" copy next to it
export const photoSrcSet = (photo: string) => `${photo.replace(/\.\w+$/, '-800.webp')} 800w, ${photo} 1200w`;

// phones ask for 60vw instead of 100vw, so very dense screens still pick the small copy
export const photoSizes = (desktop: string) => `(max-width: 760px) 60vw, ${desktop}`;
