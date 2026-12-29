import { demoWardrobe, initialProfile, type Garment, type Outfit, type Profile } from './model';
const key = (id: Profile['id']) => `closet-muse:v1:${id}`;
const SEED_VERSION = 20;
// Sample pieces added to My Profile by each seed version. Migration adds only missing items.
const seedAdditions: Record<number, string[]> = {
 19: ['nine-west-flats'],
 18: ['brown-boatneck'],
 2: ['gray-argyle-collared-sweater','pale-pink-cropped-poplin-blouse'],
 3: ['warm-red-fitted-cardigan','white-cropped-teddy-tee','medium-denim-a-line-mini-skirt','taupe-wide-leg-trousers','merlot-shiny-mary-janes','white-tennis-sneakers'],
 4: ['high-rise-straight-jeans','merlot-knee-high-block-heel-boots','merlot-shiny-mary-janes-pair-2'],
};
const duplicateSeeds: Record<string, string> = { 'high-rise-straight-jeans': 'blue-jeans', 'merlot-shiny-mary-janes-pair-2': 'merlot-shiny-mary-janes' };
function refreshSamples(profile: Profile, migrateDuplicates: boolean): Profile {
 const defaults = demoWardrobe();
 const blackBoots=defaults.find(g=>g.id==='black-boots')!;
 const legacyBlackBoots={...blackBoots,id:'heeled-below-knee-boots',styles:['office siren','classic','date-night']};
 let wardrobe = profile.wardrobe.filter(g=>g.id!=='black-chunky-block-heel-loafers').map(g => {
  const replacement = g.id===legacyBlackBoots.id?legacyBlackBoots:defaults.find(item => item.id === g.id);
  if (!g.sample || !replacement) return g;
  const defaultNotes = g.notes === '' || g.notes === replacement.notes || (g.id === 'pale-pink-cropped-poplin-blouse' && g.notes === 'Tie bow at the neckline.');
  const defaultImage = g.image === replacement.image || g.image === `/images/wardrobe/${g.id}.svg`;
  const construction = defaultNotes && defaultImage ? {sleeveLength:g.sleeveLength ?? replacement.sleeveLength,neckline:g.neckline ?? replacement.neckline} : {};
  if(g.id==='yellow-knit'){
   const oldPhoto=['/images/wardrobe/yellow-knit.svg','/images/wardrobe/yellow tshirt.jpg'].includes(g.image);
   const oldNotes=g.notes===''||g.notes==='Short sleeves.';
   const ownerMaterial=!g.material.trim()||(g.materialSource&&g.material===g.materialSource.composition)?{material:replacement.material,materialSource:undefined}:{};
   const ownerPrice=g.price===undefined||g.demoPrice?{price:replacement.price,currency:replacement.currency,demoPrice:false,priceSource:undefined}:{};
   return {...g,...construction,...ownerMaterial,...ownerPrice,name:['Butter-yellow boatneck knit','Butter-yellow boatneck knit T-shirt'].includes(g.name)?replacement.name:g.name,image:oldPhoto?replacement.image:g.image,color:g.color==='butter yellow'?replacement.color:g.color,silhouette:g.silhouette==='fitted'?replacement.silhouette:g.silhouette,neckline:oldPhoto&&oldNotes&&g.neckline==='boatneck'?replacement.neckline:construction.neckline??g.neckline,notes:oldNotes?replacement.notes:g.notes};
  }
  if(g.id==='heeled-below-knee-boots')return {...g,name:g.name==='Black heeled below-knee boots'?replacement.name:g.name,silhouette:g.silhouette==='below-knee heeled'?replacement.silhouette:g.silhouette,notes:g.notes===''?replacement.notes:g.notes,image:g.image==='/images/wardrobe/heeled-below-knee-boots.svg'?replacement.image:g.image};
  if(g.id==='merlot-knee-high-block-heel-boots')return {...g,name:g.name==='Merlot knee-high block-heel boots'?replacement.name:g.name,notes:g.notes===''?replacement.notes:g.notes,image:g.image==='/images/wardrobe/merlot-knee-high-block-heel-boots.svg'?replacement.image:g.image};
  if(g.id==='blush-blouse')return {...g,...construction,name:g.name==='Blush smocked sheer puff-sleeve blouse'?replacement.name:g.name,texture:['sheer, smocked','chiffon, sheer, smocked'].includes(g.texture)?replacement.texture:g.texture,silhouette:g.silhouette==='cropped smocked'?replacement.silhouette:g.silhouette,neckline:defaultNotes && defaultImage && g.neckline==='square'?replacement.neckline:construction.neckline??g.neckline,notes:g.notes===''?replacement.notes:g.notes,image:g.image==='/images/wardrobe/blush-blouse.svg'?replacement.image:g.image};
  if(g.id==='ivory-shirt')return {...g,...construction,image:g.image==='/images/wardrobe/ivory-shirt.svg'||g.image==='/images/wardrobe/magnolia-poplin-shirt.svg'?replacement.image:g.image,name:['Ivory poplin button-down','White / magnolia poplin shirt'].includes(g.name)?replacement.name:g.name,color:g.color==='ivory'?replacement.color:g.color,silhouette:g.silhouette==='relaxed'?replacement.silhouette:g.silhouette,notes:g.notes===''?replacement.notes:g.notes};
  if(g.id==='cream-blouse') return {...g, ...construction,
   image:g.image==='/images/wardrobe/cream-blouse.svg'?replacement.image:g.image,
   name:g.name==='Cream puff-sleeve blouse'?replacement.name:g.name,
   color:g.color==='cream'?replacement.color:g.color,
   silhouette:g.silhouette==='soft'?replacement.silhouette:g.silhouette,
   notes:g.notes===''?replacement.notes:g.notes};
  if(g.id==='black-knit') return {...g, ...construction,
   image:g.image==='/images/wardrobe/black-knit.svg'?replacement.image:g.image,
   name:g.name==='Black cropped wrap knit with balloon sleeves'?replacement.name:g.name,
   texture:g.texture==='fine knit' || g.texture==='sheer'?replacement.texture:g.texture,
   silhouette:g.silhouette==='cropped wrap'?replacement.silhouette:g.silhouette,
   warmth:g.warmth==='medium'?replacement.warmth:g.warmth,
   notes:g.notes===''?replacement.notes:g.notes};
  return {...g, ...construction, image: g.image === `/images/wardrobe/${g.id}.svg` ? replacement.image : g.image,
   texture:(g.id==='chocolate-knit' && g.texture==='fine knit') || (g.id==='gray-argyle-collared-sweater' && g.texture==='knit') || (g.id==='floral-skirt' && g.texture==='pleated woven') ? replacement.texture : g.texture,
   name: (g.id === 'chocolate-knit' && g.name === 'Chocolate fine-knit top') || (g.id === 'white-cropped-teddy-tee' && ['Cropped white cotton tee with teddy bear','Cropped red cotton tee with teddy bear'].includes(g.name)) || (g.id==='floral-skirt' && g.name==='Pleated floral midi skirt') || (g.id === 'yellow-knit' && g.name === 'Butter-yellow boatneck knit') ? replacement.name : g.name,
   color: (g.id === 'chocolate-knit' && g.color === 'chocolate') || (g.id === 'white-cropped-teddy-tee' && g.color === 'muted bright white') || (g.id === 'gray-argyle-collared-sweater' && g.color === 'gray turquoise rose butter yellow') || (g.id==='floral-skirt' && g.color==='cream') ? replacement.color : g.color,
   silhouette:(g.id==='white-cropped-teddy-tee' && g.silhouette==='cropped') || (g.id==='houndstooth-skirt' && g.silhouette==='A-line') ? replacement.silhouette:g.silhouette,
   notes: (g.id==='white-tennis-sneakers' && g.notes==='Veja-style reference.') || (g.id==='white-cropped-teddy-tee' && g.notes==='Thickish, breathable cotton. Cropped just above the hip. Small teddy bear graphic at top middle.') || ((g.id === 'yellow-knit' || g.id === 'pale-pink-cropped-poplin-blouse' || g.id === 'merlot-knee-high-block-heel-boots') && g.notes === '') || (g.id === 'pale-pink-cropped-poplin-blouse' && ['Tie bow at the neckline.','Short sleeves. Tie bow at the neckline.'].includes(g.notes)) ? replacement.notes : g.notes};
 });
 const remapped: Record<string, string> = {};
 const duplicateBoots=wardrobe.find(g=>g.id===legacyBlackBoots.id && g.sample);
 if(duplicateBoots){
  const target=wardrobe.find(g=>g.id===blackBoots.id);
  if(!target){
   wardrobe=wardrobe.map(g=>g===duplicateBoots?{...g,id:blackBoots.id}:g);
  }else{
   const edits:Partial<Garment>={},conflicts:string[]=[];
   const ignored=new Set<keyof Garment>(['id','wears','favorite','notes','price','currency','demoPrice','priceSource','material','materialSource']);
   for(const field of Object.keys(duplicateBoots) as (keyof Garment)[]){
    const value=duplicateBoots[field];
    if(ignored.has(field)||value===undefined||JSON.stringify(value)===JSON.stringify(legacyBlackBoots[field])||JSON.stringify(value)===JSON.stringify(target[field]))continue;
    if(JSON.stringify(target[field])===JSON.stringify(blackBoots[field]))Object.assign(edits,{[field]:value});
    else conflicts.push(`${field}: ${JSON.stringify(value)}`);
   }
   if(duplicateBoots.price!==undefined){
    if(target.price===undefined || (target.demoPrice&&!duplicateBoots.demoPrice))Object.assign(edits,{price:duplicateBoots.price,currency:duplicateBoots.currency,demoPrice:duplicateBoots.demoPrice,priceSource:duplicateBoots.priceSource});
    else if(target.price!==duplicateBoots.price||target.currency!==duplicateBoots.currency)conflicts.push(`Price: ${duplicateBoots.price} ${duplicateBoots.currency}`);
   }
   if(duplicateBoots.material && duplicateBoots.material!==target.material){
    if(!target.material || (target.materialSource&&!duplicateBoots.materialSource))Object.assign(edits,{material:duplicateBoots.material,materialSource:duplicateBoots.materialSource});
    else conflicts.push(`Material: ${duplicateBoots.material}`);
   }
   const notes=[...new Set([target.notes,duplicateBoots.notes].filter(Boolean))];
   if(conflicts.length)notes.push(`Details retained from the duplicate black boots: ${conflicts.join('; ')}`);
   const sharedWears=profile.wears.filter(wear=>wear.items.includes(target.id)&&wear.items.includes(duplicateBoots.id)).length;
   wardrobe=wardrobe.filter(g=>g!==duplicateBoots).map(g=>g===target?{...g,...edits,wears:Math.max(target.wears,duplicateBoots.wears,target.wears+duplicateBoots.wears-sharedWears),favorite:g.favorite||duplicateBoots.favorite,notes:notes.join('\n')}:g);
  }
  remapped[legacyBlackBoots.id]=blackBoots.id;
 }
 const retired=wardrobe.find(g=>g.id==='white-sneakers' && g.sample);
 if(retired){
  const tennis=wardrobe.find(g=>g.id==='white-tennis-sneakers');
  const replacement=defaults.find(g=>g.id==='white-tennis-sneakers')!;
  wardrobe=tennis ? wardrobe.filter(g=>g!==retired).map(g=>g===tennis?{...g,wears:g.wears+retired.wears,favorite:g.favorite||retired.favorite}:g) : wardrobe.map(g=>g===retired?{...replacement,wears:retired.wears,favorite:retired.favorite}:g);
  remapped[retired.id]=replacement.id;
 }
 for (const [duplicateId, targetId] of Object.entries(duplicateSeeds)) {
  if(!migrateDuplicates) break;
  const duplicate = wardrobe.find(g => g.id === duplicateId && g.sample);
  const target = wardrobe.find(g => g.id === targetId && g.sample);
  if (!duplicate) continue;
  const replacement = defaults.find(g => g.id === targetId)!;
  const jeans = duplicateId === 'high-rise-straight-jeans';
  const original = {...replacement, id: duplicateId, image: `/images/wardrobe/${duplicateId}.svg`,
   name: jeans ? 'High-rise medium-wash straight-leg jeans' : 'Dark merlot shiny Mary Janes (second pair)',
   color: jeans ? 'medium blue' : replacement.color, silhouette: jeans ? 'high-rise straight' : replacement.silhouette,
   favorite: duplicate.favorite, wears: duplicate.wears};
  // Preserve personalized duplicate entries rather than discarding conflicting details.
  if ((Object.keys(original) as (keyof Garment)[]).some(field => JSON.stringify(duplicate[field]) !== JSON.stringify(original[field])) || duplicate.price !== undefined) continue;
  if (target) {
   wardrobe = wardrobe.filter(g => g !== duplicate).map(g => g === target ? {...g, favorite: g.favorite || duplicate.favorite, wears: g.wears + duplicate.wears} : g);
  } else if (!wardrobe.some(g => g.id === targetId)) {
   wardrobe = wardrobe.map(g => g === duplicate ? {...replacement, favorite: duplicate.favorite, wears: duplicate.wears} : g);
  } else continue;
  remapped[duplicateId] = targetId;
 }
 if(wardrobe.some(g=>g.id===blackBoots.id) && !wardrobe.some(g=>g.id===legacyBlackBoots.id))remapped[legacyBlackBoots.id]=blackBoots.id;
 const mapId = (id: string) => remapped[id] ?? id;
 const feedback = {...profile.feedback};
 for (const [from, to] of Object.entries(remapped)) { if (feedback[from] !== undefined) { feedback[to] = (feedback[to] ?? 0) + feedback[from]; delete feedback[from]; } }
 const remapOutfit=(outfit:Outfit):Outfit=>({...outfit,items:[mapId(outfit.items[0]),mapId(outfit.items[1]),mapId(outfit.items[2])]});
 const outfitFeedback:Record<string,number>={};
 for(const [signature,rating] of Object.entries(profile.outfitFeedback ?? {})){const mapped=signature.split('|').map(mapId).join('|');outfitFeedback[mapped]=Math.max(-5,Math.min(5,(outfitFeedback[mapped] ?? 0)+rating));}
 return {...profile, wardrobe, feedback,currentOutfit:profile.currentOutfit && !profile.currentOutfit.items.includes('black-chunky-block-heel-loafers')?remapOutfit(profile.currentOutfit):undefined,...(profile.outfitFeedback?{outfitFeedback}:{}),saved: profile.saved.map(remapOutfit),
  wears: profile.wears.map(wear => ({...wear, items: [...new Set(wear.items.map(mapId))]})), history: profile.history.map(entry => entry.split('|').map(mapId).join('|'))};
}
const combinationKey=(outfit:Outfit)=>JSON.stringify([...outfit.items].sort());
function uniqueSaved(profile:Profile):Profile {
 const saved:Outfit[]=[],positions=new Map<string,number>();
 for(const outfit of profile.saved){
  const key=combinationKey(outfit),position=positions.get(key);
  if(position===undefined){positions.set(key,saved.length);saved.push(outfit);}
  else if(outfit.favorite&&!saved[position].favorite)saved[position]={...saved[position],favorite:true};
 }
 return saved.length===profile.saved.length?profile:{...profile,saved};
}
export const ProfileService = {
 load(id: Profile['id']): Profile {
  const raw = localStorage.getItem(key(id)); if (!raw) return initialProfile(id);
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || (parsed as Profile).id !== id || !Array.isArray((parsed as Profile).wardrobe) || !Array.isArray((parsed as Profile).saved)) throw new Error('Stored profile data is invalid. No data has been overwritten.');
  const profile = uniqueSaved(parsed as Profile);
  const current = profile.seedVersion ?? 1;
  if (current < SEED_VERSION) {
   const ids = id === 'my-profile' ? Object.entries(seedAdditions).filter(([version]) => Number(version) > current).flatMap(([, list]) => list) : [];
   const additions = demoWardrobe().filter(g => ids.includes(g.id) && !profile.wardrobe.some(existing => existing.id === g.id));
   const migrated = uniqueSaved(refreshSamples({...profile, wardrobe: [...profile.wardrobe, ...additions], seedVersion: SEED_VERSION}, current < 7));
   localStorage.setItem(key(id), JSON.stringify(migrated));
   return migrated;
  }
  if(profile!==parsed)localStorage.setItem(key(id),JSON.stringify(profile));
  return profile;
 },
 save(profile: Profile) { localStorage.setItem(key(profile.id), JSON.stringify(uniqueSaved(profile))); },
};
export function sameCombination(first:Outfit,second:Outfit):boolean {
 return combinationKey(first)===combinationKey(second);
}
export const OutfitFeedbackService = {
 rate(profile:Profile,outfit:Outfit,rating:1|-1):Profile {
  const signature=outfit.items.join('|');
  const outfitFeedback={...profile.outfitFeedback,[signature]:Math.max(-5,Math.min(5,(profile.outfitFeedback?.[signature] ?? 0)+rating))};
  const feedback={...profile.feedback};
  if(rating===1) outfit.items.forEach(id=>feedback[id]=(feedback[id] ?? 0)+1);
  return {...profile,feedback,outfitFeedback};
 }
};
export const OutfitImpactService = {
 cpw(item: Garment): number | undefined { return item.price !== undefined && item.price >= 0 && item.wears > 0 ? item.price / item.wears : undefined; },
 average(items: Garment[]): number | undefined { if (items.length !== 3 || new Set(items.map(i => i.currency)).size !== 1) return undefined; const values = items.map(this.cpw); return values.every((v): v is number => v !== undefined) ? values.reduce((a,b) => a+b, 0) / 3 : undefined; }
};
export const WearHistoryService = {
 log(profile: Profile, outfit: Outfit): Profile { return {...profile, wardrobe: profile.wardrobe.map(g => outfit.items.includes(g.id) ? {...g, wears: g.wears + 1} : g), wears: [...profile.wears, {id: crypto.randomUUID(), items: outfit.items, date: Date.now()}]}; },
 remove(profile: Profile, id: string): Profile { const wear = profile.wears.find(w => w.id === id); if (!wear) return profile; return {...profile, wears: profile.wears.filter(w => w.id !== id), wardrobe: profile.wardrobe.map(g => wear.items.includes(g.id) ? {...g, wears: Math.max(0, g.wears - 1)} : g)}; }
};
const words = (value: string) => value.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);
const lexicon: Record<string, string[]> = { 'date-night':['date','date night'], evening:['evening','going out','party','drinks','night'], work:['work','office','professional'], casual:['casual','everyday'], romantic:['romantic','feminine'], minimalist:['minimalist','minimal'], preppy:['preppy'], '90s minimalism':['90s','90s-inspired'], 'Scandinavian minimalism':['scandinavian'], floral:['floral','florals'], houndstooth:['houndstooth'], argyle:['argyle'], black:['black'], chocolate:['chocolate','brown'], blue:['blue'], green:['green'], red:['red'], blush:['pink','blush'], cream:['cream','ivory'], 'butter yellow':['butter yellow','yellow','lemonade'], satin:['satin'], lace:['lace'], sheer:['sheer'], cardigan:['cardigan','cardigans'], sweater:['sweater','sweaters'], knit:['knit','knits'], boatneck:['boatneck','boat-neck','boat neck'], ribbed:['ribbed','rib-knit','rib knit'], bodysuit:['bodysuit','bodysuits','body suit'], flats:['flats','ballet flat','ballet flats','ballerina flats'], boots:['boots'], sneakers:['sneakers','sneaker','tennis shoes','tennis shoe','trainers'], trousers:['trousers'], skirt:['skirt'], jeans:['jeans'], camisole:['camisole','cami'], halter:['halter'] };
export interface Intent { required: string[]; excluded: string[]; styles: string[]; occasions: string[]; cold: boolean; hot: boolean; rain: boolean; snow: boolean; wind: boolean; seasons: string[]; temperatureC?: number; temperature?: string; temperatureError?: string; novelty: boolean; monochrome: boolean; spring: boolean; picnic: boolean; cute: boolean }
function isNegated(before: string): boolean {
 return /\b(?:avoid|without|no|not|exclude)\s+(?:(?:any|the|a|too)\s+)?(?:(?:black|brown|green|red|blue|pink|white|cream|ribbed)\s+)*(?:(?:[a-z]+(?:[- ][a-z]+)?)(?:\s*,\s*|\s+(?:and|or)\s+))*$/.test(before);
}
function hasPositiveCue(text: string, expression: RegExp): boolean {
 return [...text.matchAll(expression)].some(match => !isNegated(text.slice(Math.max(0, match.index - 100), match.index)));
}
export function interpret(prompt: string): Intent {
 const text = prompt.toLowerCase(); const required: string[] = [], excluded: string[] = [], styles: string[] = [], occasions: string[] = [];
 for (const [term, aliases] of Object.entries(lexicon)) {
  const escaped=[...aliases].sort((a,b)=>b.length-a.length).map(alias=>alias.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
  const re=new RegExp(`\\b(?:${escaped})\\b`,'g');let match:RegExpExecArray|null;
  while((match=re.exec(text))){const before=text.slice(Math.max(0,match.index-100),match.index);if(isNegated(before))excluded.push(term);else if(['date-night','evening','work','casual'].includes(term))occasions.push(term);else if(['romantic','minimalist','preppy','90s minimalism','Scandinavian minimalism'].includes(term))styles.push(term);else required.push(term);}
 }
 const seasons = ['spring','summer','autumn','winter'].filter(season=>hasPositiveCue(text,new RegExp(`\\b${season==='autumn'?'(?:autumn|fall)':season==='spring'?'(?:spring|easter)':season}\\b`,'g')));
 const degrees = [...text.matchAll(/(?:^|[^\w.])(-?\d+(?:\.\d+)?)\s*(?:°\s*|degrees?\s*)?(c(?:elsius)?|f(?:ahrenheit)?)\b/g)].find(match=>!isNegated(text.slice(0,match.index)));
 const unit=degrees?.[2].startsWith('f')?'F':'C';
 const temperatureC=degrees ? unit==='F'?(Number(degrees[1])-32)*5/9:Number(degrees[1]) : undefined;
 const temperatureError=temperatureC!==undefined && (temperatureC < -90 || temperatureC > 60) ? 'Please enter a temperature between -90°C and 60°C (or -130°F and 140°F).' : !degrees && /\b-?\d+(?:\.\d+)?\s*(?:degrees?\b|°)/.test(text) ? 'Please include Celsius (°C) or Fahrenheit (°F) with your temperature.' : undefined;
 const snow=hasPositiveCue(text,/\b(snow|snowy|snowing|icy|ice)\b/g);
 return {required:[...new Set(required)],excluded:[...new Set(excluded)],styles,occasions,seasons,snow,temperatureC,temperature:degrees?`${Number(degrees[1])}°${unit}`:undefined,temperatureError,
  cold:snow || (temperatureC!==undefined?temperatureC<16:hasPositiveCue(text,/\b(cold|cool|chilly|winter|warm layers)\b/g)),
  hot:temperatureC!==undefined?temperatureC>=25:hasPositiveCue(text,/\b(hot|heat|summer|warm weather|warm day|breathable)\b/g),
  rain:hasPositiveCue(text,/\b(rain|rainy|wet|rain-ready)\b/g),wind:hasPositiveCue(text,/\b(wind|windy|breezy)\b/g),novelty:/\b(different|rediscover|new combination)\b/.test(text),
  monochrome:hasPositiveCue(text,/\b(monochrome|monochromatic|tonal|tone on tone)\b/g),
  spring:hasPositiveCue(text,/\b(spring|easter)\b/g), picnic:hasPositiveCue(text,/\b(picnic|picnics)\b/g), cute:hasPositiveCue(text,/\b(cute|sweet|playful)\b/g)};
}
const textFor = (g: Garment) => [g.name,g.color,g.pattern,g.texture,g.silhouette,...g.styles,...g.occasions].join(' ').toLowerCase();
export function matchesGarment(g: Garment, term: string): boolean {
 const family:Record<string,string>={black:'black',chocolate:'brown',blue:'blue',green:'green',red:'red',blush:'pink',cream:'white','butter yellow':'yellow'};
 if(family[term]) return colorFamily(g.color)===family[term];
 return (lexicon[term] ?? [term]).some(alias=>new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}\\b`,'i').test(textFor(g)));
}
function preferenceMatch(preference: string, values: string): number {
 const preferred = new Set(words(preference));
 return words(values).some(word => preferred.has(word)) ? 1 : 0;
}
function personalScore(g: Garment, profile: Profile): number {
 const p = profile.preferences;
 return preferenceMatch(p.styles, g.styles.join(' ')) * 1.5 + preferenceMatch(p.colors, g.color) +
  preferenceMatch(p.patterns, g.pattern) + preferenceMatch(p.textures, `${g.texture} ${g.material}`) +
  preferenceMatch(p.silhouettes, g.silhouette) + preferenceMatch(p.customTags, textFor(g));
}
const colorFamilies: Record<string, string[]> = {
 black:['black'], white:['white','ivory','cream'], brown:['brown','chocolate','taupe','beige'], blue:['blue','denim','navy'],
 red:['red','merlot','burgundy'], pink:['pink','blush','rose'], green:['green'], yellow:['yellow'], gray:['gray','grey'], purple:['purple','lilac'], turquoise:['turquoise']
};
function colorFamily(color: string): string | undefined {
 const tokens = color.toLowerCase().split(/[^a-z]+/);
 for(const token of tokens){const family=Object.entries(colorFamilies).find(([,aliases])=>aliases.includes(token));if(family) return family[0];}
 return undefined;
}
function contextScore(g: Garment, intent: Intent): number {
 let score = 0;
 const description = textFor(g);
 const warmth=g.warmth==='unknown' ? /cashmere|wool|fleece/.test(`${g.material} ${g.texture}`)?'warm':/cotton|poplin|linen/.test(`${g.material} ${g.texture}`)?'light':'unknown' : g.warmth;
 if(intent.seasons.length && g.seasons.length) score+=g.seasons.some(season=>intent.seasons.includes(season.toLowerCase()))?2:-4;
 if(intent.cold){
  if(g.category==='top') score+=warmth==='warm'?8:warmth==='medium'?5:warmth==='light'?-7:0;
  if(g.category==='bottom') score+=/skirt|shorts/.test(description)?-5:3;
  if(g.category==='shoes') score+=/boot/.test(description)?5:/espadrille|sandal/.test(description)?-4:0;
 }
 if(intent.hot){
  if(g.category==='top') score+=warmth==='light'?8:warmth==='warm'?-9:warmth==='medium'?-3:0;
  if(/cashmere|wool|fleece/.test(`${g.material} ${g.texture}`)) score-=4;
  if(g.category==='bottom' && /skirt|shorts/.test(description)) score+=3;
  if(g.category==='shoes') score+=/boot/.test(description)?-5:/flat|sneaker|tennis|espadrille/.test(description)?2:0;
 }
 if(intent.rain && g.category==='shoes') score+=/boot/.test(description)?3:/suede|satin|espadrille/.test(description)?-4:0;
 if(intent.wind && g.category==='bottom' && /mini|skirt/.test(description)) score-=2;
 if (intent.spring) {
  if (g.seasons.some(season => season.toLowerCase() === 'spring')) score += 1;
  if (/\b(cream|ivory|white|blush|pink|yellow|green|turquoise|lilac)\b/i.test(g.color)) score += 3;
  if (/\b(black|chocolate|brown|merlot)\b/i.test(g.color)) score -= 2;
  if (/floral|argyle/.test(g.pattern.toLowerCase())) score += 2;
  if (!intent.cold && !intent.rain && g.category === 'top' && g.warmth === 'light') score += 2;
 }
 if (intent.picnic) {
  if (g.occasions.some(occasion => occasion.toLowerCase() === 'casual')) score += 3;
  if (g.category === 'bottom' && /skirt|jeans/.test(description)) score += 2;
  if (g.category === 'shoes' && /sneaker|tennis|flat|mary jane/.test(description)) score += 4;
  if (g.category === 'shoes' && /boot|block.heel|chunky/.test(description)) score -= 3;
 }
 if (intent.cute && /floral|argyle|romantic|preppy/.test(description)) score += 2;
 return score;
}
function outfitBalance([top,bottom,shoes]: [Garment,Garment,Garment], monochrome: boolean): number {
 const colors = [top,bottom,shoes].map(g => colorFamily(g.color));
 let score = 0;
 if (colors[0] && colors[1]) score += colors[0] === colors[1] ? (monochrome ? 7 : -4) : (monochrome ? -3 : 3);
 if (colors[2] && colors[0] && colors[1]) {
  const coordinates = colors[2] === colors[0] || colors[2] === colors[1];
  score += monochrome ? (colors[2] === colors[0] && colors[2] === colors[1] ? 4 : -2) : (coordinates ? 1 : 0);
 }
 if (top.pattern && bottom.pattern && top.pattern !== 'solid' && bottom.pattern !== 'solid') score -= 12;
 if(colors.slice(0,2).some(color=>color && ['black','white','gray','brown'].includes(color))) score+=3;
 if(top.styles.some(style=>bottom.styles.includes(style))) score+=3;
 if(shoes.styles.some(style=>top.styles.includes(style)||bottom.styles.includes(style))) score+=1;
 return score;
}
function learnedOutfitScore(items:[Garment,Garment,Garment],profile:Profile):number {
 if(!profile.preferences.learning) return 0;
 let score=0;
 for(const [signature,rating] of Object.entries(profile.outfitFeedback ?? {})){
  const ids=signature.split('|');if(ids.length!==3 || !Number.isFinite(rating)) continue;
  const overlap=items.filter(item=>ids.includes(item.id)).length;
  score+=Math.max(-5,Math.min(5,rating))*(overlap===3?6:overlap===2?1:0);
 }
 return Math.max(-24,Math.min(18,score));
}
export const OutfitRecommendationService = {
 generate(profile: Profile, prompt: string, locked: Partial<Record<Garment['category'], string>> = {}, excludedIds: string[] = []): {outfit?: Outfit; error?: string} {
  const intent = interpret(prompt); if(intent.temperatureError) return {error:intent.temperatureError};
  const available = profile.wardrobe.filter(g => !excludedIds.includes(g.id) && !intent.excluded.some(t => matchesGarment(g,t)));
  for (const term of intent.required) if (!available.some(g => matchesGarment(g,term))) return {error:`No available garment matches “${term}”. Try editing your request or adding the piece to your wardrobe.`};
  const groups = (['top','bottom','shoes'] as const).map(category => available.filter(g => g.category === category && (!locked[category] || g.id === locked[category])));
  if (groups.some(g => !g.length)) return {error:'Add an available top, bottom and pair of shoes to create an outfit.'};
  const recent = profile.history.slice(0, 12).map(signature => signature.split('|'));
  let best: {items: [Garment,Garment,Garment]; score: number} | undefined;
  for (const top of groups[0]) for (const bottom of groups[1]) for (const shoes of groups[2]) {
   const items: [Garment,Garment,Garment] = [top,bottom,shoes]; if (!intent.required.every(term => items.some(g => matchesGarment(g,term)))) continue;
   let score = 0;
   for (const g of items) { score += intent.styles.filter(s => matchesGarment(g,s)).length * 5; score += intent.occasions.filter(o => matchesGarment(g,o)).length * 7; score += personalScore(g, profile) + contextScore(g, intent); if (profile.preferences.learning) score += Math.max(-2,Math.min(2,profile.feedback[g.id] || 0)); if (profile.preferences.cpw && intent.novelty) score += 1 / (1 + g.wears); }
   score += outfitBalance(items, intent.monochrome) + learnedOutfitScore(items,profile); if (intent.rain && /sneaker|tennis/.test(shoes.name.toLowerCase())) score -= 1;
   for (let i = 0; i < items.length; i++) score -= Math.min(6, recent.reduce((sum, entry, index) => sum + (entry[i] === items[i].id ? 12 - index * 0.6 : 0), 0));
   const signature = items.map(g => g.id).join('|'); if (profile.history.includes(signature)) score -= intent.novelty ? 8 : 3;
   if (!best || score > best.score) best = {items, score};
  }
  if (!best) return {error:'Those requirements cannot be combined with the available pieces. Try relaxing one request.'};
  const [top,bottom,shoes] = best.items;
  const inSentence=(garment:Garment)=>garment.sample && demoWardrobe().some(sample=>sample.id===garment.id && sample.name===garment.name) ? garment.name.charAt(0).toLowerCase()+garment.name.slice(1) : garment.name;
  const context = intent.spring && intent.picnic ? ' The selection considers your spring picnic request and the details saved for each piece.' : intent.spring ? ' The selection considers your spring request and the details saved for each piece.' : intent.picnic ? ' The selection considers your picnic request and the details saved for each piece.' : '';
  const weather = `${intent.temperature?` You supplied ${intent.temperature}.`:''}${intent.seasons.some(season=>season!=='spring')?` Seasonal context: ${intent.seasons.join(', ')}.`:''}${intent.cold ? ' For cooler conditions, consider an additional layer if needed.' : ''}${intent.hot?' Lighter fabrics are prioritized for warmer conditions.':''}${intent.rain ? ' Check footwear and add rain protection if needed; rain suitability is not known.' : ''}${intent.wind?' Consider wind protection and secure loose hems.':''}${intent.snow?' Check traction and add appropriate insulation; snow suitability is not known.':''}${intent.seasons.length||intent.temperature||intent.cold||intent.hot||intent.rain||intent.wind||intent.snow?' Conditions come from your request, not live weather.':''}`;
  return {outfit:{id:crypto.randomUUID(),items:[top.id,bottom.id,shoes.id],prompt,explanation:`${top.name} pairs with ${inSentence(bottom)} and ${inSentence(shoes)} for a look drawn from your wardrobe.${context}${weather}`,favorite:false,created:Date.now()}};
 }
};
