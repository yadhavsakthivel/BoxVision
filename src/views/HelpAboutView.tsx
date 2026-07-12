import React, { useState } from 'react';
import { motion } from 'motion/react';
import { HelpCircle, Layers, Mail, CheckCircle, ShieldAlert, Cpu, Calculator, Info, PhoneCall } from 'lucide-react';

interface HelpAboutViewProps {
  initialTab?: 'help' | 'about';
}

export default function HelpAboutView({ initialTab = 'about' }: HelpAboutViewProps) {
  const [activeTab, setActiveTab] = useState<'help' | 'about'>(initialTab);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  
  // Contact state
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cMsg, setCMsg] = useState('');
  const [cSuccess, setCSuccess] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName || !cEmail || !cMsg) return;
    setCSuccess(true);
    setTimeout(() => {
      setCName('');
      setCEmail('');
      setCMsg('');
      setCSuccess(false);
    }, 2000);
  };

  return (
    <div id="help_about_root" className="max-w-4xl mx-auto py-10 px-6 space-y-8 font-sans antialiased text-[#ededed]">
      
      {/* Tab Switcher Headers */}
      <div className="flex space-x-1.5 p-1 bg-[#0d0d0d] border border-[#262626] rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('about')}
          className={`px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'about'
              ? 'bg-[#262626] border border-[#262626] text-[#00f2fe]'
              : 'text-[#a3a3a3] hover:text-white'
          }`}
        >
          Pipeline Mechanics (About)
        </button>
        <button
          onClick={() => setActiveTab('help')}
          className={`px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
            activeTab === 'help'
              ? 'bg-[#262626] border border-[#262626] text-[#00f2fe]'
              : 'text-[#a3a3a3] hover:text-white'
          }`}
        >
          Developer Help & FAQ
        </button>
      </div>

      {activeTab === 'about' ? (
        /* --- ABOUT TABS (TECHNICAL PIPELINE) --- */
        <div className="space-y-8">
          
          <div className="border-b border-[#262626] pb-6">
            <h1 className="text-3xl font-bold tracking-wider text-white uppercase flex items-center space-x-3">
              <Cpu className="w-7 h-7 text-[#0072ff]" />
              <span>Computational Pipeline</span>
            </h1>
            <p className="text-[#a3a3a3] text-sm mt-1.5 font-light">
              Understand the computer vision algorithms, homography math, and image transformations that drive BoxVision AI.
            </p>
          </div>

          {/* Theoretical explanation cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg space-y-3">
              <Calculator className="w-6 h-6 text-[#0072ff]" />
              <h3 className="font-bold text-white uppercase tracking-wider text-sm">The 2D Homography Transform</h3>
              <p className="text-xs text-[#a3a3a3] leading-relaxed font-light">
                When a camera is positioned at an angle, rectangles appear skewed as quadrilaterals. By solving a system of linear homogeneous equations from four corresponding points of a standard calibration marker, BoxVision calculates a 3x3 homography matrix <code className="font-mono bg-[#0a0a0a] border border-[#262626] px-1.5 py-0.5 rounded text-[#00f2fe]">H</code>. This warp projects any surface point back onto a true flat bird's-eye-view plane, enabling precise scale extraction.
              </p>
            </div>

            <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg space-y-3">
              <Layers className="w-6 h-6 text-[#00f2fe]" />
              <h3 className="font-bold text-white uppercase tracking-wider text-sm">Volumetric Estimations</h3>
              <p className="text-xs text-[#a3a3a3] leading-relaxed font-light">
                After correcting surface skewing, the pixel-to-cm ratio is extracted from the calibration target. 
                Next, the neural visual layer identifies the 3D corners of the box. Box height is calculated using the vertical vanishing point projection of the box columns relative to the homography surface, and Volume is calculated using the formula:
                <br />
                <code className="block mt-2.5 font-mono text-center bg-[#0a0a0a] border border-[#262626] p-2 rounded text-[#00f2fe] uppercase tracking-wider">
                  Volume (cm³) = Length × Width × Height
                </code>
              </p>
            </div>
          </div>

          {/* Step list details */}
          <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg space-y-6">
            <h3 className="font-bold text-white uppercase tracking-wider text-sm">Pipeline Flowchart</h3>
            
            <div className="space-y-4">
              {[
                { step: '01', title: 'Calibration Marker Segmenting', desc: 'Identifies reference contours (like A4 sheets or cards) using adaptive edge clustering.' },
                { step: '02', title: 'Homography Matrix Synthesis', desc: 'Computes projection maps and performs bilinear interpolation warping.' },
                { step: '03', title: '3D Wireframe Reconstruction', desc: 'Extracts the 8 projected corner coordinates of the rectangular block.' },
                { step: '04', title: 'Depth/Dimension Synthesis', desc: 'Maps coordinate vectors to physical centimeters and computes exact 3D volume.' }
              ].map(item => (
                <div key={item.step} className="flex items-start space-x-4">
                  <div className="font-mono font-bold text-[#00f2fe] text-sm bg-[#262626] border border-[#262626] rounded-xl px-3 py-1.5">{item.step}</div>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wide">{item.title}</h4>
                    <p className="text-xs text-[#a3a3a3] mt-0.5 font-light">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        /* --- HELP TAB (FAQ / SUPPORT REQUEST) --- */
        <div className="space-y-8">
          
          <div className="border-b border-[#262626] pb-6">
            <h1 className="text-3xl font-bold tracking-wider text-white uppercase flex items-center space-x-3">
              <HelpCircle className="w-7 h-7 text-[#0072ff]" />
              <span>Developer Help Desk</span>
            </h1>
            <p className="text-[#a3a3a3] text-sm mt-1.5 font-light">
              Find solutions to common measurement errors and submit technical support tickets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Left FAQ column */}
            <div className="md:col-span-2 space-y-6">
              <h3 className="font-bold text-white uppercase tracking-wider text-sm">Frequently Asked Questions</h3>
              
              <div className="space-y-4">
                {[
                  {
                    q: 'How should the calibration paper be positioned?',
                    a: 'Place the calibration target (such as an A4 sheet of paper) completely flat on the exact same tabletop surface as the box, positioned immediately adjacent to it without overlapping.'
                  },
                  {
                    q: 'Can I use custom calibration dimensions?',
                    a: 'Yes! Select the "Custom Surface Size" radio on the upload screen and enter the exact dimensions of your custom calibration surface or mat in centimeters.'
                  },
                  {
                    q: 'What causes sub-centimeter inaccuracies?',
                    a: 'Poor lighting, heavy camera lens distortion, extreme angles, or blocking any of the four calibration marker corners can affect homography projections.'
                  }
                ].map((faq, idx) => (
                  <div key={idx} className="p-4 bg-[#0d0d0d] border border-[#262626] rounded-2xl">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wide flex items-center space-x-2">
                      <Info className="w-4 h-4 text-[#00f2fe] shrink-0" />
                      <span>{faq.q}</span>
                    </h4>
                    <p className="text-xs text-[#a3a3a3] mt-2 pl-6 leading-relaxed font-light">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Contact Support form */}
            <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 shadow-lg">
              <h3 className="font-bold text-white uppercase tracking-wider text-xs flex items-center space-x-2 mb-4 pb-3 border-b border-[#262626]">
                <PhoneCall className="w-4 h-4 text-[#0072ff]" />
                <span>Submit Ticket</span>
              </h3>

              {cSuccess ? (
                <div className="py-6 text-center space-y-3">
                  <div className="w-10 h-10 bg-[#262626] text-[#00f2fe] border border-[#262626] rounded-full flex items-center justify-center mx-auto">✓</div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Support Ticket Sent</h4>
                  <p className="text-[10px] text-[#a3a3a3] uppercase tracking-wide">Our engineering team will respond shortly.</p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-[#a3a3a3] uppercase tracking-wider">Your Name</label>
                    <input
                      type="text"
                      value={cName}
                      onChange={(e) => setCName(e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#0072ff]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-[#a3a3a3] uppercase tracking-wider">Contact Email</label>
                    <input
                      type="email"
                      value={cEmail}
                      onChange={(e) => setCEmail(e.target.value)}
                      className="w-full bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#0072ff]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-[#a3a3a3] uppercase tracking-wider">Details</label>
                    <textarea
                      value={cMsg}
                      onChange={(e) => setCMsg(e.target.value)}
                      rows={3}
                      className="w-full bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#0072ff]"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gradient-to-r from-[#0072ff] to-[#00f2fe] text-white rounded-xl font-bold text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Send Ticket
                  </button>
                </form>
              )}

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
