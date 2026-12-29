import { useId } from 'react';
import type { AvatarArtwork } from './garmentArtwork';

type Props = { artwork:AvatarArtwork; ballet:boolean; layer:'back'|'front' };

export function AvatarReferenceFootwear({artwork,ballet,layer}:Props) {
 const clip=useId();
 const front=ballet?515:506;
 const crops=ballet?[
  {x:92,viewBox:'20 10 128 255',transform:'rotate(-5 84 145)'},
  {x:118,viewBox:'174 10 128 255',transform:'rotate(5 237 145)'}
 ]:[
  {x:92,viewBox:'20 8 118 250',transform:'rotate(8 78 140)'},
  {x:118,viewBox:'177 3 118 250',transform:'rotate(-8 235 135)'}
 ];
 return <g className={`avatar-footwear-${layer}`}>
  {layer==='front'&&<defs><clipPath id={clip}><rect x="80" y={front} width="80" height={540-front}/></clipPath></defs>}
  <g clipPath={layer==='front'?`url(#${clip})`:undefined}>
   {crops.map(({x,viewBox,transform})=><svg key={x} x={x} y="491" width="30" height="40" viewBox={viewBox} preserveAspectRatio="none" overflow="hidden"><image href={artwork.src} width="320" height="280" transform={transform}/></svg>)}
  </g>
 </g>;
}
