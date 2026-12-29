import { useState } from 'react';
import type { Garment } from './model';
import type { AvatarArtwork } from './garmentArtwork';
import fits from './photoFits.json';

const calibrated: Record<string, {src: string; category: string}> = fits;
export function photoFitArtwork(item: Garment): AvatarArtwork {
 const fit = calibrated[item.image];
 if (fit?.category === item.category) return {src: fit.src, x: 0, y: 0, width: 240, height: 560};
 const placement = item.category === 'top' ? {x: 59, y: 135, width: 122, height: 116}
  : item.category === 'bottom' ? {x: 86, y: 237, width: 68, height: /skirt|shorts|dress/i.test(`${item.name} ${item.silhouette}`) ? 96 : 273}
  : {x: 86, y: 495, width: 68, height: 37};
 return {src: item.image, ...placement};
}
export function hasPhotoFit(item: Garment): boolean { return calibrated[item.image]?.category === item.category; }

export function FittedPhoto({item, onError}: {item: Garment; onError?: (item: Garment) => void}) {
 const artwork = photoFitArtwork(item);
 const [failed, setFailed] = useState<string>();
 if (!artwork.src || failed === artwork.src) return <g role="img" aria-label={`${item.name}: photo unavailable`}><title>{item.name}: photo unavailable</title></g>;
 return <image className={`avatar-photo-${item.category}`} href={artwork.src} x={artwork.x} y={artwork.y} width={artwork.width} height={artwork.height} preserveAspectRatio="none" onError={() => { setFailed(artwork.src); onError?.(item); }}><title>{item.name} — {hasPhotoFit(item) ? 'fitted garment photograph' : 'uncalibrated photo placement'}</title></image>;
}
