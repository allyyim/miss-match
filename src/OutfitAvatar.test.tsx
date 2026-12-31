import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { OutfitAvatar as ReferenceAvatar } from './OutfitAvatar';
import { initialProfile, illustrationPath } from './model';

// Custom photos explicitly exercise the metadata fallback; default references have their own tests.
const OutfitAvatar=({top,bottom,shoes}:Parameters<typeof ReferenceAvatar>[0])=><ReferenceAvatar top={{...top,image:'data:image/metadata-fixture'}} bottom={bottom} shoes={{...shoes,image:'data:image/metadata-fixture'}}/>;

describe('metadata-driven avatar fallback and SVG construction', () => {
 it('gives Alison cacao curtain bangs and layered hair over the top without changing Alice',()=>{
  const wardrobe=initialProfile('my-profile').wardrobe, top=wardrobe.find(g=>g.id==='yellow-knit')!, bottom=wardrobe.find(g=>g.id==='blue-jeans')!, shoes=wardrobe.find(g=>g.id==='black-loafers')!;
  const render=(persona:'petite'|'alice')=>renderToStaticMarkup(<ReferenceAvatar photographic persona={persona} top={top} bottom={bottom} shoes={shoes}/>);
  const alison=render('petite'), alice=render('alice');
  expect(alison).toContain('class="avatar-curtain-bangs"');
  expect(alison).toContain('stop-color="#392018"');
  expect(alison.match(/class="avatar-face-framing-layer"/g)).toHaveLength(2);
  expect(alison.indexOf('class="avatar-hair-front"')).toBeGreaterThan(alison.indexOf('class="avatar-reference-top"'));
  expect(alice).toContain('class="avatar-bob"');
  expect(alice).not.toContain('avatar-curtain-bangs');
  expect(alice).not.toContain('avatar-face-framing-layer');
 });
 it('matches the blouse, loafers and flats artwork to their reference construction',()=>{
  const blush=readFileSync('public/images/wardrobe/tops/blush-bodysuit/illustration.svg','utf8'),loafers=readFileSync('public/images/wardrobe/shoes/black-loafers/illustration.svg','utf8'),flats=readFileSync('public/images/wardrobe/shoes/nude-ballet-flats/illustration.svg','utf8');
  for(const detail of ['Blush bodysuit','round neckline','gathered cuffs','blouson waist','opaque fitted brief','blush-weave'])expect(blush).toContain(detail);expect(blush).not.toContain('smocked');
  for(const detail of ['penny straps','stitched apron seams','brown lining','welted soles','patent-grain'])expect(loafers).toContain(detail);
  for(const detail of ['Nine West','almond-toe','cream lining','edge stitching','tan soles'])expect(flats).toContain(detail);
  const wardrobe=initialProfile('my-profile').wardrobe,top=wardrobe.find(g=>g.id==='blush-blouse')!;
  const html=renderToStaticMarkup(<OutfitAvatar top={top} bottom={wardrobe.find(g=>g.id==='blue-jeans')!} shoes={wardrobe.find(g=>g.id==='nine-west-flats')!}/>);
  expect(top).toMatchObject({name:'Blush bodysuit',neckline:'round',sleeveLength:'long'});expect(html).toContain('Blush bodysuit');expect(html).toContain('class="avatar-camisole"');expect(html).not.toContain('class="avatar-midriff"');expect(html).not.toContain('class="avatar-exposed-arms"');expect(html).not.toContain('L137 157 L103 157');
 });
 it('matches the cashmere tee SVG to the supplied reference',()=>{
  const asset=readFileSync('public/images/wardrobe/tops/yellow-cashmere-tee/illustration.svg','utf8');for(const detail of ['Yellow Short Sleeve Cashmere T-Shirt','ribbed round neck','visible shoulder seams','wide ribbed cuffs','Butter-yellow'])expect(asset).toContain(detail);
 });
 it('uses the shell-toe white sneaker construction in standalone artwork and on the doll',()=>{
  const wardrobe=initialProfile('my-profile').wardrobe,shoes=wardrobe.find(g=>g.id==='white-tennis-sneakers')!;
  const asset=readFileSync('public/images/wardrobe/shoes/white-sneakers/illustration.svg','utf8');for(const detail of ['Time Off','retro toe cap','white laces','sporty sole'])expect(asset).toContain(detail);
  const html=renderToStaticMarkup(<OutfitAvatar top={wardrobe[0]} bottom={wardrobe.find(g=>g.id==='blue-jeans')!} shoes={shoes}/>);expect(html).not.toContain('avatar-shell-toe');expect(shoes.image).toBe('/images/wardrobe/shoes/white-sneakers/cutout.png');
 });
 it('renders the cotton boatneck with long sleeves and fine ribbing',()=>{
  const wardrobe=initialProfile('my-profile').wardrobe,top=wardrobe.find(g=>g.id==='brown-boatneck')!;
  const html=renderToStaticMarkup(<OutfitAvatar top={top} bottom={wardrobe.find(g=>g.id==='blue-jeans')!} shoes={wardrobe.find(g=>g.id==='black-loafers')!}/>);
  expect(top).toMatchObject({material:'94% cotton, 6% elastane',neckline:'boatneck',sleeveLength:'long',texture:'ribbed cotton'});expect(html).toContain('class="avatar-boatneck"');expect(html).toContain('class="avatar-ribbed-texture"');expect(html).not.toContain('class="avatar-exposed-arms"');expect(html).toMatch(/class="avatar-top"[^>]+ 252 /);
 });
 it('matches the trouser and pink poplin SVGs to the supplied photo construction',()=>{
  const trousers=readFileSync('public/images/wardrobe/bottoms/tan-wide-leg-trousers/illustration.svg','utf8'),blouse=readFileSync('public/images/wardrobe/tops/pink-poplin-blouse/illustration.svg','utf8');
  expect(trousers).toContain('caramel-brown sheen');expect(trousers).toContain('curved front pockets');expect(trousers).toContain('stitched fly');expect(trousers).toContain('id="tan-grain"');expect(trousers).toContain('id="tan-sheen"');
  expect(blouse).toContain('pointed collar');expect(blouse).toContain('three-button placket');expect(blouse).toContain('rolled short sleeves');expect(blouse).toContain('right waist near the hip');expect(blouse).toContain('id="pink-poplin-weave"');
 });
 it('uses a contoured torso, fitted trouser hips and gently grouped hands',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe;
   const html=renderToStaticMarkup(<OutfitAvatar top={wardrobe.find(g=>g.id==='chocolate-knit')!} bottom={wardrobe.find(g=>g.id==='blue-jeans')!} shoes={wardrobe.find(g=>g.id==='white-tennis-sneakers')!}/>);
   expect(html).toContain('class="avatar-body"');
   expect(html).toContain('Q120 184 133 179');
     expect(html).not.toContain('class="avatar-exposed-arms"');
     expect(html).not.toContain('class="avatar-feet"');
   expect(html).toContain('Q153 251 152 275');
   expect(html).toContain('Q121 333 120 333');
   expect(html).not.toContain('L120 286');
   expect((html.match(/class="avatar-hand-outline"/g)??[])).toHaveLength(2);
   expect(html).not.toContain('Q80 249 81 253');
   expect(html).not.toContain('class="avatar-base-layer"');
  });
  it('keeps the floral skirt black and sheer with opaque upper coverage',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe,find=(id:string)=>wardrobe.find(g=>g.id===id)!;
   const html=renderToStaticMarkup(<OutfitAvatar top={find('yellow-knit')} bottom={{...find('floral-skirt'),image:'data:image/metadata-fixture'}} shoes={find('black-boots')}/>);
   expect(find('floral-skirt').color).toBe('black');expect(html).toMatch(/class="avatar-bottom"[^>]+fill="#29252b"[^>]+fill-opacity="0.45"/);expect(html).toContain('class="avatar-skirt-lining"');
   const asset=readFileSync('public/images/wardrobe/bottoms/floral-midi-skirt/illustration.svg','utf8');for(const detail of ['Black floral twirl midi skirt','twirl-lining','chiffon-pleats','twirl-chiffon-weave','twirl-flowers','100% polyester'])expect(asset).toContain(detail);expect(asset).not.toContain('fill="#f0e5d3"');
  });
   it('shares the detailed denim SVG between Wardrobe and doll and respects customized cuts and colors',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe,find=(id:string)=>wardrobe.find(g=>g.id===id)!,skirt=find('medium-denim-a-line-mini-skirt');
   const html=renderToStaticMarkup(<OutfitAvatar top={find('white-cropped-teddy-tee')} bottom={skirt} shoes={find('white-tennis-sneakers')}/>);
   expect(html).toMatch(/class="avatar-top"[^>]+ 245 /);expect(html).toContain('class="avatar-denim-skirt" href="/images/wardrobe/bottoms/denim-mini-skirt/illustration.svg"');expect(html).not.toContain('class="avatar-denim-texture"');
   const asset=readFileSync('public/images/wardrobe/bottoms/denim-mini-skirt/illustration.svg','utf8');expect(asset).toContain('viewBox="65 224 110 101"');for(const detail of ['Faded slate-blue','belt loops','metal button','riveted pockets','coin pocket','stitched fly','sewn hem'])expect(asset).toContain(detail);
   for(const edits of [{color:'black'},{silhouette:'midi fitted'}]){const personal=renderToStaticMarkup(<OutfitAvatar top={find('yellow-knit')} bottom={{...skirt,...edits}} shoes={find('black-loafers')}/>);expect(personal).not.toContain('class="avatar-denim-skirt"');expect(personal).toContain('class="avatar-bottom"');}
  });
  it('adds opaque denim twill without skin legs beneath full-length jeans',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe;
   const top=wardrobe.find(g=>g.id==='yellow-knit')!;
   const bottom=wardrobe.find(g=>g.id==='blue-jeans')!;
   const shoes=wardrobe.find(g=>g.id==='black-loafers')!;
   const html=renderToStaticMarkup(<OutfitAvatar top={top} bottom={bottom} shoes={shoes}/>);
   expect(html).toContain('class="avatar-denim-texture"');
   expect(html).toMatch(/class="avatar-denim-texture"[^>]+fill="url\(#.+-denim\)"/);
   expect(html).not.toContain('class="avatar-legs"');expect(html).not.toContain('class="avatar-ankles"');
   for(const name of ['blue-jeans','high-rise-straight-jeans']) expect(readFileSync(`public${illustrationPath(name)}`,'utf8')).toContain('fill="url(#denim)"');
  });
  it('renders the selected pieces and updates for a different outfit', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const find = (id: string) => wardrobe.find(g => g.id === id)!;
  const first = renderToStaticMarkup(<OutfitAvatar top={find('chocolate-knit')} bottom={find('blue-jeans')} shoes={find('black-boots')}/>);
  const second = renderToStaticMarkup(<OutfitAvatar top={find('warm-red-fitted-cardigan')} bottom={find('floral-skirt')} shoes={find('merlot-shiny-mary-janes')}/>);
  expect(first).toContain('Green fine-knit top, Medium-blue straight-leg jeans, and Black below-knee boots');
  expect(first).toContain('#738d69');
  expect(second).toContain('Crimson wool cashmere cardigan, Black floral twirl midi skirt, and Brown patent Mary Jane flats');
  expect(second).toContain('#a9112f');
  expect(second).toContain('url(#');
  expect(first).toContain('avatar-figure');
  expect(first).toContain('avatar-eyes');
  expect(first).toContain('linearGradient');
  expect(first).toContain('avatar-ground-shadow');
  expect(first).not.toEqual(second);
 });
 it('renders the renamed ivory top with a square neckline and straight long sleeves',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe;
   const top=wardrobe.find(g=>g.id==='cream-blouse')!;
   const html=renderToStaticMarkup(<OutfitAvatar top={top} bottom={wardrobe.find(g=>g.id==='blue-jeans')!} shoes={wardrobe.find(g=>g.id==='white-tennis-sneakers')!}/>);
   expect(top.name).toBe('Cacao nib brown square-neck long-sleeve bodysuit');
   expect(top.color).toBe('cacao brown');
   expect(html).toContain('L137 157 L103 157 L103 136');
   expect(html).toContain('L60 238 L73 244');
   expect(html).not.toContain('Q69 179 60 237');
  });
  it('matches the drapey blouse name, white fitted artwork and supplied real photo',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe,top=wardrobe.find(g=>g.id==='ivory-shirt')!;
   const html=renderToStaticMarkup(<OutfitAvatar top={top} bottom={wardrobe.find(g=>g.id==='blue-jeans')!} shoes={wardrobe.find(g=>g.id==='black-boots')!}/>);
   expect(top).toMatchObject({name:'White drapey twill button-up blouse',price:75,material:'100% lyocell',image:'/images/wardrobe/tops/white-drapey-blouse/cutout.png'});
   expect(html).toContain('fill="#f9f8f2"');expect(html).toContain('class="avatar-collar"');
   expect(html.indexOf('class="avatar-top"')).toBeLessThan(html.indexOf('class="avatar-bottom"'));
   expect(readFileSync('public/images/wardrobe/tops/white-drapey-blouse/illustration.svg','utf8')).toContain('>White drapey twill button-up blouse</title>');
  });
   it('reflects cropped and relaxed lengths and sleeve shapes', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const top = wardrobe.find(g => g.id === 'ivory-shirt')!;
  const bottom = wardrobe.find(g => g.id === 'blue-jeans')!;
  const shoes = wardrobe.find(g => g.id === 'black-boots')!;
  const renderTop = (name:string, silhouette:string) => renderToStaticMarkup(<OutfitAvatar top={{...top, name, silhouette, notes:'',texture:'cotton',sleeveLength:undefined,neckline:undefined}} bottom={bottom} shoes={shoes}/>).match(/class="avatar-top" d="([^"]+)"/)?.[1];
  const cropped = renderTop('Cropped tee','cropped fitted');
  const regular = renderTop('Relaxed shirt','relaxed');
  const sweater = renderTop('Balloon-sleeve sweater','cropped fitted');
  expect(cropped).toContain('Q94 207 92 224');
  expect(regular).toContain('Q88 207 86 245');
  expect(sweater).toContain('Q69 179');
  expect(cropped).not.toEqual(regular);
  expect(cropped).not.toEqual(sweater);
 });
 it('uses sleeve descriptions and keeps hands and ankles connected', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const top = wardrobe.find(g => g.id === 'ivory-shirt')!;
  const bottom = wardrobe.find(g => g.id === 'blue-jeans')!;
  const shoes = wardrobe.find(g => g.id === 'white-tennis-sneakers')!;
  const render = (overrides: Partial<typeof top> = {}) => renderToStaticMarkup(<OutfitAvatar top={{...top,notes:'',sleeveLength:undefined,neckline:undefined,...overrides}} bottom={bottom} shoes={shoes}/>);
  const shirt = render();
  expect(shirt).toContain('L60 238 L73 244');
  expect(shirt).toContain('class="avatar-hands"');
  expect((shirt.match(/aria-label="Hand with thumb and four fingers"/g) ?? [])).toHaveLength(2);
  expect(shirt).not.toContain('class="avatar-feet"');
    expect(render({notes:'short sleeves'})).toContain('class="avatar-exposed-arms"');
  expect(shirt).toContain('L147 499');
  expect(render({name:'Cream puff-sleeve blouse', texture:'woven'})).toContain('Q69 179');
  expect(render({name:'T-shirt', texture:'cotton'})).toContain('L75 163 L85 171');
  expect(render({notes:'short sleeves'})).toContain('L75 163 L85 171');
  expect(render({name:'Fitted top', texture:'cotton', notes:'long sleeves'})).toContain('L60 238 L73 244');
  expect(render({name:'T-shirt', texture:'cotton', notes:'long sleeves'})).toContain('L60 238 L73 244');
  const yellow = wardrobe.find(g => g.id === 'yellow-knit')!;
  const yellowMarkup = renderToStaticMarkup(<OutfitAvatar top={yellow} bottom={bottom} shoes={shoes}/>);
  expect(yellowMarkup).toContain('class="avatar-top"');
  expect(yellowMarkup).toContain('L75 163 L85 171');
  expect(yellowMarkup).toContain('fill="#ecd89d"');
  expect(yellowMarkup).not.toContain('class="avatar-button-front"');expect(yellowMarkup).not.toContain('class="avatar-boatneck"');
 });
 it('reflects trouser fit and cropped length from descriptions', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const top = wardrobe.find(g => g.id === 'ivory-shirt')!;
  const bottom = wardrobe.find(g => g.id === 'blue-jeans')!;
  const shoes = wardrobe.find(g => g.id === 'white-tennis-sneakers')!;
  const render = (silhouette:string, notes = '') => renderToStaticMarkup(<OutfitAvatar top={top} bottom={{...bottom, name:'Jeans', silhouette, notes}} shoes={shoes}/>);
  const shape = (markup:string) => markup.match(/class="avatar-bottom" d="([^"]+)"/)?.[1];
  const straight = render('straight');
  const wide = render('wide-leg');
  const flare = render('flare');
  const skinny = render('skinny');
  expect(new Set([shape(straight), shape(wide), shape(flare), shape(skinny)]).size).toBe(4);
  expect(shape(straight)).toContain('L147 499');
  expect(shape(wide)).toContain('L156 499');
  expect(shape(flare)).toContain('L143 390 L154 499');
  expect(shape(skinny)).toContain('L141 499');
  const cropped = render('straight', 'cropped ankle-length');
  expect(shape(cropped)).toContain('L147 466');
  expect(cropped).toContain('class="avatar-ankles"');
  expect(straight).not.toContain('avatar-ankles');
  const boots = wardrobe.find(g => g.id === 'black-boots')!;
  const withBoots = renderToStaticMarkup(<OutfitAvatar top={top} bottom={{...bottom, silhouette:'wide-leg'}} shoes={boots}/>);
  expect(withBoots).toMatch(/class="avatar-shoes"[^>]+d="M95 406/);
    expect(withBoots).toMatch(/class="avatar-shoes"[^>]+clip-path="url\(#/);
  expect(withBoots.indexOf('class="avatar-shoes"')).toBeLessThan(withBoots.indexOf('class="avatar-bottom"'));
  expect(straight).toContain('class="avatar-shoes" d="M98 496');
  const croppedBoots = renderToStaticMarkup(<OutfitAvatar top={top} bottom={{...bottom, silhouette:'cropped straight'}} shoes={boots}/>);
  expect(croppedBoots).toContain('class="avatar-ankles"');
  expect(croppedBoots.indexOf('class="avatar-shoes"')).toBeLessThan(croppedBoots.indexOf('class="avatar-bottom"'));
 });
 it('uses the white teddy tee and metadata-based skirt lengths', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const top = wardrobe.find(g => g.id === 'white-cropped-teddy-tee')!;
  const midi = wardrobe.find(g => g.id === 'floral-skirt')!;
  const shoes = wardrobe.find(g => g.id === 'merlot-knee-high-block-heel-boots')!;
  const render = (silhouette:string) => renderToStaticMarkup(<OutfitAvatar top={top} bottom={{...midi, name:'Skirt', silhouette}} shoes={shoes}/>);
  const markup = render('midi');
  expect(markup).toContain('class="avatar-top"'); expect(markup).not.toContain('#bd555b');
  expect(markup).toContain('class="avatar-teddy"');
  expect(markup).toContain('165 400 L75 400');
  expect(render('mini')).toContain('165 310 L75 310');
  expect(render('maxi')).toContain('165 486 L75 486');
  expect(markup).toContain('class="avatar-shoes" d="M95 382');
  expect(renderToStaticMarkup(<OutfitAvatar top={top} bottom={midi} shoes={{...shoes, name:'Below-knee boots', silhouette:'below-knee'}}/>)).toContain('class="avatar-shoes" d="M95 406');
  expect(renderToStaticMarkup(<OutfitAvatar top={top} bottom={midi} shoes={{...shoes, name:'Ankle boots', silhouette:'ankle'}}/>)).toContain('class="avatar-shoes" d="M95 472');
  expect(renderToStaticMarkup(<OutfitAvatar top={{...top, name:'Plain tee', notes:'', pattern:'solid'}} bottom={midi} shoes={shoes}/>)).not.toContain('avatar-teddy');
 });
 it('keeps underlying skin out of trouser gaps and aligns patterned bottoms', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const top = wardrobe.find(g => g.id === 'ivory-shirt')!;
  const bottom = wardrobe.find(g => g.id === 'blue-jeans')!;
  const shoes = wardrobe.find(g => g.id === 'black-boots')!;
  for (const silhouette of ['straight-leg', 'wide-leg']) {
   const markup = renderToStaticMarkup(<OutfitAvatar top={top} bottom={{...bottom, name: 'Patterned trousers', silhouette, pattern: 'argyle'}} shoes={shoes}/>);
   expect(markup).not.toContain('avatar-legs');
   expect(markup).not.toContain('M94 226 L146 226');
   const shape = markup.match(/class="avatar-bottom" d="([^"]+)"/)?.[1];
   const pattern = markup.match(/class="avatar-bottom-pattern" d="([^"]+)"/)?.[1];
   expect(shape).toBeTruthy();
   expect(pattern).toBe(shape);
  }
  const skirt = renderToStaticMarkup(<OutfitAvatar top={top} bottom={{...bottom, name: 'Mini skirt', silhouette: 'mini skirt'}} shoes={shoes}/>);
  expect(skirt).toContain('class="avatar-legs"');
  expect(skirt).toContain('118 340 L118 255Z M122 255 L122 340');
  expect(skirt).not.toContain('M94 226 L146 226');
 });
 it('covers the leg junction with skirts or shorts and fits boots around the calf',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe;
   const top=wardrobe.find(g=>g.id==='ivory-shirt')!;
   const bottom=wardrobe.find(g=>g.id==='blue-jeans')!;
   const shoes=wardrobe.find(g=>g.id==='black-boots')!;
   const render=(name:string)=>renderToStaticMarkup(<OutfitAvatar top={top} bottom={{...bottom,name,silhouette:'',notes:''}} shoes={shoes}/>);
   expect(render('Mini skirt')).toContain('165 310 L75 310');
   expect(render('Mini skirt')).toContain('class="avatar-modesty-shorts"');
   expect(render('Mini skirt')).not.toContain('Q118 322 120 322');
   const shorts=render('Tailored shorts');
   expect(shorts).toContain('class="avatar-legs"');
   expect(shorts).toContain('L150 350');
   expect(shorts).toContain('Q125 333 120 333');
   expect(shorts).not.toContain('class="avatar-ankles"');
   expect(shorts).toContain('M95 406 Q106 404 118 406');
   expect(shorts).toContain('Q96 444.5 95 406');
  });
  it('adds a nude camisole to sheer tops without a globally transparent garment',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe;
   const top=wardrobe.find(g=>g.id==='blush-blouse')!;
   const render=(texture:string)=>renderToStaticMarkup(<OutfitAvatar top={{...top,name:'Plain top',texture,notes:''}} bottom={wardrobe.find(g=>g.id==='blue-jeans')!} shoes={wardrobe.find(g=>g.id==='white-tennis-sneakers')!}/>);
   expect(render('sheer chiffon')).toContain('aria-label="Nude camisole under sheer top"');
   expect(render('sheer chiffon')).toContain('clip-path="url(#');
   const topTag=render('sheer chiffon').match(/<path class="avatar-top"[^>]+>/)?.[0];
   expect(topTag).toBeDefined();
   expect(topTag).not.toContain('fill-opacity');
   expect(render('cotton')).not.toContain('class="avatar-camisole"');
  });
  it('matches the sheer black blouse with long sleeves, a V-neck, ruffles and two front ties',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe;
   const top=wardrobe.find(g=>g.id==='black-knit')!;
   const html=renderToStaticMarkup(<OutfitAvatar top={top} bottom={wardrobe.find(g=>g.id==='blue-jeans')!} shoes={wardrobe.find(g=>g.id==='white-tennis-sneakers')!}/>);
   expect(top.image).toBe('/images/wardrobe/tops/black-sheer-blouse/cutout.png');
   expect(html).toContain('Black sheer ruffle V-neck blouse');
   expect(html).toContain('L120 173 L103 136');
   expect(html).toContain('class="avatar-ruffle-front"');
   expect(html).toContain('class="avatar-front-ties"');
   expect(html).not.toContain('fill-opacity=".9"');
      expect(html).not.toContain('class="avatar-base-layer"');
   expect(html).toContain('L60 238 L73 244');
  });
  it('distinguishes garment patterns, construction and footwear details',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe;
   const top=wardrobe.find(g=>g.id==='ivory-shirt')!;
   const bottom=wardrobe.find(g=>g.id==='blue-jeans')!;
   const shoes=wardrobe.find(g=>g.id==='white-tennis-sneakers')!;
   const render=(pattern:string,shoe=shoes)=>renderToStaticMarkup(<OutfitAvatar top={{...top,pattern}} bottom={bottom} shoes={shoe}/>);
   for(const name of ['floral','houndstooth','argyle']) expect(render(name)).toMatch(new RegExp(`class="avatar-top-pattern"[^>]+fill="url\\(#.+-${name}\\)"`));
   expect(render('solid')).not.toContain('class="avatar-top-pattern"');
   expect(render('solid')).toContain('class="avatar-collar"');
   expect(render('solid')).toContain('class="avatar-button-front"');
   expect(render('solid')).toContain('class="avatar-trouser-details"');
   expect(render('solid')).toContain('class="avatar-sneaker-details"');
   expect(render('solid',wardrobe.find(g=>g.id==='merlot-shiny-mary-janes')!)).toContain('class="avatar-mary-jane-straps"');
   expect(render('solid',wardrobe.find(g=>g.id==='black-loafers')!)).toContain('class="avatar-loafer-details"');
  });
  it('matches argyle colors and collar across the standalone SVG and doll',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe;
   const top=wardrobe.find(g=>g.id==='gray-argyle-collared-sweater')!;
   const html=renderToStaticMarkup(<OutfitAvatar top={top} bottom={wardrobe.find(g=>g.id==='blue-jeans')!} shoes={wardrobe.find(g=>g.id==='white-tennis-sneakers')!}/>);
   const artwork=readFileSync('public/images/wardrobe/tops/argyle-sweater/illustration.svg','utf8');
   for(const color of ['#9c1f2b','#d9bc8c','#8fc0d2'])expect(artwork).toContain(color);
   expect(html).toContain('L120 153 L103 136');
   expect(html).toMatch(/class="avatar-top-pattern"[^>]+clip-path="url\(#/);
  });
  it('shares detailed leather-look boots and identical shaft/block-heel geometry across both views',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe;
   const geometry=(source:string)=>[...source.matchAll(/\sd="([^"]+)"/g)].map(match=>match[1]);
   const reference=readFileSync('public/images/wardrobe/shoes/black-knee-boots/illustration.svg','utf8');
   for(const id of ['black-boots','brown-boots','merlot-knee-high-block-heel-boots']){
    const shoes=wardrobe.find(g=>g.id===id)!;expect(shoes.name).toMatch(/^(Black below-knee|Brown below-knee|Merlot knee-high) boots$/);
    const html=renderToStaticMarkup(<ReferenceAvatar top={wardrobe[0]} bottom={wardrobe.find(g=>g.id==='houndstooth-skirt')!} shoes={shoes}/>);
    const artwork=readFileSync(`public${illustrationPath(id)}`,'utf8');
    expect(html).toContain(`href="${illustrationPath(id)}"`);expect(html).not.toContain('class="avatar-shoes"');
    if(id==='brown-boots')expect(artwork).toContain('crossed-ankle-straps');
    else expect(geometry(artwork)).toEqual(geometry(reference));
    for(const detail of ['boot-leather','block-heel','side zippers','viewBox="0 0 280 360"'])expect(artwork).toContain(detail);
   }
  });
  it('honors explicit construction over conflicting names or notes',()=>{
   const wardrobe=initialProfile('my-profile').wardrobe;
   const top=wardrobe.find(g=>g.id==='ivory-shirt')!;
   const render=(sleeveLength:typeof top.sleeveLength,neckline:typeof top.neckline)=>renderToStaticMarkup(<OutfitAvatar top={{...top,notes:'Long sleeves. V-neck',sleeveLength,neckline}} bottom={wardrobe.find(g=>g.id==='blue-jeans')!} shoes={wardrobe.find(g=>g.id==='white-tennis-sneakers')!}/>);
   expect(render('short','square')).toContain('L75 163 L85 171');
   expect(render('short','square')).toContain('L137 157 L103 157 L103 136');
   expect(render('sleeveless','round')).toContain('Q90 159 95 174');
   expect(render('sleeveless','round')).not.toContain('class="avatar-collar"');
   const green=wardrobe.find(g=>g.id==='chocolate-knit')!;
   expect(green.neckline).toBe('collared');
   expect(readFileSync('public/images/wardrobe/shoes/merlot-knee-boots/illustration.svg','utf8')).toContain('substantial black block heels');
  });
  it('draws the tie bow only from its garment metadata and grounds contoured clothes', () => {
  const wardrobe = initialProfile('my-profile').wardrobe;
  const blouse = wardrobe.find(g => g.id === 'pale-pink-cropped-poplin-blouse')!;
  const plainTop = wardrobe.find(g => g.id === 'ivory-shirt')!;
  const bottom = {...wardrobe.find(g => g.id === 'blue-jeans')!, name:'Cropped jeans', silhouette:'cropped straight'};
  const shoes = wardrobe.find(g => g.id === 'white-tennis-sneakers')!;
  const withBow = renderToStaticMarkup(<OutfitAvatar top={blouse} bottom={bottom} shoes={shoes}/>);
  const withoutBow = renderToStaticMarkup(<OutfitAvatar top={plainTop} bottom={bottom} shoes={shoes}/>);
  expect(withBow).toContain('class="avatar-tie-bow" transform="translate(22 61)"');
    expect(withBow).toContain('class="avatar-wrap-waist"');
    expect(withBow).toContain('fill="#f5e4e0"');
    expect(withBow).not.toContain('class="avatar-cuffs"');
    expect(withBow).toContain('L75 163 L85 171');
    expect(blouse.sleeveLength).toBe('short');
    expect(readFileSync('public/images/wardrobe/tops/pink-poplin-blouse/illustration.svg','utf8')).toContain('rolled short sleeves');
  expect(withoutBow).not.toContain('avatar-tie-bow');
  expect(withBow).toContain('Q94 207 92 224');
  expect(withBow).toContain('M94 239 Q120 234 146 239');
  expect(withBow).toContain('L147 466');
  expect(withBow).toContain('cy="526" rx="43" ry="2"');
  expect(withBow).toContain('Q112 527 90 529');
  expect(withBow).toContain('class="avatar-ankles"');
  expect(withBow).not.toContain('avatar-legs');
 });
});
