import { useId, type ReactNode } from 'react';
import { demoWardrobe, type Garment } from './model';
import { avatarArtwork, avatarCuff } from './garmentArtwork';
import { AvatarReferenceFootwear } from './AvatarReferenceFootwear';
import { FittedPhoto, hasPhotoFit, photoFitArtwork } from './photoFit';

type OutfitAvatarProps = { top: Garment; bottom: Garment; shoes: Garment; photographic?: boolean; onPhotoError?: (item: Garment) => void; persona?: 'petite' | 'alice' };

const palette: [RegExp, string][] = [
 [/\b(merlot|burgundy)\b/, '#6d253e'], [/\bcrimson\b/, '#a9112f'], [/\bmocha\b/, '#71584e'], [/\bchocolate\b/, '#59403a'], [/\bcacao\b/, '#5d4236'], [/\bbrown\b/, '#805843'], [/\bbaby blue\b/, '#c3dcea'],
 [/\b(poolside|aqua)\b/, '#c3dedd'], [/\bblack\b/, '#29252b'], [/\bnavy\b/, '#3b405d'], [/\b(gray|grey)\b/, '#a49fa0'], [/\bdenim\b|\bblue\b/, '#6a8eac'],
 [/\bturquoise\b/, '#72a9a0'], [/\bgreen\b/, '#738d69'], [/\b(red|rose)\b/, '#bd555b'],
 [/\bpale pink\b/, '#f5e4e0'], [/\b(blush|pink)\b/, '#e4b7b9'], [/\boatmeal\b/, '#e7ded0'], [/\blemonade\b/, '#f2edaa'], [/\b(yellow|butter)\b/, '#ecd89d'], [/\b(taupe|beige)\b/, '#b2a194'],
 [/\bmagnolia\b/, '#f3e8e2'], [/\b(cream|ivory)\b/, '#f0e5d3'], [/\bwhite\b/, '#f9f8f2'], [/\bplum\b/, '#4e262c'], [/\b(lilac|purple)\b/, '#baacc9']
];
function garmentColor(garment: Garment): string {
 const color = garment.color.toLowerCase();
 return palette.find(([pattern]) => pattern.test(color))?.[1] ?? '#b8a5a0';
}
function description(garment: Garment): string {
 return `${garment.name} ${garment.silhouette} ${garment.texture}`.toLowerCase();
}

export function OutfitAvatar({ top, bottom, shoes, photographic = false, onPhotoError, persona }: OutfitAvatarProps) {
 // Alice: tan olive skin, bigger eyes and a cool bronde wavy bob on the same body.
 const alice = persona === 'alice'; const alison = persona === 'petite';
 const skin = alice ? '#c4946c' : '#f0c4b8', nude = alice ? '#b58560' : '#d5aea1';
 const patternId = useId();
 const skinId = `${patternId}-skin`;
 const hairId = `${patternId}-hair`;
  const topClipId = `${patternId}-top-clip`;
 const topPatternClipId = `${patternId}-top-pattern-clip`;
 const artwork = photographic ? photoFitArtwork : avatarArtwork;
 const topArtwork=artwork(top),bottomArtwork=artwork(bottom),shoeArtwork=artwork(shoes);
 const shoeClipId = `${patternId}-photo-shoe-front`;
 const bootClipId = `${patternId}-boot-hem`;
 const bottomDetails = `${description(bottom)} ${bottom.notes}`.toLowerCase();
 const skirt = /skirt|skort|dress/.test(bottomDetails);
 const lowRise = /low[\s-]*rise/.test(bottomDetails);
 const sheerSkirt=skirt && /sheer|chiffon|tulle/.test(bottomDetails);
 const denimBottom = /denim|\bjeans?\b/.test(bottomDetails);
 const referenceDenimSkirt = !!bottomArtwork && bottom.id==='medium-denim-a-line-mini-skirt';
  const shorts = !skirt && /\bshorts\b/.test(bottomDetails);
 const skirtLength=/\b(?:mini|micro|midi|maxi)\b|floor[\s-]*length/.test(bottom.silhouette.toLowerCase())?bottom.silhouette.toLowerCase():bottomDetails;
 const maxiSkirt = skirt && /maxi|floor[\s-]*length/.test(skirtLength);
 const midiSkirt = skirt && /midi|long/.test(skirtLength);
 const wideLeg = /wide[\s-]*leg|palazzo/.test(bottomDetails);
 const flared = /flare|flared|boot[\s-]*cut/.test(bottomDetails);
 const slim = /skinny|slim|tapered/.test(bottomDetails);
 const croppedPants = /cropped|ankle[\s-]*length/.test(bottomDetails);
 const shoeDetails = `${description(shoes)} ${shoes.notes}`.toLowerCase();
 const boots = /boot/.test(shoeDetails);
 const fittedReferenceShoes=!!shoeArtwork&&(photographic ? !boots : ['black-loafers','nine-west-flats','black-patent-flats'].includes(shoes.id));
 const balletReference=['nine-west-flats','black-patent-flats'].includes(shoes.id);
 const leftFoot=balletReference?'L99 506 L98 514 Q104 521 115 516 L115 506':'L99 506 L98 509 Q106 514 115 509 L115 506';
 const rightFoot=balletReference?'L125 506 L125 516 Q136 521 142 514 L141 506':'L125 506 L125 509 Q134 514 142 509 L141 506';
 // Photographed boots cover the ankle, so the legs end inside the shaft to keep skin out of its notches.
 const ankleY = photographic && boots && shoeArtwork ? 470 : 506;
 // Slim legs: thighs taper to the knee, swell into a small rounded calf, then narrow to the ankle.
 const boot = ankleY === 470;
 const leftOuter = `C94 372 101 386 101 405 C101 418 97 421 97.5 436 ${boot?'C98 452 101 462 101.5 470':'C98 455 103.5 466 103.5 484 C103.5 495 99 498 99 506'}`;
 const leftInner = `${boot?'C115.5 455 117 447 117 434':'C115 498 111.5 495 111.5 484 C111.5 466 117 455 117 434'} C117 420 115.5 418 115.5 405 C115.5 386 118 368 118 340`;
 const rightInner = `C122 368 124.5 386 124.5 405 C124.5 418 123 420 123 434 ${boot?'C123 447 124.5 455 126 470':'C123 455 128.5 466 128.5 484 C128.5 495 125 498 125 506'}`;
 const rightOuter = `${boot?'C139 462 142 452 142.5 436':'C141 498 136.5 495 136.5 484 C136.5 466 142 455 142.5 436'} C143 421 139 418 139 405 C139 386 146 372 147 340`;
 const legShape=`M92 255 Q83 284 93 340 ${leftOuter} ${fittedReferenceShoes?leftFoot:shoeArtwork?(boot?'L114 470':'L115 506'):'L98 514 Q84 521 90 529 Q112 527 115 519 L115 506'} ${leftInner} L118 255Z M122 255 L122 340 ${rightInner} ${fittedReferenceShoes?rightFoot:shoeArtwork?(boot?'L138.5 470':'L141 506'):'L125 519 Q128 527 150 529 Q156 521 142 514 L141 506'} ${rightOuter} Q157 284 148 255Z`;
 const ankles = (leftEnd: string, rightEnd: string) => `M100 455 C101.5 468 103.5 474 103.5 484 C103.5 495 99 498 99 506 ${leftEnd} C115 498 111.5 495 111.5 484 C111.5 474 114.5 466 116 455Z M124 455 C125.5 466 128.5 474 128.5 484 C128.5 495 125 498 125 506 ${rightEnd} C141 498 136.5 495 136.5 484 C136.5 474 138.5 468 140 455Z`;
 const bootTop = /ankle/.test(shoeDetails) ? 472 : /below[\s-]*knee/.test(shoeDetails) ? 406 : 382;
 const topDetails = description(top);
 const topMetadata = `${topDetails} ${top.notes}`.toLowerCase();
 const cardigan = /cardigan/.test(topDetails);
 const buttonFront = cardigan || /button[\s-]*(?:down|front|placket)/.test(topMetadata);
 const collared = top.neckline ? top.neckline === 'collared' : /collar|button[\s-]*down/.test(topMetadata);
 const boatneck = top.neckline ? top.neckline === 'boatneck' : /boat[\s-]*neck/.test(topMetadata);
 const ruffled = /ruffle/.test(topMetadata);
 const vNeck = top.neckline ? top.neckline === 'v-neck' : /v[\s-]*neck/.test(topMetadata);
 const squareNeck = top.neckline ? top.neckline === 'square' : /square[\s-]*neck/.test(topMetadata);
 const tieBow = /\btie bow\b/.test(topMetadata);
  const waistBow=tieBow && /waist|hip/.test(top.notes.toLowerCase());
 const cropped = /crop/.test(topMetadata);
 const relaxed = /relaxed|oversized|loose|blouson/.test(topMetadata);
 const puff = /puff|balloon|blouson/.test(topMetadata);
 const sleeveDetails = `${topDetails} ${top.notes}`.toLowerCase();
 const sleeveNotes = top.notes.toLowerCase();
 const sleeveless = top.sleeveLength ? top.sleeveLength === 'sleeveless' : /\bsleeveless\b|\btank\b|\bcami(?:sole)?\b/.test(sleeveDetails) && !/\blong[\s-]*sleeves?\b/.test(sleeveNotes);
 const shortSleeves = /\b(?:(?:short|elbow)[\s-]*sleeves?|sleeveless)\b/.test(sleeveNotes) || (!/\blong[\s-]*sleeves?\b/.test(sleeveNotes) && /\b(?:short[\s-]*sleeves?|sleeveless|tank|cami|t[\s-]*shirt|tee)\b/.test(topDetails));
 // A fitted sample photo has fixed sleeves, so saved metadata cannot hide the arms beneath a shorter one.
 const fittedSleeve = photographic && hasPhotoFit(top) ? demoWardrobe().find(g => g.id === top.id)?.sleeveLength : undefined;
 const longSleeves = fittedSleeve ? fittedSleeve === 'long' : top.sleeveLength ? top.sleeveLength === 'long' : !shortSleeves && /\b(?:long[\s-]*sleeves?|sweater|cardigan|knit|balloon|blouse|button[\s-]*down|shirt)\b/.test(sleeveDetails);
 const cuff=topArtwork&&longSleeves?(photographic ? {outerX:60,outerY:238,innerX:73,innerY:244,x:66.5,y:241,rotation:0,transform:undefined} : avatarCuff(top,topArtwork)):undefined;
 const armsUnderSleeves=photographic&&!!topArtwork&&longSleeves;
 const armOuter=cuff?`${cuff.outerX} ${cuff.outerY}`:'60 239',armInner=cuff?`${cuff.innerX} ${cuff.innerY}`:'73 245';
 // Slim, toned arm: softly rounded upper arm, narrow elbow and wrist.
 const forearm='C70.5 208 65 226 62 239 L71.5 243.5 C73.5 231 78 214 80 200';
 const armShape=longSleeves?`M91 142 Q83 145 79 158 L${armOuter} L${armInner} L95 174Z`:sleeveless?`M91 142 C82.5 143 76.5 149 75 159 C73.5 171 73 183 73.5 195 ${forearm} C81.5 189 87.5 182 95 173Z`:puff?`M72 169 C72 178 72.5 187 73.5 195 ${forearm} C81 192 83.5 184 85 178Z`:`M74 163 C72.5 174 72.5 185 73.5 195 ${forearm} C81.5 190 84.5 181 86 171Z`;
 const wristUp='C65 226 70.5 208 73.5 195';
 const innerDown='C78 214 73.5 231 71.5 243.5';
 const armContour=longSleeves?`M${armOuter} L79 158 Q83 145 91 142 L95 174 L${armInner}`:sleeveless?`M62 239 ${wristUp} C73 183 73.5 171 75 159 C76.5 149 82.5 143 91 142 M95 173 C87.5 182 81.5 189 80 200 ${innerDown}`:puff?`M62 239 ${wristUp} C72.5 187 72 178 72 169 L85 178 C83.5 184 81 192 80 200 ${innerDown}`:`M62 239 ${wristUp} C72.5 185 72.5 174 74 163 L86 171 C84.5 181 81.5 190 80 200 ${innerDown}`;
 const sleeveLeft = sleeveless ? 'Q90 159 95 174' : longSleeves ? (puff ? 'Q69 179 60 237 L73 244 L91 179' : 'L60 238 L73 244 L91 179') : (puff ? 'Q69 151 72 169 L84 178 L92 163' : 'L75 163 L85 171 L92 159');
 const sleeveRight = sleeveless ? 'L145 174 Q150 159 154 143' : longSleeves ? (puff ? 'L167 244 L180 237 Q171 179 154 143' : 'L167 244 L180 238 L154 143') : (puff ? 'L156 178 L168 169 Q171 151 154 143' : 'L155 171 L165 163 L154 143');
 const waistLeft = relaxed ? 89 : 95;
 const waistRight = relaxed ? 151 : 145;
 const hem = cropped ? 224 : /hip[\s-]*hugging|hip[\s-]*length/.test(topMetadata) ? 252 : 245;
  const camisoleShape=`M104 151 L108 153 L110 166 Q120 172 130 166 L132 153 L136 151 L139 ${hem-4} L101 ${hem-4}Z`;
 const topShape = `M103 136 Q95 137 86 143 ${sleeveLeft} L${waistLeft} 188 Q${waistLeft - 1} 207 ${waistLeft - 3} ${hem} L${waistRight + 3} ${hem} Q${waistRight + 1} 207 ${waistRight} 188 L149 179 ${sleeveRight} Q145 137 137 136 ${squareNeck?'L137 157 L103 157 L103 136':vNeck?'L120 173 L103 136':collared?'L120 153 L103 136':boatneck?'Q120 143 103 136':'Q132 148 120 148 Q108 148 103 136'}Z`;
 const pantsHem = shorts ? 330 : croppedPants ? 466 : 499;
 const pantsShape = shorts ? 'M94 239 Q120 234 146 239 Q153 251 152 275 L150 350 L125 350 L125 341 Q125 333 120 333 Q115 333 115 341 L115 350 L90 350 L88 275 Q87 251 94 239Z' : wideLeg ? `M94 239 Q120 234 146 239 Q153 251 152 275 L156 ${pantsHem} L123 ${pantsHem} L123 342 Q123 333 120 333 Q117 333 117 342 L117 ${pantsHem} L84 ${pantsHem} L88 275 Q87 251 94 239Z` : flared ? `M94 239 Q120 234 146 239 Q153 251 152 275 Q149 335 143 378 L143 390 L154 ${pantsHem} L125 ${pantsHem} L127 390 L124 342 Q124 333 120 333 Q116 333 116 342 L113 390 L115 ${pantsHem} L86 ${pantsHem} L97 390 Q91 335 88 275 Q87 251 94 239Z` : slim ? `M94 239 Q120 234 146 239 Q153 251 152 275 Q149 335 143 390 L141 ${pantsHem} L126 ${pantsHem} L127 369 Q126 339 120 333 Q114 339 113 369 L114 ${pantsHem} L99 ${pantsHem} L97 390 Q91 335 88 275 Q87 251 94 239Z` : `M94 239 Q120 234 146 239 Q153 251 152 275 L147 ${pantsHem} L122 ${pantsHem} L121 342 Q121 333 120 333 Q119 333 119 342 L118 ${pantsHem} L93 ${pantsHem} L88 275 Q87 251 94 239Z`;
 const skirtHem = maxiSkirt ? 486 : midiSkirt ? 400 : 310;
 const bottomShape = skirt ? `M94 239 Q120 234 146 239 Q152 280 165 ${skirtHem} L75 ${skirtHem} Q88 280 94 239Z` : pantsShape;
 const pattern = /floral|argyle|houndstooth/.test(`${top.pattern} ${bottom.pattern}`.toLowerCase());
 const topPatterned = pattern && /floral|argyle|houndstooth/.test(top.pattern.toLowerCase());
 const bottomPatterned = pattern && /floral|argyle|houndstooth/.test(bottom.pattern.toLowerCase());
 const patternFill = (value:string) => `url(#${patternId}-${/floral/i.test(value)?'floral':/houndstooth/i.test(value)?'houndstooth':'argyle'})`;
 const maryJanes = /mary[\s-]*janes?/.test(shoeDetails);
 const sneakers = /sneaker|trainer|tennis/.test(shoeDetails);
 const loafers = /loafer/.test(shoeDetails);
 // A tucked top may not spill past the waistband; sleeves outside the torso stay whole.
 const waistY = !photographic || !bottomArtwork ? undefined : /pine-houndstooth/.test(bottom.image) ? 230 : /micro-skort|flared/.test(bottom.image) ? 250 : 239;
 const outline = '#684b49';
 // Trouser legs sit wider apart than the paired shoes, so each shoe steps out to meet its hem.
 const underHems = (feet: ReactNode) => !photographic || skirt || shorts ? feet : [-5, 5].map(shift => <g key={shift} className="avatar-stance" transform={`translate(${shift} 0)`}><g clipPath={`url(#${patternId}-${shift < 0 ? 'left' : 'right'}-foot)`}>{feet}</g></g>);
 return <svg className="avatar-illustration" data-photographic={photographic} viewBox="0 0 240 560" role="img" aria-label={`${photographic ? 'Photographic' : 'Illustrated'} outfit: ${top.name}, ${bottom.name}, and ${shoes.name}.`}>
  <defs>
   {armsUnderSleeves&&<mask id={`${patternId}-sleeve-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="560" style={{maskType:'alpha'}}><FittedPhoto item={top}/></mask>}
   <clipPath id={shoeClipId}><rect x="80" y={balletReference?515:506} width="80" height="34"/></clipPath>
   <clipPath id={bootClipId}><rect x="70" y={photographic?508:pantsHem} width="100" height="60"/></clipPath>
   <clipPath id={`${patternId}-left-foot`}><rect width="120" height="560"/></clipPath>
   <clipPath id={`${patternId}-right-foot`}><rect x="120" width="120" height="560"/></clipPath>
   <clipPath id={topClipId}><path d={topShape}/></clipPath>
   <clipPath id={topPatternClipId}><path d={`M96 143 L144 143 L148 ${hem} L92 ${hem}Z`}/></clipPath>
   <pattern id={`${patternId}-rib`} width="2.4" height="5" patternUnits="userSpaceOnUse"><path d="M.5 0v5" stroke="#352723" strokeOpacity=".23" strokeWidth=".5"/><path d="M1.3 0v5" stroke="#dfc2a8" strokeOpacity=".2" strokeWidth=".35"/></pattern>
   <pattern id={`${patternId}-denim`} width="6" height="6" patternUnits="userSpaceOnUse"><path d="M-2 2 2-2M0 6 6 0M4 8 8 4" fill="none" stroke="#e8eff3" strokeOpacity=".23" strokeWidth=".7"/><path d="M-2 4 4-2M0 8 8 0" fill="none" stroke="#294d67" strokeOpacity=".17" strokeWidth=".4"/></pattern>
   <pattern id={`${patternId}-argyle`} width="40" height="44" patternUnits="userSpaceOnUse"><path d="M0 11 10 0 20 11 10 22Z M20 33 30 22 40 33 30 44Z" fill="#d9bc8c"/><path d="M20 11 30 0 40 11 30 22Z M0 33 10 22 20 33 10 44Z" fill="#9c1f2b"/><path d="M-10 0 30 44M10 0 50 44M-10 44 30 0M10 44 50 0" stroke="#8fc0d2" strokeWidth=".8" strokeDasharray="2 1.3" fill="none"/></pattern>
      <pattern id={`${patternId}-floral`} width="18" height="22" patternUnits="userSpaceOnUse"><path d="m8 10 2 8m-1-3q-6-4-5 0 3 3 5 0m0-2q6-5 5-1-2 3-5 1" fill="#667658" stroke="#667658" strokeWidth=".6"/><g fill="#f2d4d8"><ellipse cx="9" cy="7" rx="2" ry="3"/><ellipse cx="9" cy="11" rx="2" ry="3"/><ellipse cx="7" cy="9" rx="3" ry="2"/><ellipse cx="11" cy="9" rx="3" ry="2"/></g><circle cx="9" cy="9" r="1.2" fill="#e6c77e"/></pattern>
      <pattern id={`${patternId}-houndstooth`} width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0h3v2h2V0h2v3L5 5v2H3V5H0l2-2H0ZM5 5h3v2h2v3H8V8H5L3 10H1l4-4Z" fill="#f1e7db"/></pattern>
   <linearGradient id={skinId} x1="0" x2="1" y1="0" y2=".3"><stop stopColor={alice?'#b3835c':'#e5aaa1'}/><stop offset=".42" stopColor={alice?'#d3a67e':'#f8d7cb'}/><stop offset="1" stopColor={alice?'#bb8b64':'#e9b5ab'}/></linearGradient>
   <linearGradient id={hairId} gradientUnits="userSpaceOnUse" x1="71" x2="169" y1="0" y2="0"><stop stopColor={alice?'#76685a':alison?'#1b0e0a':'#1c0c07'}/><stop offset=".48" stopColor={alice?'#c2b29a':alison?'#392018':'#3a1c10'}/><stop offset="1" stopColor={alice?'#76685a':alison?'#1b0e0a':'#1c0c07'}/></linearGradient>
  </defs>
  <ellipse className="avatar-ground-shadow" cx="120" cy={photographic?531:526} rx="43" ry="2" fill="#ddc7ba"/>
  <g className="avatar-figure" transform={persona==='petite'?'translate(120 531) scale(.97 .93) translate(-120 -531)':alice?'translate(120 531) scale(1.01 1.028) translate(-120 -531)':undefined}>
  {alice ? <g className="avatar-bob"><path d="M79 66 Q72 27 101 19 Q116 8 139 19 Q169 25 162 67 C162 80 171 85 169 97 C167 108 161 112 164 123 C167 132 174 135 167 143 C159 152 146 152 137 145 L103 145 C94 152 81 152 73 143 C66 135 73 132 76 123 C79 112 73 108 71 97 C69 85 79 80 79 66Z" fill={`url(#${hairId})`} stroke="#5d5044" strokeWidth="1.5"/><path d="M84 66 C87 80 77 90 81 103 C86 115 75 125 80 139 M157 62 C154 78 164 88 159 101 C154 114 165 125 160 139" fill="none" stroke="#e2d7c4" strokeOpacity=".65" strokeWidth="2"/><path d="M89 62 C92 78 83 89 88 102 C93 115 84 126 90 140 M151 62 C148 78 157 89 152 102 C147 115 156 126 150 140" fill="none" stroke="#6f6254" strokeWidth="8" strokeLinecap="round"/></g> : <><path d="M79 66 Q72 27 101 19 Q116 8 139 19 Q169 25 162 67 C165 96 170 121 168.5 146 C166.5 170 148 186 120 186 C92 186 73.5 170 71.5 146 C69.5 121 75 96 79 66Z" fill={`url(#${hairId})`} stroke="#2a140b" strokeWidth="2"/>
  <path d="M85 65 Q83 112 81 148 M154 61 Q160 109 159 146" fill="none" stroke="#7a4a2e" strokeOpacity=".35" strokeWidth="2"/>
  <path d="M88 60 Q84 98 85 143 M152 60 Q156 98 155 143" fill="none" stroke="#220f08" strokeWidth="12" strokeLinecap="round"/></>}
  {fittedReferenceShoes&&shoeArtwork&&underHems(photographic ? <g className="avatar-photo-footwear-back"><FittedPhoto item={shoes} onError={onPhotoError}/></g> : <AvatarReferenceFootwear artwork={shoeArtwork} ballet={balletReference} layer="back"/>)}
  <g fill={`url(#${skinId})`} stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
   {(!longSleeves || (topArtwork && /sheer|chiffon/.test(topMetadata))) && <g className="avatar-exposed-arms" fill={skin} mask={armsUnderSleeves?`url(#${patternId}-sleeve-mask)`:undefined}>{[false,true].map(mirrored=><g key={String(mirrored)} transform={mirrored?'translate(240 0) scale(-1 1)':undefined}><path stroke="none" d={armShape}/>{!armsUnderSleeves&&<path className="avatar-arm-contour" fill="none" strokeWidth=".85" d={armContour}/>}</g>)}</g>}
   <path className="avatar-body" stroke="none" d="M110 117 L110 134 Q110 140 103 145 L107 179 Q120 184 133 179 L137 145 Q130 140 130 134 L130 117Z"/>
   {topArtwork && <path className="avatar-reference-torso" stroke="none" d="M110 128 L110 133 Q110 140 102 142.5 Q94 143.5 86 147 L91 179 C94 193 98.5 203 98.5 215 C98.5 229 94.5 241 93 254 L147 254 C145.5 241 141.5 229 141.5 215 C141.5 203 146 193 149 179 L154 147 Q146 143.5 138 142.5 Q130 140 130 133 L130 128Z"/>}
   <path className="avatar-neck-contour" fill="none" d="M110 119 L110 133 Q110 140 102 142.5 Q96 143.5 91 144 M130 119 L130 133 Q130 140 138 142.5 Q144 143.5 149 144"/>
   {photographic && !(cropped && topArtwork) && <path className="avatar-modesty-bodice" fill={nude} stroke="none" d="M101 176 Q120 182 139 176 L145 254 H95Z"/>}
   {(skirt || shorts) && <path className="avatar-modesty-shorts" fill={photographic?'#68534f':garmentColor(bottom)} stroke="none" d={`${lowRise?'M93 250 Q120 247 147 250':'M94 239 Q120 234 146 239'} Q159 268 149 306 H122 L120 295 L118 306 H91 Q81 268 ${lowRise?'93 250':'94 239'}Z`}/>}
   {lowRise && (!topArtwork || skirt || shorts) && <path className="avatar-low-rise-midriff" d="M96 238 Q120 242 144 238 L142 252 Q120 256 98 252Z"/>}
   {cropped && !topArtwork && <path className="avatar-midriff" d={`M99 ${hem-1} Q120 ${hem+2} 141 ${hem-1} L144 242 Q120 247 96 242Z`}/>}
   {(skirt || shorts) && <path className="avatar-legs" d={legShape}/>}
   {!skirt && !shorts && fittedReferenceShoes && underHems(<path className="avatar-foot-connection" d={ankles(leftFoot, rightFoot)}/>)}
   {!skirt && !shorts && croppedPants && !fittedReferenceShoes && <path className="avatar-ankles" d={shoeArtwork?ankles('L115 506', 'L141 506'):ankles('L98 514 Q84 521 90 529 Q112 527 115 519 L115 506', 'L125 519 Q128 527 150 529 Q156 521 142 514 L141 506')}/>}
   <path d="M91 61 Q91 34 120 33 Q149 34 149 61 L149 80 C149 105 135 120 120 120 C105 120 91 105 91 80Z"/>
  </g>
  {alison ? <g className="avatar-curtain-bangs" fill={`url(#${hairId})`}><path d="M120 32 C101 27 89 39 89 58 C89 70 91 79 94 87 C94 72 102 64 109 58 C115 52 118 44 120 32Z"/><path d="M120 32 C139 27 151 39 151 58 C151 70 149 79 146 87 C146 72 138 64 131 58 C125 52 122 44 120 32Z"/><path d="M118 36 C115 49 108 57 99 64 M122 36 C125 49 132 57 141 64" fill="none" stroke="#76503d" strokeOpacity=".5" strokeWidth="1.1" strokeLinecap="round"/></g> : <path d="M89 65 Q84 30 109 25 Q138 18 151 38 Q156 49 151 67 Q135 59 120 43 Q111 57 89 65Z" fill={`url(#${hairId})`}/>}
  {!alice && <g className="avatar-headband"><path d="M80.5 61 C80 36 97 23 120 23 C143 23 160 36 159.5 61 Q157.5 64 155.8 61.2 C154.5 43 141 30.5 120 30.5 C99 30.5 85.5 43 84.2 61.2 Q82.5 64 80.5 61Z" fill="#0b0a0a"/><path d="M87 43 C94 31.5 106 26.5 120 26.5 C134 26.5 146 31.5 153 43" fill="none" stroke="#2c2a2b" strokeWidth="1.2" strokeLinecap="round"/></g>}
  <g className="avatar-brows">{[false,true].map(mirrored=><g key={String(mirrored)} transform={mirrored?'translate(240 0) scale(-1 1)':undefined}><path d="M113.4 70 C109.5 68 106 66.4 102 66.6 C99 66.9 96.6 68.8 94.8 71.8 C97.5 70.4 100 69.4 102.6 69.3 C106 69.4 109.5 70.9 112.8 72.6 Q114.6 71.8 113.4 70Z" fill="#4a3d39" fillOpacity=".72"/><path d="M113.2 72.3q-.6-2.2-2.3-3.7 M111.4 71.8q-.9-2.3-3-4 M109.4 70.8q-1.200-2.3-3.700-3.8 M107.200 70q-1.6-2.2-4.200-3.400 M104.900 69.500q-1.8-1.900-4.3-2.6 M102.6 69.3q-2-1.400-4.2-1.6 M100.400 69.700q-1.900-.8-3.700-.4 M98.400 70.400q-1.600-.2-3.400 1.1 M112.200 70.4q-1.4-1.800-3.4-2.800 M108.2 68.800q-2-1.700-4.6-2.200 M103.600 68q-2.200-.9-4.4-.2" fill="none" stroke="#2f2522" strokeOpacity=".85" strokeWidth=".55" strokeLinecap="round"/><path d="M111.600 70.200q-1.5-1.400-3.300-2 M106.400 68.600q-1.8-1.300-3.8-1.400 M101.4 68.200q-1.800-.3-3.300.9" fill="none" stroke="#8a756d" strokeOpacity=".6" strokeWidth=".4" strokeLinecap="round"/></g>)}</g>
  {alice ? <g className="avatar-eyes">{[105,135].map(cx=><g key={cx} transform={`translate(${cx} 79) scale(1.2 1.45) translate(${-cx} -79)`}><path d={`M${cx-9} 78.5 Q${cx} 72.5 ${cx+9} 78.5 Q${cx} 85 ${cx-9} 78.5Z`} fill="#fffaf7" stroke="#684b49" strokeWidth=".6"/><circle cx={cx} cy="78.8" r="3.4" fill="#6b6457"/><circle cx={cx} cy="78.8" r="1.7" fill="#2b231f"/><circle cx={cx+1.2} cy="77.6" r="1" fill="white"/><path d={`M${cx-9.6} 78 Q${cx} 71.5 ${cx+9.6} 78`} fill="none" stroke="#3d2930" strokeWidth="1.5" strokeLinecap="round"/></g>)}</g> : <g className="avatar-eyes"><path d="M96.5 78 Q104 72.5 114 80 Q106 84.5 96.5 78Z M126 80 Q136 72.5 143.5 78 Q134 84.5 126 80Z" fill="#fffaf7" stroke="#684b49" strokeWidth=".8"/><ellipse cx="106" cy="78.8" rx="3.3" ry="3.1" fill="#5a3b35"/><ellipse cx="134" cy="78.8" rx="3.3" ry="3.1" fill="#5a3b35"/><circle cx="107" cy="77.8" r=".9" fill="white"/><circle cx="135" cy="77.8" r=".9" fill="white"/><path d="M96.5 78 Q104 72.5 114 80 M126 80 Q136 72.5 143.5 78" fill="none" stroke="#3d2930" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path className="avatar-lashes" d="M96.8 77.9q-1.8-.3-3.3-1.9 M97.9 77.1q-1.5-1-2.4-2.8 M99.2 76.4q-1.1-1.3-1.5-3.2 M143.2 77.9q1.8-.3 3.3-1.9 M142.1 77.1q1.5-1 2.4-2.8 M140.8 76.4q1.1-1.3 1.5-3.2" fill="none" stroke="#3d2930" strokeWidth=".9" strokeLinecap="round"/></g>}
  <path d="M118 83 Q116 90 120 90" fill="none" stroke={alice?'#99684c':'#ca928b'} strokeWidth="1.2" strokeLinecap="round"/>
  <ellipse cx="100" cy="91" rx="6" ry="3" fill="#d8848a" fillOpacity=".25"/><ellipse cx="140" cy="91" rx="6" ry="3" fill="#d8848a" fillOpacity=".25"/>
  <path d="M111 98 Q120 103 129 98 Q125 108 120 108 Q115 108 111 98Z" fill="#b75d68"/><path d="M114 99 Q120 101 126 99" fill="none" stroke="#fff0e9" strokeWidth="1.6" strokeLinecap="round"/>
  <g stroke={outline} strokeWidth="1.5" strokeLinejoin="round">
   {topArtwork ? <g className="avatar-reference-top">
    {/sheer|chiffon/.test(topMetadata) && <path className="avatar-reference-camisole" d={camisoleShape} fill={nude} stroke="none"/>}
    {waistY!==undefined&&<clipPath id={`${patternId}-tuck`}><rect width="240" height={waistY}/><rect y={waistY} width="80" height="320"/><rect x="94.5" y={waistY} width="51" height="320"/><rect x="160" y={waistY} width="80" height="320"/></clipPath>}
    {photographic ? <g clipPath={waistY===undefined?undefined:`url(#${patternId}-tuck)`}><FittedPhoto item={top} onError={onPhotoError} standIn={<path className="avatar-loading-piece" d={topShape} fill={garmentColor(top)}/>}/></g> : <image href={topArtwork.src} x={topArtwork.x} y={topArtwork.y} width={topArtwork.width} height={topArtwork.height} preserveAspectRatio="none"/>}
   </g> : <>
   <path className="avatar-top" d={topShape} fill={garmentColor(top)}/>
   {/\brib(?:bed|bing)?\b/.test(topMetadata)&&<path className="avatar-ribbed-texture" d={topShape} fill={`url(#${patternId}-rib)`} stroke="none"/>}
      {/sheer|chiffon/.test(topMetadata) && <g className="avatar-camisole" aria-label="Nude camisole under sheer top" clipPath={`url(#${topClipId})`}><path d={camisoleShape} fill={nude} stroke="#b58d81" strokeWidth=".5"/><path d={camisoleShape} fill={garmentColor(top)} fillOpacity=".55" stroke="none"/></g>}
       {ruffled && <g className="avatar-ruffle-front" fill={garmentColor(top)} stroke="#635761" strokeWidth=".6"><path d="M103 136q-5 8 3 13t3 13q-4 5 7 11l-3 15q-6 6 1 13t-4 15q-5 6 1 13l-6 15 10-1q8-11 2-17t3-16q5-7-1-14t4-16l3-10q-17-20-18-35Z"/><path d="M137 136q5 8-3 13t-3 13q4 5-7 11l3 15q6 6-1 13t4 15q5 6-1 13l6 15-10-1q-8-11-2-17t-3-16q-5-7 1-14t-4-16l-3-10q17-20 18-35Z"/><g className="avatar-front-ties" fill="none"><path d="M119 174q-14-10-14-2t14 4q15-11 16-3t-14 3m-2 0-7 14m9-14 8 13M119 201q-14-10-14-2t14 4q15-11 16-3t-14 3m-2 0-7 14m9-14 8 13"/></g><path d={`M${waistLeft-3} ${hem-2}q7 5 14 0t14 0 14 0 14 0`} fill="none"/></g>}
    {topPatterned && <path className="avatar-top-pattern" d={topShape} fill={patternFill(top.pattern)} clipPath={/argyle/i.test(top.pattern)?`url(#${topPatternClipId})`:undefined} stroke="none"/>}
        {boatneck && <path className="avatar-boatneck" d="M99 142 Q120 149 141 142" fill="none" stroke={outline} strokeOpacity=".7"/>}
        {longSleeves && /poplin|blouse|button[\s-]*down/.test(topMetadata) && <g className="avatar-cuffs" fill="none" strokeOpacity=".55"><path d="m62 229 13 6m90 0 13-6"/><path d={`M${waistLeft - 1} ${hem - 5} Q120 ${hem - 3} ${waistRight + 1} ${hem - 5}`} strokeWidth=".7"/></g>}
    {tieBow && <g className="avatar-tie-bow" transform={waistBow?`translate(22 ${hem-163})`:undefined} fill="#fff1ed" stroke={outline} strokeWidth="1"><path d="M118 146 Q108 138 104 144 Q105 152 117 151Z"/><path d="M122 146 Q132 138 136 144 Q135 152 123 151Z"/><path d="M118 149 L113 160 L120 157 L121 150 M122 149 L128 159 L121 157"/><ellipse cx="120" cy="148" rx="2.5" ry="2.2"/></g>}
    {/teddy bear/.test(`${topDetails} ${top.notes}`.toLowerCase()) && <g className="avatar-teddy" fill="#b98a5e" stroke="#6b4a32" strokeWidth=".7"><circle cx="115.5" cy="168" r="2.6"/><circle cx="124.5" cy="168" r="2.6"/><ellipse cx="120" cy="180" rx="5" ry="5.5"/><circle cx="120" cy="172" r="5.8"/><ellipse cx="120" cy="174" rx="2.6" ry="2" fill="#f2e1c8" stroke="none"/><circle cx="118" cy="171" r=".6" fill="#35231a"/><circle cx="122" cy="171" r=".6" fill="#35231a"/></g>}
   {waistBow && <path className="avatar-wrap-waist" d={`M94 ${hem-13} Q117 ${hem-1} 142 ${hem-15} M100 173 Q121 197 142 ${hem-15}`} fill="none" stroke={outline} strokeWidth="1"/>}
   {buttonFront && <g className="avatar-button-front"><path d={`M120 150V${hem}`} fill="none" stroke={outline} strokeOpacity=".45" strokeWidth=".8"/>{[163,181,199,217,235].filter(y=>y<hem-4).map(y=><circle key={y} cx="123" cy={y} r="1.3" fill="#f8eee3" stroke={outline} strokeWidth=".5"/>)}</g>}
   {/wrap/.test(topDetails) && <path d={`M104 145 Q119 171 143 182 M136 145 Q123 172 97 187`} fill="none" stroke={outline} strokeOpacity=".5"/>}
   {collared && <path className="avatar-collar" d="M103 137 L108 156 L120 148 L132 156 L137 137 M108 156 103 151m29 5 5-5" fill={/argyle/i.test(top.pattern)?'#5d5b60':top.sample && top.id==='chocolate-knit'?'#93a885':garmentColor(top)} stroke={outline} strokeWidth=".9"/>}
   </>}
   {/* A soft under-shadow gives any top a small, natural bust shape. */}
   <g className="avatar-bust" stroke="none" pointerEvents="none">
    <filter id={`${patternId}-bust-blur`} x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <g fill="#1f0f0e" fillOpacity=".13" filter={`url(#${patternId}-bust-blur)`}><path d="M101 188 Q109 194 118 189 Q116 195 109 195 Q103 194.500 101 188Z"/><path d="M139 188 Q131 194 122 189 Q124 195 131 195 Q137 194.500 139 188Z"/></g>
   </g>
  <g className="avatar-hair-front" stroke="none" pointerEvents="none">{[false,true].map(mirrored=><g key={String(mirrored)} transform={mirrored?'translate(240 0) scale(-1 1)':undefined}><path d={alice?'M90 92 C91 102 81 108 84 119 C87 128 77 134 81 141 C84 146 90 147 95 145 C90 136 97 129 94 119 C91 110 97 105 93 98Z':alison?'M90 83 C88 104 79 126 78 146 C77 161 84 172 98 179 C94 170 92 160 94 148 C96 132 94 117 96 104 C98 94 96 87 94 82Z':'M90 92 C86 114 77.5 130 78 149 C79 164 87 175 99 181 C95 171 93 160 94 147 C95 128 93 112 93 98Z'} fill={`url(#${hairId})`}/>{alison && <path className="avatar-face-framing-layer" d="M94 91 C95 112 88 126 87 145 C87 157 91 166 98 172 M91 102 C90 121 83 138 83 151 C83 158 85 164 88 168" fill="none" stroke="#76503d" strokeOpacity=".45" strokeWidth="1.2" strokeLinecap="round"/>}</g>)}</g>
   {shoeArtwork ? <g className="avatar-reference-shoes" clipPath={boots&&!skirt&&!shorts?`url(#${bootClipId})`:undefined}>
    {photographic ? underHems(<g clipPath={fittedReferenceShoes?`url(#${shoeClipId})`:undefined}><FittedPhoto item={shoes} onError={onPhotoError}/></g>) : fittedReferenceShoes?<AvatarReferenceFootwear artwork={shoeArtwork} ballet={balletReference} layer="front"/>:shoes.id==='white-tennis-sneakers' ? <>
     <svg x="83" y="494" width="36" height="36" viewBox="20 145 280 130" preserveAspectRatio="none" overflow="hidden"><image href={shoeArtwork.src} width="320" height="280"/></svg>
     <svg x="121" y="494" width="36" height="36" viewBox="20 30 280 125" preserveAspectRatio="none" overflow="hidden"><image href={shoeArtwork.src} width="320" height="280"/></svg>
    </> : <image href={shoeArtwork.src} x={shoeArtwork.x} y={shoeArtwork.y} width={shoeArtwork.width} height={shoeArtwork.height} preserveAspectRatio="none"/>}
   </g> : <path className="avatar-shoes" clipPath={boots&&!skirt&&!shorts?`url(#${bootClipId})`:undefined} d={boots ? `M95 ${bootTop} Q106 ${bootTop-2} 118 ${bootTop} L116 490 L115 519 Q112 527 90 529 Q84 527 90 521 L98 514 L98 483 Q96 ${(bootTop+483)/2} 95 ${bootTop}Z M122 ${bootTop} Q134 ${bootTop-2} 145 ${bootTop} Q144 ${(bootTop+483)/2} 142 483 L142 514 L151 521 Q157 527 150 529 Q128 527 125 519 L124 490Z` : 'M98 496 L115 496 L115 519 Q112 527 90 529 Q84 527 90 521 L98 514Z M125 496 L143 496 L143 514 L151 521 Q157 527 150 529 Q128 527 125 519Z'} fill={garmentColor(shoes)}/>}
   {bottomArtwork ? (photographic ? <FittedPhoto item={bottom} onError={onPhotoError} standIn={<path className="avatar-loading-piece" d={bottomShape} fill={garmentColor(bottom)}/>}/> : <image className={referenceDenimSkirt?'avatar-denim-skirt':'avatar-reference-bottom'} href={bottomArtwork.src} x={bottomArtwork.x} y={bottomArtwork.y} width={bottomArtwork.width} height={bottomArtwork.height} preserveAspectRatio="none"/>) : <path className="avatar-bottom" d={bottomShape} fill={garmentColor(bottom)} fillOpacity={sheerSkirt?.45:undefined}/>}
   {photographic && topArtwork && bottomArtwork && !skirt && !shorts && /cardigan|boxy|oversized|relaxed/i.test(`${top.name} ${top.silhouette}`) && !/bodysuit|blouse|tucked/i.test(`${top.name} ${top.silhouette}`) && <g className="avatar-untucked-hem" clipPath={`url(#${patternId}-untucked)`}>
    <clipPath id={`${patternId}-untucked`}><rect x="0" y="225" width="240" height="60"/></clipPath><FittedPhoto item={top} onError={onPhotoError}/>
   </g>}
   {!bottomArtwork && sheerSkirt && <path className="avatar-skirt-lining" d="M94 239 Q120 234 146 239 Q150 280 156 345 L84 345 Q90 280 94 239Z" fill={garmentColor(bottom)} stroke="none"/>}
   {denimBottom && !bottomArtwork && <path className="avatar-denim-texture" d={bottomShape} fill={`url(#${patternId}-denim)`} stroke="none"/>}
   {!bottomArtwork && bottomPatterned && <path className="avatar-bottom-pattern" d={bottomShape} fill={patternFill(bottom.pattern)} stroke="none"/>}
   {!bottomArtwork && !skirt && <g className="avatar-trouser-details" fill="none" stroke={outline} strokeWidth=".7" strokeOpacity=".55"><path d="M94 245 Q120 241 146 245M120 245v36q6-1 6-9v-27M95 250q10 3 8 15m42-15q-10 3-8 15"/><path d="m105 240 1 7m28-7-1 7"/><circle cx="120" cy="242" r="1" fill={outline}/></g>}
   {!shoeArtwork && maryJanes && <g className="avatar-mary-jane-straps"><path d="M101 497h11v15h-15Z M128 497h11l4 15h-15Z" fill={`url(#${skinId})`} strokeWidth=".6"/><path d="m99 505 14 2m14 0 14-2" stroke={garmentColor(shoes)} strokeWidth="4"/><path d="m101 504 3 1-1 3-3-1Zm35 0 3-1 1 3-3 1Z" fill="#d5b67c" strokeWidth=".4"/></g>}
   {!shoeArtwork && sneakers && <g className="avatar-sneaker-details" fill="none" stroke="#b1aba5" strokeWidth=".8"><path d="M88 524q14 4 26-4m12 0q12 8 27 4" stroke="#f9f8f2" strokeWidth="3"/><path d="m102 502 9 2m-11 3 10 2m-12 3 10 2m21-12 9 2m-8 3 10 2m-8 3 10 2"/></g>}
   {!shoeArtwork && loafers && <g className="avatar-loafer-details" fill="none" stroke="#b79b86" strokeWidth=".9"><path d="m98 512q8-5 16 0m13 0q8-5 16 0m-48 5q10-6 18 0m15 0q8-6 18 0"/></g>}
   <g className="avatar-hands" fill={skin} strokeWidth=".85" strokeLinecap="round" data-cuff-x={cuff?.x} data-cuff-y={cuff?.y}>
    {[false,true].map(mirrored=><g key={String(mirrored)} className="avatar-hand" aria-label="Hand with thumb and four fingers" transform={mirrored?'translate(240 0) scale(-1 1)':undefined}><g transform={cuff?.transform}><path d="M62 239 L71.5 243.5 L70 249 Q72 250 73 252 Q74 254 72 254 L69 252 L65 262 Q64 264 62 263 L60 262 Q58 263 57 261 L55 258 Q53 258 53 256 L56 246Z" stroke="none"/><path className="avatar-hand-outline" d="M71.5 243.5 L70 249 Q72 250 73 252 Q74 254 72 254 L69 252 L65 262 Q64 264 62 263 L60 262 Q58 263 57 261 L55 258 Q53 258 53 256 L56 246 L62 239" fill="none"/><path d="M62 262 64 255 M59 261 61 254 M56 259 58 253" fill="none" stroke={outline} strokeWidth=".45" strokeOpacity=".65"/></g></g>)}
   </g>
  </g>
  </g>
 </svg>;
}
