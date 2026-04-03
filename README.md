# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and an innovative color wheel-based color picker with intelligent color harmony recommendations.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Visual color selection with an intuitive circular color picker
- **Dual Selection Modes**:
  - **Free Selection Mode**: Click anywhere on the color wheel to freely choose colors
  - **Recommendation Mode**: Select a base color and get AI-powered color harmony suggestions
- **Color Harmony Algorithms**: Based on professional color theory including:
  - Complementary colors (180° opposition)
  - Analogous colors (adjacent hues)
  - Triadic colors (120° triangle)
  - Split-complementary colors
  - Monochromatic variations
  - Tetradic (rectangular) schemes
- **Smart Recommendations**: System automatically suggests the best harmony type based on your selected color's properties
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Harmony Theory

This application implements professional color theory algorithms:

### Harmony Types

| Type | Description | Best For |
|------|-------------|----------|
| **Complementary** | Colors opposite on the color wheel (180°) | High contrast, visual impact |
| **Analogous** | Adjacent colors (±30°) | Harmonious, natural feel |
| **Triadic** | Three evenly spaced colors (120°) | Balanced, vibrant designs |
| **Split-Complementary** | Base color + two adjacent to its complement | Contrast with less tension |
| **Monochromatic** | Single hue with varying saturation/lightness | Clean, professional look |
| **Tetradic** | Two complementary pairs forming a rectangle | Rich, complex palettes |

### Smart Recommendation Algorithm

The system analyzes your base color's HSL properties to recommend the optimal harmony:
- **Low saturation/extreme lightness** → Complementary (adds contrast)
- **High saturation + high lightness** → Analogous (softer balance)
- **Medium values** → Triadic (balanced vibrancy)
- **Default** → Split-complementary (safe, versatile)

## Getting Started

Read the documentation at https://opennext.js.org/cloudflare.

## Develop

Run the Next.js development server:

```bash
npm run dev
# or similar package manager command
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Preview

Preview the application locally on the Cloudflare runtime:

```bash
npm run preview
# or similar package manager command
```

## Deploy

Deploy the application to Cloudflare:

```bash
npm run deploy
# or similar package manager command
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

## Testing

Run the color harmony algorithm tests:

```bash
# The test file includes browser-based tests
# Open browser console to see test results when running in development mode
```

### Test Coverage

The test suite validates:
- ✅ RGB ↔ HSL color space conversions
- ✅ Hex color parsing and formatting
- ✅ All 6 harmony scheme generations
- ✅ Smart recommendation algorithm
- ✅ WCAG contrast ratio calculations
- ✅ Color wheel position calculations

## Project Structure

```
src/
├── app/
│   ├── api/           # API routes for SVG generation
│   ├── globals.css    # Global styles
│   ├── layout.tsx     # Root layout
│   └── page.tsx       # Main gradient generator page
├── components/
│   ├── ui/            # UI components (Button, Input, Card)
│   ├── ColorWheel.tsx # Interactive color wheel component
│   └── ColorPicker.tsx # Color picker with mode switching
├── hooks/
│   └── useGradientGenerator.tsx # Gradient generation logic
├── lib/
│   ├── services/
│   │   └── gradientGenerator.ts # SVG generation service
│   ├── colorHarmony.ts         # Color theory algorithms
│   ├── constants.ts            # Color presets and constants
│   └── utils.ts                # Utility functions
```

## Color Algorithm Implementation

The color harmony module (`src/lib/colorHarmony.ts`) implements:

1. **Color Space Conversions**: RGB ↔ HSL ↔ Hex with precision handling
2. **Harmony Calculations**: Mathematical angle-based color relationships
3. **Smart Analysis**: HSL property evaluation for optimal recommendations
4. **Contrast Calculation**: WCAG-compliant luminance ratio computation

## Browser Compatibility

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## License

MIT License - feel free to use this project for personal or commercial purposes.
