'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { 
  hexToHsl, 
  hslToHex, 
  getColorFromWheelPosition,
  getWheelPositionFromColor,
  type HarmonyType,
  generateHarmonyColors,
  recommendBestHarmony,
  getAllHarmonySchemes,
  type HarmonyResult
} from '@/lib/colorHarmony';

interface ColorWheelProps {
  selectedColors: string[];
  onColorsChange: (colors: string[]) => void;
  mode: 'free' | 'recommend';
  className?: string;
}

interface WheelPoint {
  x: number;
  y: number;
  color: string;
  angle: number;
  radius: number;
}

export function ColorWheel({ 
  selectedColors, 
  onColorsChange, 
  mode,
  className 
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<number | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [wheelCenter, setWheelCenter] = useState({ x: 0, y: 0 });
  const [wheelRadius, setWheelRadius] = useState(0);
  const [recommendedScheme, setRecommendedScheme] = useState<HarmonyResult | null>(null);
  const [allSchemes, setAllSchemes] = useState<HarmonyResult[]>([]);
  const [selectedSchemeType, setSelectedSchemeType] = useState<HarmonyType | 'auto'>('auto');

  // 绘制色轮
  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    setWheelCenter({ x: centerX, y: centerY });
    setWheelRadius(radius);

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制色轮背景
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 1) * Math.PI / 180;
      const endAngle = angle * Math.PI / 180;

      // 绘制从中心到边缘的渐变
      const gradient = ctx.createRadialGradient(
        centerX, centerY, 0,
        centerX, centerY, radius
      );
      
      // 中心是白色（低饱和度）
      gradient.addColorStop(0, '#FFFFFF');
      // 边缘是纯色（高饱和度）
      gradient.addColorStop(1, `hsl(${angle}, 100%, 50%)`);

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // 绘制推荐方案的预览弧线（推荐模式下）
    if (mode === 'recommend' && recommendedScheme) {
      ctx.save();
      ctx.globalAlpha = 0.3;
      
      recommendedScheme.colors.forEach((color, index) => {
        const position = getWheelPositionFromColor(color);
        if (position) {
          const angleRad = (position.angle - 90) * Math.PI / 180;
          const x = centerX + Math.cos(angleRad) * radius * 0.85;
          const y = centerY + Math.sin(angleRad) * radius * 0.85;
          
          ctx.beginPath();
          ctx.arc(x, y, 15, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });
      
      ctx.restore();
    }
  }, [mode, recommendedScheme]);

  // 初始化色轮
  useEffect(() => {
    drawColorWheel();
  }, [drawColorWheel]);

  // 更新推荐方案
  useEffect(() => {
    if (selectedColors.length > 0 && mode === 'recommend') {
      const baseColor = selectedColors[0];
      if (selectedSchemeType === 'auto') {
        const recommendation = recommendBestHarmony(baseColor);
        setRecommendedScheme(recommendation);
      } else {
        const scheme = generateHarmonyColors(baseColor, selectedSchemeType);
        setRecommendedScheme(scheme);
      }
      setAllSchemes(getAllHarmonySchemes(baseColor));
    }
  }, [selectedColors, mode, selectedSchemeType]);

  // 获取鼠标/触摸在色轮上的位置信息
  const getWheelPosition = useCallback((clientX: number, clientY: number): WheelPoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const dx = x - wheelCenter.x;
    const dy = y - wheelCenter.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > wheelRadius) return null;

    let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    angle = ((angle % 360) + 360) % 360;

    const radius = Math.min(1, distance / wheelRadius);
    const color = getColorFromWheelPosition(angle, radius);

    return { x, y, color, angle, radius };
  }, [wheelCenter, wheelRadius]);

  // 处理鼠标按下
  const handleMouseDown = (e: React.MouseEvent) => {
    const pos = getWheelPosition(e.clientX, e.clientY);
    if (!pos) return;

    if (mode === 'free') {
      // 自由模式：检查是否点击了已存在的点
      const existingIndex = selectedColors.findIndex((color, index) => {
        const colorPos = getWheelPositionFromColor(color);
        if (!colorPos) return false;
        const angleRad = (colorPos.angle - 90) * Math.PI / 180;
        const colorX = wheelCenter.x + Math.cos(angleRad) * wheelRadius * colorPos.radius;
        const colorY = wheelCenter.y + Math.sin(angleRad) * wheelRadius * colorPos.radius;
        const dist = Math.sqrt(Math.pow(pos.x - colorX, 2) + Math.pow(pos.y - colorY, 2));
        return dist < 20;
      });

      if (existingIndex !== -1) {
        setIsDragging(existingIndex);
      } else if (selectedColors.length < 5) {
        // 添加新颜色
        onColorsChange([...selectedColors, pos.color]);
        setIsDragging(selectedColors.length);
      }
    } else {
      // 推荐模式：选择基础颜色
      onColorsChange([pos.color]);
    }
  };

  // 处理鼠标移动
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging !== null) {
      const pos = getWheelPosition(e.clientX, e.clientY);
      if (pos) {
        const newColors = [...selectedColors];
        newColors[isDragging] = pos.color;
        onColorsChange(newColors);
      }
    }
  };

  // 处理鼠标释放
  const handleMouseUp = () => {
    setIsDragging(null);
  };

  // 应用推荐方案
  const applyRecommendedScheme = () => {
    if (recommendedScheme) {
      onColorsChange(recommendedScheme.colors);
    }
  };

  // 移除颜色
  const removeColor = (index: number) => {
    const newColors = selectedColors.filter((_, i) => i !== index);
    onColorsChange(newColors.length > 0 ? newColors : ['#5135FF']);
  };

  // 渲染颜色点
  const renderColorPoints = () => {
    return selectedColors.map((color, index) => {
      const position = getWheelPositionFromColor(color);
      if (!position) return null;

      const angleRad = (position.angle - 90) * Math.PI / 180;
      const x = wheelCenter.x + Math.cos(angleRad) * wheelRadius * position.radius;
      const y = wheelCenter.y + Math.sin(angleRad) * wheelRadius * position.radius;

      return (
        <div
          key={index}
          className={cn(
            "absolute w-6 h-6 rounded-full border-2 border-white shadow-lg cursor-pointer transition-transform",
            "hover:scale-125",
            isDragging === index && "scale-125 ring-2 ring-primary",
            hoveredPoint === index && "z-10"
          )}
          style={{
            left: x - 12,
            top: y - 12,
            backgroundColor: color,
            transform: `translate(0, 0)`
          }}
          onMouseEnter={() => setHoveredPoint(index)}
          onMouseLeave={() => setHoveredPoint(null)}
          onClick={(e) => {
            e.stopPropagation();
            if (mode === 'free') {
              removeColor(index);
            }
          }}
          title={mode === 'free' ? '点击删除' : color}
        />
      );
    });
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* 色轮画布 */}
      <div 
        ref={containerRef}
        className="relative w-full aspect-square max-w-[320px] mx-auto"
      >
        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          className="w-full h-full rounded-full cursor-crosshair shadow-lg"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
        {renderColorPoints()}
      </div>

      {/* 模式特定控制面板 */}
      {mode === 'recommend' && (
        <div className="space-y-3">
          {/* 方案类型选择 */}
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => setSelectedSchemeType('auto')}
              className={cn(
                "px-3 py-1.5 text-xs rounded-full transition-colors",
                selectedSchemeType === 'auto' 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted hover:bg-muted/80"
              )}
            >
              智能推荐
            </button>
            {(['complementary', 'analogous', 'triadic', 'split-complementary', 'monochromatic'] as HarmonyType[]).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedSchemeType(type)}
                className={cn(
                  "px-3 py-1.5 text-xs rounded-full transition-colors",
                  selectedSchemeType === type 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted hover:bg-muted/80"
                )}
              >
                {type === 'complementary' && '互补'}
                {type === 'analogous' && '类似'}
                {type === 'triadic' && '三色'}
                {type === 'split-complementary' && '分裂'}
                {type === 'monochromatic' && '单色'}
              </button>
            ))}
          </div>

          {/* 推荐方案预览 */}
          {recommendedScheme && (
            <div className="bg-muted/50 rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{recommendedScheme.name}</span>
                <button
                  onClick={applyRecommendedScheme}
                  className="text-xs bg-primary text-primary-foreground px-3 py-1 rounded-full hover:bg-primary/90 transition-colors"
                >
                  应用方案
                </button>
              </div>
              <div className="flex gap-2 justify-center">
                {recommendedScheme.colors.map((color, idx) => (
                  <div
                    key={idx}
                    className="w-8 h-8 rounded-full border-2 border-white shadow-sm"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground text-center">
                {recommendedScheme.description}
              </p>
            </div>
          )}
        </div>
      )}

      {mode === 'free' && (
        <div className="text-center text-sm text-muted-foreground">
          <p>点击色轮添加颜色，点击颜色点删除</p>
          <p className="text-xs mt-1">最多可添加 5 个颜色</p>
        </div>
      )}

      {/* 当前选中颜色列表 */}
      <div className="flex flex-wrap gap-2 justify-center">
        {selectedColors.map((color, index) => (
          <div
            key={index}
            className="flex items-center gap-2 bg-muted rounded-full pl-1 pr-3 py-1"
          >
            <div
              className="w-5 h-5 rounded-full border border-border"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs font-mono">{color.toUpperCase()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
