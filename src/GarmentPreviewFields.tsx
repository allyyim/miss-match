import type { Garment } from './model';

const sleeves = [{value:'short',label:'Short sleeves'},{value:'long',label:'Long sleeves'},{value:'sleeveless',label:'Sleeveless'}] as const;
const necklines = [{value:'round',label:'Round'},{value:'v-neck',label:'V-neck'},{value:'square',label:'Square'},{value:'boatneck',label:'Boatneck'},{value:'collared',label:'Collared V opening'}] as const;

export function GarmentPreviewFields({item,onChange}:{item:Garment;onChange:(item:Garment)=>void}) {
 if(item.category!=='top') return null;
 return <>
  <label>Preview sleeves <select value={item.sleeveLength ?? ''} onChange={e=>onChange({...item,sleeveLength:sleeves.find(option=>option.value===e.target.value)?.value})}><option value="">From description</option>{sleeves.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
  <label>Preview neckline <select value={item.neckline ?? ''} onChange={e=>onChange({...item,neckline:necklines.find(option=>option.value===e.target.value)?.value})}><option value="">From description</option>{necklines.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
 </>;
}
