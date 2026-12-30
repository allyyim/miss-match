import { useId, useState, type ReactNode} from 'react';
import type { Garment } from './model';
import type { AvatarArtwork } from './garmentArtwork';
import fits from './photoFits.json';

const calibrated: Record<string, {src: string; category: string}> = fits;
// Alice's artwork is drawn on the doll canvas, so it needs no per-image calibration.
const fitFor = (item: Garment) => item.image.startsWith('/images/wardrobe/alice/') ? {src: item.image, category: item.category} : calibrated[item.image];
export function photoFitArtwork(item: Garment): AvatarArtwork {
 const fit = fitFor(item);
 if (fit?.category === item.category) return {src: fit.src, x: 0, y: 0, width: 240, height: 560};
 const placement = item.category === 'top' ? {x: 59, y: 135, width: 122, height: 116}
  : item.category === 'bottom' ? {x: 86, y: 237, width: 68, height: /skirt|skort|shorts|dress/i.test(`${item.name} ${item.silhouette}`) ? 96 : 273}
  : {x: 86, y: 495, width: 68, height: 37};
 return {src: item.image, ...placement};
}
export function hasPhotoFit(item: Garment): boolean { return fitFor(item)?.category === item.category; }

export function FittedPhoto({item, onError, standIn}: {item: Garment; onError?: (item: Garment) => void; standIn?: ReactNode}) {
 const artwork = photoFitArtwork(item);
 const [failed, setFailed] = useState<string>();
 const [loaded, setLoaded] = useState<string>();
 const [retry, setRetry] = useState({src: '', count: 0});
 const attempt = retry.src === artwork.src ? retry.count : 0;
 const collar = useId().replace(/:/g, '');
 if (!artwork.src || failed === artwork.src) return <g role="img" aria-label={`${item.name}: photo unavailable`}><title>{item.name}: photo unavailable</title>{standIn}</g>;
 // Flat-lay uploads show the inside back collar and its label; on a body they sit behind the neck.
 const hideCollar = item.category === 'top' && !hasPhotoFit(item);
 const photo = <image className={`avatar-photo-${item.category}`} href={attempt ? `${artwork.src}?retry=${attempt}` : artwork.src} onLoad={() => setLoaded(artwork.src)} x={artwork.x} y={artwork.y} width={artwork.width} height={artwork.height} preserveAspectRatio="none" mask={hideCollar ? `url(#${collar})` : undefined} onError={() => { if (artwork.src!.startsWith('/') && attempt < 2) setRetry({src: artwork.src!, count: attempt + 1}); else { setFailed(artwork.src); onError?.(item); } }}><title>{item.name} — {hasPhotoFit(item) ? 'fitted garment photograph' : 'uncalibrated photo placement'}</title></image>;
 if (!hideCollar) return standIn && loaded !== artwork.src ? <>{standIn}{photo}</> : photo;
 return <><mask id={collar} maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="560"><rect width="240" height="560" fill="#fff"/><ellipse className="avatar-collar-opening" cx={artwork.x + artwork.width / 2} cy={artwork.y} rx={artwork.width * .11} ry={artwork.height * .1} fill="#000"/></mask>{photo}</>;
}
