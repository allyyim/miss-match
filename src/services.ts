import {asTop,  demoWardrobe, illustrationPath, initialProfile, myPreferences, sourcePhotoPath, type Garment, type Outfit, type Profile } from './model';
import { wardrobeAssetPath, wardrobeCutoutPath } from './wardrobeAssets';
import { referenceMaterials } from './materialReferences';
import type { Conditions, Daypart, RecommendationContext } from './weatherContext';
import { interpretStyleIntent, styleIntentScore } from './styleIntent';
import { learnTaste } from './tasteLearning';
import { garmentMoodTraits, interpretStylingMood, stylingMoodScore } from './stylingMood';
const key = (id: Profile['id']) => `closet-muse:v1:${id}`;
const SEED_VERSION = 47;
// Amounts the owner gave earlier and later corrected.
const supersededPrices: Record<string, number[]> = {'ivory-shirt': [90], 'brown-boots': [100, 135], 'black-boots': [135], 'blue-jeans': [70]};
// Saved wardrobes pick up the owner's sample prices; prices edited in the app are kept.
function syncOwnerPrices(profile: Profile): Profile {
 if (profile.id !== 'my-profile') return profile;
 const defaults = demoWardrobe();
 return {...profile, wardrobe: profile.wardrobe.map(g => {
  const price = defaults.find(item => item.id === g.id)?.price;
  const stale = g.price === undefined || g.demoPrice || (g.currency === 'USD' && supersededPrices[g.id]?.includes(g.price));
  return g.sample && price !== undefined && stale ? {...g, price, currency: 'USD', demoPrice: false, priceSource: undefined} : g;
 })};
}
// Sample pieces added to My Profile by each seed version. Migration adds only missing items.
const seedAdditions: Record<number, string[]> = {
 47: ['brown-floral-mesh-puff-sleeve-top'],
 46: ['light-birch-satin-squareneck-bustier','pink-floral-mesh-puff-sleeve-top'],
 45: ['black-high-rise-relaxed-jeans','levi-725-heritage-bootcut-jeans','heather-dark-grey-cardigan','navy-ribbed-baby-tee','pink-crewneck-tee'],
 24: ['black-halter-top','black-linen-micro-skort'],
  25: ['pink-boatneck','white-boatneck'],
  27: ['oatmeal-cardigan'],
  30: ['baby-blue-vest'],
 40: ['pink-ruffle-tank'],
 41: ['buttercream-linen-top'],
 42: ['pine-houndstooth-belt-shorts'],
 43: ['black-kindred-top','white-short-sleeve-boatneck','brown-beige-plaid-mini-skirt'],
 36: ['pink-chenille-polo','black-patent-flats','plum-cardigan'],
 // Versions 24 and 25 were already live before these pieces were listed under them.
  33: ['black-halter-top','black-linen-micro-skort','pink-boatneck','white-boatneck'],
 23: ['navy-tank-cardigan'],
 22: ['heather-grey-pleated-micro-skirt'],
 21: ['poolside-cardigan'],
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
  const image=wardrobeAssetPath(g.image);
  if(image!==g.image)g={...g,image};
  if(g.sample&&sourcePhotoPath(g.id)===image)g={...g,image:wardrobeCutoutPath(image)};
  const replacement = g.id===legacyBlackBoots.id?legacyBlackBoots:defaults.find(item => item.id === g.id);
  if (!g.sample || !replacement) return g;
  // The owner swapped the dark merlot pair for brown patent Mary Janes; the ID keeps saved looks and wears.
  if(g.id==='merlot-shiny-mary-janes'&&/merlot/i.test(g.color)){
   const ownPhoto=!/merlot[- ](?:shiny[- ])?mary[- ]janes/i.test(g.image);
   if(ownPhoto)return g;
   const ownPrice=g.price!==undefined&&!g.demoPrice;
   return {...g,name:replacement.name,color:replacement.color,texture:replacement.texture,image:replacement.image,notes:g.notes===''?replacement.notes:g.notes,...(ownPrice?{}:{price:replacement.price,currency:replacement.currency,demoPrice:false,priceSource:undefined})};
  }
  // The Franco Sarto pairs have an owner price and end below the knee; edited values are kept.
  if(g.id==='black-boots'||g.id==='brown-boots'){
   const ownerPrice=g.price===undefined||g.demoPrice?{price:replacement.price,currency:replacement.currency,demoPrice:false,priceSource:undefined}:{};
   const black=g.id==='black-boots';
   // $135 was the earlier owner price for both pairs.
   if(g.price===135&&g.currency==='USD')g={...g,price:replacement.price,notes:g.notes.replace('$135 USD','$125 USD')};
   return {...g,...ownerPrice,name:g.name===(black?'Black knee-high boots':'Brown knee-high boots')?replacement.name:g.name,silhouette:g.silhouette===(black?'knee-high heeled':'knee-high')?replacement.silhouette:g.silhouette,notes:g.notes===''||g.notes==='Heeled. Knee-high shaft.'?replacement.notes:g.notes,image:g.image===`/images/wardrobe/shoes/${black?'black':'brown'}-knee-boots/illustration.svg`?replacement.image:g.image};
  }
  // The mocha boatneck was exchanged for black; values the owner edited are kept.
  if(g.id==='brown-boatneck'){
   if(g.name!=='Mocha brown ribbed boatneck long-sleeve top')return g;
   const material=g.material==='100% cotton'?{material:replacement.material,materialSource:undefined}:{};
   return {...g,...material,name:replacement.name,color:g.color==='mocha brown'?replacement.color:g.color,price:g.price===undefined||g.demoPrice?replacement.price:g.price,demoPrice:false,notes:g.notes.includes('HomeStretch')||g.notes===''?replacement.notes:g.notes,productUrl:replacement.productUrl};
  }
  if(g.id==='gray-argyle-collared-sweater'){
   if(g.color==='gray pink')g={...g,color:replacement.color};
   if(g.material==='100% cashmere' && g.materialSource)g=referenceMaterials([{...g,material:'',materialSource:undefined}])[0];
  }
  const defaultNotes = g.notes === '' || g.notes === replacement.notes || (g.id === 'pale-pink-cropped-poplin-blouse' && g.notes === 'Tie bow at the neckline.');
  const defaultImage = g.image === replacement.image || g.image === illustrationPath(g.id);
  const construction = defaultNotes && defaultImage ? {sleeveLength:g.sleeveLength ?? replacement.sleeveLength,neckline:g.neckline ?? replacement.neckline} : {};
  if(g.id==='houndstooth-skirt'){
   const ownerPrice=g.price===undefined||g.demoPrice?{price:replacement.price,currency:replacement.currency,demoPrice:false,priceSource:undefined}:{};
   return {...g,...ownerPrice,name:g.name==='Black and ivory houndstooth skirt'?replacement.name:g.name,color:g.color==='black ivory'?replacement.color:g.color,silhouette:g.silhouette==='A-line'?replacement.silhouette:g.silhouette,notes:g.notes===''?replacement.notes:g.notes,image:g.image==='/images/wardrobe/bottoms/houndstooth-mini-skirt/illustration.svg'?replacement.image:g.image};
  }
  if(g.id==='heather-grey-pleated-micro-skirt'){
   const oldNotes=g.notes===''||g.notes.startsWith('High-rise tailored micro skirt with a wide clean waistband');
   return {...g,material:g.material.trim()?g.material:replacement.material,notes:oldNotes?replacement.notes:g.notes};
  }
  if(g.id==='warm-red-fitted-cardigan'){
   const renamed=['Warm red fitted cardigan','Ruby red fitted cardigan'].includes(g.name);
   const ownerPrice=g.price===undefined||g.demoPrice?{price:replacement.price,currency:replacement.currency,demoPrice:false,priceSource:undefined}:{};
   const ownerMaterial=!g.material.trim()||(g.materialSource&&g.material===g.materialSource.composition)?{material:replacement.material,materialSource:undefined}:{};
   return {...g,...ownerPrice,...ownerMaterial,name:renamed?replacement.name:g.name,color:['warm red','ruby red'].includes(g.color)?replacement.color:g.color,texture:g.texture==='knit'?replacement.texture:g.texture,silhouette:g.silhouette==='fitted'?replacement.silhouette:g.silhouette,neckline:g.neckline==='v-neck'?replacement.neckline:g.neckline,notes:g.notes===''?replacement.notes:g.notes};
  }
  if(g.id==='poolside-cardigan')return g.name==='Poolside Blue crewneck cardigan'?{...g,name:replacement.name}:g;
  if(g.id==='oatmeal-cardigan')return g.name==='Oatmeal scalloped crewneck cardigan'?{...g,name:replacement.name}:g;
  if(g.id==='nine-west-flats')return {...g,name:g.name==='Nine West nude beige ballet flats'?replacement.name:g.name,image:g.image==='/images/wardrobe/shoes/nude-ballet-flats/illustration.svg'?replacement.image:g.image};
  if(g.id==='floral-skirt'){
   const ownerMaterial=!g.material.trim()||g.material==='100% polyester'||(g.materialSource&&g.material===g.materialSource.composition)?{material:replacement.material,materialSource:undefined}:{};
   const oldNotes='Pleated chiffon midi skirt with a delicate floral pattern and an opaque lining. Subtle vertical chiffon pleats and a softly translucent lower hem matched to the real reference. Lining: 96% polyester, 4% elastane, exclusive of elastic. Care: Machine wash. Imported. Composition, lining and care supplied by the owner.';
   const oldImage=['/images/wardrobe/bottoms/floral-midi-skirt/illustration.svg','/images/wardrobe/bottoms/floral-midi-skirt/photo.webp','/images/wardrobe/bottoms/floral-midi-skirt/cutout.png'].includes(g.image);
   const oldDemoPrice=g.demoPrice&&(g.priceSource?.product==='Twirl Pleated Skirt'||(!g.priceSource&&g.price===160&&g.currency==='USD'))?{price:undefined,demoPrice:undefined,priceSource:undefined}:{};
   return {...g,...ownerMaterial,...oldDemoPrice,name:['Black floral twirl midi skirt','Black sheer floral midi skirt','Pleated floral midi skirt'].includes(g.name)?replacement.name:g.name,texture:['sheer pleated woven','pleated woven'].includes(g.texture)?replacement.texture:g.texture,color:['black','cream'].includes(g.color)?replacement.color:g.color,pattern:g.pattern==='floral'?replacement.pattern:g.pattern,silhouette:g.silhouette==='midi pleated'?replacement.silhouette:g.silhouette,notes:g.notes===''||g.notes===oldNotes?replacement.notes:g.notes,image:oldImage?replacement.image:g.image};
  }
  if(g.id==='white-cropped-teddy-tee'){
   const oldNames=['Cropped white cotton tee with teddy bear','Cropped red cotton tee with teddy bear','Hip-hugging red cotton tee with teddy bear','Little Ribbed Icon crewneck T-Shirt'];
   const oldNotes=['','Thickish, breathable cotton. Cropped just above the hip. Small teddy bear graphic at top middle.','Thickish, breathable cotton. Fitted through the hip. Small teddy bear graphic at top middle.'].includes(g.notes)||g.notes.startsWith('Short sleeves. Fitted through the hip')||g.notes.startsWith('Crewneck tee with a slim fit');
   const ownerMaterial=!g.material.trim()||(g.materialSource&&g.material===g.materialSource.composition)||(g.material==='100% cotton'&&oldNotes)?{material:replacement.material,materialSource:undefined}:{};
   const ownerPrice=g.price===undefined||g.demoPrice?{price:replacement.price,currency:replacement.currency,demoPrice:false,priceSource:undefined}:{};
   return {...g,...construction,...ownerMaterial,...ownerPrice,name:oldNames.includes(g.name)?replacement.name:g.name,image:g.image==='/images/wardrobe/illustrations/white-cropped-teddy-tee.svg'?replacement.image:g.image,color:['muted bright white','red'].includes(g.color)?replacement.color:g.color,silhouette:['cropped','hip-hugging fitted','slim waist-length'].includes(g.silhouette)?replacement.silhouette:g.silhouette,texture:['cotton','ribbed cotton blend'].includes(g.texture)?replacement.texture:g.texture,notes:oldNotes||g.notes.includes('supplied red reference')?replacement.notes:g.notes};
  }
  if(g.id==='black-trousers'){
   const ownerMaterial=!g.material.trim()||(g.materialSource&&g.material===g.materialSource.composition)?{material:replacement.material,materialSource:undefined}:{};
   const ownerPrice=g.price===undefined||g.demoPrice?{price:replacement.price,currency:replacement.currency,demoPrice:false,priceSource:undefined}:{};
   const oldPhoto=['/images/wardrobe/bottoms/black-flared-trousers/photo.jpg','/images/wardrobe/bottoms/black-flared-trousers/illustration.svg'].includes(g.image);
   return {...g,...ownerMaterial,...ownerPrice,name:g.name==='Black tailored trousers'?replacement.name:g.name,image:oldPhoto?replacement.image:g.image,silhouette:g.silhouette==='straight'?replacement.silhouette:g.silhouette,texture:g.texture==='tailoring'?replacement.texture:g.texture,notes:g.notes===''?replacement.notes:g.notes};
  }
  if(g.id==='yellow-knit'){
   // Swap the untouched cardigan sample for the cashmere tee, keeping any personal edits.
   const was=<K extends keyof Garment>(key:K,value:Garment[K])=>g[key]===value?replacement[key]:g[key];
   if(g.name==='Lemonade knit crewneck cardigan') g={...g,name:replacement.name,color:was('color','lemonade yellow'),silhouette:was('silhouette','fitted waist-length'),texture:was('texture','fine knit'),material:was('material','60% viscose, 40% polyester'),image:/lemonade-cardigan|yellow-cashmere-tee|yellow-knit|lemonade-crewneck/.test(g.image)?replacement.image:g.image,notes:g.notes.startsWith('Short cap sleeves. Round crew neckline')?replacement.notes:g.notes};
   const oldPhoto=['/images/wardrobe/tops/yellow-cashmere-tee/illustration.svg','/images/wardrobe/photos/yellow tshirt.jpg'].includes(g.image);
   const oldNotes=g.notes===''||g.notes==='Short sleeves.';
   const ownerMaterial=!g.material.trim()||(g.materialSource&&g.material===g.materialSource.composition)?{material:replacement.material,materialSource:undefined}:{};
   const ownerPrice=g.price===undefined||g.demoPrice?{price:replacement.price,currency:replacement.currency,demoPrice:false,priceSource:undefined}:{};
   return {...g,...construction,...ownerMaterial,...ownerPrice,name:['Butter-yellow boatneck knit','Butter-yellow boatneck knit T-shirt'].includes(g.name)?replacement.name:g.name,image:oldPhoto?replacement.image:g.image,color:g.color==='butter yellow'?replacement.color:g.color,silhouette:g.silhouette==='fitted'?replacement.silhouette:g.silhouette,neckline:oldPhoto&&oldNotes&&g.neckline==='boatneck'?replacement.neckline:construction.neckline??g.neckline,notes:oldNotes||g.notes.includes('supplied red reference')?replacement.notes:g.notes};
  }
  if(g.id==='heeled-below-knee-boots')return {...g,name:g.name==='Black heeled below-knee boots'?replacement.name:g.name,silhouette:g.silhouette==='below-knee heeled'?replacement.silhouette:g.silhouette,notes:g.notes===''?replacement.notes:g.notes,image:g.image==='/images/wardrobe/shoes/black-knee-boots/illustration.svg'?replacement.image:g.image};
  if(g.id==='merlot-knee-high-block-heel-boots')return {...g,name:g.name==='Merlot knee-high block-heel boots'?replacement.name:g.name,notes:g.notes===''?replacement.notes:g.notes,image:g.image==='/images/wardrobe/shoes/merlot-knee-boots/illustration.svg'?replacement.image:g.image};
  if(g.id==='blush-blouse')return {...g,...construction,name:g.name==='Blush smocked sheer puff-sleeve blouse'?replacement.name:g.name,texture:['sheer, smocked','chiffon, sheer, smocked'].includes(g.texture)?replacement.texture:g.texture,silhouette:g.silhouette==='cropped smocked'?replacement.silhouette:g.silhouette,neckline:defaultNotes && defaultImage && g.neckline==='square'?replacement.neckline:construction.neckline??g.neckline,notes:g.notes===''?replacement.notes:g.notes,image:g.image==='/images/wardrobe/tops/blush-bodysuit/illustration.svg'?replacement.image:g.image};
  if(g.id==='ivory-shirt'){
   // Swap the untouched poplin shirt sample for the drapey blouse, keeping personal edits.
   if(!['Ivory poplin button-down','White / magnolia poplin shirt','Magnolia poplin shirt'].includes(g.name))return g;
   const was=<K extends keyof Garment>(key:K,...values:Garment[K][])=>values.includes(g[key])?replacement[key]:g[key];
   const ownerPrice=g.price===undefined||g.demoPrice?{price:replacement.price,currency:replacement.currency,demoPrice:false,priceSource:undefined}:{};
   const ownerMaterial=!g.material.trim()||(g.materialSource&&g.material===g.materialSource.composition)?{material:replacement.material,materialSource:undefined}:{};
   return {...g,...construction,...ownerPrice,...ownerMaterial,name:replacement.name,color:was('color','ivory','white magnolia'),silhouette:was('silhouette','relaxed','fitted'),texture:was('texture','poplin'),notes:g.notes===''||g.notes.startsWith('Long sleeves with button cuffs. Pointed shirt collar')?replacement.notes:g.notes,image:/magnolia-poplin-shirt|white-drapey-blouse|ivory-shirt/.test(g.image)?replacement.image:g.image};
  }
  if(g.id==='cream-blouse'){
   // Swap the untouched ivory top sample for the cacao bodysuit, keeping personal edits.
   if(!['Cream puff-sleeve blouse','Ivory square-neck long-sleeve top'].includes(g.name))return g;
   const was=<K extends keyof Garment>(key:K,...values:Garment[K][])=>values.includes(g[key])?replacement[key]:g[key];
   const ownerPrice=g.price===undefined||g.demoPrice?{price:replacement.price,currency:replacement.currency,demoPrice:false,priceSource:undefined}:{};
   const ownerMaterial=!g.material.trim()||(g.materialSource&&g.material===g.materialSource.composition)?{material:replacement.material,materialSource:undefined}:{};
   return {...g,...construction,...ownerPrice,...ownerMaterial,name:replacement.name,color:was('color','cream','ivory'),silhouette:was('silhouette','soft'),texture:was('texture','woven'),notes:was('notes','','Long sleeves. Square neckline.'),image:/ivory-square-neck-top|cacao-square-neck-bodysuit/.test(g.image)?replacement.image:g.image};
  }
  if(g.id==='black-knit') return {...g, ...construction,
   image:g.image==='/images/wardrobe/illustrations/black-knit.svg'?replacement.image:g.image,
   name:g.name==='Black cropped wrap knit with balloon sleeves'?replacement.name:g.name,
   texture:g.texture==='fine knit' || g.texture==='sheer'?replacement.texture:g.texture,
   silhouette:g.silhouette==='cropped wrap'?replacement.silhouette:g.silhouette,
   warmth:g.warmth==='medium'?replacement.warmth:g.warmth,
   notes:g.notes===''?replacement.notes:g.notes};
  return {...g, ...construction, image: g.image === illustrationPath(g.id) ? replacement.image : g.image,
   texture:(g.id==='chocolate-knit' && g.texture==='fine knit') || (g.id==='gray-argyle-collared-sweater' && ['knit','cashmere knit'].includes(g.texture)) || (g.id==='floral-skirt' && g.texture==='pleated woven') ? replacement.texture : g.texture,
   name: (g.id === 'gray-argyle-collared-sweater' && g.name === 'Gray collared argyle sweater') || (g.id === 'chocolate-knit' && g.name === 'Chocolate fine-knit top') || (g.id === 'white-cropped-teddy-tee' && ['Cropped white cotton tee with teddy bear','Cropped red cotton tee with teddy bear','Little Ribbed Icon crewneck T-Shirt'].includes(g.name)) || (g.id==='floral-skirt' && g.name==='Pleated floral midi skirt') || (g.id === 'yellow-knit' && g.name === 'Butter-yellow boatneck knit') || (g.id === 'warm-red-fitted-cardigan' && g.name === 'Warm red fitted cardigan') ? replacement.name : g.name,
   color: (g.id === 'chocolate-knit' && g.color === 'chocolate') || (g.id === 'white-cropped-teddy-tee' && ['muted bright white','red'].includes(g.color)) || (g.id === 'gray-argyle-collared-sweater' && g.color === 'gray turquoise rose butter yellow') || (g.id==='floral-skirt' && g.color==='cream') || (g.id === 'oatmeal-cardigan' && g.color === 'oatmeal beige') || (g.id === 'poolside-cardigan' && g.color === 'poolside blue') || (g.id === 'gray-argyle-collared-sweater' && g.color === 'gray red blue cream') || (g.id === 'warm-red-fitted-cardigan' && g.color === 'warm red') ? replacement.color : g.color,
   silhouette:(g.id==='white-cropped-teddy-tee' && g.silhouette==='cropped') || (g.id==='houndstooth-skirt' && g.silhouette==='A-line') ? replacement.silhouette:g.silhouette,
   notes: (g.id==='white-tennis-sneakers' && (g.notes==='Veja-style reference.' || g.notes.startsWith('All-white Adidas Superstar-style'))) || (g.id==='white-cropped-teddy-tee' && g.notes==='Thickish, breathable cotton. Cropped just above the hip. Small teddy bear graphic at top middle.') || ((g.id === 'yellow-knit' || g.id === 'pale-pink-cropped-poplin-blouse' || g.id === 'merlot-knee-high-block-heel-boots') && g.notes === '') || (g.id === 'pale-pink-cropped-poplin-blouse' && ['Tie bow at the neckline.','Short sleeves. Tie bow at the neckline.'].includes(g.notes)) ? replacement.notes : g.notes};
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
    if(target.price===undefined || ((target.demoPrice||target.price===blackBoots.price)&&!duplicateBoots.demoPrice))Object.assign(edits,{price:duplicateBoots.price,currency:duplicateBoots.currency,demoPrice:duplicateBoots.demoPrice,priceSource:duplicateBoots.priceSource});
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
  const original = {...replacement, id: duplicateId, image: illustrationPath(duplicateId),
   name: jeans ? 'High-rise medium-wash straight-leg jeans' : 'Dark merlot shiny Mary Janes (second pair)',
   color: jeans ? 'medium blue' : replacement.color, silhouette: jeans ? 'high-rise straight' : replacement.silhouette,
   favorite: duplicate.favorite, wears: duplicate.wears};
  // The stored second pair predates the brown Mary Janes, so compare it with the merlot sample it was.
  delete original.price;
  original.notes = '';
  if (!jeans) Object.assign(original, {color: 'dark merlot', texture: 'shiny'});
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
  if (id === 'alice') throw new Error('This demo profile has been removed.');
  if (id === 'my-profile') {
   for (const legacyKey of ['closet-muse:v1:alice','outfit-muse-weather-city:alice']) if (localStorage.getItem(legacyKey) !== null) localStorage.removeItem(legacyKey);
  }
  const raw = localStorage.getItem(key(id)); if (!raw) return initialProfile(id);
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || (parsed as Profile).id !== id || !Array.isArray((parsed as Profile).wardrobe) || !Array.isArray((parsed as Profile).saved)) throw new Error('Stored profile data is invalid. No data has been overwritten.');
  const profile = uniqueSaved(parsed as Profile);
  const current = profile.seedVersion ?? 1;
  if (current < SEED_VERSION) {
   const ids = id === 'my-profile' ? Object.entries(seedAdditions).filter(([version]) => Number(version) > current).flatMap(([, list]) => list) : [];
   const additions = demoWardrobe().filter(g => ids.includes(g.id) && !profile.wardrobe.some(existing => existing.id === g.id));
   const refreshed = refreshSamples({...profile, wardrobe: [...profile.wardrobe, ...additions], seedVersion: SEED_VERSION}, current < 7);
   // The owner confirmed one price for every long-sleeve boatneck.
   const migrated = uniqueSaved(syncOwnerPrices({...refreshed, wardrobe: refreshed.wardrobe.map(g => current < 32 && g.sample && /^(brown|pink|white)-boatneck$/.test(g.id) ? {...g, price: 38, currency: 'USD', demoPrice: false, priceSource: undefined} : g)}));
   // The owner is a True Spring (warm, clear colors) and no longer favors these prints.
   if (current < 42 && id === 'my-profile' && migrated.preferences) {
    const kept = migrated.preferences.patterns.split(',').map(v => v.trim()).filter(v => v && !/^(stripe[sd]?|argyle|houndstooth)$/i.test(v));
    const colors = migrated.preferences.colors.split(',').map(v => v.trim()).filter(Boolean);
    const warm = colors.filter(v => !/^(black|baby blue|blush|lilac|muted turquoise|navy|burgundy)$/i.test(v));
    migrated.preferences = {...migrated.preferences, patterns: [...new Set(['solid', ...kept])].join(', ')};
    if (warm.length < colors.length) migrated.preferences.colors = [...new Set([...myPreferences().colors.split(', '), ...warm])].join(', ');
   }
   localStorage.setItem(key(id), JSON.stringify(migrated));
   return migrated;
  }
  if(profile!==parsed)localStorage.setItem(key(id),JSON.stringify(profile));
  return profile.wardrobe.some(g => asTop(g) !== g) ? {...profile, wardrobe: profile.wardrobe.map(asTop)} : profile;
 },
 save(profile: Profile) { if (profile.id === 'alice') throw new Error('This demo profile has been removed.'); localStorage.setItem(key(profile.id), JSON.stringify(uniqueSaved(profile))); },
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
const lexicon: Record<string, string[]> = {
 'date-night':['date','date night'], evening:['evening','going out','party','drinks','night'], work:['work','office','professional'], casual:['casual','everyday'], romantic:['romantic','feminine'], minimalist:['minimalist','minimal'], preppy:['preppy'], '90s minimalism':['90s','90s-inspired'], 'Scandinavian minimalism':['scandinavian'],
 floral:['floral','florals'], houndstooth:['houndstooth'], argyle:['argyle'], black:['black'], chocolate:['chocolate','brown'], blue:['blue'], green:['green'], red:['red','crimson'], blush:['pink','blush'], cream:['cream','ivory'], 'butter yellow':['butter yellow','buttercream','yellow','lemonade'], poolside:['poolside'],
 satin:['satin'], lace:['lace'], sheer:['sheer'], cardigan:['cardigan','cardigans'], sweater:['sweater','sweaters','pullover','pullovers','jumper','jumpers','knitwear'], knit:['knit','knits'], boatneck:['boatneck','boat-neck','boat neck'], ribbed:['ribbed','rib-knit','rib knit'], icon:['little ribbed icon','icon tee','icon t-shirt'], bodysuit:['bodysuit','bodysuits','body suit'],
 flared:['flared','flare'], 'low-rise':['low-rise','low rise'], flats:['flats','ballet flat','ballet flats','ballerina flats'], boots:['boots'], sneakers:['sneakers','sneaker','tennis shoes','tennis shoe','trainers'], trousers:['trousers','pants'], skirt:['skirt','skirts','skort','skorts'], jeans:['jeans'], camisole:['camisole','cami'], halter:['halter'], 'nine west':['nine west']
};
export interface Intent { required: string[]; excluded: string[]; styles: string[]; occasions: string[]; cold: boolean; hot: boolean; rain: boolean; snow: boolean; wind: boolean; seasons: string[]; temperatureC?: number; temperature?: string; temperatureError?: string; novelty: boolean; monochrome: boolean; spring: boolean; picnic: boolean; cute: boolean; accents: string[] }
function isNegated(before: string): boolean {
 return /\b(?:avoid|without|no|not|exclude)\s+(?:(?:any|the|a|too)\s+)?(?:(?:black|brown|green|red|blue|pink|white|cream|ribbed)\s+)*(?:(?:[a-z]+(?:[- ][a-z]+)?)(?:\s*,\s*|\s+(?:and|or)\s+))*$/.test(before.replace(/\bnine west\s+/g, ''));
}
function hasPositiveCue(text: string, expression: RegExp): boolean {
 return [...text.matchAll(expression)].some(match => !isNegated(text.slice(Math.max(0, match.index - 100), match.index)));
}
export function interpret(prompt: string): Intent {
 const styleIntent = interpretStyleIntent(prompt, isNegated);
 const text = styleIntent.rest; const required: string[] = [], excluded: string[] = [], styles: string[] = [], occasions: string[] = [];
 for (const [term, aliases] of Object.entries(lexicon)) {
  const escaped=[...aliases].sort((a,b)=>b.length-a.length).map(alias=>alias.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
  const re=new RegExp(`\\b(?:${escaped})\\b`,'g');let match:RegExpExecArray|null;
  while((match=re.exec(text))){const before=text.slice(Math.max(0,match.index-100),match.index);if(isNegated(before))excluded.push(term);else if(['date-night','evening','work','casual'].includes(term))occasions.push(term);else if(['romantic','minimalist','preppy','90s minimalism','Scandinavian minimalism'].includes(term))styles.push(term);else required.push(term);}
 }
 // "a romantic twist" asks for one accent piece, not a whole look in that style.
 const accents = styles.filter(style => new RegExp(`\\b(?:${lexicon[style].join('|')})\\s+(?:twist|touch|accent|edge|hint|flair)\\b|\\b(?:twist|touch|hint) of (?:${lexicon[style].join('|')})\\b`, 'i').test(text));
 styles.splice(0, styles.length, ...styles.filter(style => !accents.includes(style)), ...styleIntent.aesthetics);
 excluded.push(...styleIntent.excludedAesthetics);
 const seasons = ['spring','summer','autumn','winter'].filter(season=>hasPositiveCue(text,new RegExp(`\\b${season==='autumn'?'(?:autumn|fall)':season==='spring'?'(?:spring|easter)':season}\\b`,'g')));
 const degrees = [...text.matchAll(/(?:^|[^\w.])(-?\d+(?:\.\d+)?)\s*(?:°\s*|degrees?\s*)?(c(?:elsius)?|f(?:ahrenheit)?)\b/g),
   ...text.matchAll(/(?:^|[^\w.])(-?\d+(?:\.\d+)?)\s*(?:°|degrees?\b)(?!\s*(?:c(?:elsius)?|f(?:ahrenheit)?)\b)/g)].find(match=>!isNegated(text.slice(0,match.index)));
  // A temperature without a unit is Fahrenheit.
  const unit=degrees&&(degrees[2]?.startsWith('c'))?'C':'F';
 const temperatureC=degrees ? unit==='F'?(Number(degrees[1])-32)*5/9:Number(degrees[1]) : undefined;
 const temperatureError=temperatureC!==undefined && (temperatureC < -90 || temperatureC > 60) ? 'Please enter a temperature between -130°F and 140°F (or -90°C and 60°C).' : undefined;
 // A typed "feels like" value counts alongside the stated temperature.
 const felt=text.match(/\bfeels[ -]like\s+(-?\d+(?:\.\d+)?)\s*(?:(?:°|degrees?)\s*)?(c(?:elsius)?|f(?:ahrenheit)?)?(?=\s*(?:[°,.;!?)]|$))/);
 const feltC=felt ? felt[2]?.startsWith('c')?Number(felt[1]):(Number(felt[1])-32)*5/9 : undefined;
 const stated=[temperatureC,feltC].filter((value):value is number=>value!==undefined);
 const chilly=stated.some(value=>value<16);
 const snow=hasPositiveCue(text,/\b(?:snow|snowy|snowing|icy(?![ -]+(?:blue|palette|colou?rs?|mood|vibes?|tones?))|ice(?![ -]+(?:princess|queen|skating|rink|vibes?|blue)))\b/g);
 return {accents:[...new Set(accents)],required:[...new Set(required)],excluded:[...new Set(excluded)],styles,occasions,seasons,snow,temperatureC,temperature:degrees?`${Number(degrees[1])}°${unit}`:undefined,temperatureError,
  cold:snow || (stated.length?chilly:hasPositiveCue(text,/\b(cold|cool|chilly|winter|warm layers)\b/g)),
  hot:stated.length?!chilly && stated.some(value=>value>=25):hasPositiveCue(text,/\b(hot|heat|summer|warm weather|warm day|breathable)\b/g),
  rain:hasPositiveCue(text,/\b(rain|rainy|wet|rain-ready)\b/g),wind:hasPositiveCue(text,/\b(wind|windy|breezy)\b/g),novelty:/\b(different|rediscover|new combination)\b/.test(text),
  monochrome:hasPositiveCue(text,/\b(monochrome|monochromatic|tonal|tone on tone)\b/g),
  spring:hasPositiveCue(text,/\b(spring|easter)\b/g), picnic:hasPositiveCue(text,/\b(picnic|picnics)\b/g), cute:hasPositiveCue(text,/\b(cute|sweet|playful)\b/g)};
}
const textFor = (g: Garment) => [g.name,g.color,g.pattern,g.texture,g.silhouette,...g.styles,...g.occasions].join(' ').toLowerCase();
export function matchesGarment(g: Garment, term: string): boolean {
 const family:Record<string,string>={black:'black',chocolate:'brown',blue:'blue',green:'green',red:'red',blush:'pink',cream:'white','butter yellow':'yellow'};
 if(family[term]) return colorFamily(g.color)===family[term];
 if(term==='sweater')return g.category==='top' && /\b(?:sweaters?|cardigans?|knits?|knitted|knitwear|henleys?|pullovers?|jumpers?|hoodies?|sweatshirts?|polo[ -]sweaters?|sweater[ -]vests?)\b/i.test(`${g.name} ${g.texture} ${g.silhouette}`);
 // Brands live in the notes; the stable id covers profiles saved with the earlier name.
 if(term==='nine west') return g.id==='nine-west-flats' || /\bnine west\b/i.test(`${g.name} ${g.notes}`);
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
 black:['black'], white:['white','ivory','cream'], brown:['brown','chocolate','taupe','beige','oatmeal'], blue:['blue','denim','navy','aqua'],
 red:['red','crimson','merlot','burgundy'], pink:['pink','blush','rose'], green:['green'], yellow:['yellow'], gray:['gray','grey'], purple:['purple','lilac','plum'], turquoise:['turquoise']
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
type Items = [Garment,Garment,Garment];
const neutralFamilies = ['black','white','gray','brown'];
const clashingColors = ['red|green','red|pink','red|purple','red|turquoise','red|yellow','yellow|purple','yellow|pink','green|purple','pink|turquoise'];
// Denim and deep wine shades behave like neutrals when judging clashes.
function accentFamily(g: Garment): string | undefined {
 const family = colorFamily(g.color);
 if (!family || neutralFamilies.includes(family) || /denim|merlot|burgundy/.test(`${g.color} ${g.texture}`.toLowerCase())) return undefined;
 return /turquoise/.test(g.color.toLowerCase()) ? 'turquoise' : family;
}
function hasColorClash(items: Items): boolean {
 const accents = items.map(accentFamily);
 return accents.some((a, i) => accents.slice(i + 1).some(b => a && b && (clashingColors.includes(`${a}|${b}`) || clashingColors.includes(`${b}|${a}`))));
}
// Small chest graphics read as solid; any other print on both halves competes.
const boldPrint = (g: Garment) => !!g.pattern && !/^(solid|plain|graphic)$/i.test(g.pattern.trim());
// Two prints can share a look when they differ, one is quiet and their colors coordinate.
const quietPrint = (g: Garment) => /stripe|micro|tonal|delicate|subtle|dot/i.test(g.pattern);
function printsComplement(top: Garment, bottom: Garment): boolean {
 const upper = colorFamily(top.color), lower = colorFamily(bottom.color);
 const coordinated = upper === lower || [upper, lower].some(family => !!family && neutralFamilies.includes(family));
 return top.pattern.trim().toLowerCase() !== bottom.pattern.trim().toLowerCase() && (quietPrint(top) || quietPrint(bottom)) && coordinated;
}
export const patternsClash = (top: Garment, bottom: Garment) => boldPrint(top) && boldPrint(bottom) && !printsComplement(top, bottom);
// Neighbouring shades that read as matching rather than contrasting.
const harmoniousColors = ['blue|turquoise','blue|purple','pink|purple','green|yellow','green|turquoise','blue|green'];
function colorScore([top,bottom,shoes]: Items, monochrome: boolean): number {
 const colors = [top,bottom,shoes].map(g => colorFamily(g.color));
 let score = 0;
 if (colors[0] && colors[1]) score += colors[0] === colors[1] ? (monochrome ? 7 : -1) : (monochrome ? -3 : 3);
 const upper = accentFamily(top), lower = accentFamily(bottom);
 if (!monochrome && upper && lower && upper !== lower && !harmoniousColors.includes(`${upper}|${lower}`) && !harmoniousColors.includes(`${lower}|${upper}`)) score -= 4;
 if (colors[2] && colors[0] && colors[1]) {
  const coordinates = colors[2] === colors[0] || colors[2] === colors[1];
  score += monochrome ? (colors[2] === colors[0] && colors[2] === colors[1] ? 4 : -2) : (coordinates ? 1 : 0);
 }
 if(colors.slice(0,2).some(color=>color && neutralFamilies.includes(color))) score+=3;
 if(!monochrome && hasColorClash([top,bottom,shoes])) score-=10;
 return score;
}
// A closed cardigan is worn untucked, so its hem and shape have to work with the bottom's volume.
function silhouettesClash(top: Garment, bottom: Garment): boolean {
 const upper = top.silhouette.toLowerCase(), lower = `${bottom.name} ${bottom.silhouette}`.toLowerCase();
 // Volume on both halves swamps the shape.
 if (/oversized|boxy|loose|blouson/.test(upper) && /wide[ -]leg|palazzo|baggy|maxi/.test(lower)) return true;
 if (!/cardigan/i.test(top.name) || top.sleeveLength !== 'long' || !/fitted|slim|tailored/.test(upper)) return false;
 if (/wide[ -]leg|palazzo|baggy/.test(lower)) return true;
 return /hip[ -]length/.test(upper) && /pleated/.test(lower) && /skirt|skort/.test(lower);
}
function silhouetteScore([top,bottom,shoes]: Items): number {
 const upper = top.silhouette.toLowerCase(), lower = bottom.silhouette.toLowerCase();
 const slimTop = /fitted|slim|tailored|cropped/.test(upper), looseTop = /relaxed|oversized|boxy|loose|blouson/.test(upper);
 const fullBottom = /wide|flare|pleated|midi|maxi|full/.test(lower), leanBottom = !fullBottom && /straight|slim|skinny|mini|micro|skort|pencil/.test(lower);
 let score = 0;
 if (slimTop && fullBottom) score += 3;
 else if (slimTop && leanBottom) score += 2;
 else if (looseTop && leanBottom) score += 3;
 else if (looseTop && fullBottom) score -= 3;
 const footwear = textFor(shoes);
 if (/knee-high/.test(footwear)) score += /mini/.test(lower) ? 1 : /wide|flare|straight/.test(lower) ? -1 : 0;
 return score;
}
// 0 sporty, 1 casual, 2 smart, 3 polished.
function formality(g: Garment): number {
 const description = textFor(g);
 if (/sneaker|tennis|graphic|hoodie|athletic|sweatshirt|t-shirt/.test(description)) return 0;
 if (/office siren|tailor|satin|heel|evening/.test(description)) return 3;
 if (/denim|jeans/.test(description)) return 1;
 return 2;
}
function styleScore(items: Items, relaxed: boolean): number {
 const [top,bottom,shoes] = items;
 let score = 0;
 if(top.styles.some(style=>bottom.styles.includes(style))) score+=3;
 if(shoes.styles.some(style=>top.styles.includes(style)||bottom.styles.includes(style))) score+=1;
 // Sporty pieces are as appropriate as casual ones for relaxed plans.
 const levels = items.map(g => relaxed ? Math.max(1, formality(g)) : formality(g));
 score -= Math.max(0, Math.max(...levels) - Math.min(...levels) - 1) * 1.5;
 return score;
}
function fabricScore(items: Items): number {
 const [top,bottom] = items;
 let score = 0;
 const patterned = items.filter(g => g.pattern && !/^(solid|plain)$/i.test(g.pattern));
 if (patterned.includes(top) && patterned.includes(bottom)) score -= printsComplement(top, bottom) ? 3 : 12;
 else if (patterned.length > 1) score -= 4;
 const upper = `${top.texture} ${top.material}`.toLowerCase(), lower = `${bottom.texture} ${bottom.material}`.toLowerCase();
 if (/sheer|chiffon|lace/.test(upper) && /sheer|chiffon|lace/.test(lower)) score -= 3;
 if ([/satin/, /leather/, /denim/].some(fabric => fabric.test(upper) && fabric.test(lower))) score -= 2;
 if (/velvet/.test(`${upper} ${lower}`) && /linen/.test(`${upper} ${lower}`)) score -= 2;
 const heavy = /cashmere|wool|fleece|tweed/, airy = /linen|chiffon|sheer/;
 if ((heavy.test(upper) && airy.test(lower)) || (airy.test(upper) && heavy.test(lower))) score -= 2;
 if (/knit|satin|poplin|chiffon/.test(upper) && /denim|tailor|twill/.test(lower)) score += 1;
 return score;
}
function timeScore(items: Items, daypart: Daypart, occasions: string[]): number {
 const late = daypart === 'evening' || daypart === 'night';
 return items.reduce((total, g) => {
  const eveningPiece = g.occasions.some(o => /dinner|evening|date-night/i.test(o));
  const dayPiece = g.occasions.some(o => /work|casual/i.test(o));
  if (late) return total + (eveningPiece ? 1.5 : 0) - (formality(g) === 0 && !occasions.includes('casual') ? 1 : 0);
  return total + (dayPiece ? 1 : 0) - (eveningPiece && !dayPiece && !occasions.length ? 2 : 0);
 }, 0);
}
const shapeOf = (g: Garment) => g.silhouette.toLowerCase().match(/oversized|boxy|relaxed|fitted|tailored|cropped|wide|flare|pleated|straight|slim|a-line|mini|midi/)?.[0] ?? 'other';
const fabricOf = (g: Garment) => `${g.material} ${g.texture}`.toLowerCase().match(/denim|linen|cashmere|wool|satin|lace|sheer|chiffon|leather|velvet|knit|cotton|polyester|viscose/)?.[0] ?? 'other';
function outfitTraits(wardrobe: Garment[]) {
 const byId = new Map(wardrobe.map(g => [g.id, g]));
 const cache = new Map<string, string[]>();
 return (ids: string[]): string[] => {
  const pair = `${ids[0]}|${ids[1]}`;
  let traits = cache.get(pair);
  if (!traits) {
   const top = byId.get(ids[0]), bottom = byId.get(ids[1]);
   traits = top && bottom ? [
    `color:${colorFamily(top.color)}+${colorFamily(bottom.color)}`,
    `shape:${shapeOf(top)}+${shapeOf(bottom)}`,
    `print:${boldPrint(top)}+${boldPrint(bottom)}`,
    `fabric:${fabricOf(top)}+${fabricOf(bottom)}`,
    ...top.styles.filter(style => bottom.styles.includes(style)).map(style => `style:${style}`)
   ] : [];
   cache.set(pair, traits);
  }
  return traits;
 };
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
export interface OutfitDimensions {
 request: number; weather: number; timeOfDay: number; personal: number; feedback: number;
 color: number; silhouette: number; style: number; fabric: number; variety: number; mood: number;
}
export interface RankedOutfit { rank: number; items: [string,string,string]; score: number; dimensions: OutfitDimensions; colorClash: boolean }
export interface RecommendOptions { context?: RecommendationContext; random?: () => number }
export interface Recommendation { outfit?: Outfit; error?: string; ranked: RankedOutfit[]; candidates: RankedOutfit[]; selected?: RankedOutfit }

// Bare "warm" and "sunny" also describe colours and garments, so those uses are not read as weather.
function statedSky(prompt: string): {dry: boolean; warm: boolean; calm: boolean} {
 const text = prompt.toLowerCase();
 return {
  dry: hasPositiveCue(text, /\b(?:sunny(?!\s+yellow)|sunshine|dry(?![- ]clean)|clear (?:skies|sky|day|weather))\b/g),
  warm: hasPositiveCue(text, /\b(?:mild|warm(?!\s+(?:layers?|red|brown|colou?rs?|tones?|knit|sweater|cardigan|coat|jacket|top|boots|pieces?|outfit)))\b/g),
  calm: hasPositiveCue(text, /\b(?:calm|windless)\b/g)
 };
}
// A request that states conditions takes precedence over live or manually entered weather.
function withConditions(intent: Intent, prompt: string, weather?: Conditions): Intent {
 if (!weather) return intent;
 const text = prompt.toLowerCase();
 const sky = statedSky(prompt);
 const stated = intent.temperatureC !== undefined || intent.cold || intent.hot || sky.warm || intent.seasons.some(season => season !== 'spring');
 const denied = (word: string) => new RegExp(`\\b(?:no|not|without)\\s+(?:${word})`).test(text);
 // Either reading can signal cold or heat; cold wins so there is never too little to wear.
 const readings = [weather.temperatureC, weather.apparentTemperatureC].filter((value): value is number => value !== undefined);
 const chilly = readings.some(value => value < 16), heat = !chilly && readings.some(value => value >= 25);
 const tooWarmForSnow = sky.warm || intent.hot || (intent.temperatureC ?? 0) >= 16;
 const snow = intent.snow || (!!weather.snow && !denied('snow') && !sky.dry && !tooWarmForSnow);
 return {...intent, snow,
  cold: intent.cold || (!stated && (snow || chilly)),
  hot: intent.hot || ((!stated || (sky.warm && !intent.cold && intent.temperatureC === undefined)) && heat),
  rain: intent.rain || (!!weather.rain && !denied('rain') && !sky.dry),
  wind: intent.wind || ((weather.windKmh ?? 0) >= 30 && !denied('wind') && !sky.calm)};
}
const toFahrenheit = (celsius: number) => Math.round(celsius * 9 / 5 + 32);
function describeWeather(context?: RecommendationContext): string {
 const weather = context?.weather; if (!weather) return '';
 const parts = [
  weather.temperatureC === undefined ? '' : `${toFahrenheit(weather.temperatureC)}°F`,
  weather.apparentTemperatureC === undefined ? '' : `feels like ${toFahrenheit(weather.apparentTemperatureC)}°F`,
  weather.rain ? 'rain' : '', weather.snow ? 'snow' : '', (weather.windKmh ?? 0) >= 30 ? 'windy' : ''
 ].filter(Boolean);
 if (!parts.length) return '';
 const source = weather.source === 'open-meteo' ? 'Current weather (Open-Meteo)' : 'Conditions you entered';
 return ` ${source}${weather.locationLabel ? ` for ${weather.locationLabel}` : ''}: ${parts.join(', ')}.`;
}
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

function recommend(profile: Profile, prompt: string, locked: Partial<Record<Garment['category'], string>> = {}, excludedIds: string[] = [], options: RecommendOptions = {}): Recommendation {
  const fail = (error: string): Recommendation => ({error, ranked: [], candidates: []});
  const asked = interpret(prompt); if(asked.temperatureError) return fail(asked.temperatureError);
  const skating=hasPositiveCue(prompt.toLowerCase(),/\b(?:ice[ -]?skating|ice rink)\b/g);
  const intent = withConditions({...asked,cold:asked.cold||(skating&&!asked.hot&&asked.temperatureC===undefined)}, prompt, options.context?.weather);
  const styleIntent=interpretStyleIntent(prompt,isNegated);
  const mood=interpretStylingMood(styleIntent.rest,isNegated);
  const hasMood=Object.keys(mood.traits).length>0;
  const daypart: Daypart | undefined = /\b(tonight|night)\b/i.test(prompt) ? 'night' : /\bmorning\b/i.test(prompt) ? 'morning' : /\b(afternoon|noon|midday|daytime)\b/i.test(prompt) ? 'afternoon' : asked.occasions.includes('evening') ? 'evening' : options.context?.localTime?.daypart;
  const available = profile.wardrobe.filter(g => !excludedIds.includes(g.id) && !intent.excluded.some(t => matchesGarment(g,t)));
  for (const term of intent.required) if (!available.some(g => matchesGarment(g,term))) return fail(`No available garment matches “${term}”. Try editing your request or adding the piece to your wardrobe.`);
  const groups = (['top','bottom','shoes'] as const).map(category => available.filter(g => g.category === category && (!locked[category] || g.id === locked[category])));
  if (groups.some(g => !g.length)) return fail('Add an available top, bottom and pair of shoes to create an outfit.');
  const recent = profile.history.slice(0, 12).map(signature => signature.split('|'));
  const seen = new Set(profile.history);
  // Per-garment scores are computed once; every combination is then scored.
  const garmentScores = new Map(available.map(g => [g.id, {
   request: intent.styles.filter(s => matchesGarment(g,s)).length * 5 + intent.occasions.filter(o => matchesGarment(g,o)).length * 7 + styleIntentScore(g, styleIntent),
   weather: contextScore(g, intent),
   mood:hasMood?garmentMoodTraits(g):{},
   personal: personalScore(g, profile) + (profile.preferences.cpw && intent.novelty ? 1 / (1 + g.wears) : 0),
   feedback: profile.preferences.learning ? Math.max(-2,Math.min(2,profile.feedback[g.id] || 0)) : 0
  }]));
  const taste = learnTaste(profile, outfitTraits(profile.wardrobe));
  const ranked: RankedOutfit[] = [];
  const clashing = new Set<RankedOutfit>();
  // Boatnecks differ only by colour, so a named colour has to land on the boatneck itself.
  const boatnecks = intent.required.includes('boatneck') ? available.filter(g => intent.required.every(term => matchesGarment(g,term))) : [];
  // "Red cardigan" means one piece that is both, when the wardrobe has one.
  const colorTerms = ['black','chocolate','blue','green','red','blush','cream','butter yellow'];
  const aliasPattern = (term: string) => `(?:${lexicon[term].join('|')})`;
  const paired = intent.required.filter(term => colorTerms.includes(term)).flatMap(color => intent.required
   .filter(term => !colorTerms.includes(term) && new RegExp(`\\b${aliasPattern(color)}\\s+${aliasPattern(term)}\\b`, 'i').test(prompt))
   .map(term => available.filter(g => matchesGarment(g,color) && matchesGarment(g,term))))
   .filter(matches => matches.length);
  for (const top of groups[0]) for (const bottom of groups[1]) for (const shoes of groups[2]) {
   const items: Items = [top,bottom,shoes]; if (!intent.required.every(term => items.some(g => matchesGarment(g,term)))) continue;
   if (boatnecks.length && !items.some(g => boatnecks.includes(g))) continue;
   if (!paired.every(matches => items.some(g => matches.includes(g)))) continue;
   const parts = items.map(g => garmentScores.get(g.id)!);
   const ids: [string,string,string] = [top.id,bottom.id,shoes.id];
   let variety = 0;
   for (let i = 0; i < items.length; i++) variety -= Math.min(6, recent.reduce((total, entry, index) => total + (entry[i] === ids[i] ? 12 - index * 0.6 : 0), 0));
   if (seen.has(ids.join('|'))) variety -= intent.novelty ? 8 : 3;
   // Repeating a mood should not lose its defining traits merely to avoid a recently shown piece.
   if(hasMood&&!intent.novelty)variety*=.25;
   const dimensions: OutfitDimensions = {
	request: sum(parts.map(p => p.request)) + intent.accents.filter(style => items.some(g => matchesGarment(g,style))).length * 9,
	mood:hasMood?stylingMoodScore(mood,parts.map(p=>p.mood)):0,
	weather: sum(parts.map(p => p.weather)) - (intent.rain && /sneaker|tennis/.test(shoes.name.toLowerCase()) ? 1 : 0),
	timeOfDay: daypart ? timeScore(items, daypart, intent.occasions) : 0,
	personal: sum(parts.map(p => p.personal)),
	feedback: sum(parts.map(p => p.feedback)) + learnedOutfitScore(items,profile) + taste(ids),
	color: colorScore(items, intent.monochrome),
	silhouette: silhouetteScore(items),
	style: styleScore(items, intent.picnic || intent.occasions.includes('casual')),
	fabric: fabricScore(items),
	variety
   };
   ranked.push({rank: 0, items: ids, score: sum(Object.values(dimensions)), dimensions, colorClash: !intent.monochrome && hasColorClash(items)});
   if (patternsClash(top,bottom) || silhouettesClash(top,bottom)) clashing.add(ranked[ranked.length-1]);
  }
  if (!ranked.length) return fail('Those requirements cannot be combined with the available pieces. Try relaxing one request.');
  ranked.sort((a, b) => b.score - a.score);
  ranked.forEach((candidate, index) => { candidate.rank = index + 1; });

  // Clashing prints or shapes are offered only when the locked or requested pieces leave no alternative.
  const complementary = ranked.filter(c => !clashing.has(c));
  const pool = complementary.length ? complementary : ranked;
  // The random band never trades away the requested occasion, conditions or harmony, or introduces a clash.
  // A mood is anchored to its best match before the repeat penalty, so variety cannot drift away from it.
  const merit = (c: RankedOutfit) => c.score - c.dimensions.variety;
  const best = hasMood && !intent.novelty ? pool.reduce((top, c) => merit(c) > merit(top) ? c : top) : pool[0];
  const fit = (c: RankedOutfit) => c.dimensions.request + c.dimensions.weather;
  const moodFit = (c: RankedOutfit) => c.dimensions.mood;
  const harmony = (c: RankedOutfit) => c.dimensions.color + c.dimensions.fabric;
  const candidates = pool.filter(c => c.score >= best.score - 12 && fit(c) >= fit(best) - 2 && moodFit(c) >= moodFit(best) - 2 && harmony(c) >= harmony(best) - 5 && (best.colorClash || !c.colorClash)).slice(0, 5);
  const roll = options.random ? options.random() : Math.random();
  const selected = candidates[Math.max(0, Math.min(candidates.length - 1, Math.floor(roll * candidates.length) || 0))];

  const [top,bottom,shoes] = selected.items.map(id => available.find(g => g.id === id)!);
  const inSentence=(garment:Garment)=>garment.sample && demoWardrobe().some(sample=>sample.id===garment.id && sample.name===garment.name) && (garment.name.match(/\s[A-Z]/g)?.length ?? 0) < 3 ? garment.name.charAt(0).toLowerCase()+garment.name.slice(1) : garment.name;
  const chosen=[top,bottom,shoes];
  const shownBy=styleIntent.show.flatMap(area=>{const piece=chosen.find(g=>styleIntentScore(g,{...styleIntent,show:[area],cover:[],nightOut:false})>0);return piece?[` The ${inSentence(piece)} shows off your ${area}.`]:[];}).join('');
  const styled=[...intent.styles,...intent.accents].flatMap(style=>{const pieces=chosen.filter(g=>matchesGarment(g,style));return pieces.length?[` ${style.charAt(0).toUpperCase()+style.slice(1)}: ${pieces.map(inSentence).join(', ')}.`]:[];}).join('');
  const context = intent.spring && intent.picnic ? ' The selection considers your spring picnic request and the details saved for each piece.' : intent.spring ? ' The selection considers your spring request and the details saved for each piece.' : intent.picnic ? ' The selection considers your picnic request and the details saved for each piece.' : '';
  const weather = `${intent.temperature?` You supplied ${intent.temperature}.`:''}${intent.seasons.some(season=>season!=='spring')?` Seasonal context: ${intent.seasons.join(', ')}.`:''}${intent.cold ? ' For cooler conditions, consider an additional layer if needed.' : ''}${intent.hot?' Lighter fabrics are prioritized for warmer conditions.':''}${intent.rain ? ' Check footwear and add rain protection if needed; rain suitability is not known.' : ''}${intent.wind?' Consider wind protection and secure loose hems.':''}${intent.snow?' Check traction and add appropriate insulation; snow suitability is not known.':''}${(asked.seasons.length||asked.temperature||asked.cold||asked.hot||asked.rain||asked.wind||asked.snow||(options.context?.weather && Object.values(statedSky(prompt)).some(Boolean)))?(options.context?.weather?' Conditions stated in your request take priority.':' Conditions come from your request, not live weather.'):''}${describeWeather(options.context)}`;
  return {ranked, candidates, selected, outfit:{id:crypto.randomUUID(),items:[top.id,bottom.id,shoes.id],prompt,explanation:`${top.name} pairs with ${inSentence(bottom)} and ${inSentence(shoes)} for a look drawn from your wardrobe.${shownBy}${styled}${mood.labels.length?` Mood associations: ${mood.labels.join(', ')}; these are soft preferences based on your saved garment details, not required pieces.`:''}${context}${weather}${skating?' For the rink, wear actual ice skates; the pictured shoes are for before or after skating. Check freedom of movement, secure loose hems and add suitable warm layers.':''}`,favorite:false,created:Date.now()}};
}

export const OutfitRecommendationService = {
 // Picks randomly (Math.random unless injected) among up to 5 of the best ranked outfits.
 recommend,
 // Without options: always the top-ranked outfit. With options (even {}): same random pick as recommend.
 generate(profile: Profile, prompt: string, locked: Partial<Record<Garment['category'], string>> = {}, excludedIds: string[] = [], options?: RecommendOptions): {outfit?: Outfit; error?: string} {
  const {outfit, error} = recommend(profile, prompt, locked, excludedIds, options ?? {random: () => 0});
  return outfit ? {outfit} : {error};
 }
};
