import React, { useState } from 'react';

interface ChartDataPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

interface ChartProps {
  data: ChartDataPoint[];
  type: 'area' | 'bar';
  color?: string;
  height?: number;
  yUnit?: string;
}

export default function Chart({
  data,
  type,
  color = '#0071e3', // brand blue
  height = 200,
  yUnit = ''
}: ChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 border border-dashed border-slate-200/60 dark:border-slate-800/60 rounded-xl">
        <span className="text-sm text-slate-400">No data points to render.</span>
      </div>
    );
  }

  // Find boundaries
  const values = data.map(d => d.value);
  const maxValue = Math.max(...values, 10);
  const minValue = 0;
  const range = maxValue - minValue;

  // SVG parameters
  const paddingX = 40;
  const paddingY = 25;
  const chartWidth = 500;
  const chartHeight = height;

  const getCoordinates = () => {
    return data.map((d, index) => {
      const x = paddingX + (index / (data.length - 1)) * (chartWidth - paddingX * 2);
      const ratio = d.value / maxValue;
      const y = chartHeight - paddingY - ratio * (chartHeight - paddingY * 2);
      return { x, y, label: d.label, value: d.value };
    });
  };

  const points = getCoordinates();

  // Create area path
  const areaPath = points.length > 0 ? (() => {
    let p = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      p += ` L ${points[i].x} ${points[i].y}`;
    }
    // Close the path at the bottom
    p += ` L ${points[points.length - 1].x} ${chartHeight - paddingY}`;
    p += ` L ${points[0].x} ${chartHeight - paddingY} Z`;
    return p;
  })() : '';

  // Create stroke line path
  const strokePath = points.length > 0 ? (() => {
    let p = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      p += ` L ${points[i].x} ${points[i].y}`;
    }
    return p;
  })() : '';

  // Y-axis grid lines (4 lines)
  const gridLinesY = Array.from({ length: 4 }).map((_, idx) => {
    const val = (maxValue / 3) * idx;
    const ratio = val / maxValue;
    const y = chartHeight - paddingY - ratio * (chartHeight - paddingY * 2);
    return { y, label: Math.round(val) };
  });

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        className="w-full h-auto overflow-visible select-none"
      >
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0.00" />
          </linearGradient>
          <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="1" />
            <stop offset="100%" stopColor={color} stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* 1. Draw horizontal gridlines */}
        {gridLinesY.map((line, idx) => (
          <g key={idx}>
            <line
              x1={paddingX}
              y1={line.y}
              x2={chartWidth - paddingX}
              y2={line.y}
              stroke="currentColor"
              className="text-slate-100 dark:text-slate-800/50"
              strokeDasharray="3 3"
            />
            <text
              x={paddingX - 10}
              y={line.y + 4}
              textAnchor="end"
              className="text-[9px] font-mono fill-slate-400"
            >
              {line.label}
              {yUnit}
            </text>
          </g>
        ))}

        {/* 2. Render chart content (Bar vs Area) */}
        {type === 'area' ? (
          <>
            {/* Filled Area */}
            <path d={areaPath} fill="url(#chartGradient)" />
            
            {/* Stroke Line */}
            <path
              d={strokePath}
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Interaction nodes & glow */}
            {points.map((pt, idx) => {
              const isHovered = hoveredIndex === idx;
              return (
                <g
                  key={idx}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="cursor-pointer"
                >
                  {isHovered && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="7"
                      fill={color}
                      opacity="0.3"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? '4.5' : '3.5'}
                    fill={isHovered ? '#ffffff' : color}
                    stroke={color}
                    strokeWidth="1.5"
                  />
                </g>
              );
            })}
          </>
        ) : (
          /* Bar Chart layout */
          <>
            {points.map((pt, idx) => {
              const barWidth = Math.max(10, (chartWidth - paddingX * 2) / data.length - 12);
              const barHeight = chartHeight - paddingY - pt.y;
              const xPos = pt.x - barWidth / 2;
              const isHovered = hoveredIndex === idx;

              return (
                <g
                  key={idx}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={xPos}
                    y={pt.y}
                    width={barWidth}
                    height={barHeight}
                    rx="3"
                    fill="url(#barGradient)"
                    className="transition-all duration-200"
                    opacity={hoveredIndex === null || isHovered ? 1 : 0.6}
                  />
                  {isHovered && (
                    <text
                      x={pt.x}
                      y={pt.y - 6}
                      textAnchor="middle"
                      className="text-[9px] font-semibold fill-slate-700 dark:fill-slate-200 font-sans"
                    >
                      {Math.round(pt.value)}
                      {yUnit}
                    </text>
                  )}
                </g>
              );
            })}
          </>
        )}

        {/* 3. X-axis line & labels */}
        <line
          x1={paddingX}
          y1={chartHeight - paddingY}
          x2={chartWidth - paddingX}
          y2={chartHeight - paddingY}
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
          strokeWidth="1"
        />
        {points.map((pt, idx) => (
          <text
            key={idx}
            x={pt.x}
            y={chartHeight - paddingY + 15}
            textAnchor="middle"
            className="text-[8px] font-sans font-medium fill-slate-400"
          >
            {pt.label}
          </text>
        ))}
      </svg>

      {/* Floated custom tooltip */}
      {hoveredIndex !== null && (
        <div
          className="absolute z-10 bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 px-3 py-1.5 rounded-lg shadow-xl text-xs flex flex-col pointer-events-none border border-slate-800/10 dark:border-slate-200/10 backdrop-blur-md"
          style={{
            left: `${(points[hoveredIndex].x / chartWidth) * 100}%`,
            top: `${(points[hoveredIndex].y / chartHeight) * 100 - 35}%`,
            transform: 'translateX(-50%)',
          }}
        >
          <span className="font-semibold text-[10px] opacity-70 tracking-wide uppercase">
            {data[hoveredIndex].label}
          </span>
          <span className="font-bold font-mono text-[13px] mt-0.5">
            {data[hoveredIndex].value.toLocaleString()}
            {yUnit}
          </span>
        </div>
      )}
    </div>
  );
}
