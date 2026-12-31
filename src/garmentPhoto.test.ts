import { afterEach, describe, expect, it, vi } from 'vitest';
import { prepareGarmentPhoto } from './garmentPhoto';

afterEach(() => vi.unstubAllGlobals());

describe('mobile garment photo preparation', () => {
 it('rejects photos larger than the supported input limit', async () => {
  const file = new File([new Uint8Array(25_000_001)], 'large.jpg', {type:'image/jpeg'});
  await expect(prepareGarmentPhoto(file)).rejects.toThrow('under 25 MB');
 });
 it('reports an unreadable image and releases its temporary URL', async () => {
  const revoke = vi.fn();
  vi.stubGlobal('URL', {createObjectURL: () => 'blob:test', revokeObjectURL: revoke});
  vi.stubGlobal('Image', class {onerror?: () => void; set src(_value: string) {queueMicrotask(() => this.onerror?.());}});
  await expect(prepareGarmentPhoto(new File(['bad'], 'bad.jpg'))).rejects.toThrow('could not be opened');
  expect(revoke).toHaveBeenCalledWith('blob:test');
 });
 it('scales a large image before encoding it and releases its temporary URL', async () => {
  const revoke = vi.fn(); const drawImage = vi.fn();
  const canvas = {width: 0, height: 0, getContext: () => ({drawImage}), toDataURL: vi.fn(() => 'data:image/webp;base64,abc')};
  vi.stubGlobal('URL', {createObjectURL: () => 'blob:test', revokeObjectURL: revoke});
  vi.stubGlobal('Image', class {naturalWidth = 4000; naturalHeight = 3000; onload?: () => void; set src(_value: string) {queueMicrotask(() => this.onload?.());}});
  vi.stubGlobal('document', {createElement: () => canvas});
  expect(await prepareGarmentPhoto(new File(['image'], 'photo.jpg'))).toBe('data:image/webp;base64,abc');
  expect(canvas.width).toBe(1600); expect(canvas.height).toBe(1200); expect(drawImage).toHaveBeenCalledOnce(); expect(revoke).toHaveBeenCalledWith('blob:test');
 });
});
