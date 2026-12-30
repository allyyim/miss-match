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

export function groupWardrobe(items:Garment[]) {
 const grouped=new Map<WardrobeGroup,Garment[]>();
 for(const item of items){const key=groupFor(item),group=grouped.get(key);if(group)group.push(item);else grouped.set(key,[item]);}
 return groups.flatMap(([id,label])=>{const pieces=grouped.get(id);return pieces?[{id,label,items:pieces}]:[];});
}
