import type { ImgHTMLAttributes } from 'react';

export default function TravelImage({ src, alt, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return <img {...props} src={src || '/images/fallback.svg'} alt={alt || ''} loading={props.loading || 'lazy'} decoding="async" referrerPolicy="no-referrer"
    onError={(event) => {
      const image = event.currentTarget;
      if (image.getAttribute('src') !== '/images/fallback.svg') image.src = '/images/fallback.svg';
    }} />;
}
