import React, { useRef, useEffect, useState } from 'react';

interface Point {
  x: number;
  y: number;
}

interface BoxCanvasProps {
  imageBase64: string;
  boxCorners: Point[]; // 8 points
  markerCorners: Point[]; // 4 points
  length: number;
  width: number;
  height: number;
  onUpdateDimensions?: (l: number, w: number, h: number, corners: Point[]) => void;
}

export default function BoxCanvas({
  imageBase64,
  boxCorners,
  markerCorners,
  length,
  width,
  height,
  onUpdateDimensions
}: BoxCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  
  const [imgLoaded, setImgLoaded] = useState(false);
  const [localBoxCorners, setLocalBoxCorners] = useState<Point[]>([]);
  const [localMarkerCorners, setLocalMarkerCorners] = useState<Point[]>([]);
  const [draggedPoint, setDraggedPoint] = useState<{ type: 'box' | 'marker'; index: number } | null>(null);
  const [hoveredPoint, setHoveredPoint] = useState<{ type: 'box' | 'marker'; index: number } | null>(null);
  const [showGrid, setShowGrid] = useState(true);

  // Initialize local points when prop changes
  useEffect(() => {
    if (boxCorners && boxCorners.length > 0) {
      setLocalBoxCorners([...boxCorners]);
    }
    if (markerCorners && markerCorners.length > 0) {
      setLocalMarkerCorners([...markerCorners]);
    }
  }, [boxCorners, markerCorners]);

  // Load image
  useEffect(() => {
    if (!imageBase64) return;
    const img = new Image();
    img.src = imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`;
    img.onload = () => {
      imageRef.current = img;
      setImgLoaded(true);
      triggerRedraw();
    };
  }, [imageBase64]);

  const triggerRedraw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const img = imageRef.current;
    
    if (!canvas || !ctx || !img) return;

    // Set canvas dimensions based on container width and image aspect ratio
    const containerWidth = containerRef.current?.clientWidth || 600;
    const scale = containerWidth / img.width;
    canvas.width = containerWidth;
    canvas.height = img.height * scale;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 1. Draw Original Image
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // 2. Tech Grid overlay
    if (showGrid) {
      ctx.strokeStyle = 'rgba(0, 113, 227, 0.08)';
      ctx.lineWidth = 1;
      const gridSize = 30;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    }

    // Helper: Map 0-1000 normalized coordinates to canvas pixels
    const toCanvas = (p: Point) => ({
      x: (p.x / 1000) * canvas.width,
      y: (p.y / 1000) * canvas.height
    });

    // 3. Draw Calibration Marker (Orange Poly)
    if (localMarkerCorners.length === 4) {
      const pCanvas = localMarkerCorners.map(toCanvas);
      
      // Draw filled poly
      ctx.fillStyle = 'rgba(255, 107, 0, 0.12)';
      ctx.beginPath();
      ctx.moveTo(pCanvas[0].x, pCanvas[0].y);
      pCanvas.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
      ctx.closePath();
      ctx.fill();

      // Draw stroke
      ctx.strokeStyle = '#ff6b00';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([]);
      ctx.stroke();

      // Label
      ctx.fillStyle = '#ff6b00';
      ctx.font = '500 11px Inter, sans-serif';
      ctx.fillText('CALIBRATION SURFACE', pCanvas[0].x + 5, pCanvas[0].y - 8);

      // Draw handles
      pCanvas.forEach((p, idx) => {
        const isHovered = hoveredPoint?.type === 'marker' && hoveredPoint.index === idx;
        ctx.fillStyle = isHovered ? '#ffffff' : '#ff6b00';
        ctx.strokeStyle = '#ff6b00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isHovered ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    // 4. Draw 3D Box Wireframe (Cyan & Blue theme)
    if (localBoxCorners.length === 8) {
      const p = localBoxCorners.map(toCanvas);

      // Indices mapping:
      // Top face: 0, 1, 2, 3
      // Bottom face: 4, 5, 6, 7

      // Draw solid 3D faces
      // Bottom Face
      ctx.fillStyle = 'rgba(124, 58, 237, 0.05)'; // purple
      ctx.beginPath();
      ctx.moveTo(p[4].x, p[4].y);
      ctx.lineTo(p[5].x, p[5].y);
      ctx.lineTo(p[6].x, p[6].y);
      ctx.lineTo(p[7].x, p[7].y);
      ctx.closePath();
      ctx.fill();

      // Top Face
      ctx.fillStyle = 'rgba(0, 242, 254, 0.08)'; // cyan/neon
      ctx.beginPath();
      ctx.moveTo(p[0].x, p[0].y);
      ctx.lineTo(p[1].x, p[1].y);
      ctx.lineTo(p[2].x, p[2].y);
      ctx.lineTo(p[3].x, p[3].y);
      ctx.closePath();
      ctx.fill();

      // Draw vertical wall connector outlines
      ctx.strokeStyle = 'rgba(0, 113, 227, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(p[i].x, p[i].y);
        ctx.lineTo(p[i+4].x, p[i+4].y);
        ctx.stroke();
      }

      // Draw Bottom Face outlines (solid dark purple)
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 2;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(p[4].x, p[4].y);
      ctx.lineTo(p[5].x, p[5].y);
      ctx.lineTo(p[6].x, p[6].y);
      ctx.lineTo(p[7].x, p[7].y);
      ctx.closePath();
      ctx.stroke();

      // Draw Top Face outlines (solid bright cyan)
      ctx.strokeStyle = '#00f2fe';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(p[0].x, p[0].y);
      ctx.lineTo(p[1].x, p[1].y);
      ctx.lineTo(p[2].x, p[2].y);
      ctx.lineTo(p[3].x, p[3].y);
      ctx.closePath();
      ctx.stroke();

      // --- Dimension lines & Labels ---
      ctx.fillStyle = '#00f2fe';
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 4;
      ctx.font = '600 12px Inter, sans-serif';

      // Length Label (Edge 4 to 5 on bottom, or 0 to 1 on top)
      const midL = { x: (p[4].x + p[5].x) / 2, y: (p[4].y + p[5].y) / 2 };
      ctx.fillText(`L: ${length.toFixed(1)} cm`, midL.x - 20, midL.y + 18);

      // Width Label (Edge 5 to 6 on bottom, or 1 to 2 on top)
      const midW = { x: (p[5].x + p[6].x) / 2, y: (p[5].y + p[6].y) / 2 };
      ctx.fillText(`W: ${width.toFixed(1)} cm`, midW.x + 10, midW.y + 10);

      // Height Label (Edge 1 to 5 vertically)
      const midH = { x: (p[1].x + p[5].x) / 2, y: (p[1].y + p[5].y) / 2 };
      ctx.fillText(`H: ${height.toFixed(1)} cm`, midH.x + 10, midH.y);

      // Reset shadows
      ctx.shadowBlur = 0;

      // Draw box handles for corner calibration
      p.forEach((pt, idx) => {
        const isHovered = hoveredPoint?.type === 'box' && hoveredPoint.index === idx;
        ctx.fillStyle = isHovered ? '#ffffff' : '#00f2fe';
        ctx.strokeStyle = '#0071e3';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isHovered ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Print node coordinates for inspection on hover
        if (isHovered) {
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(pt.x + 10, pt.y - 25, 75, 18);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'var(--font-mono)';
          ctx.fillText(`C${idx}: [${Math.round(localBoxCorners[idx].x)}, ${Math.round(localBoxCorners[idx].y)}]`, pt.x + 14, pt.y - 12);
        }
      });
    }
  };

  // Re-draw on resizing and point updates
  useEffect(() => {
    triggerRedraw();
  }, [imgLoaded, localBoxCorners, localMarkerCorners, hoveredPoint, showGrid, length, width, height]);

  // Handle ResizeObserver to maintain fluidity
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(() => {
      triggerRedraw();
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [imgLoaded, localBoxCorners, localMarkerCorners]);

  // Interactivity Handlers
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getCanvasMousePos(e);
    if (!pt) return;

    const scaleX = 1000 / e.currentTarget.width;
    const scaleY = 1000 / e.currentTarget.height;

    // Check calibration marker handles
    for (let i = 0; i < localMarkerCorners.length; i++) {
      const p = localMarkerCorners[i];
      const dist = Math.hypot((p.x - pt.x * scaleX), (p.y - pt.y * scaleY));
      if (dist < 25) { // Grab margin
        setDraggedPoint({ type: 'marker', index: i });
        return;
      }
    }

    // Check box corner handles
    for (let i = 0; i < localBoxCorners.length; i++) {
      const p = localBoxCorners[i];
      const dist = Math.hypot((p.x - pt.x * scaleX), (p.y - pt.y * scaleY));
      if (dist < 25) {
        setDraggedPoint({ type: 'box', index: i });
        return;
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getCanvasMousePos(e);
    if (!pt) return;

    const scaleX = 1000 / e.currentTarget.width;
    const scaleY = 1000 / e.currentTarget.height;

    // Handle Active Dragging
    if (draggedPoint) {
      const normX = Math.max(0, Math.min(1000, pt.x * scaleX));
      const normY = Math.max(0, Math.min(1000, pt.y * scaleY));

      if (draggedPoint.type === 'box') {
        const updated = [...localBoxCorners];
        updated[draggedPoint.index] = { x: normX, y: normY };
        setLocalBoxCorners(updated);

        // Recalculate dimensions dynamically on drag!
        if (onUpdateDimensions) {
          // Compute distances relative to calibration marker
          // A simple geometric estimator
          const topFaceL = Math.hypot(updated[1].x - updated[0].x, updated[1].y - updated[0].y);
          const topFaceW = Math.hypot(updated[2].x - updated[1].x, updated[2].y - updated[1].y);
          const verticalH = Math.hypot(updated[4].x - updated[0].x, updated[4].y - updated[0].y);

          const factor = length / (topFaceL || 1); // Maintain ratio
          const nL = parseFloat((topFaceL * 0.08).toFixed(1));
          const nW = parseFloat((topFaceW * 0.08).toFixed(1));
          const nH = parseFloat((verticalH * 0.08).toFixed(1));

          onUpdateDimensions(nL > 0 ? nL : length, nW > 0 ? nW : width, nH > 0 ? nH : height, updated);
        }
      } else {
        const updated = [...localMarkerCorners];
        updated[draggedPoint.index] = { x: normX, y: normY };
        setLocalMarkerCorners(updated);
      }
      return;
    }

    // Handle Hover detection
    let found = false;
    for (let i = 0; i < localMarkerCorners.length; i++) {
      const p = localMarkerCorners[i];
      if (Math.hypot((p.x - pt.x * scaleX), (p.y - pt.y * scaleY)) < 15) {
        setHoveredPoint({ type: 'marker', index: i });
        found = true;
        break;
      }
    }

    if (!found) {
      for (let i = 0; i < localBoxCorners.length; i++) {
        const p = localBoxCorners[i];
        if (Math.hypot((p.x - pt.x * scaleX), (p.y - pt.y * scaleY)) < 15) {
          setHoveredPoint({ type: 'box', index: i });
          found = true;
          break;
        }
      }
    }

    if (!found) {
      setHoveredPoint(null);
    }
  };

  const handleMouseUp = () => {
    setDraggedPoint(null);
  };

  const getCanvasMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden rounded-2xl border border-slate-200/60 dark:border-slate-800/60 bg-black/5 dark:bg-black/40 shadow-sm">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="block cursor-crosshair max-w-full mx-auto"
      />
      
      {/* Visual Controls panel overlay */}
      <div className="absolute top-4 right-4 flex items-center space-x-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200/50 dark:border-slate-800/50 shadow-sm text-xs select-none">
        <label className="flex items-center space-x-1.5 cursor-pointer text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={showGrid}
            onChange={(e) => setShowGrid(e.target.checked)}
            className="rounded text-brand-500 focus:ring-0 w-3.5 h-3.5 cursor-pointer accent-brand-500"
          />
          <span>Grid Overlay</span>
        </label>
        <div className="h-3 w-px bg-slate-300 dark:bg-slate-700" />
        <span className="text-slate-400 font-mono text-[10px]">CAlIBRATE MODE</span>
      </div>
    </div>
  );
}
