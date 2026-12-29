import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { OutfitCostSummary } from './OutfitCostSummary';
import { initialProfile } from './model';

const items=()=>['ivory-shirt','blue-jeans','brown-boots'].map((id,index)=>({...initialProfile('my-profile').wardrobe.find(g=>g.id===id)!,price:[60,80,100][index],wears:[2,4,5][index]}));
const render=(pieces=items())=>renderToStaticMarkup(<OutfitCostSummary items={pieces} expanded={false} onToggle={()=>{}}/>);
describe('visible total cost per wear',()=>{
 it('adds all three CPWs instead of displaying the average as a total',()=>{
  const html=render();expect(html).toContain('Total cost per wear');expect(html).toContain('$70.00');expect(html).not.toContain('$23.33');expect(html).toContain('Top + bottom + shoes');expect(html).toContain('aria-expanded="false"');expect(html).toContain('cost per wear details');expect(html).toContain('id="cost-content" hidden');
 });
 it('accepts zero and marks demo and converted inputs honestly',()=>{
  expect(render(items().map(item=>({...item,price:0})))).toContain('$0.00');
  expect(render(items().map(item=>({...item,demoPrice:true})))).toContain('Demo total cost per wear');
  expect(render(items().map(item=>({...item,currency:'CAD'})))).toContain('Estimated total cost per wear');
 });
 it('does not show a partial total and gives actionable missing-input reasons',()=>{
  const pieces=items();pieces[0].wears=0;expect(render(pieces)).toContain('Log a wear for each piece');expect(render(pieces)).not.toContain('$40.00');
  expect(render(pieces.map(item=>({...item,price:-1})))).toContain('Correct the price or currency');
  expect(render(pieces.map(item=>({...item,currency:'XYZ'})))).toContain('Correct the price or currency');
  expect(render(pieces.slice(0,2))).toContain('Not ready yet');
 });
});
