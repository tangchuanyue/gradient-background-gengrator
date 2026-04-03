/**
 * 色彩和谐算法测试
 * 测试各种色彩转换和和谐方案生成功能
 */

import {
  rgbToHsl,
  hslToRgb,
  rgbToHex,
  hexToRgb,
  hexToHsl,
  hslToHex,
  generateHarmonyColors,
  recommendBestHarmony,
  getAllHarmonySchemes,
  getContrastRatio,
  getColorFromWheelPosition,
  getWheelPositionFromColor,
  type HarmonyType
} from '../colorHarmony';

describe('Color Harmony Algorithms', () => {
  
  // 测试颜色转换函数
  describe('Color Conversion Functions', () => {
    test('rgbToHsl converts RGB to HSL correctly', () => {
      // 红色
      expect(rgbToHsl(255, 0, 0)).toEqual([0, 100, 50]);
      // 绿色
      expect(rgbToHsl(0, 255, 0)).toEqual([120, 100, 50]);
      // 蓝色
      expect(rgbToHsl(0, 0, 255)).toEqual([240, 100, 50]);
      // 白色
      expect(rgbToHsl(255, 255, 255)).toEqual([0, 0, 100]);
      // 黑色
      expect(rgbToHsl(0, 0, 0)).toEqual([0, 0, 0]);
    });

    test('hslToRgb converts HSL to RGB correctly', () => {
      expect(hslToRgb(0, 100, 50)).toEqual([255, 0, 0]);
      expect(hslToRgb(120, 100, 50)).toEqual([0, 255, 0]);
      expect(hslToRgb(240, 100, 50)).toEqual([0, 0, 255]);
      expect(hslToRgb(0, 0, 100)).toEqual([255, 255, 255]);
      expect(hslToRgb(0, 0, 0)).toEqual([0, 0, 0]);
    });

    test('rgbToHex converts RGB to Hex correctly', () => {
      expect(rgbToHex(255, 0, 0)).toBe('#FF0000');
      expect(rgbToHex(0, 255, 0)).toBe('#00FF00');
      expect(rgbToHex(0, 0, 255)).toBe('#0000FF');
      expect(rgbToHex(255, 255, 255)).toBe('#FFFFFF');
    });

    test('hexToRgb converts Hex to RGB correctly', () => {
      expect(hexToRgb('#FF0000')).toEqual([255, 0, 0]);
      expect(hexToRgb('#00FF00')).toEqual([0, 255, 0]);
      expect(hexToRgb('#0000FF')).toEqual([0, 0, 255]);
      expect(hexToRgb('FF0000')).toEqual([255, 0, 0]);
      expect(hexToRgb('#invalid')).toBeNull();
    });

    test('hexToHsl and hslToHex are inverse operations', () => {
      const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
      testColors.forEach(color => {
        const hsl = hexToHsl(color);
        if (hsl) {
          const backToHex = hslToHex(...hsl);
          // 允许小误差
          expect(hexToRgb(backToHex)).toEqual(hexToRgb(color));
        }
      });
    });
  });

  // 测试和谐方案生成
  describe('Harmony Scheme Generation', () => {
    const baseColor = '#FF6B6B'; // 珊瑚红

    test('generateHarmonyColors generates complementary scheme', () => {
      const result = generateHarmonyColors(baseColor, 'complementary');
      expect(result.type).toBe('complementary');
      expect(result.colors).toHaveLength(2);
      expect(result.colors[0]).toBe(baseColor.toUpperCase());
      expect(result.description).toContain('互补');
    });

    test('generateHarmonyColors generates analogous scheme', () => {
      const result = generateHarmonyColors(baseColor, 'analogous');
      expect(result.type).toBe('analogous');
      expect(result.colors).toHaveLength(3);
      expect(result.colors[1]).toBe(baseColor.toUpperCase());
    });

    test('generateHarmonyColors generates triadic scheme', () => {
      const result = generateHarmonyColors(baseColor, 'triadic');
      expect(result.type).toBe('triadic');
      expect(result.colors).toHaveLength(3);
    });

    test('generateHarmonyColors generates split-complementary scheme', () => {
      const result = generateHarmonyColors(baseColor, 'split-complementary');
      expect(result.type).toBe('split-complementary');
      expect(result.colors).toHaveLength(3);
    });

    test('generateHarmonyColors generates tetradic scheme', () => {
      const result = generateHarmonyColors(baseColor, 'tetradic');
      expect(result.type).toBe('tetradic');
      expect(result.colors).toHaveLength(4);
    });

    test('generateHarmonyColors generates monochromatic scheme', () => {
      const result = generateHarmonyColors(baseColor, 'monochromatic');
      expect(result.type).toBe('monochromatic');
      expect(result.colors).toHaveLength(3);
    });

    test('throws error for invalid color', () => {
      expect(() => generateHarmonyColors('invalid', 'complementary')).toThrow('Invalid color format');
    });
  });

  // 测试智能推荐
  describe('Smart Recommendation', () => {
    test('recommendBestHarmony returns a valid scheme', () => {
      const result = recommendBestHarmony('#5135FF');
      expect(result).toHaveProperty('type');
      expect(result).toHaveProperty('name');
      expect(result).toHaveProperty('colors');
      expect(result).toHaveProperty('description');
      expect(result.colors.length).toBeGreaterThan(0);
    });

    test('recommends complementary for low saturation colors', () => {
      const result = recommendBestHarmony('#CCCCCC'); // 低饱和度灰色
      expect(result.type).toBe('complementary');
    });

    test('recommends analogous for high saturation and lightness', () => {
      const result = recommendBestHarmony('#FF6B6B'); // 高饱和高明度
      expect(result.type).toBe('analogous');
    });
  });

  // 测试获取所有方案
  describe('Get All Harmony Schemes', () => {
    test('getAllHarmonySchemes returns all 6 schemes', () => {
      const schemes = getAllHarmonySchemes('#5135FF');
      expect(schemes).toHaveLength(6);
      
      const types: HarmonyType[] = [
        'complementary', 'analogous', 'triadic', 
        'split-complementary', 'tetradic', 'monochromatic'
      ];
      
      types.forEach(type => {
        expect(schemes.some(s => s.type === type)).toBe(true);
      });
    });
  });

  // 测试对比度计算
  describe('Contrast Ratio Calculation', () => {
    test('calculates contrast ratio between black and white', () => {
      const ratio = getContrastRatio('#000000', '#FFFFFF');
      expect(ratio).toBeGreaterThan(20); // 理论值约为 21
    });

    test('calculates contrast ratio between similar colors', () => {
      const ratio = getContrastRatio('#FF0000', '#FF0000');
      expect(ratio).toBe(1); // 相同颜色对比度为1
    });

    test('returns 0 for invalid colors', () => {
      expect(getContrastRatio('invalid', '#FFFFFF')).toBe(0);
      expect(getContrastRatio('#FFFFFF', 'invalid')).toBe(0);
    });
  });

  // 测试色轮位置转换
  describe('Wheel Position Functions', () => {
    test('getColorFromWheelPosition returns valid color', () => {
      const color = getColorFromWheelPosition(0, 1, 50); // 红色，全饱和，中等明度
      expect(color).toMatch(/^#[0-9A-F]{6}$/);
    });

    test('getWheelPositionFromColor returns correct position', () => {
      const position = getWheelPositionFromColor('#FF0000');
      expect(position).not.toBeNull();
      if (position) {
        expect(position.angle).toBeCloseTo(0, 0); // 红色色相为0
        expect(position.radius).toBeCloseTo(1, 1); // 高饱和度
      }
    });

    test('getWheelPositionFromColor returns null for invalid color', () => {
      expect(getWheelPositionFromColor('invalid')).toBeNull();
    });
  });
});

// 运行测试的辅助函数
export function runTests() {
  console.log('Running Color Harmony Tests...\n');
  
  // 颜色转换测试
  console.log('1. Testing Color Conversions:');
  const redHsl = rgbToHsl(255, 0, 0);
  console.log(`   RGB(255,0,0) -> HSL: [${redHsl.join(', ')}]`);
  
  const redRgb = hslToRgb(0, 100, 50);
  console.log(`   HSL(0,100,50) -> RGB: [${redRgb.join(', ')}]`);
  
  const redHex = rgbToHex(255, 0, 0);
  console.log(`   RGB(255,0,0) -> Hex: ${redHex}`);
  
  // 和谐方案测试
  console.log('\n2. Testing Harmony Schemes:');
  const baseColor = '#FF6B6B';
  
  const schemes: HarmonyType[] = ['complementary', 'analogous', 'triadic', 'split-complementary', 'tetradic', 'monochromatic'];
  schemes.forEach(type => {
    const result = generateHarmonyColors(baseColor, type);
    console.log(`   ${result.name} (${type}): ${result.colors.join(', ')}`);
  });
  
  // 智能推荐测试
  console.log('\n3. Testing Smart Recommendation:');
  const recommendation = recommendBestHarmony(baseColor);
  console.log(`   Recommended: ${recommendation.name}`);
  console.log(`   Colors: ${recommendation.colors.join(', ')}`);
  console.log(`   Description: ${recommendation.description}`);
  
  // 对比度测试
  console.log('\n4. Testing Contrast Ratio:');
  const contrast = getContrastRatio('#000000', '#FFFFFF');
  console.log(`   Black vs White contrast: ${contrast.toFixed(2)}`);
  
  console.log('\n✅ All tests completed!');
}

// 如果在浏览器环境中运行，自动执行测试
if (typeof window !== 'undefined') {
  runTests();
}
