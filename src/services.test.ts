import { describe, expect, it } from 'vitest';
import { initialProfile } from './model';
import { OutfitImpactService, OutfitRecommendationService, WearHistoryService, OutfitFeedbackService, sameCombination, interpret, matchesGarment } from './services';
describe('local styling', () => {
 it('keeps test profile empty', () => { expect(initialProfile('test-user').wardrobe).toHaveLength(0); expect(initialProfile('my-profile').wardrobe).toHaveLength(38); });
  it('styles the requested Nine West flats and respects exclusions',()=>{
   const profile=initialProfile('my-profile');expect(OutfitRecommendationService.generate(profile,'style my Nine West flats').outfit?.items).toContain('nine-west-flats');expect(OutfitRecommendationService.generate(profile,'without ballet flats').outfit?.items).not.toContain('nine-west-flats');expect(OutfitRecommendationService.generate(profile,'without Nine West flats').outfit?.items).not.toContain('nine-west-flats');
  });
 it('styles the renamed blush bodysuit',()=>{expect(OutfitRecommendationService.generate(initialProfile('my-profile'),'style my blush bodysuit').outfit?.items).toContain('blush-blouse');});
 it('styles the requested argyle sweater', () => { const result=OutfitRecommendationService.generate(initialProfile('my-profile'),'style my argyle sweater'); expect(result.outfit?.items).toContain('gray-argyle-collared-sweater'); });
 it('styles the black ribbed boatneck and respects neckline or texture exclusions',()=>{
  const p=initialProfile('my-profile');expect(OutfitRecommendationService.generate(p,'style my black ribbed boatneck').outfit?.items).toContain('brown-boatneck');expect(OutfitRecommendationService.generate(p,'without ribbed boatneck').outfit?.items).not.toContain('brown-boatneck');expect(interpret('boat neck')).toMatchObject({required:['boatneck']});expect(interpret('without ribbed boatneck')).toMatchObject({required:[],excluded:['boatneck','ribbed']});
 });
 it('recognizes cardigan and sweater requests and exclusions', () => {
  const p = initialProfile('my-profile');
  expect(OutfitRecommendationService.generate(p,'style my red cardigan').outfit?.items).toContain('warm-red-fitted-cardigan');
  expect(OutfitRecommendationService.generate(p,'without cardigan').outfit?.items).not.toContain('warm-red-fitted-cardigan');
  expect(OutfitRecommendationService.generate(p,'without sweater').outfit?.items).not.toContain('gray-argyle-collared-sweater');
 });
 it.each(['Cardigan','Fine knit','Henley','Pullover','Sweater vest','Knit polo','Knitted top'])('treats %s as a sweater for inclusions and exclusions', name => {
  const p=initialProfile('my-profile');
  const sweater={...p.wardrobe[0],id:'sweater-family',name,texture:'cotton',silhouette:'regular',notes:'',sample:false};
  const shirt={...sweater,id:'woven-shirt',name:'Woven poplin shirt',texture:'poplin'};
  p.wardrobe=[sweater,shirt,...p.wardrobe.filter(g=>g.category!=='top')];
  expect(matchesGarment(sweater,'sweater')).toBe(true);
  expect(matchesGarment({...sweater,category:'bottom'},'sweater')).toBe(false);
  expect(OutfitRecommendationService.generate(p,'a sweater').outfit?.items[0]).toBe(sweater.id);
  expect(OutfitRecommendationService.generate(p,'without sweaters').outfit?.items[0]).toBe(shirt.id);
  expect(OutfitRecommendationService.recommend(p,'a sweater').ranked.every(candidate=>candidate.items[0]===sweater.id)).toBe(true);
 });
 it('rotates recently shown pieces without losing explicit requirements', () => {
  const p = initialProfile('my-profile'); const tops = new Set<string>();
  for (let i=0; i<30; i++) {
   const outfit = OutfitRecommendationService.generate(p,'casual').outfit!;
   expect(outfit).toBeDefined(); tops.add(outfit.items[0]);
   p.history = [outfit.items.join('|'), ...p.history];
  }
  expect(tops.size).toBeGreaterThanOrEqual(5);
  expect(tops.has('warm-red-fitted-cardigan')).toBe(true);
  expect(tops.has('gray-argyle-collared-sweater')).toBe(true);
  expect(tops.has('chocolate-knit')).toBe(true);
  expect(OutfitRecommendationService.generate(p,'green knit').outfit?.items).toContain('chocolate-knit');
 });
 it('pairs closed cardigans by shape, unless both pieces are asked for', () => { const p=initialProfile('my-profile'); for(const item of p.wardrobe.filter(g=>g.category==='top'&&/cardigan/i.test(g.name)&&g.sleeveLength==='long'&&/fitted/.test(g.silhouette))){ const {ranked,candidates}=OutfitRecommendationService.recommend(p,'casual',{top:item.id}); expect(ranked.length).toBeGreaterThan(0); expect(candidates.map(c=>c.items[1])).not.toContain('taupe-wide-leg-trousers'); if(/hip-length/.test(item.silhouette)) for(const c of candidates) expect(['floral-skirt','heather-grey-pleated-micro-skirt']).not.toContain(c.items[1]); } expect(OutfitRecommendationService.recommend(p,'casual',{top:'oatmeal-cardigan',bottom:'floral-skirt'}).outfit).toBeDefined(); });
 it('styles or excludes the green knit on request', () => { const p=initialProfile('my-profile'); expect(OutfitRecommendationService.generate(p,'green knit').outfit?.items).toContain('chocolate-knit'); expect(OutfitRecommendationService.generate(p,'without green').outfit?.items).not.toContain('chocolate-knit'); });
 it('respects exclusions and requested garments', () => { const p=initialProfile('my-profile'); const r=OutfitRecommendationService.generate(p,'Style my houndstooth skirt without florals'); expect(r.outfit).toBeDefined(); expect(r.outfit?.items).toContain('houndstooth-skirt'); expect(r.outfit?.items).not.toContain('blush-blouse'); expect(r.outfit?.items).not.toContain('floral-skirt'); });
 it('considers spring picnic context without overriding explicit requests', () => {
  const p = initialProfile('my-profile');
  expect(interpret('cute outfit for spring Easter picnic')).toMatchObject({spring:true, picnic:true, cute:true});
  const outfit = OutfitRecommendationService.generate(p,'cute outfit for spring Easter picnic').outfit!;
  expect(outfit).toBeDefined();
  expect(outfit.items[1]).toMatch(/skirt|jeans/);
  expect(outfit.items[2]).toMatch(/sneaker/);
  expect(outfit.items[0]).not.toBe('black-knit');
  const requested = OutfitRecommendationService.generate(p,'cute spring Easter picnic with black boots and trousers').outfit!;
  expect(requested.items[1]).toMatch(/trousers/);
  expect(requested.items.some(id => p.wardrobe.find(g => g.id === id)?.name.toLowerCase().includes('boots'))).toBe(true);
  expect(requested.items.some(id => p.wardrobe.find(g => g.id === id)?.color.includes('black'))).toBe(true);
 });
 it('reports absent requested items', () => { expect(OutfitRecommendationService.generate(initialProfile('my-profile'),'a satin camisole').error).toBeTruthy(); });
 it('parses negation and does not apply negated context', () => {
  expect(interpret('avoid florals today').excluded).toContain('floral');
  expect(interpret('without black boots or florals')).toMatchObject({excluded:expect.arrayContaining(['black','boots','floral']), required:[]});
  expect(interpret('avoid monochrome, not cold, no rain')).toMatchObject({monochrome:false, cold:false, rain:false});
  expect(interpret('not a picnic')).toMatchObject({picnic:false});
 });
 it('explains seasonal context without dropping cold or rain guidance', () => {
  const result = OutfitRecommendationService.generate(initialProfile('my-profile'),'cute spring picnic, cold and rainy').outfit!;
  expect(result.explanation).toContain('spring picnic request');
  expect(result.explanation).toContain('cooler conditions');
  expect(result.explanation).toContain('rain suitability is not known');
 });
 it('balances top and bottom colors by default but honors tonal requests and locks', () => {
  const p = initialProfile('my-profile');
  const top = {...p.wardrobe.find(g => g.id === 'black-knit')!, id:'top', color:'chocolate', styles:[], occasions:[], pattern:'solid'};
  const tonal = {...p.wardrobe.find(g => g.id === 'chocolate-trousers')!, id:'tonal', color:'brown', styles:[], occasions:[], pattern:'solid'};
  const contrast = {...tonal, id:'contrast', color:'cream'};
  const shoes = {...p.wardrobe.find(g => g.id === 'black-boots')!, id:'shoes', color:'black', styles:[], occasions:[]};
  p.wardrobe = [top, tonal, contrast, shoes]; p.preferences.styles = '';
  expect(OutfitRecommendationService.generate(p,'').outfit?.items).toEqual(['top','contrast','shoes']);
  expect(OutfitRecommendationService.generate(p,'monochrome').outfit?.items).toEqual(['top','tonal','shoes']);
  expect(OutfitRecommendationService.generate(p,'', {bottom:'tonal'}).outfit?.items).toEqual(['top','tonal','shoes']);
  expect(OutfitRecommendationService.generate(p,'', {top:'top',shoes:'shoes'}, ['contrast']).outfit?.items).toEqual(['top','tonal','shoes']);
 });
 it('uses personal pattern and texture preferences beyond style labels', () => {
  const p = initialProfile('my-profile');
  const top = {...p.wardrobe.find(g => g.id === 'ivory-shirt')!, id:'top', styles:[], color:'white'};
  const plain = {...top, id:'plain', pattern:'solid', texture:'woven'};
  const patterned = {...top, id:'patterned', pattern:'argyle', texture:'knit'};
  p.wardrobe = [plain, patterned, p.wardrobe.find(g=>g.id === 'blue-jeans')!, p.wardrobe.find(g=>g.id === 'black-boots')!];
  p.preferences.styles=''; p.preferences.colors=''; p.preferences.patterns='argyle'; p.preferences.textures='knit'; p.preferences.silhouettes='';
  expect(OutfitRecommendationService.generate(p,'').outfit?.items[0]).toBe('patterned');
 });
 it('pairs a print with a solid unless both prints are the only option',()=>{
  const p = initialProfile('my-profile');
  const find = (id: string) => p.wardrobe.find(g => g.id === id)!;
  const top = {...find('ivory-shirt'), id:'argyle-top', pattern:'argyle'};
  const solid = {...find('blue-jeans'), id:'solid-bottom', pattern:'solid'};
  const printed = {...find('blue-jeans'), id:'printed-bottom', pattern:'houndstooth'};
  p.wardrobe = [top, printed, solid, find('black-boots')];
  p.preferences.patterns = 'houndstooth, argyle';
  expect(OutfitRecommendationService.generate(p,'').outfit?.items[1]).toBe('solid-bottom');
  p.wardrobe = [top, printed, find('black-boots')];
  expect(OutfitRecommendationService.generate(p,'').outfit?.items[1]).toBe('printed-bottom');
 });
 it('uses sentence case for sample names inside explanations without renaming pieces',()=>{
  const p=initialProfile('my-profile');const locked={top:'yellow-knit',bottom:'houndstooth-skirt',shoes:'merlot-knee-high-block-heel-boots'};
  const explanation=OutfitRecommendationService.generate(p,'',locked).outfit!.explanation;
  expect(explanation).toContain('pairs with Black and White Houndstooth Mini Skirt and merlot knee-high boots');
  expect(p.wardrobe.find(g=>g.id===locked.bottom)!.name).toBe('Black and White Houndstooth Mini Skirt');
  p.wardrobe.find(g=>g.id===locked.bottom)!.name='My Designer Skirt';expect(OutfitRecommendationService.generate(p,'',locked).outfit!.explanation).toContain('pairs with My Designer Skirt');
 });
 it('requires a genuinely yellow garment rather than a colored pattern accent',()=>{
  const p=initialProfile('my-profile');
  p.wardrobe.find(g=>g.id==='gray-argyle-collared-sweater')!.color='gray turquoise rose butter yellow';
  for(const prompt of ['Help me rediscover a butter yellow piece for work','yellow in summer at 28°C','butter yellow at 77°F']) expect(OutfitRecommendationService.generate(p,prompt).outfit?.items).toContain('yellow-knit');
  p.wardrobe=p.wardrobe.filter(g=>g.id!=='yellow-knit');expect(OutfitRecommendationService.generate(p,'butter yellow').error).toContain('No available garment');
 });
 it('weighs both a stated temperature and how it feels',()=>{
  expect(interpret("it's 65°F but feels like 55°F")).toMatchObject({cold:true,hot:false});
  expect(interpret('75°F, feels like 80')).toMatchObject({cold:false,hot:true});
  expect(interpret('something that feels like 90s minimalism')).toMatchObject({cold:false,hot:false});
 });
 it('parses all seasons and signed Celsius/Fahrenheit temperatures with explicit errors',()=>{
  expect(interpret('rainy autumn at 50°F')).toMatchObject({seasons:['autumn'],rain:true,cold:true,temperatureC:10});
  expect(interpret('winter at 30°C')).toMatchObject({seasons:['winter'],hot:true,cold:false,temperatureC:30});
  expect(interpret('windy summer at -5 Celsius')).toMatchObject({seasons:['summer'],wind:true,cold:true,hot:false,temperatureC:-5});
  expect(interpret('no rain, not windy')).toMatchObject({rain:false,wind:false});
  const p=initialProfile('my-profile');expect(interpret('20 degrees')).toMatchObject({temperature:'20°F',cold:true});expect(interpret('75°')).toMatchObject({temperature:'75°F',cold:false});expect(OutfitRecommendationService.generate(p,'200°C').error).toContain('between');
 });
 it('ranks thermal coverage and season metadata but keeps explicit garments mandatory',()=>{
  const p=initialProfile('my-profile');
  const base=p.wardrobe[0];
  p.preferences={...p.preferences,styles:'',colors:'',patterns:'',textures:'',silhouettes:'',customTags:''};
  p.wardrobe=[{...base,id:'light',name:'Cotton shirt',texture:'cotton',warmth:'light',seasons:['summer'],styles:[]},{...base,id:'warm',name:'Wool shirt',texture:'wool',warmth:'warm',seasons:['winter'],styles:[]},p.wardrobe.find(g=>g.id==='blue-jeans')!,p.wardrobe.find(g=>g.id==='white-tennis-sneakers')!];
  expect(OutfitRecommendationService.generate(p,'summer at 30°C').outfit?.items[0]).toBe('light');expect(OutfitRecommendationService.generate(p,'winter at 30°F').outfit?.items[0]).toBe('warm');
  const explanation=OutfitRecommendationService.generate(p,'windy autumn at 50°F').outfit!.explanation;expect(explanation).toContain('50°F');expect(explanation).toContain('autumn');expect(explanation).toContain('not live weather');
 });
 it('learns combinations and honors the learning toggle without overriding requests',()=>{
  const p=initialProfile('my-profile');const baseline=OutfitRecommendationService.generate(p,'').outfit!;
  const alternate=OutfitRecommendationService.generate(p,'',{top:'yellow-knit',bottom:'blue-jeans',shoes:'white-tennis-sneakers'}).outfit!;
  const rated=OutfitFeedbackService.rate(p,alternate,-1);expect(rated.feedback).toEqual(p.feedback);expect(rated.outfitFeedback?.[alternate.items.join('|')]).toBe(-1);
  expect(OutfitRecommendationService.generate({...rated,preferences:{...rated.preferences,learning:false}},'').outfit?.items).toEqual(baseline.items);
  const liked=OutfitFeedbackService.rate(p,alternate,1);expect(liked.feedback['yellow-knit']).toBe(1);expect(liked.outfitFeedback?.[alternate.items.join('|')]).toBe(1);
  expect(OutfitRecommendationService.generate(rated,'butter yellow').outfit?.items).toContain('yellow-knit');
  expect(sameCombination(baseline,{...baseline,id:'new-id',prompt:'another prompt',items:[baseline.items[2],baseline.items[0],baseline.items[1]]})).toBe(true);
  expect(sameCombination(baseline,{...baseline,items:['other',baseline.items[1],baseline.items[2]]})).toBe(false);
 });
 it('only counts explicit wears and requires complete CPW', () => { const p=initialProfile('my-profile'); p.wardrobe.forEach(g=>delete g.price); const outfit=OutfitRecommendationService.generate(p,'casual').outfit!; expect(p.wardrobe.every(g=>g.wears===0)).toBe(true); const logged=WearHistoryService.log(p,outfit); expect(logged.wardrobe.filter(g=>g.wears===1)).toHaveLength(3); expect(OutfitImpactService.average(logged.wardrobe.filter(g=>outfit.items.includes(g.id)))).toBeUndefined(); expect(WearHistoryService.remove(logged,logged.wears[0].id).wardrobe.every(g=>g.wears===0)).toBe(true); });
});
