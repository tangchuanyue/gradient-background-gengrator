'use client';

import { useState } from 'react';
import { ColorWheelPicker } from './ColorWheelPicker';
import { generateColorRecommendations, normalizeHex, isValidHex } from '@/lib/colorUtils';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Palette, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

type SelectionMode = 'free' | 'recommend';

interface ColorSelectorProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

export function ColorSelector({ colors, onChange }: ColorSelectorProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [selectedColor, setSelectedColor] = useState<string>(colors[0] || '#5135FF');
  const [currentComboIndex, setCurrentComboIndex] = useState(0);

  const color1 = colors[0] || '#5135FF';
  const color2 = colors[1] || '#FF5828';

  const handleWheelChange = (newColor1: string, newColor2: string) => {
    onChange([newColor1, newColor2, ...colors.slice(2)]);
  };

  const handleSingleColorChange = (color: string) => {
    if (isValidHex(color)) {
      const normalized = normalizeHex(color);
      setSelectedColor(normalized);
      const recommendations = generateColorRecommendations(normalized);
      if (recommendations[currentComboIndex]) {
        onChange(recommendations[currentComboIndex].colors.slice(0, Math.max(2, colors.length)));
      }
    }
  };

  const recommendations = generateColorRecommendations(selectedColor);
  const currentRecommendation = recommendations[currentComboIndex];

  const applyRecommendation = (recommendation: typeof recommendations[0]) => {
    onChange(recommendation.colors.slice(0, Math.max(2, colors.length)));
  };

  const nextCombo = () => {
    const nextIndex = (currentComboIndex + 1) % recommendations.length;
    setCurrentComboIndex(nextIndex);
    if (recommendations[nextIndex]) {
      onChange(recommendations[nextIndex].colors.slice(0, Math.max(2, colors.length)));
    }
  };

  const prevCombo = () => {
    const prevIndex = (currentComboIndex - 1 + recommendations.length) % recommendations.length;
    setCurrentComboIndex(prevIndex);
    if (recommendations[prevIndex]) {
      onChange(recommendations[prevIndex].colors.slice(0, Math.max(2, colors.length)));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="font-display font-semibold text-lg">Colors</h2>
        </div>
        <div className="flex gap-1 bg-muted p-1 rounded-lg">
          <button
            onClick={() => setMode('free')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
              mode === 'free' 
                ? 'bg-background text-foreground shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Free
          </button>
          <button
            onClick={() => setMode('recommend')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-all ${
              mode === 'recommend' 
                ? 'bg-background text-foreground shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Sparkles className="w-3 h-3 inline mr-1" />
            AI
          </button>
        </div>
      </div>

      {mode === 'free' ? (
        <div className="space-y-4">
          <div className="flex justify-center">
            <ColorWheelPicker
              color1={color1}
              color2={color2}
              onChange={handleWheelChange}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Color 1</label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={color1}
                  onChange={(e) => handleWheelChange(e.target.value, color2)}
                  className="w-12 h-10 p-1"
                />
                <Input
                  type="text"
                  value={color1.toUpperCase()}
                  onChange={(e) => {
                    if (isValidHex(e.target.value)) {
                      handleWheelChange(normalizeHex(e.target.value), color2);
                    }
                  }}
                  className="font-mono"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Color 2</label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={color2}
                  onChange={(e) => handleWheelChange(color1, e.target.value)}
                  className="w-12 h-10 p-1"
                />
                <Input
                  type="text"
                  value={color2.toUpperCase()}
                  onChange={(e) => {
                    if (isValidHex(e.target.value)) {
                      handleWheelChange(color1, normalizeHex(e.target.value));
                    }
                  }}
                  className="font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Select Base Color</label>
            <div className="flex gap-2">
              <Input
                type="color"
                value={selectedColor}
                onChange={(e) => handleSingleColorChange(e.target.value)}
                className="w-12 h-10 p-1"
              />
              <Input
                type="text"
                value={selectedColor.toUpperCase()}
                onChange={(e) => handleSingleColorChange(e.target.value)}
                className="font-mono"
                placeholder="#000000"
              />
            </div>
          </div>

          {currentRecommendation && (
            <div className="bg-muted/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">{currentRecommendation.name}</h3>
                  <p className="text-sm text-muted-foreground">{currentRecommendation.description}</p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={prevCombo}
                    className="h-8 w-8"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={nextCombo}
                    className="h-8 w-8"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              
              <div className="flex gap-2">
                {currentRecommendation.colors.slice(0, 4).map((color, idx) => (
                  <div
                    key={idx}
                    className="flex-1 h-12 rounded-lg border-2 border-border cursor-pointer hover:scale-105 transition-transform"
                    style={{ backgroundColor: color }}
                    onClick={() => applyRecommendation(currentRecommendation)}
                    title={color}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {recommendations.map((rec, idx) => (
              <button
                key={rec.name}
                onClick={() => {
                  setCurrentComboIndex(idx);
                  applyRecommendation(rec);
                }}
                className={`p-3 rounded-lg border-2 transition-all ${
                  idx === currentComboIndex
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className="text-sm font-medium mb-2">{rec.name}</div>
                <div className="flex gap-1 h-6">
                  {rec.colors.slice(0, 3).map((c, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
