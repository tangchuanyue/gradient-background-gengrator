/**
 * 色彩和谐算法模块
 * 基于色轮理论实现多种色彩和谐方案
 */

export type HarmonyType = 
  | 'complementary'      // 互补色 (180°)
  | 'analogous'          // 类似色 (±30°)
  | 'triadic'            // 三色组 (120°)
  | 'split-complementary'// 分裂互补 (150°, 210°)
  | 'tetradic'           // 四元色 (矩形)
  | 'monochromatic';     // 单色

export interface HarmonyResult {
  type: HarmonyType;
  name: string;
  colors: string[];
  description: string;
}

/**
 * RGB 转 HSL
 */
export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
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

  return [h * 360, s * 100, l * 100];
}

/**
 * HSL 转 RGB
 */
export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360;
  s /= 100;
  l /= 100;

  let r: number, g: number, b: number;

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

  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

/**
 * RGB 转 Hex
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.max(0, Math.min(255, x)).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('').toUpperCase();
}

/**
 * Hex 转 RGB
 */
export function hexToRgb(hex: string): [number, number, number] | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : null;
}

/**
 * Hex 转 HSL
 */
export function hexToHsl(hex: string): [number, number, number] | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  return rgbToHsl(...rgb);
}

/**
 * HSL 转 Hex
 */
export function hslToHex(h: number, s: number, l: number): string {
  const rgb = hslToRgb(h, s, l);
  return rgbToHex(...rgb);
}

/**
 * 标准化色相角度到 0-360 范围
 */
function normalizeHue(hue: number): number {
  return ((hue % 360) + 360) % 360;
}

/**
 * 生成互补色方案
 * 色轮上相对的颜色 (180°)
 */
function generateComplementary(baseHsl: [number, number, number]): string[] {
  const [h, s, l] = baseHsl;
  return [
    hslToHex(h, s, l),
    hslToHex(normalizeHue(h + 180), s, l)
  ];
}

/**
 * 生成类似色方案
 * 色轮上相邻的颜色 (±30°)
 */
function generateAnalogous(baseHsl: [number, number, number]): string[] {
  const [h, s, l] = baseHsl;
  return [
    hslToHex(normalizeHue(h - 30), s, l),
    hslToHex(h, s, l),
    hslToHex(normalizeHue(h + 30), s, l)
  ];
}

/**
 * 生成三色组方案
 * 色轮上等边三角形的三个颜色 (120°间隔)
 */
function generateTriadic(baseHsl: [number, number, number]): string[] {
  const [h, s, l] = baseHsl;
  return [
    hslToHex(h, s, l),
    hslToHex(normalizeHue(h + 120), s, l),
    hslToHex(normalizeHue(h + 240), s, l)
  ];
}

/**
 * 生成分裂互补色方案
 * 主色 + 互补色两侧的颜色 (150°, 210°)
 */
function generateSplitComplementary(baseHsl: [number, number, number]): string[] {
  const [h, s, l] = baseHsl;
  return [
    hslToHex(h, s, l),
    hslToHex(normalizeHue(h + 150), s, l),
    hslToHex(normalizeHue(h + 210), s, l)
  ];
}

/**
 * 生成四元色方案 (矩形)
 * 两组互补色构成矩形
 */
function generateTetradic(baseHsl: [number, number, number]): string[] {
  const [h, s, l] = baseHsl;
  return [
    hslToHex(h, s, l),
    hslToHex(normalizeHue(h + 90), s, l),
    hslToHex(normalizeHue(h + 180), s, l),
    hslToHex(normalizeHue(h + 270), s, l)
  ];
}

/**
 * 生成单色系方案
 * 同一色相的不同明度和饱和度
 */
function generateMonochromatic(baseHsl: [number, number, number]): string[] {
  const [h, s, l] = baseHsl;
  return [
    hslToHex(h, s * 0.7, Math.min(95, l + 30)),
    hslToHex(h, s, l),
    hslToHex(h, Math.min(100, s * 1.2), Math.max(20, l - 20))
  ];
}

/**
 * 根据基础颜色生成和谐配色方案
 */
export function generateHarmonyColors(
  baseColor: string, 
  type: HarmonyType
): HarmonyResult {
  const baseHsl = hexToHsl(baseColor);
  if (!baseHsl) {
    throw new Error('Invalid color format');
  }

  const harmonyGenerators: Record<HarmonyType, (hsl: [number, number, number]) => string[]> = {
    'complementary': generateComplementary,
    'analogous': generateAnalogous,
    'triadic': generateTriadic,
    'split-complementary': generateSplitComplementary,
    'tetradic': generateTetradic,
    'monochromatic': generateMonochromatic
  };

  const descriptions: Record<HarmonyType, string> = {
    'complementary': '互补色方案：高对比度，视觉冲击力强，适合强调重点',
    'analogous': '类似色方案：视觉和谐，过渡自然，适合营造统一氛围',
    'triadic': '三色组方案：色彩丰富且平衡，充满活力，适合创意设计',
    'split-complementary': '分裂互补方案：保留对比度的同时更柔和，适合初学者',
    'tetradic': '四元色方案：色彩变化最丰富，需选定主色控制平衡',
    'monochromatic': '单色系方案：极简统一，适合专业感和现代设计'
  };

  const names: Record<HarmonyType, string> = {
    'complementary': '互补色',
    'analogous': '类似色',
    'triadic': '三色组',
    'split-complementary': '分裂互补',
    'tetradic': '四元色',
    'monochromatic': '单色系'
  };

  return {
    type,
    name: names[type],
    colors: harmonyGenerators[type](baseHsl),
    description: descriptions[type]
  };
}

/**
 * 获取所有和谐方案
 */
export function getAllHarmonySchemes(baseColor: string): HarmonyResult[] {
  const types: HarmonyType[] = [
    'complementary',
    'analogous', 
    'triadic',
    'split-complementary',
    'tetradic',
    'monochromatic'
  ];

  return types.map(type => generateHarmonyColors(baseColor, type));
}

/**
 * 智能推荐最佳配色方案
 * 基于色彩心理学和对比度计算
 */
export function recommendBestHarmony(baseColor: string): HarmonyResult {
  const hsl = hexToHsl(baseColor);
  if (!hsl) {
    throw new Error('Invalid color format');
  }

  const [h, s, l] = hsl;

  // 根据色相、饱和度、明度智能推荐
  if (s < 15 || l > 90 || l < 15) {
    // 低饱和度或极端明度，推荐互补色增加对比
    return generateHarmonyColors(baseColor, 'complementary');
  }

  if (s > 80 && l > 50) {
    // 高饱和度高明度，推荐类似色避免过于刺眼
    return generateHarmonyColors(baseColor, 'analogous');
  }

  if (l > 60 && l < 80 && s > 40) {
    // 中等明度中高饱和度，三色组效果最佳
    return generateHarmonyColors(baseColor, 'triadic');
  }

  // 默认推荐分裂互补色，平衡且易用
  return generateHarmonyColors(baseColor, 'split-complementary');
}

/**
 * 计算两种颜色的对比度 (WCAG标准)
 */
export function getContrastRatio(color1: string, color2: string): number {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);
  
  if (!rgb1 || !rgb2) return 0;

  const luminance = (r: number, g: number, b: number) => {
    const a = [r, g, b].map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };

  const l1 = luminance(...rgb1);
  const l2 = luminance(...rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * 从色轮位置获取颜色
 * @param angle 角度 (0-360)
 * @param radius 半径 (0-1)，影响饱和度
 * @param lightness 明度 (0-100)
 */
export function getColorFromWheelPosition(
  angle: number, 
  radius: number, 
  lightness: number = 50
): string {
  const hue = normalizeHue(angle);
  const saturation = Math.min(100, radius * 100);
  return hslToHex(hue, saturation, lightness);
}

/**
 * 获取色轮上的位置信息
 */
export function getWheelPositionFromColor(color: string): { angle: number; radius: number; lightness: number } | null {
  const hsl = hexToHsl(color);
  if (!hsl) return null;
  const [h, s, l] = hsl;
  return {
    angle: h,
    radius: s / 100,
    lightness: l
  };
}
