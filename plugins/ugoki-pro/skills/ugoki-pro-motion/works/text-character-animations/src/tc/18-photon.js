// No.18 Photon (WebGL2). The letters come out of the dark like a photo taken in very low light, one after another
// in reading order, the lines overlapping. Where each letter is about to be, the sensor's noise shows first: a dim,
// flickering field of fine specks in the text's colour. The letter then rises out of it as its exposure builds, a
// smooth brightening with the noise riding on top, grainier while it is still faint. As the exposure completes the
// noise fades away and the crisp letter is left. Drawn over the DOM text by gl-text.js.
// After Codrops TextCharacterAnimations (MIT). Needs: gl-text.js, split.js, timeline.js, WebGL2.

import { GLText } from './gl-text.js';

export const settings = {
  duration: 1.4, // seconds each letter takes, from the first noise to the crisp letter
  letter: 0.04, // seconds between two letters starting
  line: 0.35, // seconds between the starts of two lines
  blur: 0.35, // how far the noise field reaches around the letters, in em
  smoothStart: 0.4, // em the letters' starts are blended over, so the noise travels smoothly across the text
  pad: '1.2em', // how far the canvas reaches past the text
};

const fragment = `
const float NOISE = 0.18;      // the sensor noise's brightest specks
const float RATE = 7.0;        // how many times a second each sensor pixel changes
const float SHOT = 0.35;       // shot noise on the letters while they are exposed
const float PIXEL = 1.0;       // CSS px of one sensor pixel
const float FIELD_LOW = 0.03;  // the noise field lies where the blurred letters are above this
const float FIELD_HIGH = 0.12; // fully above this
const float NOISE_IN = 0.3;    // s: the noise comes in
const float EXPOSE_FROM = 0.2; // s: the exposure builds from here
const float EXPOSE_TO = 1.05;  // to here
const float CLEAR_FROM = 0.85; // s: the noise clears from here until uDuration

float hash3(vec3 p3) { p3 = fract(p3 * 0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
// a random number for a sensor cell that changes a few times a second, each cell at its own moment
float flicker(vec2 cell, float salt) { float frame = floor(uTime * RATE + hash3(vec3(cell, salt))); return hash3(vec3(cell, frame * 7.13 + salt)); }

void main() {
  vec4 here = texel();
  if (!hasLetter(here)) { fragColor = vec4(0.0); return; }
  float own = uTime - letterStart(here);
  float field = uTime - nearbyStart(here);
  float crisp = here.r;
  if (own >= uDuration && field >= uDuration) { fragColor = paint(crisp * uColor.a); return; }
  float noisy = smoothstep(0.0, NOISE_IN, field) * (1.0 - smoothstep(CLEAR_FROM, uDuration, field));
  float area = smoothstep(FIELD_LOW, FIELD_HIGH, here.g);
  vec2 cell = floor(pixel() / PIXEL);
  vec3 dark = uColor.rgb * pow(flicker(cell, 1.0), 4.0) * NOISE * noisy * area;
  float signal = crisp * smoothstep(EXPOSE_FROM, EXPOSE_TO, own);
  float shot = SHOT * sqrt(signal) * (flicker(cell, 3.0) * 2.0 - 1.0) * noisy;
  float lit = clamp(signal + shot, 0.0, 1.0) * uColor.a;
  vec3 letter = uColor.rgb * lit;
  vec3 rgb = letter + dark * (1.0 - lit);
  float alpha = max(lit + max(dark.r, max(dark.g, dark.b)) * (1.0 - lit), max(rgb.r, max(rgb.g, rgb.b)));
  fragColor = vec4(rgb, clamp(alpha, 0.0, 1.0));
}
`;

export default class Photon extends GLText {
  constructor(el) {
    el.dataset.effect = 'photon';
    super(el, { fragment, duration: settings.duration, blur: settings.blur, letter: settings.letter, line: settings.line, overlap: true, pad: settings.pad, smoothStart: settings.smoothStart });
  }
}
