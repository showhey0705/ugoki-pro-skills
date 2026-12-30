// No.16 Filament (WebGL2). The letters catch one after another in reading order, each line starting a moment after
// the one before, like lamps along a wall. A letter warms up like a filament: a dim, deep red glow on its strokes,
// heating through orange to a warm yellow-white, with a soft halo around it that is brightest when the letter is
// hottest. Then it cools to the plain text colour and the halo fades. Some letters flicker as they catch, two or
// three quick dips in brightness. Drawn over the DOM text by gl-text.js.
// After Codrops TextCharacterAnimations (MIT). Needs: gl-text.js, split.js, timeline.js, WebGL2.

import { GLText } from './gl-text.js';

export const settings = {
  duration: 1, // seconds each letter takes to warm up and cool down
  letter: 0.04, // seconds between two letters catching
  line: 0.3, // seconds between the starts of two lines
  blur: 0.12, // how soft the letters the halo is made from are, in em
  haloRadius: 0.32, // the halo spreads that blur over a disc this wide across, in em
  haloTaps: 24, // places on the disc the halo is gathered from
  pad: '1em', // how far the canvas reaches past the text, room for the halo to fade out
};

// the halo's taps, spread evenly over the disc on a sunflower spiral, in em
const taps = Array.from({ length: settings.haloTaps }, (_, i) => {
  const k = i + 0.5;
  const r = Math.sqrt(k / settings.haloTaps) * settings.haloRadius;
  const a = k * 2.39996;
  return `vec2(${(Math.cos(a) * r).toFixed(4)}, ${(Math.sin(a) * r).toFixed(4)})`;
});

const fragment = `
const int HALO_TAPS = ${settings.haloTaps};
const vec2 TAPS[HALO_TAPS] = vec2[HALO_TAPS](${taps.join(', ')});
const float HALO = 1.2;        // the halo's strength at the hottest
const float HOT = 0.45;        // share of a letter's time at which it is hottest
const float COOL = 0.5;        // share from which it cools to the text colour
const float FLICKERING = 0.4;  // letters with a seed below this flicker as they catch

float heatAt(float t) { return smoothstep(0.0, HOT, t); }
float coolAt(float t) { return smoothstep(COOL, 1.0, t); }
// the filament's light as it heats: dark red, deep red, orange, warm white
vec3 glow(float heat) { return vec3(smoothstep(0.0, 0.4, heat), 0.88 * smoothstep(0.3, 0.95, heat), 0.72 * smoothstep(0.65, 1.0, heat)); }
// two or three quick dips in brightness in the first third, for the letters that flicker
float flicker(float t, float seed) {
  if (seed >= FLICKERING) return 1.0;
  float s = seed / FLICKERING;
  float dips = s < 0.5 ? 2.0 : 3.0;
  float bright = 1.0;
  for (int i = 0; i < 3; i++) {
    float k = float(i);
    if (k >= dips) break;
    float at = 0.07 + 0.085 * k + 0.03 * fract(s * 7.0 + k * 0.37);
    float depth = mix(0.55, 0.85, fract(s * 13.0 + k * 0.61));
    bright -= depth * (1.0 - smoothstep(0.0, 0.022, abs(t - at)));
  }
  return max(bright, 0.0);
}
vec4 light(vec3 rgb) { return vec4(rgb, max(rgb.r, max(rgb.g, rgb.b))); }

void main() {
  // the halo: the blurred letters around this pixel, each glowing at its own letter's time
  vec3 halo = vec3(0.0);
  for (int i = 0; i < HALO_TAPS; i++) {
    vec4 tap = texelNearby(TAPS[i] * uFontSize);
    if (!hasLetter(tap)) continue;
    float t = (uTime - letterStart(tap)) / uDuration;
    if (t < 0.0 || t >= 1.0) continue;
    float heat = heatAt(t);
    halo += glow(heat) * tap.g * heat * heat * (1.0 - coolAt(t)) * flicker(t, letterSeed(tap));
  }
  halo = min(halo * HALO / float(HALO_TAPS), 1.0);
  // the letter itself: glowing as it heats, then cooling into the text colour
  vec4 here = texel();
  vec4 letter = vec4(0.0);
  if (hasLetter(here)) {
    float t = (uTime - letterStart(here)) / uDuration;
    vec4 cold = paint(uColor.a);
    if (t >= 1.0) letter = cold * here.r;
    else if (t >= 0.0) letter = mix(light(glow(heatAt(t)) * flicker(t, letterSeed(here))), cold, coolAt(t)) * here.r;
  }
  fragColor = letter + light(halo) * (1.0 - letter.a);
}
`;

export default class Filament extends GLText {
  constructor(el) {
    el.dataset.effect = 'filament';
    super(el, { fragment, duration: settings.duration, blur: settings.blur, letter: settings.letter, line: settings.line, overlap: true, pad: settings.pad });
  }
}
