/**
 * GRAFIK-05 – Pixel-Art-Assets des Vertikalschnitts westlicher Marktplatz (nicht freigegeben, nicht veröffentlicht).
 * Auslieferung über Vite-Asset-Importe ausschließlich aus art/atlas/ (C1; gehashte Dateien in dist/assets, kein
 * öffentliches Verzeichnis).
 * Erzeugt mit `node scripts/assets/serie/erzeugen.mjs` (art/atlas/).
 */
import spritesPng from '../../../art/atlas/zh_vertikalschnitt_sprites.png';
import spritesJson from '../../../art/atlas/zh_vertikalschnitt_sprites.json';
import weltPng from '../../../art/atlas/zh_vertikalschnitt_welt.png';
import weltJson from '../../../art/atlas/zh_vertikalschnitt_welt.json';

export const SPRITE_ATLAS_KEY = 'gma-px-sprites';
export const WELT_KEY = 'gma-px-welt';
export const SPRITE_ATLAS = { url: spritesPng, json: spritesJson };
export const WELT = { url: weltPng, region: weltJson.region };

/** Karte, für die der Vertikalschnitt gilt (kein flächiger Rollout). */
export const VERTIKALSCHNITT_KARTE = 'zahlenheim';

/** Lehrkräfte mit Pixel-Art-Weltfigur (Atlasname ohne Bildnummer). */
export const PIXEL_LEHRKRAEFTE: Readonly<Record<string, string>> = {
  'herr-winkel': 'zh_lk_herr-winkel_idle-s-',
  'frau-bruchmann': 'zh_lk_frau-bruchmann_idle-s-',
  // O-3 (Optik Zahlenheim): übrige Lehrkräfte; nicht gestalterisch freigegeben
  'herr-ziffer': 'zh_lk_herr-ziffer_idle-s-',
  'herr-komma': 'zh_lk_herr-komma_idle-s-',
  'frau-mass': 'zh_lk_frau-mass_idle-s-',
  'frau-kubik': 'zh_lk_frau-kubik_idle-s-',
  'herr-unbekannt': 'zh_lk_herr-unbekannt_idle-s-',
  'frau-zufall': 'zh_lk_frau-zufall_idle-s-',
};

/** Brunnen (A-02) als animiertes Sprite: linke obere Ecke in Weltpixeln, Bildgröße 56 × 56. */
export const BRUNNEN = { x: 2694, y: 1910, w: 56, h: 56 };
