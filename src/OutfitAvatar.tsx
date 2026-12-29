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
 const skinId = `${patternId}-skin`;
 const hairId = `${patternId}-hair`;
 const bottomDetails = `${description(bottom)} ${bottom.notes}`.toLowerCase();
 const skirt = /skirt/.test(bottomDetails);
 const maxiSkirt = skirt && /maxi|floor[\s-]*length/.test(bottomDetails);
 const midiSkirt = skirt && /midi|long/.test(bottomDetails);
 const wideLeg = /wide[\s-]*leg|palazzo/.test(bottomDetails);
 const flared = /flare|flared|boot[\s-]*cut/.test(bottomDetails);
 const slim = /skinny|slim|tapered/.test(bottomDetails);
 const croppedPants = /cropped|ankle[\s-]*length/.test(bottomDetails);
 const shoeDetails = `${description(shoes)} ${shoes.notes}`.toLowerCase();
 const boots = /boot/.test(shoeDetails);
 const bootTop = /ankle/.test(shoeDetails) ? 472 : /below[\s-]*knee/.test(shoeDetails) ? 406 : 382;
 const topDetails = description(top);
 const topMetadata = `${topDetails} ${top.notes}`.toLowerCase();
 const cardigan = /cardigan/.test(topDetails);
 const cropped = /crop/.test(topMetadata);
 const relaxed = /relaxed|oversized|loose/.test(topMetadata);
 const puff = /puff|balloon/.test(topMetadata);
 const sleeveDetails = `${topDetails} ${top.notes}`.toLowerCase();
 const sleeveNotes = top.notes.toLowerCase();
 const shortSleeves = /\b(?:short[\s-]*sleeves?|sleeveless)\b/.test(sleeveNotes) || (!/\blong[\s-]*sleeves?\b/.test(sleeveNotes) && /\b(?:short[\s-]*sleeves?|sleeveless|tank|cami|t[\s-]*shirt|tee)\b/.test(topDetails));
 const longSleeves = !shortSleeves && /\b(?:long[\s-]*sleeves?|sweater|cardigan|knit|balloon|blouse|button[\s-]*down|shirt)\b/.test(sleeveDetails);
 const sleeveLeft = longSleeves ? (puff ? 'Q69 179 60 237 L73 244 L91 179' : 'L60 238 L73 244 L91 179') : (puff ? 'Q69 151 72 169 L84 178 L92 163' : 'L75 163 L85 171 L92 159');
 const sleeveRight = longSleeves ? (puff ? 'L167 244 L180 237 Q171 179 154 143' : 'L167 244 L180 238 L154 143') : (puff ? 'L156 178 L168 169 Q171 151 154 143' : 'L155 171 L165 163 L154 143');
 const waistLeft = relaxed ? 89 : 95;
 const waistRight = relaxed ? 151 : 145;
 const hem = cropped ? 224 : 245;
 const topShape = `M103 136 Q95 137 86 143 ${sleeveLeft} L${waistLeft} 188 L${waistLeft} ${hem} L${waistRight} ${hem} L${waistRight} 188 L149 179 ${sleeveRight} Q145 137 137 136 Q132 148 120 148 Q108 148 103 136Z`;
 const pantsHem = croppedPants ? 466 : 499;
 const pantsShape = wideLeg ? `M93 239 L147 239 L156 ${pantsHem} L123 ${pantsHem} L120 312 L117 ${pantsHem} L84 ${pantsHem}Z` : flared ? `M93 239 L147 239 L143 390 L154 ${pantsHem} L125 ${pantsHem} L120 312 L115 ${pantsHem} L86 ${pantsHem} L97 390Z` : slim ? `M93 239 L147 239 L141 ${pantsHem} L126 ${pantsHem} L120 312 L114 ${pantsHem} L99 ${pantsHem}Z` : `M93 239 L147 239 L147 ${pantsHem} L124 ${pantsHem} L120 312 L116 ${pantsHem} L93 ${pantsHem}Z`;
 const skirtHem = maxiSkirt ? 486 : midiSkirt ? 400 : 295;
 const bottomShape = skirt ? `M93 239 L147 239 Q152 280 165 ${skirtHem} L75 ${skirtHem} Q88 280 93 239Z` : pantsShape;
 const pattern = /floral|argyle|houndstooth/.test(`${top.pattern} ${bottom.pattern}`.toLowerCase());
 const topPatterned = pattern && /floral|argyle|houndstooth/.test(top.pattern.toLowerCase());
 const bottomPatterned = pattern && /floral|argyle|houndstooth/.test(bottom.pattern.toLowerCase());
 const outline = '#684b49';
 return <svg className="avatar-illustration" viewBox="0 0 240 560" role="img" aria-label={`Illustrated outfit: ${top.name}, ${bottom.name}, and ${shoes.name}.`}>
  <defs>
   <pattern id={patternId} width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 7 7 0l7 7-7 7z" fill="#fff" fillOpacity=".32"/><circle cx="7" cy="7" r="1.5" fill="#725e5b" fillOpacity=".45"/></pattern>
   <linearGradient id={skinId} x1="0" x2="1" y1="0" y2=".3"><stop stopColor="#e5aaa1"/><stop offset=".42" stopColor="#f8d7cb"/><stop offset="1" stopColor="#e9b5ab"/></linearGradient>
   <linearGradient id={hairId} x1="0" x2="1" y1="0" y2=".5"><stop stopColor="#211a20"/><stop offset=".48" stopColor="#49323a"/><stop offset="1" stopColor="#211a20"/></linearGradient>
  </defs>
  <ellipse cx="120" cy="540" rx="58" ry="8" fill="#e6d3c7"/>
  <g className="avatar-figure">
  <path d="M79 66 Q72 27 101 19 Q116 8 139 19 Q169 25 162 67 L166 155 Q150 166 133 157 L120 159 L107 157 Q90 166 74 155Z" fill={`url(#${hairId})`} stroke="#3b2930" strokeWidth="2"/>
  <path d="M85 65 Q83 112 81 148 M154 61 Q160 109 159 146" fill="none" stroke="#9b6b70" strokeOpacity=".35" strokeWidth="2"/>
  <g fill={`url(#${skinId})`} stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
   <path d="M91 137 Q83 140 77 156 L60 239 L73 245 L93 178Z"/>
   <path d="M149 137 Q157 140 163 156 L180 239 L167 245 L147 178Z"/>
   <path d="M104 117 L104 135 Q98 140 91 142 L94 231 Q91 247 91 263 L149 263 Q149 247 146 231 L149 142 Q142 140 136 135 L136 117Z"/>
   {skirt && <path className="avatar-legs" d="M92 255 Q91 290 96 340 L99 416 L100 506 L115 506 L120 300 L125 506 L141 506 L143 416 L148 340 Q151 290 148 255Z"/>}
   {!skirt && croppedPants && <path className="avatar-ankles" d="M99 455 L115 455 L115 500 L99 500Z M125 455 L141 455 L141 500 L125 500Z"/>}
   <path className="avatar-feet" d="M97 486 L115 486 L115 519 Q113 527 91 529 Q84 527 90 521 L98 514Z M125 486 L143 486 L143 514 L151 521 Q157 527 150 529 Q128 527 125 519Z"/>
   <path d="M91 61 Q91 34 120 33 Q149 34 149 61 L148 84 Q146 109 120 121 Q94 109 92 84Z"/>
  </g>
  <path d="M89 65 Q84 30 109 25 Q138 18 151 38 Q156 49 151 67 Q135 59 120 43 Q111 57 89 65Z" fill={`url(#${hairId})`}/>
  <path d="M94 51 Q102 30 122 29 M125 30 Q143 34 148 51" fill="none" stroke="#ad7a78" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round"/>
  <path d="M88 60 Q84 98 85 143 M152 60 Q156 98 155 143" fill="none" stroke="#30242b" strokeWidth="12" strokeLinecap="round"/>
  <path d="M96 72 Q104 66 113 70 M127 70 Q136 66 144 72" fill="none" stroke="#52343a" strokeWidth="2.4" strokeLinecap="round"/>
  <g className="avatar-eyes"><path d="M97 79 Q105 71 114 78 Q109 87 101 84Z M126 78 Q135 71 143 79 L139 84 Q131 87 126 78Z" fill="#fffaf7" stroke="#684b49" strokeWidth="1"/><ellipse cx="106" cy="79" rx="3.4" ry="4.3" fill="#5a3b35"/><ellipse cx="134" cy="79" rx="3.4" ry="4.3" fill="#5a3b35"/><circle cx="107" cy="77.5" r="1.1" fill="white"/><circle cx="135" cy="77.5" r="1.1" fill="white"/><path d="M97 78 Q105 71 114 77 M126 77 Q135 71 143 78" fill="none" stroke="#3d2930" strokeWidth="2" strokeLinecap="round"/></g>
  <path d="M118 83 Q116 90 120 90" fill="none" stroke="#ca928b" strokeWidth="1.2" strokeLinecap="round"/>
  <ellipse cx="100" cy="91" rx="6" ry="3" fill="#d8848a" fillOpacity=".25"/><ellipse cx="140" cy="91" rx="6" ry="3" fill="#d8848a" fillOpacity=".25"/>
  <path d="M111 98 Q120 103 129 98 Q125 108 120 108 Q115 108 111 98Z" fill="#b75d68"/><path d="M114 99 Q120 101 126 99" fill="none" stroke="#fff0e9" strokeWidth="1.6" strokeLinecap="round"/>
  <path d="M99 143 L104 139 L108 153 Q120 160 132 153 L136 139 L141 143 L143 231 L97 231Z" fill="#d5aea1"/>
  <g stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
   <path className="avatar-top" d={topShape} fill={garmentColor(top)}/>
   {topPatterned && <path d={topShape} fill={`url(#${patternId})`} stroke="none"/>}
   {/teddy bear/.test(`${topDetails} ${top.notes}`.toLowerCase()) && <g className="avatar-teddy" fill="#d5b18c" stroke="#684b49" strokeWidth=".8"><circle cx="115" cy="164" r="2.5"/><circle cx="125" cy="164" r="2.5"/><circle cx="120" cy="169" r="6"/><ellipse cx="120" cy="177" rx="5" ry="5"/><circle cx="118" cy="168" r=".6" fill="#47302e"/><circle cx="122" cy="168" r=".6" fill="#47302e"/></g>}
   {cardigan && <path d={`M120 148V${hem}`} fill="none" stroke={outline} strokeOpacity=".5"/>}
   {/wrap/.test(topDetails) && <path d={`M104 145 Q119 171 143 182 M136 145 Q123 172 97 187`} fill="none" stroke={outline} strokeOpacity=".5"/>}
   {/collar/.test(topDetails) && <path d="M103 137 L110 156 L120 148 L130 156 L137 137" fill="none" stroke={outline} strokeOpacity=".55"/>}
   <path className="avatar-shoes" d={boots ? `M99 ${bootTop} L115 ${bootTop} L115 519 Q112 527 90 529 Q84 527 90 521 L98 514Z M125 ${bootTop} L142 ${bootTop} L142 514 L151 521 Q157 527 150 529 Q128 527 125 519Z` : 'M98 496 L115 496 L115 519 Q112 527 90 529 Q84 527 90 521 L98 514Z M125 496 L143 496 L143 514 L151 521 Q157 527 150 529 Q128 527 125 519Z'} fill={garmentColor(shoes)}/>
   <path className="avatar-bottom" d={bottomShape} fill={garmentColor(bottom)}/>
   {bottomPatterned && <path className="avatar-bottom-pattern" d={bottomShape} fill={`url(#${patternId})`} stroke="none"/>}
   <g className="avatar-hands" fill={`url(#${skinId})`}>
    <path d="M60 238 Q56 244 55 252 Q54 259 57 260 Q60 261 61 257 Q60 264 64 264 Q67 264 68 258 Q68 263 71 262 Q74 261 74 255 L73 244Z"/>
    <path d="M180 238 Q184 244 185 252 Q186 259 183 260 Q180 261 179 257 Q180 264 176 264 Q173 264 172 258 Q172 263 169 262 Q166 261 166 255 L167 244Z"/>
   </g>
  </g>
  </g>
 </svg>;
}
