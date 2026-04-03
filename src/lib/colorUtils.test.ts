import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  getComplementaryColor,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getMonochromaticColors,
  generateColorRecommendations,
  isValidHex,
  normalizeHex
} from './colorUtils';

console.log('🧪 Running colorUtils tests...\n');

let passed = 0;
let failed = 0;

function test(name: string, fn: () => boolean) {
  try {
    const result = fn();
    if (result) {
      console.log(`✅ ${name}`);
      passed++;
    } else {
      console.log(`❌ ${name}`);
      failed++;
    }
  } catch (e) {
    console.log(`❌ ${name} - Error:`, e);
    failed++;
  }
}

test('hexToRgb - red', () => {
  const rgb = hexToRgb('#FF0000');
  return rgb.r === 255 && rgb.g === 0 && rgb.b === 0;
});

test('rgbToHex - red', () => {
  const hex = rgbToHex(255, 0, 0);
  return hex === '#ff0000' || hex === '#FF0000';
});

test('rgbToHsl - red', () => {
  const hsl = rgbToHsl(255, 0, 0);
  return hsl.h === 0 && hsl.s === 100 && hsl.l === 50;
});

test('hslToRgb - red', () => {
  const rgb = hslToRgb(0, 100, 50);
  return rgb.r === 255 && rgb.g === 0 && rgb.b === 0;
});

test('hexToHsl and back (approximate)', () => {
  const original = '#FF0000';
  const hsl = hexToHsl(original);
  const back = hslToHex(hsl.h, hsl.s, hsl.l);
  const rgb1 = hexToRgb(original);
  const rgb2 = hexToRgb(back);
  const diff = Math.abs(rgb1.r - rgb2.r) + Math.abs(rgb1.g - rgb2.g) + Math.abs(rgb1.b - rgb2.b);
  return diff < 10;
});

test('getComplementaryColor - red', () => {
  const complementary = getComplementaryColor('#FF0000');
  const hsl = hexToHsl(complementary);
  return Math.abs(hsl.h - 180) < 10;
});

test('getAnalogousColors - returns 4 colors', () => {
  const colors = getAnalogousColors('#FF0000');
  return colors.length === 4;
});

test('getTriadicColors - returns 2 colors', () => {
  const colors = getTriadicColors('#FF0000');
  return colors.length === 2;
});

test('getSplitComplementaryColors - returns 2 colors', () => {
  const colors = getSplitComplementaryColors('#FF0000');
  return colors.length === 2;
});

test('getMonochromaticColors - returns 4 colors', () => {
  const colors = getMonochromaticColors('#FF0000');
  return colors.length === 4;
});

test('generateColorRecommendations - returns 6 combinations', () => {
  const recs = generateColorRecommendations('#FF0000');
  return recs.length === 6;
});

test('generateColorRecommendations - each has name and colors', () => {
  const recs = generateColorRecommendations('#FF0000');
  return recs.every(r => r.name && r.colors && r.colors.length > 0);
});

test('isValidHex - valid hex', () => {
  return isValidHex('#FF0000') && isValidHex('FF0000') && isValidHex('#f00');
});

test('isValidHex - invalid hex', () => {
  return !isValidHex('not a color') && !isValidHex('#FF00') && !isValidHex('#GGG000');
});

test('normalizeHex - 3 digit to 6 digit', () => {
  return normalizeHex('#f00').toUpperCase() === '#FF0000';
});

test('normalizeHex - adds # prefix', () => {
  return normalizeHex('ff0000').startsWith('#');
});

console.log('\n📊 Test Results:');
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);

if (failed === 0) {
  console.log('\n🎉 All tests passed!');
  process.exit(0);
} else {
  console.log('\n❌ Some tests failed!');
  process.exit(1);
}
