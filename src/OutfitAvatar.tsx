import { useId } from 'react';
import type { Garment } from './model';

type OutfitAvatarProps = { top: Garment; bottom: Garment; shoes: Garment };

const palette: [RegExp, string][] = [
 [/\b(merlot|burgundy)\b/, '#6d253e'], [/\bchocolate\b/, '#59403a'], [/\bbrown\b/, '#805843'],
 [/\bblack\b/, '#29252b'], [/\b(gray|grey)\b/, '#a8a2a3'], [/\bdenim\b|\bblue\b/, '#6a8eac'],
 [/\bturquoise\b/, '#72a9a0'], [/\bgreen\b/, '#738d69'], [/\b(red|rose)\b/, '#bd555b'],
 [/\b(blush|pink)\b/, '#e4b7b9'], [/\b(yellow|butter)\b/, '#ecd89d'], [/\b(taupe|beige)\b/, '#b2a194'],
 [/\b(cream|ivory)\b/, '#f0e5d3'], [/\bwhite\b/, '#f9f8f2'], [/\b(lilac|purple)\b/, '#baacc9']
];
function garmentColor(garment: Garment): string {
 const color = garment.color.toLowerCase();
 return palette.find(([pattern]) => pattern.test(color))?.[1] ?? '#b8a5a0';
}
function description(garment: Garment): string {
 return `${garment.name} ${garment.silhouette} ${garment.texture}`.toLowerCase();
}

export function OutfitAvatar({ top, bottom, shoes }: OutfitAvatarProps) {
 const patternId = useId();
 const skirt = /skirt/.test(description(bottom));
 const longSkirt = skirt && /midi|maxi|long/.test(description(bottom));
 const wideLeg = /wide.leg/.test(description(bottom));
 const boots = /boot/.test(description(shoes));
 const cardigan = /cardigan/.test(description(top));
 const pattern = /floral|argyle|houndstooth/.test(`${top.pattern} ${bottom.pattern}`.toLowerCase());
 const topPatterned = pattern && /floral|argyle|houndstooth/.test(top.pattern.toLowerCase());
 const bottomPatterned = pattern && /floral|argyle|houndstooth/.test(bottom.pattern.toLowerCase());
 const outline = '#684b49';
 return <svg className="avatar-illustration" viewBox="0 0 240 560" role="img" aria-label={`Illustrated outfit: ${top.name}, ${bottom.name}, and ${shoes.name}.`}>
  <defs>
   <pattern id={patternId} width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 7 7 0l7 7-7 7z" fill="#fff" fillOpacity=".32"/><circle cx="7" cy="7" r="1.5" fill="#725e5b" fillOpacity=".45"/></pattern>
  </defs>
  <ellipse cx="120" cy="540" rx="58" ry="8" fill="#e6d3c7"/>
  <path d="M81 63 Q78 24 120 22 Q162 24 159 63 L164 156 Q146 165 120 157 Q94 165 76 156Z" fill="#282126" stroke={outline} strokeWidth="2"/>
  <g fill="#f2c7bb" stroke={outline} strokeWidth="2" strokeLinejoin="round">
   <path d="M91 137 Q83 140 77 156 L61 229 Q58 240 66 242 Q72 242 75 232 L93 178Z"/>
   <path d="M149 137 Q157 140 163 156 L179 229 Q182 240 174 242 Q168 242 165 232 L147 178Z"/>
   <path d="M104 117 L104 135 Q98 140 91 142 L94 211 Q91 227 91 243 L149 243 Q149 227 146 211 L149 142 Q142 140 136 135 L136 117Z"/>
   <path d="M92 235 Q91 270 96 320 L99 396 L100 497 L115 497 L121 335 L126 497 L141 497 L143 396 L148 320 Q151 270 148 235Z"/>
   <path d="M95 493 L115 493 L115 519 Q113 527 91 529 Q84 527 90 521 L98 514Z M125 493 L142 493 L143 514 L151 521 Q157 527 150 529 Q128 527 126 519Z"/>
   <path d="M91 61 Q91 34 120 33 Q149 34 149 61 L148 84 Q146 109 120 121 Q94 109 92 84Z"/>
  </g>
  <path d="M90 62 Q89 29 120 28 Q151 29 150 62 Q135 58 122 42 Q111 55 90 62Z" fill="#282126"/>
  <path d="M88 60 Q84 91 86 135 M152 60 Q156 91 154 135" fill="none" stroke="#282126" strokeWidth="13" strokeLinecap="round"/>
  <path d="M103 75 Q108 71 113 75 M127 75 Q132 71 137 75" fill="none" stroke="#5d403d" strokeWidth="2" strokeLinecap="round"/>
  <circle cx="108" cy="79" r="2.5" fill="#33282a"/><circle cx="132" cy="79" r="2.5" fill="#33282a"/>
  <path d="M115 96 Q120 100 125 96" fill="none" stroke="#ae6b70" strokeWidth="2" strokeLinecap="round"/>
  <path d="M99 143 L104 139 L108 153 Q120 160 132 153 L136 139 L141 143 L143 211 L97 211Z" fill="#d5aea1"/>
  <path d="M94 226 L146 226 L148 265 L123 265 L120 255 L117 265 L92 265Z" fill="#d5aea1"/>
  <g stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
   <path d="M103 136 Q95 137 86 143 L75 163 L85 171 L92 159 L95 188 Q96 204 93 221 L147 221 Q144 204 145 188 L148 159 L155 171 L165 163 L154 143 Q145 137 137 136 Q132 148 120 148 Q108 148 103 136Z" fill={garmentColor(top)}/>
   {topPatterned && <path d="M103 136 Q95 137 86 143 L75 163 L85 171 L92 159 L95 188 Q96 204 93 221 L147 221 Q144 204 145 188 L148 159 L155 171 L165 163 L154 143 Q145 137 137 136 Q132 148 120 148 Q108 148 103 136Z" fill={`url(#${patternId})`} stroke="none"/>}
   {cardigan && <path d="M120 148V220" fill="none" stroke={outline} strokeOpacity=".5"/>}
   {skirt ? <path d={longSkirt ? 'M93 219 L147 219 Q152 260 167 330 L73 330 Q88 260 93 219Z' : 'M93 219 L147 219 Q152 249 158 275 L82 275 Q88 249 93 219Z'} fill={garmentColor(bottom)}/> : <path d={wideLeg ? 'M93 219 L147 219 L154 489 L124 489 L120 292 L116 489 L86 489Z' : 'M93 219 L147 219 L143 489 L125 489 L120 292 L115 489 L97 489Z'} fill={garmentColor(bottom)}/>}
   {bottomPatterned && <path d={skirt ? (longSkirt ? 'M93 219 L147 219 Q152 260 167 330 L73 330 Q88 260 93 219Z' : 'M93 219 L147 219 Q152 249 158 275 L82 275 Q88 249 93 219Z') : 'M93 219 L147 219 L143 489 L125 489 L120 292 L115 489 L97 489Z'} fill={`url(#${patternId})`} stroke="none"/>}
   <path d={boots ? 'M99 406 L115 406 L115 519 Q112 527 90 529 Q84 527 90 521 L98 514Z M126 406 L142 406 L142 514 L151 521 Q157 527 150 529 Q128 527 125 519Z' : 'M98 508 L115 508 L115 519 Q112 527 90 529 Q84 527 90 521 L98 514Z M125 508 L142 508 L142 514 L151 521 Q157 527 150 529 Q128 527 125 519Z'} fill={garmentColor(shoes)}/>
  </g>
 </svg>;
}
