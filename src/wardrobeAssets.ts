export function wardrobeAssetPath(image:string):string {
 return image.replace(/^\/images\/wardrobe\/([^/?#]+\.(svg|jpe?g|webp|avif))(?=$|[?#])/i,(_match,file:string,extension:string)=>{
  const folder=extension.toLowerCase()==='svg'?'illustrations':extension.toLowerCase()==='avif'?'originals':'photos';
  return `/images/wardrobe/${folder}/${file}`;
 });
}

export function wardrobeCutoutPath(image:string):string {
 return wardrobeAssetPath(image).replace(/^\/images\/wardrobe\/photos\/([^/?#]+)\.(?:jpe?g|webp)(?=$|[?#])/i,'/images/wardrobe/cutouts/$1.png');
}
