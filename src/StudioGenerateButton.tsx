import { RotateCw, Sparkles } from 'lucide-react';

export function StudioGenerateButton({primary = false, onGenerate}: {primary?: boolean; onGenerate: () => void}) {
 return primary
  ? <button className="primary" type="button" onClick={onGenerate}><Sparkles size={18} aria-hidden="true"/>DRESS ME</button>
  : <button className="avatar-regenerate" type="button" onClick={onGenerate}><RotateCw size={17} aria-hidden="true"/>Generate</button>;
}
