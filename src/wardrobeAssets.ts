import legacyPaths from './legacyWardrobePaths.json';

const legacy:Record<string,string>=legacyPaths;

// Maps previously stored flat or by-file-type URLs to the per-piece folders.
export function wardrobeAssetPath(image:string):string {
 return image.replace(/^\/images\/wardrobe\/[^?#]+/i,path=>{
  const typed=path.replace(/^\/images\/wardrobe\/([^/]+\.(svg|jpe?g|webp|avif))$/i,(_match,file:string,extension:string)=>{
   const type=extension.toLowerCase()==='svg'?'illustrations':extension.toLowerCase()==='avif'?'originals':'photos';
   return `/images/wardrobe/${type}/${file}`;
  });
  return legacy[typed.replace(/%20/g,' ')]??path;
 });
}

export function wardrobeCutoutPath(image:string):string {
 return wardrobeAssetPath(image).replace(/^(\/images\/wardrobe\/(?:tops|bottoms|shoes)\/[^/?#]+)\/photo\.(?:jpe?g|png|webp)(?=$|[?#])/i,'$1/cutout.png');
}
