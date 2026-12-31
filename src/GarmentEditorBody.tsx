import { ChevronDown, Info } from 'lucide-react';
import type { Category, Garment } from './model';
import { GarmentPhotoInput } from './GarmentPhotoInput';
import { GarmentPreviewFields } from './GarmentPreviewFields';
import { priceReference } from './priceReferences';

const money = (value: number, currency: string) => { try { return new Intl.NumberFormat(undefined,{style:'currency',currency}).format(value); } catch { return `${value.toFixed(2)} ${currency}`; } };

export function GarmentEditorBody({item, onChange, onPhoto, busy, error}: {item: Garment; onChange: (item: Garment) => void; onPhoto: (file: File) => void; busy: boolean; error?: string}) {
 const reference = priceReference(item);
 return <div className="garment-editor-body">
  <div className="garment-editor-photo">
   {item.image && <figure className="garment-reference"><img src={item.image} alt={`Original reference for ${item.name}`}/><figcaption>Original garment reference{item.productUrl && <> · <a href={item.productUrl} target="_blank" rel="noreferrer">Product details</a></>}</figcaption></figure>}
   <div><h3>Photo</h3><GarmentPhotoInput busy={busy} error={error} onPhoto={onPhoto}/></div>
  </div>
  <div className="form-grid garment-editor-basics">
   <label>Name <input required value={item.name} onChange={e=>onChange({...item,name:e.target.value})}/></label>
   <label>Category <select value={item.category} onChange={e=>onChange({...item,category:e.target.value as Category})}><option value="top">Top</option><option value="bottom">Bottom</option><option value="shoes">Shoes</option></select></label>
   <label>Color <input value={item.color} onChange={e=>onChange({...item,color:e.target.value})}/></label>
  </div>
  <div className="garment-editor-options">
   <details onInvalidCapture={e=>{e.currentTarget.open=true;}}>
    <summary><span>Styling &amp; fit <small>Pattern, tags and preview</small></span><ChevronDown size={18} aria-hidden="true"/></summary>
    <div className="form-grid garment-editor-option-fields">
     <label>Pattern <input value={item.pattern} onChange={e=>onChange({...item,pattern:e.target.value})}/></label>
     <label>Texture <input value={item.texture} onChange={e=>onChange({...item,texture:e.target.value})}/></label>
     <label>Style tags, comma separated <input value={item.styles.join(', ')} onChange={e=>onChange({...item,styles:e.target.value.split(',').map(s=>s.trim())})}/></label>
     <label>Occasions, comma separated <input value={item.occasions.join(', ')} onChange={e=>onChange({...item,occasions:e.target.value.split(',').map(s=>s.trim())})}/></label>
     <label>Warmth <select value={item.warmth} onChange={e=>onChange({...item,warmth:e.target.value as Garment['warmth']})}><option value="unknown">Unknown</option><option value="light">Light</option><option value="medium">Medium</option><option value="warm">Warm</option></select></label>
     <GarmentPreviewFields item={item} onChange={onChange}/>
    </div>
   </details>
   <details onInvalidCapture={e=>{e.currentTarget.open=true;}}>
    <summary><span>Cost, material &amp; care <small>Price, wears and notes</small></span><ChevronDown size={18} aria-hidden="true"/></summary>
    <div className="form-grid garment-editor-option-fields">
     <label>Purchase price <input type="number" min="0" step="0.01" value={item.price ?? ''} onChange={e=>onChange({...item,price:e.target.value===''?undefined:Number(e.target.value)})}/></label>
     <label>Currency code <input value={item.currency} maxLength={3} onChange={e=>onChange({...item,currency:e.target.value.toUpperCase()})}/></label>
     <label>Confirmed wears <input type="number" min="0" step="1" value={item.wears} onChange={e=>onChange({...item,wears:Number(e.target.value)})}/></label>
     <label>Material composition, if known <input value={item.material} placeholder="e.g. 95% cotton, 5% elastane" onChange={e=>onChange({...item,material:e.target.value})}/></label>
     <div className="garment-notes"><div className="garment-notes-heading"><label htmlFor="garment-notes">Notes and care</label><details><summary aria-label="About notes and care"><Info size={17} aria-hidden="true"/></summary><p>Describe the fit or silhouette and any care instructions.</p></details></div><input id="garment-notes" value={item.notes} onChange={e=>onChange({...item,notes:e.target.value})}/></div>
    </div>
    {item.materialSource && <p className="hint">Material reference: <a href={item.materialSource.url} target="_blank" rel="noreferrer">{item.materialSource.retailer}: {item.materialSource.product}</a> ({item.materialSource.composition}). Category reference, not a verified label for this photo. Edit the composition above to use your garment's actual label.</p>}
    {reference && <p className="hint">Retailer source: {reference.retailer} {reference.retailer === 'DSW' ? 'listed price indexed' : 'regular price checked'}: {money(reference.price,reference.currency)} ({reference.checked}). <a href={reference.url} target="_blank" rel="noreferrer">{reference.product}</a>. Sample purchase inputs use this amount unless edited. You can change the purchase price above.</p>}
   </details>
  </div>
 </div>;
}
