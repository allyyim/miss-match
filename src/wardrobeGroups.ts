import { colorFamilies } from './colorFamilies';
import type { Garment } from './model';

const groups = [
 ['short-sleeve','Short-sleeve tops'], ['long-sleeve','Long-sleeve tops'], ['sleeveless','Sleeveless tops'],
 ['jeans','Jeans'], ['trousers','Trousers'], ['skirts','Skirts'],
 ['sneakers','Sneakers'], ['boots','Boots'], ['flats','Flats'],
 ['mary-janes','Mary Janes'], ['loafers','Loafers'], ['sandals','Sandals'],
 ['heels','Heels'], ['other','Other']
] as const;
type WardrobeGroup = typeof groups[number][0];

function groupFor(item:Garment):WardrobeGroup {
 const details=`${item.name} ${item.silhouette}`.toLowerCase();
 if(item.category==='top'){
  if(item.sleeveLength)return item.sleeveLength==='short'?'short-sleeve':item.sleeveLength==='long'?'long-sleeve':'sleeveless';
  const sleeves=`${details} ${item.notes}`.toLowerCase();
  if(/\bsleeveless\b|\btank\b|\bcamisole\b/.test(sleeves))return 'sleeveless';
  if(/\blong[ -]sleeve|\bwrist[ -]length/.test(sleeves))return 'long-sleeve';
  if(/\bshort[ -]sleeve|\bt[ -]?shirt\b|\btee\b/.test(sleeves))return 'short-sleeve';
 }else if(item.category==='bottom'){
  if(/\bskirt/.test(details))return 'skirts';
  if(/\bjeans?\b|\bdenim\b/.test(details))return 'jeans';
  if(/\btrousers?\b|\bpants?\b|\bslacks?\b/.test(details))return 'trousers';
 }else{
  if(/\bsneakers?\b|\btrainers?\b|\btennis\b/.test(details))return 'sneakers';
  if(/\bboots?\b|\bbooties\b/.test(details))return 'boots';
  if(/\bmary[ -]*janes?\b/.test(details))return 'mary-janes';
  if(/\bloafers?\b/.test(details))return 'loafers';
  if(/\bsandals?\b/.test(details))return 'sandals';
  if(/\bheels?\b|\bheeled\b|\bpumps?\b|\bstilettos?\b|\bwedges?\b/.test(details))return 'heels';
  if(/\bflats?\b|\bballet\b|\bballerinas?\b/.test(details))return 'flats';
 }
 return 'other';
}

// Matched in order, so a "tank cardigan" is a cardigan and a "sweater vest" is a vest.
const types:[number,RegExp][]=[
 [8,/cardigan/],[7,/\bvest\b/],[2,/bodysuit/],[0,/\bblouse|(?<!t[ -])\bshirt\b/],[1,/\btee\b|t[ -]shirt/],
 [3,/halter/],[4,/\btank\b|camisole/],[6,/sweater|pullover|hoodie|jumper|\bknit\b/],
 [1,/micro|skort/],[2,/mini/],[3,/midi/],[4,/maxi/]
];
const shades=['white','beige','brown','yellow','pink','red','purple','blue','green','gray','black'];

function sortKey(item:Garment):[number,number,number,string]{
 const name=item.name.toLowerCase(),color=item.color.toLowerCase();
 const families=colorFamilies(color);
 // Multicolor pieces follow the solid colors.
 const hue=families.length&&families.length<3?Math.min(...families.map(family=>shades.indexOf(family))):shades.length;
 const depth=/\b(?:pale|baby|light|butter)\b/.test(color)?0:/\b(?:dark|deep|navy)\b/.test(color)?2:1;
 return [types.find(([,pattern])=>pattern.test(name))?.[0]??5,hue,depth,`${item.texture} ${item.material} ${name}`.toLowerCase()];
}

function byLook(a:Garment,b:Garment){
 const [typeA,hueA,depthA,fabricA]=sortKey(a),[typeB,hueB,depthB,fabricB]=sortKey(b);
 return typeA-typeB||hueA-hueB||depthA-depthB||fabricA.localeCompare(fabricB);
}

export function groupWardrobe(items:Garment[]) {
 const grouped=new Map<WardrobeGroup,Garment[]>();
 for(const item of items){const key=groupFor(item),group=grouped.get(key);if(group)group.push(item);else grouped.set(key,[item]);}
 return groups.flatMap(([id,label])=>{const pieces=grouped.get(id);return pieces?[{id,label,items:pieces.sort(byLook)}]:[];});
}
