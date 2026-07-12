import React from 'react';
import { motion } from 'motion/react';
import { Box, ScanLine, Cpu, CheckCircle, Smartphone, HelpCircle, Layers, ArrowRight } from 'lucide-react';

interface HomeViewProps {
  onNavigate: (view: any) => void;
  isLoggedIn: boolean;
}

export default function HomeView({ onNavigate, isLoggedIn }: HomeViewProps) {
  return (
    <div id="home_root" className="min-h-screen bg-[#0a0a0a] text-[#ededed] transition-colors duration-300 font-sans antialiased">
      
      {/* 1. Hero Section */}
      <section className="relative pt-32 pb-24 px-6 md:px-12 max-w-7xl mx-auto flex flex-col items-center text-center overflow-hidden">
        {/* Animated ambient blob background */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-brand-500/5 blur-[120px] rounded-full -z-10 pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center space-x-2 bg-[#0d0d0d] border border-[#262626] px-4 py-1.5 rounded-full mb-6 cursor-pointer hover:border-brand-500/50 transition-colors"
          onClick={() => onNavigate(isLoggedIn ? 'upload' : 'login')}
        >
          <ScanLine className="w-3.5 h-3.5 text-[#00f2fe] animate-pulse" />
          <span className="text-xs font-bold text-[#a3a3a3] uppercase tracking-widest">BoxVision AI Computer Vision Suite v2.0</span>
          <ArrowRight className="w-3 h-3 text-[#00f2fe]" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="text-4xl md:text-6xl font-bold tracking-tight text-white max-w-4xl leading-[1.1] mb-8 uppercase"
        >
          Measure physical objects. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0072ff] to-[#00f2fe] font-extrabold">
            Using only a single photo.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-base md:text-lg text-[#a3a3a3] max-w-2xl leading-relaxed mb-10 font-light"
        >
          Deploy next-generation 3D spatial reconstruction. Estimate rectangular box dimensions and physical volume automatically from a single 2D smartphone image.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md"
        >
          {isLoggedIn ? (
            <button
              onClick={() => onNavigate('upload')}
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#0072ff] to-[#00f2fe] text-white font-bold uppercase tracking-wider rounded-xl hover:opacity-95 transition-all duration-200 shadow-lg shadow-blue-500/20 flex items-center justify-center space-x-2 group cursor-pointer"
            >
              <span>Go to Measurement Suite</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          ) : (
            <>
              <button
                onClick={() => onNavigate('login')}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#0072ff] to-[#00f2fe] text-white font-bold uppercase tracking-wider rounded-xl hover:opacity-95 transition-all duration-200 shadow-lg shadow-blue-500/20 flex items-center justify-center space-x-2 group cursor-pointer"
              >
                <span>Get Started Now</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => onNavigate('about')}
                className="w-full sm:w-auto px-8 py-4 bg-[#0d0d0d] text-white border border-[#262626] rounded-xl hover:bg-[#141416] hover:border-[#a3a3a3]/30 transition-all duration-200 flex items-center justify-center space-x-1 cursor-pointer font-bold uppercase tracking-wider"
              >
                <span>Explore CV Pipeline</span>
              </button>
            </>
          )}
        </motion.div>
      </section>

      {/* 2. Interactive CV Workflow Animation */}
      <section className="py-16 bg-[#0d0d0d]/40 border-y border-[#262626] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-xl md:text-2xl font-bold text-center uppercase tracking-widest text-white mb-12">
            The Computer Vision Pipeline
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-5xl mx-auto relative">
            
            {/* Step 1 */}
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-[#0d0d0d] p-6 rounded-2xl border border-[#262626] shadow-md hover:border-[#0072ff]/50 transition-all duration-300"
            >
              <div className="w-10 h-10 bg-[#262626] rounded-xl flex items-center justify-center text-[#0072ff] mb-4 font-bold font-mono text-sm border border-[#262626]">
                01
              </div>
              <h3 className="font-bold text-white uppercase tracking-wider text-sm mb-2">Image Capture</h3>
              <p className="text-xs text-[#a3a3a3] leading-relaxed font-light">
                Capture the box placed next to a standard reference object (like A4 paper) at any camera angle.
              </p>
            </motion.div>

            {/* Step 2 */}
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-[#0d0d0d] p-6 rounded-2xl border border-[#262626] shadow-md hover:border-[#00f2fe]/50 transition-all duration-300"
            >
              <div className="w-10 h-10 bg-[#262626] rounded-xl flex items-center justify-center text-[#00f2fe] mb-4 font-bold font-mono text-sm border border-[#262626]">
                02
              </div>
              <h3 className="font-bold text-white uppercase tracking-wider text-sm mb-2">Homography</h3>
              <p className="text-xs text-[#a3a3a3] leading-relaxed font-light">
                Detect the marker corners, calculating camera perspective transform matrix dynamically.
              </p>
            </motion.div>

            {/* Step 3 */}
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-[#0d0d0d] p-6 rounded-2xl border border-[#262626] shadow-md hover:border-[#0072ff]/50 transition-all duration-300"
            >
              <div className="w-10 h-10 bg-[#262626] rounded-xl flex items-center justify-center text-[#0072ff] mb-4 font-bold font-mono text-sm border border-[#262626]">
                03
              </div>
              <h3 className="font-bold text-white uppercase tracking-wider text-sm mb-2">3D Corner Mapping</h3>
              <p className="text-xs text-[#a3a3a3] leading-relaxed font-light">
                Map pixel vertices of the 3D block wireframe projection on the rectified workspace surface.
              </p>
            </motion.div>

            {/* Step 4 */}
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-[#0d0d0d] p-6 rounded-2xl border border-[#262626] shadow-md hover:border-[#00f2fe]/50 transition-all duration-300"
            >
              <div className="w-10 h-10 bg-[#262626] rounded-xl flex items-center justify-center text-[#00f2fe] mb-4 font-bold font-mono text-sm border border-[#262626]">
                04
              </div>
              <h3 className="font-bold text-white uppercase tracking-wider text-sm mb-2">Physical Volume</h3>
              <p className="text-xs text-[#a3a3a3] leading-relaxed font-light">
                Compute physical Length, Width, and Height dimensions to estimate exact 3D volume (cm³).
              </p>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 3. Features Grid */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-2xl md:text-3xl font-bold uppercase tracking-widest text-white">
            Sophisticated object measurement. Simple workspace.
          </h2>
          <p className="text-[#a3a3a3] mt-4 leading-relaxed font-light">
            Engineered to replace traditional measuring tools in logistics, warehouses, and inventory tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-[#0d0d0d] p-8 rounded-3xl border border-[#262626] shadow-md hover:border-[#0072ff]/30 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-[#262626] border border-[#262626] text-[#0072ff] rounded-2xl flex items-center justify-center mb-6">
                <Box className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-3">No Depth Sensors Needed</h3>
              <p className="text-sm text-[#a3a3a3] leading-relaxed mb-6 font-light">
                Runs entirely on proprietary homography heuristics and Gemini Visual models. Standard smartphone cameras are fully compatible.
              </p>
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#0072ff]">Pure Software Solution</span>
          </div>

          <div className="bg-[#0d0d0d] p-8 rounded-3xl border border-[#262626] shadow-md hover:border-[#0072ff]/30 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-[#262626] border border-[#262626] text-[#00f2fe] rounded-2xl flex items-center justify-center mb-6">
                <Layers className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-3">Precision Camera Calibration</h3>
              <p className="text-sm text-[#a3a3a3] leading-relaxed mb-6 font-light">
                Supports multiple standard reference surfaces (A4/Letter Paper, Card, Coin) to correct lens distortions and projection skewing.
              </p>
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#00f2fe]">Sub-centimeter Resolution</span>
          </div>

          <div className="bg-[#0d0d0d] p-8 rounded-3xl border border-[#262626] shadow-md hover:border-[#0072ff]/30 transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 bg-[#262626] border border-[#262626] text-[#0072ff] rounded-2xl flex items-center justify-center mb-6">
                <Smartphone className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-3">Instant Detailed PDF Exports</h3>
              <p className="text-sm text-[#a3a3a3] leading-relaxed mb-6 font-light">
                Generate, print, and download detailed visual inspection sheets complete with annotated corner wires, tables, and volume diagnostics.
              </p>
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#0072ff]">Enterprise Ready Reporting</span>
          </div>

        </div>
      </section>

      {/* 4. Technology Stack Section */}
      <section className="py-16 bg-[#0a0a0a] border-t border-[#262626]">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h3 className="text-xs font-bold tracking-widest text-[#a3a3a3] uppercase mb-8 font-mono">
            Engineered With State-of-the-art Frameworks
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-60">
            <span className="font-mono text-xs font-bold text-white tracking-widest">REACT 19</span>
            <span className="font-mono text-xs font-bold text-white tracking-widest">EXPRESS</span>
            <span className="font-mono text-xs font-bold text-white tracking-widest">TYPESCRIPT</span>
            <span className="font-mono text-xs font-bold text-white tracking-widest">GEMINI AI 2.0</span>
            <span className="font-mono text-xs font-bold text-white tracking-widest">TAILWIND CSS</span>
            <span className="font-mono text-xs font-bold text-white tracking-widest">FRAMER MOTION</span>
          </div>
        </div>
      </section>

      {/* 5. Footer */}
      <footer className="py-12 border-t border-[#262626] px-6 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-[#a3a3a3] text-xs gap-4">
        <div className="flex items-center space-x-2">
          <Box className="w-4 h-4 text-[#0072ff]" />
          <span className="font-bold text-white uppercase tracking-widest">BoxVision AI</span>
        </div>
        <p className="font-mono">© 2026 BoxVision AI Spatial Systems. All rights reserved.</p>
        <div className="flex space-x-6 font-bold uppercase tracking-wider text-[11px]">
          <a onClick={() => onNavigate('about')} className="hover:text-white cursor-pointer transition-colors">Algorithm Details</a>
          <a onClick={() => onNavigate('help')} className="hover:text-white cursor-pointer transition-colors">Support Documentation</a>
        </div>
      </footer>

    </div>
  );
}
