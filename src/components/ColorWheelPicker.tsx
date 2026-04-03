'use client';

import { useEffect, useRef, useState } from 'react';
import { hexToHsl, hslToHex } from '@/lib/colorUtils';

interface ColorWheelPickerProps {
  color1: string;
  color2: string;
  onChange: (color1: string, color2: string) => void;
  size?: number;
}

export function ColorWheelPicker({ 
  color1, 
  color2, 
  onChange, 
  size = 280 
}: ColorWheelPickerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeMarker, setActiveMarker] = useState<1 | 2 | null>(null);

  useEffect(() => {
    drawWheel();
  }, []);

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 20;

    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 0.5) * Math.PI / 180;
      const endAngle = (angle + 0.5) * Math.PI / 180;

      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, `hsl(${angle}, 100%, 50%)`);
      gradient.addColorStop(1, `hsl(${angle}, 100%, 100%)`);

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    const saturationCanvas = document.createElement('canvas');
    saturationCanvas.width = size;
    saturationCanvas.height = size;
    const satCtx = saturationCanvas.getContext('2d');
    if (satCtx) {
      const satGradient = satCtx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      satGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
      satGradient.addColorStop(1, 'rgba(255, 255, 255, 1)');
      satCtx.fillStyle = satGradient;
      satCtx.fillRect(0, 0, size, size);
      ctx.globalCompositeOperation = 'overlay';
      ctx.drawImage(saturationCanvas, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
    }

    drawMarkers(ctx, centerX, centerY, radius);
  };

  const drawMarkers = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, radius: number) => {
    const hsl1 = hexToHsl(color1);
    const hsl2 = hexToHsl(color2);

    const marker1 = getMarkerPosition(hsl1, centerX, centerY, radius);
    drawMarker(ctx, marker1.x, marker1.y, color1, 1);

    const marker2 = getMarkerPosition(hsl2, centerX, centerY, radius);
    drawMarker(ctx, marker2.x, marker2.y, color2, 2);
  };

  const getMarkerPosition = (hsl: { h: number; s: number; l: number }, centerX: number, centerY: number, radius: number) => {
    const angle = (hsl.h - 90) * Math.PI / 180;
    const distance = (hsl.s / 100) * radius * (hsl.l < 50 ? hsl.l / 50 : (100 - hsl.l) / 50);
    return {
      x: centerX + Math.cos(angle) * distance,
      y: centerY + Math.sin(angle) * distance
    };
  };

  const drawMarker = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string, markerNum: number) => {
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = color;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(markerNum.toString(), x, y);
  };

  const getColorFromPosition = (x: number, y: number): string => {
    const canvas = canvasRef.current;
    if (!canvas) return '#000000';

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 20;

    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > radius) return '#ffffff';

    let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    if (angle < 0) angle += 360;

    const saturation = Math.min(100, (distance / radius) * 100);
    const lightness = 50;

    return hslToHex(angle, saturation, lightness);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    const hsl1 = hexToHsl(color1);
    const hsl2 = hexToHsl(color2);
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2 - 20;

    const marker1 = getMarkerPosition(hsl1, centerX, centerY, radius);
    const marker2 = getMarkerPosition(hsl2, centerX, centerY, radius);

    const dist1 = Math.sqrt((x - marker1.x) ** 2 + (y - marker1.y) ** 2);
    const dist2 = Math.sqrt((x - marker2.x) ** 2 + (y - marker2.y) ** 2);

    if (dist1 < 20) {
      setActiveMarker(1);
    } else if (dist2 < 20) {
      setActiveMarker(2);
    } else {
      const newColor = getColorFromPosition(x, y);
      onChange(newColor, color2);
      setActiveMarker(1);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!activeMarker) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    const newColor = getColorFromPosition(x, y);
    if (activeMarker === 1) {
      onChange(newColor, color2);
    } else {
      onChange(color1, newColor);
    }

    const ctx = canvas.getContext('2d');
    if (ctx) {
      drawWheel();
    }
  };

  const handleMouseUp = () => {
    setActiveMarker(null);
  };

  const handleMouseLeave = () => {
    setActiveMarker(null);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        className="cursor-crosshair rounded-full shadow-lg border-4 border-border"
      />
      <div className="flex gap-4">
        <div className="flex items-center gap-2">
          <div 
            className="w-8 h-8 rounded-full border-2 border-border"
            style={{ backgroundColor: color1 }}
          />
          <span className="text-sm font-mono">{color1}</span>
        </div>
        <div className="text-muted-foreground">→</div>
        <div className="flex items-center gap-2">
          <div 
            className="w-8 h-8 rounded-full border-2 border-border"
            style={{ backgroundColor: color2 }}
          />
          <span className="text-sm font-mono">{color2}</span>
        </div>
      </div>
    </div>
  );
}
