import type { ImageCredit } from '../types';

export default function PhotoCredit({ credit }: { credit?: ImageCredit }) {
  if (!credit) return null;
  return <small className="photo-credit"><a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">Ảnh: {credit.author || 'Wikimedia Commons'}</a>{' · '}
    {credit.licenseUrl ? <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer">{credit.license}</a> : credit.license}</small>;
}
