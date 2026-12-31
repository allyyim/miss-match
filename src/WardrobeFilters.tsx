import { Check, ChevronDown, Plus, Search, SlidersHorizontal } from 'lucide-react';
import type { availableColors } from './colorFamilies';
import type { groupWardrobe } from './wardrobeGroups';
import { WardrobeGaps } from './WardrobeGaps';

type Section = ReturnType<typeof groupWardrobe>[number];
type Color = ReturnType<typeof availableColors>[number];

export function WardrobeFilters({owner, demo, allowAdd, query, onQueryChange, sections, activeSection, onSectionChange, colors, activeColor, onColorChange, onClear, onAdd}: {
 owner: string; demo: boolean; allowAdd: boolean; query: string; onQueryChange: (value: string) => void;
 sections: Section[]; activeSection: string; onSectionChange: (value: string) => void;
 colors: Color[]; activeColor: string; onColorChange: (value: string) => void;
 onClear: () => void; onAdd: () => void;
}) {
 const total = sections.reduce((sum, section) => sum + section.items.length, 0);
 const count = activeSection === 'all' ? total : sections.find(section => section.id === activeSection)?.items.length ?? 0;
 const hasFilters = !!query || activeSection !== 'all' || activeColor !== 'all';
 const activeLabels = [activeSection !== 'all' ? sections.find(section => section.id === activeSection)?.label : undefined, activeColor !== 'all' ? colors.find(color => color.id === activeColor)?.label : undefined].filter(Boolean);
 return <>
  <header className="wardrobe-intro">
   <div><p className="wardrobe-kicker">YOUR PERSONAL COLLECTION</p><h1>My wardrobe<span className="accent">.</span></h1><p className="wardrobe-subtitle">Find something to love all over again.</p></div>
   {allowAdd && <button type="button" className="primary wardrobe-add" onClick={onAdd}><Plus size={18} aria-hidden="true"/>Add a piece</button>}
  </header>
  {demo && <p className="wardrobe-demo-note">{owner}’s demo closet · {allowAdd ? 'Adding, editing or deleting pieces requires the admin password.' : 'New pieces are maintained by the site admin; editing or deleting pieces requires the admin password.'} Studio and saved looks are open to explore.</p>}
  {!hasFilters && <WardrobeGaps wardrobe={sections.flatMap(section => section.items)}/>}
  <section className="wardrobe-filters" aria-labelledby="wardrobe-filters-title">
   <div className="wardrobe-filters-heading"><div><SlidersHorizontal size={18} aria-hidden="true"/><h2 id="wardrobe-filters-title">Find a piece</h2></div>{hasFilters && <button type="button" className="wardrobe-clear" onClick={onClear}>Clear filters</button>}</div>
   <label className="sr-only" htmlFor="wardrobe-search">Search your wardrobe</label>
   <div className="wardrobe-search-field"><Search size={19} aria-hidden="true"/><input id="wardrobe-search" type="search" value={query} onChange={event => onQueryChange(event.target.value)} placeholder="Search by name, color or style"/></div>
   {(sections.length > 1 || colors.length > 1) && <details className="wardrobe-filter-disclosure"><summary><span>Category &amp; color{activeLabels.length > 0 && <span className="wardrobe-active-filters">: {activeLabels.join(' · ')}</span>}</span><ChevronDown size={18} aria-hidden="true"/></summary>
    {sections.length > 1 && <fieldset className="wardrobe-filter-group"><legend>Category</legend><div className="wardrobe-category-list">{[{id:'all',label:'All pieces',items:sections.flatMap(section=>section.items)}, ...sections].map(section => <button type="button" key={section.id} aria-pressed={activeSection === section.id} onClick={() => onSectionChange(section.id)}>{activeSection === section.id && <Check size={15} aria-hidden="true"/>}<span>{section.label}</span><span className="wardrobe-count">{section.items.length}</span></button>)}</div></fieldset>}
    {colors.length > 1 && <fieldset className="wardrobe-filter-group"><legend>Color</legend><div className="wardrobe-color-list">{[{id:'all',label:'All colors',swatch:''}, ...colors].map(color => <button type="button" key={color.id} aria-pressed={activeColor === color.id} onClick={() => onColorChange(color.id)}>{color.swatch && <span className="wardrobe-swatch" aria-hidden="true" style={{backgroundColor: color.swatch}}/>}{color.label}{activeColor === color.id && <Check size={15} aria-hidden="true"/>}</button>)}</div></fieldset>}
   </details>}
   <p className="wardrobe-result-count" role="status" aria-live="polite" aria-atomic="true">{count} {count === 1 ? 'piece' : 'pieces'} found</p>
  </section>
 </>;
}
