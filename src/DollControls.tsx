import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Category } from './model';
import { usePieceGestures } from './usePieceGestures';

type DollControlsProps = {
 counts: Record<Category, number>;
 active?: Category;
 onSelect: (category: Category) => void;
 onChange: (category: Category, direction: -1 | 1) => void;
};

function DollRegion({category, count, active, onSelect, onChange}: {category: Category; count: number; active: boolean; onSelect: () => void; onChange: (direction: -1 | 1) => void}) {
 const gestures = usePieceGestures<HTMLButtonElement>(count, onChange);
 return <>
  <button {...gestures} className={`doll-zone doll-zone-${category}`} type="button" aria-label={`Change ${category}; swipe or use left and right arrow keys`} aria-controls={`piece-${category}`} aria-describedby="doll-instructions" aria-pressed={active} onClick={onSelect} onFocus={onSelect}><span className="sr-only">{category}</span></button>
  <div className={`doll-arrows doll-arrows-${category}`}>
   <button type="button" className="studio-arrow" aria-label={`Previous ${category}`} disabled={count < 2} onClick={() => onChange(-1)}><ChevronLeft size={20} aria-hidden="true"/></button>
   <button type="button" className="studio-arrow" aria-label={`Next ${category}`} disabled={count < 2} onClick={() => onChange(1)}><ChevronRight size={20} aria-hidden="true"/></button>
  </div>
 </>;
}

export function DollControls({counts,active='top',onSelect,onChange}: DollControlsProps) {
 return <div className="doll-controls" aria-label="Change outfit pieces">
  {(['top','bottom','shoes'] as const).map(category => <DollRegion key={category} category={category} count={counts[category]} active={active === category} onSelect={() => onSelect(category)} onChange={direction => { onSelect(category); onChange(category, direction); }}/>) }
 </div>;
}
