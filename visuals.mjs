/** Authorized visual layer for the cultivation theme.
 * The nine optimized WebP files are public-use assets documented in assets/visuals/README.md.
 * If a matching file is unavailable, the app falls back to a calm CSS placeholder.
 */
export const VISUAL_ASSETS = [
  {id:'01', file:'assets/visuals/calligraphy-01.webp', title:'Calligraphy Pairing', caption:'Ink and gold brushwork detail', placement:'gallery'},
  {id:'02', file:'assets/visuals/calligraphy-02.webp', title:'Dark Calligraphy', caption:'Gold strokes on a deep slate ground', placement:'training'},
  {id:'03', file:'assets/visuals/archive-03.webp', title:'Cultivation Scroll', caption:'Archival script artwork for the gallery', placement:'gallery'},
  {id:'04', file:'assets/visuals/calligraphy-04.webp', title:'Ink Wash Divider', caption:'Pale ink and negative space', placement:'gallery'},
  {id:'05', file:'assets/visuals/quote-05.webp', title:'Milestone Quote', caption:'Reflective artwork for progress milestones', placement:'progress'},
  {id:'06', file:'assets/visuals/archive-06.webp', title:'Chronicle Archive', caption:'Expandable cultivation lore artwork', placement:'gallery'},
  {id:'07', file:'assets/visuals/portrait-07.webp', title:'Growth Portrait', caption:'Quiet figure accent for the progress view', placement:'progress'},
  {id:'08', file:'assets/visuals/portrait-08.webp', title:'Character Scroll', caption:'Character card in the world gallery', placement:'gallery'},
  {id:'09', file:'assets/visuals/hero-09.webp', title:'Mountain Crane', caption:'Home screen hero artwork', placement:'hero'}
];

export const VISUAL_ASSET_NOTICE = 'User-supplied artwork is deployed only with confirmed usage rights; missing files fall back cleanly to CSS ink-wash styling.';

export function visualAsset(id) {
  return VISUAL_ASSETS.find(asset => asset.id === id) || null;
}
