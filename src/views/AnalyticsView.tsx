import React from 'react';
import { motion } from 'motion/react';
import { Activity, Box, Database, LineChart, TrendingUp, Cpu, Hourglass } from 'lucide-react';
import { Analysis } from '../types';
import Chart from '../components/Chart';

interface AnalyticsViewProps {
  analyses: Analysis[];
}

export default function AnalyticsView({ analyses }: AnalyticsViewProps) {
  
  // Guard for empty state
  if (!analyses || analyses.length === 0) {
    return (
      <div id="analytics_root" className="max-w-6xl mx-auto py-10 px-6 font-sans antialiased text-[#ededed]">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-wider text-white uppercase">
            Spatial Analytics
          </h1>
          <p className="text-[#a3a3a3] text-sm mt-1.5 font-light">
            Monitor and aggregate volumetric trends and latency logs.
          </p>
        </div>
        
        <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-12 text-center max-w-xl mx-auto shadow-2xl">
          <div className="p-4 bg-[#262626] rounded-2xl text-[#00f2fe] w-12 h-12 flex items-center justify-center mx-auto mb-6">
            <LineChart className="w-6 h-6 animate-pulse" />
          </div>
          <h3 className="text-lg font-bold text-white uppercase tracking-wider">No telemetry logs recorded</h3>
          <p className="text-xs text-[#a3a3a3] mt-2 leading-relaxed font-light">
            Please run some calibration measurements on the upload panel first to populate your spatial statistics.
          </p>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const totalScans = analyses.length;
  const avgVolume = analyses.reduce((acc, curr) => acc + curr.volume, 0) / totalScans;
  const avgConfidence = analyses.reduce((acc, curr) => acc + curr.confidence, 0) / totalScans;
  const avgAccuracy = analyses.reduce((acc, curr) => acc + curr.accuracy, 0) / totalScans;
  const avgLatency = analyses.reduce((acc, curr) => acc + curr.processingTime, 0) / totalScans;

  // Prepare chart data for Volume trend lines (latest 8 scans, reversed to show chronologically)
  const chartDataVolume = [...analyses]
    .slice(0, 8)
    .reverse()
    .map((a, i) => ({
      label: a.imageName.length > 10 ? `${a.imageName.substring(0, 10)}...` : a.imageName,
      value: a.volume
    }));

  // Prepare chart data for Latency (latest 8 scans, chronologically)
  const chartDataLatency = [...analyses]
    .slice(0, 8)
    .reverse()
    .map((a, i) => ({
      label: a.imageName.length > 10 ? `${a.imageName.substring(0, 10)}...` : a.imageName,
      value: a.processingTime
    }));

  return (
    <div id="analytics_root" className="max-w-6xl mx-auto py-10 px-6 space-y-8 font-sans antialiased text-[#ededed]">
      
      {/* View Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-wider text-white uppercase">
          Spatial Analytics
        </h1>
        <p className="text-[#a3a3a3] text-sm mt-1.5 font-light">
          Monitor volumetric trends, system performance metrics, and neural latency reports.
        </p>
      </div>

      {/* 1. Summary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        <div className="bg-[#0d0d0d] border border-[#262626] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider">Total Scans</span>
            <Box className="w-4 h-4 text-[#0072ff]" />
          </div>
          <span className="text-2xl font-bold text-white font-mono">
            {totalScans}
          </span>
          <span className="text-[10px] text-[#a3a3a3] block mt-1 font-light uppercase tracking-wide">Complete spatial logs</span>
        </div>

        <div className="bg-[#0d0d0d] border border-[#262626] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider">Average Volume</span>
            <TrendingUp className="w-4 h-4 text-[#00f2fe]" />
          </div>
          <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#0072ff] to-[#00f2fe] font-mono">
            {avgVolume.toLocaleString(undefined, { maximumFractionDigits: 1 })} <span className="text-xs font-bold text-white uppercase ml-1">cm³</span>
          </span>
          <span className="text-[10px] text-[#a3a3a3] block mt-1 font-light uppercase tracking-wide">≈ {(avgVolume / 1000).toFixed(2)} L average box</span>
        </div>

        <div className="bg-[#0d0d0d] border border-[#262626] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider">Mean Accuracy</span>
            <Activity className="w-4 h-4 text-[#0072ff]" />
          </div>
          <span className="text-2xl font-bold text-white font-mono">
            {avgAccuracy.toFixed(1)}%
          </span>
          <span className="text-[10px] text-[#a3a3a3] block mt-1 font-light uppercase tracking-wide">verification margin</span>
        </div>

        <div className="bg-[#0d0d0d] border border-[#262626] rounded-2xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider">Mean Latency</span>
            <Hourglass className="w-4 h-4 text-[#00f2fe]" />
          </div>
          <span className="text-2xl font-bold text-white font-mono">
            {Math.round(avgLatency)} <span className="text-xs uppercase text-[#a3a3a3] font-bold">ms</span>
          </span>
          <span className="text-[10px] text-[#a3a3a3] block mt-1 font-light uppercase tracking-wide">pipeline latency</span>
        </div>

      </div>

      {/* 2. Charts Visual Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart A: Volume Trends */}
        <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-xs tracking-wider uppercase">Volume Recalibration Trends</h3>
              <p className="text-[10px] text-[#a3a3a3] mt-1 font-light uppercase tracking-wide">3D space trends mapped from latest measurements</p>
            </div>
            <span className="text-[10px] font-mono text-[#a3a3a3] bg-[#262626] border border-[#262626] px-2 py-0.5 rounded-full uppercase tracking-wider">cm³</span>
          </div>
          <Chart data={chartDataVolume} type="area" color="#0072ff" yUnit=" cm³" />
        </div>

        {/* Chart B: Latency distribution */}
        <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-xs tracking-wider uppercase">Volumetric Processing Latency</h3>
              <p className="text-[10px] text-[#a3a3a3] mt-1 font-light uppercase tracking-wide">Pipeline verification delays per image submission</p>
            </div>
            <span className="text-[10px] font-mono text-[#a3a3a3] bg-[#262626] border border-[#262626] px-2 py-0.5 rounded-full uppercase tracking-wider">ms</span>
          </div>
          <Chart data={chartDataLatency} type="bar" color="#00f2fe" yUnit="ms" />
        </div>

      </div>

    </div>
  );
}
