import type { Garment } from './model';

type Trait = 'cool' | 'light' | 'warm' | 'dark' | 'delicate' | 'fluid' | 'polished' | 'sporty' | 'minimal' | 'bold';
type Traits = Partial<Record<Trait, number>>;
export interface StylingMood { traits: Traits; labels: string[] }

// A small local semantic vocabulary: concepts describe traits, never wardrobe IDs or outfits.
const concepts: {label: string; cues: RegExp; traits: Traits}[] = [
 {label:'icy tones', cues:/\b(?:ice|icy|frosty|frost|glacial|snowflake|snowflakes|elsa)\b/g, traits:{cool:2, light:.8}},
 {label:'fairytale softness', cues:/\b(?:princess|princesses|queen|fairytale|fairy tale|enchanted|ethereal|elsa)\b/g, traits:{delicate:1.2, fluid:1.4, polished:.3}},
 {label:'romantic details', cues:/\b(?:girly|feminine|romantic|coquette|balletcore|ballerina|ballet inspired|delicate|dainty)\b/g, traits:{delicate:1.5, fluid:.5}},
 {label:'soft movement', cues:/\b(?:flowy|flowing|floaty|fluid|swishy|airy|drapey|draped)\b/g, traits:{fluid:2, delicate:.5}},
 {label:'ocean tones', cues:/\b(?:ocean|oceanic|mermaid|mermaidcore|coastal|seaside|aquatic)\b/g, traits:{cool:1.5, light:.5, fluid:1}},
 {label:'earthy warmth', cues:/\b(?:earthy|autumnal|rustic|woodland|forest|cottagecore|cottage)\b/g, traits:{warm:1.5, delicate:.4, fluid:.4}},
 {label:'dark drama', cues:/\b(?:goth|gothic|vampy|witchy|noir|dark academia)\b/g, traits:{dark:1.8, polished:.6}},
 {label:'sunlit warmth', cues:/\b(?:sunset|golden|sunshine|sun kissed|tropical)\b/g, traits:{warm:1.5, light:.6, bold:.5}},
 {label:'sporty ease', cues:/\b(?:sporty|athletic|athleisure|active|skater)\b/g, traits:{sporty:1.5, minimal:.3}},
 {label:'understated polish', cues:/\b(?:minimalist|minimal|understated|quiet luxury|sleek|clean lines)\b/g, traits:{minimal:1.5, polished:.7}},
 {label:'bold expression', cues:/\b(?:bold|maximalist|vibrant|playful|statement|dramatic)\b/g, traits:{bold:1.5}}
];
const normalize = (text: string) => text.toLowerCase().replace(/[-\u2010-\u2014]/g, ' ');

export function interpretStylingMood(prompt: string, isNegated: (before: string) => boolean): StylingMood {
 const text=normalize(prompt), positive:Traits={}, negative:Traits={}, labels:string[]=[];
 for(const concept of concepts){
  let included=false;
  for(const match of text.matchAll(concept.cues)){
   const negated=isNegated(text.slice(Math.max(0,match.index-100),match.index));
   const target=negated?negative:positive;
   if(!negated)included=true;
   for(const [trait,weight] of Object.entries(concept.traits) as [Trait,number][]){
    target[trait]=Math.max(target[trait]??0,weight);
   }
  }
  if(included)labels.push(concept.label);
 }
 const traits:Traits={};
 for(const trait of new Set([...Object.keys(positive),...Object.keys(negative)]) as Set<Trait>){
  const weight=(positive[trait]??0)-(negative[trait]??0);
  if(weight)traits[trait]=weight;
 }
 return {traits,labels};
}

export function garmentMoodTraits(g: Garment): Traits {
 const color=normalize(g.color), details=normalize([g.name,g.texture,g.silhouette,g.pattern,...g.styles].join(' '));
 const traits:Traits={};
 if(/\b(?:blue|turquoise|aqua|teal|cyan|lilac|lavender|silver)\b/.test(color))traits.cool=1;
 if(/\b(?:white|ivory|cream|pearl|pale|pastel|baby|blush|lemonade|lilac|lavender)\b/.test(color))traits.light=1;
 else if(/\b(?:blue|turquoise|aqua|silver|grey|gray|beige|nude)\b/.test(color))traits.light=.4;
 if(/\b(?:black|navy|dark|chocolate|merlot|burgundy)\b/.test(color)){traits.dark=1;traits.light=-.8;}
 if(/\b(?:brown|chocolate|taupe|camel|caramel|tan|rust|terracotta|gold|orange|yellow|red|olive|green)\b/.test(color))traits.warm=1;
 if(/\b(?:romantic|feminine|lace|chiffon|tulle|silk|satin|floral|ruffles?|scalloped|ballet|mary jane)\b/.test(details))traits.delicate=1;
 else if(/\b(?:fine knit|soft|cashmere)\b/.test(details))traits.delicate=.4;
 if(/\b(?:flowy|flowing|floaty|fluid|draped|drapey|chiffon|tulle|twirl|pleated|full skirt)\b/.test(details))traits.fluid=1;
 else if(/\b(?:wide leg|flared|flare|a line|blouson)\b/.test(details))traits.fluid=.5;
 if(/\b(?:tailored|polished|satin|silk|classic|preppy|heeled|heels?)\b/.test(details))traits.polished=.5;
 if(/\b(?:sneakers?|tennis|trainers?|athletic|sporty|hoodie|joggers?)\b/.test(details))traits.sporty=1;
 if(/\b(?:minimalist|minimal|understated|solid|plain)\b/.test(details))traits.minimal=.7;
 if(/\b(?:graphic|bold|vibrant|bright|statement|metallic|sequins?)\b/.test(`${color} ${details}`))traits.bold=1;
 // A denim wash is not equivalent to an icy, delicate fabric just because both are blue.
 if(/\bdenim\b/.test(details)){traits.cool=(traits.cool??0)*.5;traits.light=(traits.light??0)*.5;}
 return traits;
}

export function stylingMoodScore(mood: StylingMood, pieces: Traits[]): number {
 const entries=Object.entries(mood.traits) as [Trait,number][];
 const total=entries.reduce((sum,[,weight])=>sum+Math.abs(weight),0);
 if(!total || !pieces.length)return 0;
 return 64*entries.reduce((score,[trait,weight])=>{
  const values=pieces.map(piece=>piece[trait]??0);
  // Shared colour, movement and detail can come from different garments, not three identical pieces.
  const coverage=Math.max(...values);
  const coherence=values.reduce((sum,value)=>sum+value,0)/values.length;
  return score+weight*(.7*coverage+.3*coherence);
 },0)/total;
}
