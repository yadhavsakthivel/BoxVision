import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Ruler, Activity, Clock, FileText, CheckCircle2, RefreshCw, ChevronLeft, Download, ShieldCheck } from 'lucide-react';
import BoxCanvas from '../components/BoxCanvas';
import { Analysis } from '../types';

interface ResultViewProps {
  analysis: Analysis;
  onBackToUpload: () => void;
}

export default function ResultView({ analysis, onBackToUpload }: ResultViewProps) {
  const [localLength, setLocalLength] = useState(analysis.length);
  const [localWidth, setLocalWidth] = useState(analysis.width);
  const [localHeight, setLocalHeight] = useState(analysis.height);
  const [localVolume, setLocalVolume] = useState(analysis.volume);
  const [corners, setCorners] = useState(analysis.boxCorners || []);

  const handleUpdateDimensions = (l: number, w: number, h: number, updatedCorners: any[]) => {
    setLocalLength(l);
    setLocalWidth(w);
    setLocalHeight(h);
    setLocalVolume(parseFloat((l * w * h).toFixed(1)));
    setCorners(updatedCorners);
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div id="result_root" className="max-w-6xl mx-auto py-10 px-6 font-sans antialiased text-[#ededed]">
      
      {/* Printable Report Header Container (Hidden on standard screen, visible on print) */}
      <div className="hidden print:block print:bg-white print:text-black print:p-8 print:absolute print:inset-0 print:z-[9999]">
        <div className="flex justify-between items-start border-b-2 border-slate-950 pb-6 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight uppercase">BoxVision AI</h1>
            <p className="text-xs text-slate-500 font-mono mt-1">SPATIAL CERTIFICATION REPORT</p>
          </div>
          <div className="text-right text-xs font-mono space-y-1">
            <p><strong>REPORT ID:</strong> #{analysis.id.substring(0, 13).toUpperCase()}</p>
            <p><strong>DATE:</strong> {new Date(analysis.timestamp).toLocaleString()}</p>
            <p><strong>OPERATOR:</strong> {analysis.userId}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Original Analysis Reference</h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden max-h-64 flex bg-slate-50 items-center justify-center">
              <img src={analysis.imageBase64} alt="Original scanned box" className="max-w-full max-h-64 object-contain" />
            </div>
            <p className="text-[10px] text-slate-500 font-mono mt-1.5">Filename: {analysis.imageName}</p>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Estimated Spatial Metrics</h3>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-300 font-bold">
                    <th className="py-2">Dimension</th>
                    <th className="py-2 text-right">Value (cm)</th>
                  </tr>
                </thead>
                <tbody className="font-mono divide-y divide-slate-100">
                  <tr>
                    <td className="py-2">Length</td>
                    <td className="py-2 text-right">{localLength.toFixed(1)}</td>
                  </tr>
                  <tr>
                    <td className="py-2">Width</td>
                    <td className="py-2 text-right">{localWidth.toFixed(1)}</td>
                  </tr>
                  <tr>
                    <td className="py-2">Height</td>
                    <td className="py-2 text-right">{localHeight.toFixed(1)}</td>
                  </tr>
                  <tr className="font-bold border-t border-slate-300 text-slate-900">
                    <td className="py-3">Calculated Volume</td>
                    <td className="py-3 text-right text-base">{localVolume.toFixed(1)} cm³</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-3 gap-3 border border-slate-200 rounded-2xl p-4 bg-slate-50/50">
              <div className="text-center">
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Confidence</span>
                <span className="font-mono text-lg font-bold">{analysis.confidence}%</span>
              </div>
              <div className="text-center border-x border-slate-200">
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Accuracy</span>
                <span className="font-mono text-lg font-bold">{analysis.accuracy}%</span>
              </div>
              <div className="text-center">
                <span className="text-[10px] text-slate-400 block font-bold uppercase">Latency</span>
                <span className="font-mono text-lg font-bold">{analysis.processingTime}ms</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-6 mt-12 text-center text-[10px] text-slate-400">
          <p>This document constitutes an automated dimension certificate generated by BoxVision Computer Vision logic.</p>
          <p className="mt-1 font-mono">Verification Hash: {analysis.id}</p>
        </div>
      </div>


      {/* Main Interactive Screen layout */}
      <div className="print:hidden">
        
        {/* Navigation Action header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <button
              onClick={onBackToUpload}
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#a3a3a3] hover:text-white mb-3 cursor-pointer uppercase tracking-wider"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Scanner</span>
            </button>
            <h1 className="text-3xl font-bold tracking-tight text-white uppercase tracking-wider font-sans">
              3D Reconstruction Result
            </h1>
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <button
              onClick={handlePrintReport}
              className="flex-1 sm:flex-initial px-5 py-3 bg-[#0d0d0d] text-[#ededed] border border-[#262626] rounded-2xl hover:bg-[#141416] hover:border-[#ededed]/30 text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer transition-all duration-200"
            >
              <FileText className="w-4 h-4 text-[#a3a3a3]" />
              <span>Print Certificate</span>
            </button>
            
            <button
              onClick={onBackToUpload}
              className="flex-1 sm:flex-initial px-5 py-3 bg-gradient-to-r from-[#0072ff] to-[#00f2fe] text-white rounded-2xl hover:opacity-95 text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer shadow-lg shadow-blue-500/20 transition-all duration-200"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Scan New Box</span>
            </button>
          </div>
        </div>

        {/* Core analysis visualization & specifications */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Box Canvas display container */}
          <div className="lg:col-span-2 space-y-4">
            <BoxCanvas
              imageBase64={analysis.imageBase64}
              boxCorners={analysis.boxCorners || []}
              markerCorners={analysis.markerCorners || []}
              length={localLength}
              width={localWidth}
              height={localHeight}
              onUpdateDimensions={handleUpdateDimensions}
            />
            <p className="text-[11px] text-[#a3a3a3] flex items-center justify-center space-x-1 uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00f2fe]" />
              <span>Drag any corner nodes above to calibrate/adjust computer vision corners manually.</span>
            </p>
          </div>

          {/* Measurements Specifications and Metrics Sidecard */}
          <div className="space-y-6">
            
            {/* 1. Dimension Table Card */}
            <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg">
              <div className="flex items-center space-x-2.5 pb-4 border-b border-[#262626] mb-6">
                <Ruler className="w-4 h-4 text-[#0072ff]" />
                <h3 className="font-bold text-white text-xs tracking-widest uppercase">Estimated Metrics</h3>
              </div>

              <div className="space-y-4">
                {[
                  { name: 'Length', val: localLength, color: 'text-[#0072ff]' },
                  { name: 'Width', val: localWidth, color: 'text-[#00f2fe]' },
                  { name: 'Height', val: localHeight, color: 'text-[#0072ff]' }
                ].map(dim => (
                  <div key={dim.name} className="flex items-center justify-between py-2 border-b border-[#262626]">
                    <span className="text-xs text-[#a3a3a3] font-bold uppercase tracking-wider">{dim.name}</span>
                    <span className="text-sm font-bold text-white font-mono">
                      {dim.val.toFixed(1)} cm
                    </span>
                  </div>
                ))}

                {/* Physical Volume Indicator block */}
                <div className="pt-4 text-center">
                  <span className="text-[10px] text-[#a3a3a3] block font-bold uppercase tracking-widest">
                    Total Estimated 3D Volume
                  </span>
                  <span className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#0072ff] to-[#00f2fe] mt-2 block">
                    {localVolume.toLocaleString()}
                    <span className="text-sm font-bold ml-1 text-[#a3a3a3] uppercase">cm³</span>
                  </span>
                  <span className="text-[10px] text-[#a3a3a3] mt-2 block font-mono uppercase tracking-wider">
                    ≈ {(localVolume / 1000).toFixed(2)} Liters
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Reliability diagnostic cards */}
            <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 shadow-lg grid grid-cols-3 gap-3">
              
              <div className="text-center p-2 rounded-2xl bg-[#0a0a0a] border border-[#262626]">
                <Activity className="w-4.5 h-4.5 text-[#0072ff] mx-auto mb-1.5" />
                <span className="text-[9px] text-[#a3a3a3] block font-bold uppercase tracking-wider">Conf.</span>
                <span className="text-xs font-bold font-mono text-white mt-0.5 block">
                  {analysis.confidence.toFixed(0)}%
                </span>
              </div>

              <div className="text-center p-2 rounded-2xl bg-[#0a0a0a] border border-[#262626]">
                <CheckCircle2 className="w-4.5 h-4.5 text-[#00f2fe] mx-auto mb-1.5" />
                <span className="text-[9px] text-[#a3a3a3] block font-bold uppercase tracking-wider">Acc.</span>
                <span className="text-xs font-bold font-mono text-white mt-0.5 block">
                  {analysis.accuracy.toFixed(0)}%
                </span>
              </div>

              <div className="text-center p-2 rounded-2xl bg-[#0a0a0a] border border-[#262626]">
                <Clock className="w-4.5 h-4.5 text-[#0072ff] mx-auto mb-1.5" />
                <span className="text-[9px] text-[#a3a3a3] block font-bold uppercase tracking-wider">Time</span>
                <span className="text-xs font-bold font-mono text-white mt-0.5 block">
                  {analysis.processingTime}ms
                </span>
              </div>

            </div>

            {/* 3. Coordinate telemetry log details */}
            <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 shadow-lg">
              <h4 className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-widest mb-3">Normalized Telemetry Coordinates</h4>
              <div className="h-28 overflow-y-auto pr-1 space-y-1 scrollbar">
                {corners.map((c, i) => (
                  <div key={i} className="flex items-center justify-between font-mono text-[9px] text-[#a3a3a3] py-1 border-b border-[#262626]">
                    <span className="uppercase tracking-wider">Vertex C{i}</span>
                    <span>X: {Math.round(c.x)} | Y: {Math.round(c.y)}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
