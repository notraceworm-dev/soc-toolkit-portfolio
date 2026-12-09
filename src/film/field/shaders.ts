/* Hand-written GLSL for the Signal Room field. No textures, no lights. */

export const POINT_VERTEX = /* glsl */ `
  precision mediump float;

  attribute vec3 aForm0;
  attribute vec3 aForm1;
  attribute vec3 aForm2;
  attribute vec3 aForm3;
  attribute vec3 aForm4;
  attribute vec3 aForm5;
  attribute float aKind;
  attribute float aMatch;
  attribute float aDelay;
  attribute float aFamily;
  attribute float aNode;
  attribute float aKnot;

  uniform float uFromMask[6];
  uniform float uToMask[6];
  uniform float uT;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uCluster;
  uniform float uRing;
  uniform float uSpine;
  uniform float uQuery;
  uniform float uFinal;
  uniform vec3 uColorFaint;
  uniform vec3 uColorSignal;
  uniform vec3 uColorInfo;
  uniform vec3 uColorAmber;
  uniform vec3 uColorCritical;
  uniform vec3 uFamily0;
  uniform vec3 uFamily1;
  uniform vec3 uFamily2;
  uniform vec3 uFamily3;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vMatch;
  varying float vWorldX;

  vec3 familyAt(float family) {
    if (family < 0.5) return uFamily0;
    if (family < 1.5) return uFamily1;
    if (family < 2.5) return uFamily2;
    return uFamily3;
  }

  void main() {
    // Each point starts its own morph after a seeded delay, so the field flows
    // into the next formation instead of moving in lockstep.
    float localT = clamp((uT - aDelay) / (1.0 - 0.35), 0.0, 1.0);
    localT = localT * localT * (3.0 - 2.0 * localT);

    // Masks hold exactly one formation each (the one being left and entered),
    // so this is a two-formation mix without dynamic attribute indexing.
    vec3 pos =
      aForm0 * (uFromMask[0] * (1.0 - localT) + uToMask[0] * localT) +
      aForm1 * (uFromMask[1] * (1.0 - localT) + uToMask[1] * localT) +
      aForm2 * (uFromMask[2] * (1.0 - localT) + uToMask[2] * localT) +
      aForm3 * (uFromMask[3] * (1.0 - localT) + uToMask[3] * localT) +
      aForm4 * (uFromMask[4] * (1.0 - localT) + uToMask[4] * localT) +
      aForm5 * (uFromMask[5] * (1.0 - localT) + uToMask[5] * localT);

    // Slow seeded drift: the field is never frozen while the loop runs.
    vec3 drift = vec3(
      sin(uTime * 0.32 + aDelay * 47.0),
      cos(uTime * 0.27 + aDelay * 61.0),
      0.0
    ) * 0.04;
    pos += drift;

    vec4 viewPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * viewPosition;

    vec3 color = uColorFaint;
    if (aKind > 3.5) {
      color = uColorCritical;
    } else if (aKind > 2.5) {
      color = uColorAmber;
    } else if (aKind > 1.5) {
      color = uColorInfo;
    } else if (aKind > 0.5) {
      color = uColorSignal;
    }

    float alpha = aKind < 0.5 ? 0.7 : 1.0;

    // Beat 02: every point takes its evidence family's colour.
    if (uCluster > 0.01) {
      color = mix(color, familyAt(aFamily), uCluster * 0.92);
      alpha = mix(alpha, 0.9, uCluster);
    }
    // Beat 03: knots read as brighter fixes on the timeline.
    if (uSpine > 0.01) {
      color = mix(color, uColorInfo, uSpine * 0.55);
      alpha = mix(alpha, 0.85, uSpine);
    }
    // Beat 04: the result grid is visible before the scan reaches it.
    if (uQuery > 0.01) {
      color = mix(color, uColorInfo, uQuery * 0.5);
      alpha = mix(alpha, 0.7, uQuery);
    }
    if (aKnot > 0.5 && uSpine > 0.01) {
      color = mix(color, uColorAmber, uSpine);
      alpha = mix(alpha, 1.0, uSpine);
    }
    // Beat 05: all 21 nodes are equally bright.
    if (aNode > 0.5 && uRing > 0.01) {
      color = mix(color, uColorSignal, uRing);
      alpha = mix(alpha, 0.95, uRing);
    }
    // Beat 06: one clear signal.
    if (uFinal > 0.01) {
      color = mix(color, uColorSignal, uFinal);
      alpha = mix(alpha, 1.0, uFinal);
    }

    float emphasis = step(0.5, aKind);
    float size = uSize * uPixelRatio * (
      0.8 + emphasis * 0.7 + aNode * uRing * 1.6 + aKnot * uSpine * 3.2 +
      uFinal * 1.6
    );
    gl_PointSize = size;

    vColor = color;
    vAlpha = alpha;
    vMatch = aMatch;
    vWorldX = pos.x;
  }
`;

export const POINT_FRAGMENT = /* glsl */ `
  precision mediump float;

  uniform float uOpacity;
  uniform float uQuery;
  uniform float uScanX;
  uniform vec3 uColorSignal;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vMatch;
  varying float vWorldX;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float distance = length(uv);
    float disc = smoothstep(0.5, 0.14, distance);
    if (disc < 0.01) discard;

    vec3 color = vColor;
    float alpha = disc * uOpacity * vAlpha;

    if (uQuery > 0.01) {
      if (vMatch > 0.5) {
        float lit = step(vWorldX, uScanX);
        vec3 matchedColor = mix(vColor * 0.35, uColorSignal, lit);
        float matchedAlpha = alpha * mix(0.3, 1.3, lit);
        color = mix(color, matchedColor, uQuery);
        alpha = mix(alpha, matchedAlpha, uQuery);
      } else {
        alpha *= mix(1.0, 0.42, uQuery);
      }
    }

    // 1-bit dither against banding on a near-black field.
    float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    alpha *= 0.94 + 0.06 * dither;

    gl_FragColor = vec4(color, alpha);
  }
`;

export const LINE_VERTEX = /* glsl */ `
  precision mediump float;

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
