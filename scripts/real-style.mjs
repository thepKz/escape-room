// Phong cách "ảnh đời thật": tránh vẻ AI/game art (điện ảnh, bóng bẩy, tranh vẽ) bằng cách ép giọng chụp phim 1999 bằng máy rẻ, flash gắt.
export const REAL_STYLE = 'Unedited documentary photograph, shot on a cheap 35mm compact camera in 1999 with on-camera flash, taken by an ordinary person and not a photographer. Flat harsh flash lighting, slightly soft focus, visible film grain, muted faded colours with a mild blue-green cast, mundane off-centre framing, a bit of motion blur, ordinary real clutter and wear, no dramatic lighting, no cinematic colour grading, no HDR, no glow, no symmetrical staging, no illustration look, no text, no letters, no numbers';
export const PORTRAIT_STYLE = 'Real scanned 1990s identity-card or family photo of an ordinary Vietnamese person, plain wall behind, direct on-camera flash with a hard shadow on the wall, slightly squinting or unsmiling, creased print with fold lines and fading, low resolution, mild blue-green colour cast, not retouched, not beautiful, not studio. No text';
export const OBJECT_STYLE = 'Real photograph of an actual worn object taken with on-camera flash, isolated on a flat pure green background, honest scratches and dirt, not glossy, not rendered, not 3D, no text';

const STRIP = [/cinematic/gi, /dramatic(ally)?/gi, /moody/gi, /atmospheric/gi, /hand-painted/gi, /pictorial escape-room background/gi, /escape-room/gi, /glowing/gi, /ethereal/gi, /cobalt shadows,?/gi, /amber rims on dark metal\.?/gi, /storytelling/gi, /beautiful/gi, /stunning/gi, /masterpiece/gi];
export function sanitize(p) {
  let s = p;
  for (const r of STRIP) s = s.replace(r, '');
  s = s.replace(/\billustrations?\b/gi, 'photograph').replace(/\brender(s|ed)?\b/gi, 'photograph').replace(/,\s*,/g, ',').replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  return s;
}
export function realKind(job) {
  const id = job.id;
  if (job.chroma) return 'object';
  if (/portrait/.test(id)) return 'portrait';
  if (/^(g1-photo|g1-anh|g1-obj|g4-|g5-(l\d|moment|depot|offshore|end|cover)|g3-(desk|end|dai|may|bang|so|cua)|g2s-|g2h-|g2-(bd|ham|thang|nk|bac|ban|buong|man|phong|tu)|cover-|end-|meta-dawn|shared-(hub|warning)|lane|g1-shore)/.test(id)) return 'photo';
  return null;
}
export const styleFor = (kind) => (kind === 'portrait' ? PORTRAIT_STYLE : kind === 'object' ? OBJECT_STYLE : REAL_STYLE);
