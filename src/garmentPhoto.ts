const MAX_INPUT_BYTES = 25_000_000;
const MAX_DATA_URL_LENGTH = 2_000_000;

export async function prepareGarmentPhoto(file: File): Promise<string> {
 if (file.size > MAX_INPUT_BYTES) throw new Error('Choose a photo under 25 MB.');
 const url = URL.createObjectURL(file);
 try {
  const image = new Image();
  await new Promise<void>((resolve, reject) => {
   image.onload = () => resolve();
   image.onerror = () => reject(new Error('This photo could not be opened. Try a JPEG, PNG or WebP image.'));
   image.src = url;
  });
  const longest = Math.max(image.naturalWidth, image.naturalHeight);
  if (!longest) throw new Error('This photo has no readable dimensions. Choose another image.');
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Your browser could not prepare this photo. Try another image.');
  for (const limit of [1600, 1280, 1024, 800, 640]) {
   const scale = Math.min(1, limit / longest);
   canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
   canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
   context.drawImage(image, 0, 0, canvas.width, canvas.height);
   const data = canvas.toDataURL('image/webp', .82);
   if (data.length <= MAX_DATA_URL_LENGTH) return data;
  }
  throw new Error('This photo is still too large to store. Try a smaller image.');
 } finally {
  URL.revokeObjectURL(url);
 }
}
