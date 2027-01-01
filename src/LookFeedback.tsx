import { Bookmark, Check, Heart, RotateCcw, Trash2, Undo2, X } from 'lucide-react';

type Props={liked?:boolean;onRate:(rating:1|-1)=>void;saved?:boolean;onSave?:()=>void;canUndo:boolean;canRestore:boolean;onUndo:()=>void;onRestore:()=>void;onClear:()=>void};
export function LookFeedback({liked,onRate,saved,onSave,canUndo,canRestore,onUndo,onRestore,onClear}:Props) {
 return <>
  <div className="look-feedback" role="group" aria-labelledby="look-feedback-label">
   <p id="look-feedback-label">How does this look feel?</p>
   <div className="feedback-choices">
    <button className="feedback-choice" type="button" aria-pressed={liked===true} onClick={()=>onRate(1)}><Heart size={17} fill={liked?'#c73568':'none'} stroke={liked?'#c73568':'currentColor'} aria-hidden="true"/>Love it</button>
    <button className="feedback-choice" type="button" aria-pressed={liked===false} onClick={()=>onRate(-1)}><X size={17} aria-hidden="true"/>Not a match</button>
        {onSave&&<button className="feedback-choice feedback-save" type="button" disabled={saved} aria-label={saved?'Saved':'Save outfit'} title={saved?'Saved':'Save outfit'} onClick={onSave}>{saved?<Check size={17} aria-hidden="true"/>:<Bookmark size={17} aria-hidden="true"/>}</button>}
   </div>
  </div>
  <details className="look-options">
   <summary>Undo & look options</summary>
   {canUndo||canRestore?<><p>Undo reverses your last piece change. Restore brings back the look you started with.</p><div className="look-history-actions">
    <button type="button" className="secondary" disabled={!canUndo} onClick={onUndo}><Undo2 size={17} aria-hidden="true"/>Undo last swap</button>
    <button type="button" className="secondary" disabled={!canRestore} onClick={onRestore}><RotateCcw size={17} aria-hidden="true"/>Restore starting look</button>
   </div></>:<p>Change a piece to use Undo or Restore.</p>}
   <button className="utility-button remove-look" type="button" onClick={onClear}><Trash2 size={16} aria-hidden="true"/>Clear preview</button>
   <small>Clearing the preview does not delete your saved outfits or wardrobe.</small>
  </details>
 </>;
}
