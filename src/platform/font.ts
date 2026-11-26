import { loadBinary } from './loadBinary';

// Bundled rounded font, loaded from a buffer so it also works on file://.
export async function loadFont(url: string): Promise<void> {
  try {
    const data = await loadBinary(url);
    const face = new FontFace('Nunito', data, { weight: '700' });
    await face.load();
    document.fonts.add(face);
  } catch (error) {
    console.warn('Font could not be loaded, using the system font', error);
  }
}
