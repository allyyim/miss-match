import { colorFamilies } from './colorFamilies';
import type { Garment } from './model';

const groups = [
 ['short-sleeve','Short-sleeve tops'], ['long-sleeve','Long-sleeve tops'], ['sleeveless','Sleeveless tops'],
 ['jeans','Jeans'], ['trousers','Trousers'], ['shorts','Shorts'], ['skirts','Skirts'],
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
  if(/\bskirt|\bskorts?\b/.test(details))return 'skirts';
  if(/\bshorts\b/.test(details))return 'shorts';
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
// Whites, then the rainbow, then neutrals.
const shades=['white','pink','red','yellow','green','blue','purple','beige','brown','gray','black'];
// Approximate lightness of each color name, used to run one color from lightest to darkest.
const lightness:Record<string,number>={
 white:100,cream:99,ivory:98,
 blush:82,pink:70,rose:60,
 red:45,crimson:38,ruby:35,merlot:25,burgundy:22,
 yellow:75,gold:65,
 sage:65,green:45,olive:35,
 aqua:75,turquoise:60,denim:50,blue:50,teal:40,navy:20,
 lilac:72,lavender:70,purple:40,plum:25,
 oatmeal:82,beige:75,nude:72,tan:62,camel:55,taupe:45,
 brown:35,mocha:30,cacao:28,chocolate:22,
 silver:80,grey:55,gray:55,charcoal:25,black:5
};

function shadeLightness(color:string){
 const named=color.split(/[^a-z]+/).flatMap(word=>lightness[word]??[]);
 const base=named.length?Math.max(...named):50;
 if(/\bpale\b/.test(color))return base+20;
 if(/\b(?:baby|light|butter|buttercream)\b/.test(color))return base+15;
 return /\b(?:dark|deep)\b/.test(color)?base-15:base;
}

function sortKey(item:Garment):[number,number,number,string]{
 const name=item.name.toLowerCase(),color=item.color.toLowerCase();
 const families=colorFamilies(color);
 // Multicolor pieces follow the solid colors.
 const hue=families.length&&families.length<3?Math.min(...families.map(family=>shades.indexOf(family))):shades.length;
 return [types.find(([,pattern])=>pattern.test(name))?.[0]??5,hue,-shadeLightness(color),`${item.texture} ${item.material} ${name}`.toLowerCase()];
}

function byLook(a:Garment,b:Garment){
 const [typeA,hueA,depthA,fabricA]=sortKey(a),[typeB,hueB,depthB,fabricB]=sortKey(b);
 return hueA-hueB||depthA-depthB||typeA-typeB||fabricA.localeCompare(fabricB);
}

export function groupWardrobe(items:Garment[]) {
 const grouped=new Map<WardrobeGroup,Garment[]>();
 for(const item of items){const key=groupFor(item),group=grouped.get(key);if(group)group.push(item);else grouped.set(key,[item]);}
 return groups.flatMap(([id,label])=>{const pieces=grouped.get(id);return pieces?[{id,label,items:pieces.sort(byLook)}]:[];});
}
