export interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface ColorCombination {
  name: string;
  colors: string[];
  description: string;
}

export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    return { r: 0, g: 0, b: 0 };
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.max(0, Math.min(255, Math.round(x))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

export function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  h /= 360;
  s /= 100;
  l /= 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

export function hexToHsl(hex: string): HSL {
  const rgb = hexToRgb(hex);
  return rgbToHsl(rgb.r, rgb.g, rgb.b);
}

export function hslToHex(h: number, s: number, l: number): string {
  const rgb = hslToRgb(h, s, l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

export function getComplementaryColor(hex: string): string {
  const hsl = hexToHsl(hex);
  const newH = (hsl.h + 180) % 360;
  return hslToHex(newH, hsl.s, hsl.l);
}

export function getAnalogousColors(hex: string, count: number = 2): string[] {
  const hsl = hexToHsl(hex);
  const colors: string[] = [];
  const angle = 30;
  
  for (let i = 1; i <= count; i++) {
    colors.push(hslToHex((hsl.h + angle * i + 360) % 360, hsl.s, hsl.l));
    colors.push(hslToHex((hsl.h - angle * i + 360) % 360, hsl.s, hsl.l));
  }
  
  return colors;
}

export function getTriadicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex((hsl.h + 120) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 240) % 360, hsl.s, hsl.l)
  ];
}

export function getSplitComplementaryColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex((hsl.h + 150) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 210) % 360, hsl.s, hsl.l)
  ];
}

export function getTetradicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex((hsl.h + 90) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l),
    hslToHex((hsl.h + 270) % 360, hsl.s, hsl.l)
  ];
}

export function getMonochromaticColors(hex: string, count: number = 4): string[] {
  const hsl = hexToHsl(hex);
  const colors: string[] = [];
  const step = 20;
  const startL = Math.max(10, hsl.l - (count * step) / 2);
  
  for (let i = 0; i < count; i++) {
    const newL = Math.min(90, Math.max(10, startL + i * step));
    colors.push(hslToHex(hsl.h, hsl.s, newL));
  }
  
  return colors;
}

export function generateColorRecommendations(hex: string): ColorCombination[] {
  const hsl = hexToHsl(hex);
  const complementary = getComplementaryColor(hex);
  const analogous = getAnalogousColors(hex);
  const triadic = getTriadicColors(hex);
  const splitComplementary = getSplitComplementaryColors(hex);
  const monochromatic = getMonochromaticColors(hex);
  
  return [
    {
      name: 'Complementary',
      colors: [hex, complementary],
      description: 'High contrast - perfect for emphasis and readability'
    },
    {
      name: 'Analogous',
      colors: [analogous[1], hex, analogous[0]],
      description: 'Harmonious colors next to each other on the wheel'
    },
    {
      name: 'Triadic',
      colors: [hex, triadic[0], triadic[1]],
      description: 'Balanced and vibrant three-color combination'
    },
    {
      name: 'Split Complementary',
      colors: [hex, splitComplementary[0], splitComplementary[1]],
      description: 'Complementary variation with softer contrast'
    },
    {
      name: 'Monochromatic',
      colors: monochromatic,
      description: 'Same hue, varying lightness - elegant and cohesive'
    },
    {
      name: 'Double Complementary',
      colors: [hex, complementary, triadic[0], getComplementaryColor(triadic[0])],
      description: 'Two complementary pairs - rich and complex'
    }
  ];
}

export function isValidHex(hex: string): boolean {
  return /^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex);
}

export function normalizeHex(hex: string): string {
  let normalized = hex.startsWith('#') ? hex : '#' + hex;
  if (normalized.length === 4) {
    normalized = '#' + normalized[1] + normalized[1] + normalized[2] + normalized[2] + normalized[3] + normalized[3];
  }
  return normalized.toUpperCase();
}
