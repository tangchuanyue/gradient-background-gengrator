'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { ColorWheel } from './ColorWheel';
import { Palette, Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type PickerMode = 'free' | 'recommend';

interface ColorPickerProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  className?: string;
}

export function ColorPicker({ colors, onColorsChange, className }: ColorPickerProps) {
  const [mode, setMode] = useState<PickerMode>('free');

  const clearColors = () => {
    onColorsChange(['#5135FF']);
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* 模式切换 */}
      <div className="flex items-center justify-center gap-2 p-1 bg-muted rounded-xl">
        <button
          onClick={() => setMode('free')}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
            mode === 'free' 
              ? "bg-background text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Palette className="w-4 h-4" />
          自由选择
        </button>
        <button
          onClick={() => setMode('recommend')}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
            mode === 'recommend' 
              ? "bg-background text-foreground shadow-sm" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="w-4 h-4" />
          推荐选择
        </button>
      </div>

      {/* 模式说明 */}
      <div className="text-center">
        {mode === 'free' ? (
          <p className="text-sm text-muted-foreground">
            在色轮上自由点击选择颜色，打造独特的色彩组合
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            选择一个基础颜色，系统将智能推荐最佳配色方案
          </p>
        )}
      </div>

      {/* 色轮组件 */}
      <ColorWheel
        selectedColors={colors}
        onColorsChange={onColorsChange}
        mode={mode}
      />

      {/* 清除按钮 */}
      <div className="flex justify-center">
        <Button
          variant="outline"
          size="sm"
          onClick={clearColors}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          重置颜色
        </Button>
      </div>
    </div>
  );
}
