import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { UploadCloud, FileImage, Trash2, Sliders, ChevronRight, Play, Loader2, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { CalibrationSetting, ProcessingStep } from '../types';

interface UploadViewProps {
  token: string;
  onAnalysisComplete: (analysis: any) => void;
}

const INITIAL_STEPS: ProcessingStep[] = [
  { name: 'Loading Image', status: 'pending', description: 'Decompressing image bytes & checking metadata' },
  { name: 'Detecting Calibration Marker', status: 'pending', description: 'Locating standard calibration geometric shapes' },
  { name: 'Perspective Correction', status: 'pending', description: 'Computing 2D homography projection correction' },
  { name: 'Detecting Box', status: 'pending', description: 'Deploying neural segmentation layer to isolate object bounds' },
  { name: 'Estimating Dimensions', status: 'pending', description: 'Tracing top and bottom wireframe boundaries in 3D' },
  { name: 'Calculating Volume', status: 'pending', description: 'Applying pixel-to-cm transformation vector' },
  { name: 'Preparing Report', status: 'pending', description: 'Formatting dimensions and creating visual report structure' },
  { name: 'Completed', status: 'pending', description: 'Uploading metrics and rendering interactive results' }
];

export default function UploadView({ token, onAnalysisComplete }: UploadViewProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [base64Data, setBase64Data] = useState<string | null>(null);
  
  // Calibration
  const [calibrationType, setCalibrationType] = useState<CalibrationSetting['type']>('a4');
  const [customWidth, setCustomWidth] = useState('29.7');
  const [customHeight = '21.0', setCustomHeight] = useState('21.0');

  // AI Pipeline State
  const [analyzing, setAnalyzing] = useState(false);
  const [steps, setSteps] = useState<ProcessingStep[]>(INITIAL_STEPS);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(-1);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Invalid file type. Please upload a JPEG, JPG, or PNG image.');
      return;
    }

    // Validate size (max 8MB)
    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg('Image is too large. Please upload an image smaller than 8MB.');
      return;
    }

    setErrorMsg('');
    setSelectedFile(file);

    // Create preview url
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    // Convert to Base64
    const reader = new FileReader();
    reader.onloadend = () => {
      setBase64Data(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setBase64Data(null);
    setErrorMsg('');
  };

  // Simulated CV Pipeline and fetch API call
  const handleStartAnalysis = async () => {
    if (!base64Data || !selectedFile) return;

    setAnalyzing(true);
    setErrorMsg('');
    setSteps(INITIAL_STEPS.map(s => ({ ...s, status: 'pending' })));

    const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    try {
      // 1. Run through animation steps to give a beautiful high-fidelity CV feel
      for (let i = 0; i < INITIAL_STEPS.length; i++) {
        setActiveStepIdx(i);
        setSteps(prev => {
          const next = [...prev];
          next[i].status = 'processing';
          if (i > 0) next[i - 1].status = 'completed';
          return next;
        });
        
        // Realistic dynamic delays based on stage complexity
        let stageDelay = 400;
        if (i === 1) stageDelay = 700; // Detecting Marker
        if (i === 3) stageDelay = 800; // Neural Box Detection
        if (i === 4) stageDelay = 600; // Tracing Corners
        
        await delay(stageDelay);
      }

      // Submit to backend
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          imageBase64: base64Data,
          imageName: selectedFile.name,
          calibrationType,
          customWidth: calibrationType === 'custom' ? parseFloat(customWidth) : undefined,
          customHeight: calibrationType === 'custom' ? parseFloat(customHeight) : undefined
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Server-side computer vision pipeline encountered an error.');
      }

      // Complete last step
      setSteps(prev => {
        const next = [...prev];
        next[next.length - 1].status = 'completed';
        return next;
      });

      await delay(300);
      onAnalysisComplete(data.analysis);

    } catch (err: any) {
      setErrorMsg(err.message || 'AI processing failed. Check network or Gemini API configurations.');
      setAnalyzing(false);
    }
  };

  return (
    <div id="upload_root" className="max-w-6xl mx-auto py-10 px-6 font-sans antialiased text-[#ededed]">
      
      {/* Page Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-wider text-white uppercase">
          Spatial Calibration Suite
        </h1>
        <p className="text-[#a3a3a3] text-sm mt-1.5 font-light">
          Upload an image of a cardboard box sitting on a flat, marked calibration workspace.
        </p>
      </div>

      {analyzing ? (
        /* Computer Vision Processing State Loader UI */
        <div className="max-w-2xl mx-auto bg-[#0d0d0d] border border-[#262626] rounded-3xl p-8 shadow-2xl">
          <div className="flex flex-col items-center justify-center text-center mb-8 pb-6 border-b border-[#262626]">
            <div className="relative mb-4">
              <div className="w-16 h-16 border-4 border-[#262626] border-t-[#00f2fe] rounded-full animate-spin" />
              <Sparkles className="w-6 h-6 text-[#00f2fe] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
            </div>
            <h2 className="text-xl font-bold text-white uppercase tracking-wider">Processing Calibration</h2>
            <p className="text-xs text-[#a3a3a3] mt-1.5">
              Executing BoxVision neural layers on the host server
            </p>
          </div>

          <div className="space-y-4">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className={`flex items-start space-x-4 p-3 rounded-2xl transition-all duration-200 border ${
                  step.status === 'processing'
                    ? 'bg-[#141416] border-[#00f2fe]/40 shadow-lg shadow-blue-500/5'
                    : 'bg-transparent border-[#262626] opacity-60'
                }`}
              >
                <div className="mt-1.5 flex items-center justify-center">
                  {step.status === 'completed' && (
                    <div className="w-4.5 h-4.5 bg-gradient-to-r from-[#0072ff] to-[#00f2fe] text-white rounded-full flex items-center justify-center text-[10px] font-bold font-mono">✓</div>
                  )}
                  {step.status === 'processing' && (
                    <Loader2 className="w-4.5 h-4.5 text-[#00f2fe] animate-spin" />
                  )}
                  {step.status === 'pending' && (
                    <div className="w-4.5 h-4.5 border-2 border-[#262626] rounded-full" />
                  )}
                </div>
                <div className="flex-1">
                  <h4 className={`text-xs font-bold uppercase tracking-wider ${step.status === 'processing' ? 'text-[#00f2fe]' : 'text-white'}`}>
                    {step.name}
                  </h4>
                  {step.status === 'processing' && (
                    <p className="text-[10px] text-[#a3a3a3] mt-0.5 animate-pulse">
                      {step.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {errorMsg && (
            <div className="mt-8 p-4 bg-red-500/5 border border-red-500/20 rounded-2xl flex flex-col space-y-3">
              <div className="flex items-start space-x-2.5 text-red-400 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
              <button
                onClick={() => setAnalyzing(false)}
                className="self-end px-4 py-1.5 bg-red-900/50 hover:bg-red-800 border border-red-500/30 text-white text-xs font-bold uppercase tracking-wider rounded-lg cursor-pointer transition-colors"
              >
                Abort & Try Again
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Normal Upload UI */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Upload Zone */}
          <div className="lg:col-span-2 space-y-6">
            
            {previewUrl ? (
              /* Image Preview Panel */
              <div className="relative bg-[#0d0d0d] border border-[#262626] rounded-3xl p-4 shadow-lg overflow-hidden">
                <img
                  src={previewUrl}
                  alt="Box Preview"
                  className="w-full h-auto max-h-[420px] object-contain rounded-2xl bg-black/40"
                />
                
                {/* Visual Image dimensions specs */}
                <div className="flex items-center justify-between mt-4 px-2">
                  <div className="flex items-center space-x-2">
                    <FileImage className="w-4 h-4 text-[#00f2fe]" />
                    <span className="text-xs font-bold text-white font-mono truncate max-w-xs uppercase tracking-wider">
                      {selectedFile?.name}
                    </span>
                    <span className="text-[10px] text-[#ededed] bg-[#262626] border border-[#262626] px-2 py-0.5 rounded-full font-mono">
                      {(selectedFile!.size / (1024 * 1024)).toFixed(2)} MB
                    </span>
                  </div>
                  <button
                    onClick={handleRemoveFile}
                    className="p-2 text-[#a3a3a3] hover:text-red-400 hover:bg-[#262626] border border-transparent hover:border-[#262626] rounded-xl transition-all cursor-pointer"
                    title="Remove Image"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              /* Dropzone input block */
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-12 text-center flex flex-col items-center justify-center h-[340px] cursor-pointer transition-all duration-300 ${
                  dragActive
                    ? 'border-[#00f2fe] bg-[#00f2fe]/5 scale-[0.99]'
                    : 'border-[#262626] bg-[#0d0d0d] hover:border-[#0072ff]/50'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/png, image/jpeg, image/jpg"
                  className="hidden"
                />
                
                <div className="p-4 bg-[#262626] border border-[#262626] rounded-2xl mb-4 text-[#0072ff]">
                  <UploadCloud className="w-8 h-8" />
                </div>
                
                <h3 className="text-base font-bold text-white uppercase tracking-wider">
                  Select box scan image
                </h3>
                <p className="text-xs text-[#a3a3a3] mt-1.5 max-w-sm leading-relaxed font-light">
                  Drag & drop your photograph here, or click to browse. Supports JPG, JPEG, and PNG formats up to 8MB.
                </p>
                
                <span className="text-[10px] font-mono mt-6 text-[#ededed] bg-[#262626] border border-[#262626] px-3 py-1 rounded-full uppercase tracking-widest">
                  CAMERA RESOLUTION: 1080P OR GREATER RECOMMENDED
                </span>
              </div>
            )}

            {/* Error notifications */}
            {errorMsg && (
              <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-2xl flex items-center space-x-2.5 text-red-400 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Configuration / Calibration Controls (Sidebar) */}
          <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg h-fit space-y-6">
            
            <div className="flex items-center space-x-2.5 pb-4 border-b border-[#262626]">
              <Sliders className="w-4 h-4 text-[#0072ff]" />
              <h3 className="font-bold text-white text-xs tracking-widest uppercase">Calibration Standards</h3>
            </div>

            {/* Selecting reference standard */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-[#a3a3a3] uppercase tracking-wider">Reference Object Type</label>
              
              <div className="space-y-2">
                {[
                  { id: 'a4', name: 'A4 Printing Paper', desc: 'Standard 29.7cm x 21.0cm sheets' },
                  { id: 'us-letter', name: 'US Letter Paper', desc: 'Standard 27.9cm x 21.6cm sheets' },
                  { id: 'credit-card', name: 'ID / Credit Card', desc: 'Standard 8.56cm x 5.39cm cards' },
                  { id: 'coin-quarter', name: 'US Quarter Coin', desc: 'Standard 2.42cm x 2.42cm round' },
                  { id: 'custom', name: 'Custom Surface Size', desc: 'Define your own calibration bounds' }
                ].map(opt => (
                  <label
                    key={opt.id}
                    className={`flex items-start space-x-3 p-3 rounded-2xl border cursor-pointer select-none transition-all duration-200 ${
                      calibrationType === opt.id
                        ? 'border-[#0072ff] bg-[#0072ff]/5'
                        : 'border-[#262626] hover:border-white/20'
                    }`}
                  >
                    <input
                      type="radio"
                      name="calibration_radio"
                      checked={calibrationType === opt.id}
                      onChange={() => setCalibrationType(opt.id as any)}
                      className="mt-0.5 text-[#00f2fe] w-3.5 h-3.5 accent-[#00f2fe]"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">{opt.name}</h4>
                      <span className="text-[10px] text-[#a3a3a3] mt-0.5 block font-light">{opt.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Custom Calibration Inputs */}
            {calibrationType === 'custom' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-3 pt-2"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider">Width (cm)</label>
                    <input
                      type="number"
                      value={customWidth}
                      onChange={(e) => setCustomWidth(e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#0072ff]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider">Height (cm)</label>
                    <input
                      type="number"
                      value={customHeight}
                      onChange={(e) => setCustomHeight(e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#0072ff]"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Launch Analyzer Button */}
            <button
              onClick={handleStartAnalysis}
              disabled={!base64Data}
              className={`w-full py-4 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg ${
                base64Data
                  ? 'bg-gradient-to-r from-[#0072ff] to-[#00f2fe] text-white hover:opacity-95 shadow-blue-500/20 cursor-pointer'
                  : 'bg-[#141416] text-[#a3a3a3] border border-[#262626] cursor-not-allowed'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch Reconstruction</span>
            </button>

          </div>

        </div>
      )}

    </div>
  );
}
