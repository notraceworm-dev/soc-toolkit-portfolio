/* Hand-written GLSL for the Signal Room field. No textures, no lights. */

export const POINT_VERTEX = /* glsl */ `
  attribute vec3 aForm0;
  attribute vec3 aForm1;
  attribute vec3 aForm2;
  attribute vec3 aForm3;
  attribute vec3 aForm4;
  attribute vec3 aForm5;
  attribute float aKind;
  attribute float aMatch;

  uniform float uWeights[6];
  uniform float uSize;
  uniform float uPixelRatio;

  varying float vKind;
  varying float vMatch;

  void main() {
    vec3 pos =
      aForm0 * uWeights[0] +
      aForm1 * uWeights[1] +
      aForm2 * uWeights[2] +
      aForm3 * uWeights[3] +
      aForm4 * uWeights[4] +
      aForm5 * uWeights[5];

    vec4 viewPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * viewPosition;

    float emphasis = step(0.5, aKind);
    float size = uSize * uPixelRatio * (0.8 + emphasis * 0.8);
    gl_PointSize = size;

    vKind = aKind;
    vMatch = aMatch;
  }
`;

export const POINT_FRAGMENT = /* glsl */ `
  precision mediump float;

  uniform float uOpacity;
  uniform float uSignal;
  uniform float uFlash;
  uniform vec3 uColorFaint;
  uniform vec3 uColorSignal;
  uniform vec3 uColorInfo;
  uniform vec3 uColorAmber;
  uniform vec3 uColorCritical;

  varying float vKind;
  varying float vMatch;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float distance = length(uv);
    float disc = smoothstep(0.5, 0.14, distance);
    if (disc < 0.01) discard;

    vec3 color = uColorFaint;
    if (vKind > 3.5) {
      color = uColorCritical;
    } else if (vKind > 2.5) {
      color = uColorAmber;
    } else if (vKind > 1.5) {
      color = uColorInfo;
    } else if (vKind > 0.5) {
      color = uColorSignal;
    }

    float alpha = disc * uOpacity;
    if (vKind < 0.5) alpha *= 0.5;

    if (vMatch > 0.5) {
      color = mix(color, uColorSignal, uSignal);
      alpha *= 0.55 + 0.45 * uSignal + 0.6 * uFlash;
    }

    // 1-bit dither against banding on a near-black field.
    float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    alpha *= 0.94 + 0.06 * dither;

    gl_FragColor = vec4(color, alpha);
  }
`;

export const LINE_VERTEX = /* glsl */ `
  attribute float aReveal;
  uniform float uReveal;
  varying float vOn;

  void main() {
    vOn = step(aReveal, uReveal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const LINE_FRAGMENT = /* glsl */ `
  precision mediump float;

  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vOn;

  void main() {
    if (vOn < 0.5) discard;
    gl_FragColor = vec4(uColor, 0.35 * uOpacity);
  }
`;
