import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Box,
  LayoutDashboard,
  History,
  LineChart,
  Settings,
  HelpCircle,
  LogOut,
  Menu,
  X,
  User,
  Sun,
  Moon,
  Home,
  ChevronRight,
  ShieldAlert,
  Camera,
  Info
} from 'lucide-react';

// Views
import HomeView from './views/HomeView';
import UploadView from './views/UploadView';
import LiveCameraView from './views/LiveCameraView';
import ResultView from './views/ResultView';
import HistoryView from './views/HistoryView';
import AnalyticsView from './views/AnalyticsView';
import SettingsView from './views/SettingsView';
import HelpAboutView from './views/HelpAboutView';

import { Theme, Analysis } from './types';

export default function App() {
  // Authentication states (Bypassed for public access)
  const [token, setToken] = useState<string | null>('public-token');
  const [user, setUser] = useState<any>({
    id: 'public-user',
    name: 'Guest Operator',
    email: 'guest@boxvision.ai',
    joinedDate: new Date().toISOString()
  });

  // Navigation Routing states
  const [currentView, setCurrentView] = useState<string>('home');
  const [activeAnalysis, setActiveAnalysis] = useState<Analysis | null>(null);

  // Lists Log history
  const [analysesList, setAnalysesList] = useState<Analysis[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);

  // Layout Themes & Sidebars
  const [currentTheme, setCurrentTheme] = useState<Theme>(() => {
    return (localStorage.getItem('bv_theme') as Theme) || 'system';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch saved history scans from backend
  const fetchHistory = async (authToken: string) => {
    setIsHistoryLoading(true);
    try {
      const response = await fetch('/api/history', {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setAnalysesList(data.history || []);
      }
    } catch (e) {
      console.error('Failed to retrieve spatial logs:', e);
    } finally {
      setIsHistoryLoading(false);
    }
  };

  // Synchronize history database on authentication change
  useEffect(() => {
    if (token) {
      fetchHistory(token);
    } else {
      setAnalysesList([]);
    }
  }, [token]);

  // Apply Theme effects
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('dark');

    const applyTheme = (theme: Theme) => {
      if (theme === 'dark') {
        root.classList.add('dark');
      } else if (theme === 'system') {
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (systemPrefersDark) {
          root.classList.add('dark');
        }
      }
    };

    applyTheme(currentTheme);
    localStorage.setItem('bv_theme', currentTheme);

    // Watch for system theme alterations
    if (currentTheme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleMediaChange = (e: MediaQueryListEvent) => {
        root.classList.remove('dark');
        if (e.matches) {
          root.classList.add('dark');
        }
      };
      mediaQuery.addEventListener('change', handleMediaChange);
      return () => mediaQuery.removeEventListener('change', handleMediaChange);
    }
  }, [currentTheme]);

  // Auth Action Handlers
  const handleLoginSuccess = (newToken: string, loggedUser: any) => {
    localStorage.setItem('bv_token', newToken);
    localStorage.setItem('bv_user', JSON.stringify(loggedUser));
    setToken(newToken);
    setUser(loggedUser);
    setCurrentView('upload'); // Redirect directly to scanning suite
  };

  const handleRegisterSuccess = (newToken: string, loggedUser: any) => {
    localStorage.setItem('bv_token', newToken);
    localStorage.setItem('bv_user', JSON.stringify(loggedUser));
    setToken(newToken);
    setUser(loggedUser);
    setCurrentView('upload');
  };

  const handleLogout = () => {
    localStorage.removeItem('bv_token');
    localStorage.removeItem('bv_user');
    setToken(null);
    setUser(null);
    setActiveAnalysis(null);
    setCurrentView('home');
  };

  const handleProfileUpdate = (updatedUser: any) => {
    localStorage.setItem('bv_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const handleAnalysisCompleted = (newAnalysis: Analysis) => {
    setActiveAnalysis(newAnalysis);
    setAnalysesList(prev => [newAnalysis, ...prev]);
    setCurrentView('result');
  };

  const handleDeleteAnalysis = async (id: string) => {
    if (!token) return;
    try {
      const response = await fetch(`/api/history/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        setAnalysesList(prev => prev.filter(item => item.id !== id));
        if (activeAnalysis?.id === id) {
          setActiveAnalysis(null);
          setCurrentView('home');
        }
      }
    } catch (e) {
      console.error('Failed to delete history record:', e);
    }
  };

  // Router dispatcher
  const renderCurrentView = () => {
    switch (currentView) {
      case 'home':
        return <HomeView onNavigate={(view) => setCurrentView(view)} isLoggedIn={true} />;

      case 'upload':
        return <UploadView token={token || ''} onAnalysisComplete={handleAnalysisCompleted} />;

      case 'camera':
        return <LiveCameraView onAnalysisComplete={handleAnalysisCompleted} />;

      case 'result':
        if (!activeAnalysis) {
          setCurrentView('home');
          return null;
        }
        return (
          <ResultView
            analysis={activeAnalysis}
            onBackToUpload={() => {
              setActiveAnalysis(null);
              setCurrentView('home');
            }}
          />
        );

      case 'history':
        return (
          <HistoryView
            analyses={analysesList}
            onSelectAnalysis={(item) => {
              setActiveAnalysis(item);
              setCurrentView('result');
            }}
            onDeleteAnalysis={handleDeleteAnalysis}
          />
        );

      case 'analytics':
        return <AnalyticsView analyses={analysesList} />;

      case 'settings':
        return (
          <SettingsView
            token={token || ''}
            user={user}
            currentTheme={currentTheme}
            onThemeChange={(t) => setCurrentTheme(t)}
            onProfileUpdate={handleProfileUpdate}
            onLogout={handleLogout}
          />
        );

      case 'help':
        return <HelpAboutView initialTab="help" />;

      case 'about':
        return <HelpAboutView initialTab="about" />;

      default:
        return <HomeView onNavigate={(view) => setCurrentView(view)} isLoggedIn={true} />;
    }
  };

  // Sidebar item configuration helper
  const sidebarItems = [
    { id: 'home', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Image', icon: Box },
    { id: 'camera', label: 'Live Camera Scan', icon: Camera },
    { id: 'history', label: 'History', icon: History, count: analysesList.length },
    { id: 'analytics', label: 'Analytics', icon: LineChart },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'help', label: 'Help', icon: HelpCircle },
    { id: 'about', label: 'About', icon: Info }
  ];

  const handleSidebarClick = (viewId: string) => {
    setCurrentView(viewId);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#0a0a0a] text-[#ededed] font-sans antialiased">
      
      {/* 1. Header Mobile bar (Print hidden) */}
      <header className="print:hidden md:hidden sticky top-0 z-40 bg-[#0d0d0d]/85 backdrop-blur-md border-b border-[#262626] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setCurrentView('home')}>
          <Box className="w-5 h-5 text-[#0072ff]" />
          <span className="font-bold text-sm tracking-wider text-white uppercase">BoxVision AI</span>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setCurrentTheme(currentTheme === 'dark' ? 'light' : 'dark')}
            className="p-2 text-[#a3a3a3] hover:text-white transition-colors"
          >
            {currentTheme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#a3a3a3]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* 2. Responsive Mobile navigation drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="print:hidden md:hidden bg-[#0d0d0d] border-b border-[#262626] flex flex-col overflow-hidden z-30"
          >
            <div className="p-4 space-y-2">
              {sidebarItems.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSidebarClick(item.id)}
                    className={`w-full text-left font-bold text-xs px-4 py-2.5 rounded-xl flex items-center justify-between ${
                      currentView === item.id ? 'bg-gradient-to-r from-[#0072ff] to-[#00f2fe] text-white uppercase tracking-wider' : 'text-[#a3a3a3] hover:text-white hover:bg-[#141416]'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="w-4.5 h-4.5" />
                      <span>{item.label}</span>
                    </div>
                    {item.count !== undefined && item.count > 0 && (
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${currentView === item.id ? 'bg-white/20 text-white font-bold' : 'bg-[#262626] text-[#ededed]'}`}>
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Persistent Desktop Left Sidebar (Print hidden) */}
      <aside className="print:hidden hidden md:flex flex-col w-64 bg-[#0d0d0d] border-r border-[#262626] sticky top-0 h-screen overflow-y-auto">
        
        {/* Logo block */}
        <div
          onClick={() => setCurrentView('home')}
          className="p-6 pb-4 flex items-center space-x-2.5 border-b border-[#262626] cursor-pointer select-none"
        >
          <Box className="w-6 h-6 text-[#0072ff]" />
          <div>
            <h1 className="font-bold text-sm tracking-wider text-white leading-none uppercase">BoxVision AI</h1>
            <span className="text-[10px] text-[#a3a3a3] mt-1.5 block tracking-widest font-semibold uppercase">3D Spatial Suite</span>
          </div>
        </div>

        {/* Dynamic Navigations Links */}
        <nav className="flex-1 p-4 space-y-1.5 pt-6">
          {sidebarItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`w-full text-left font-bold text-xs px-4 py-3 rounded-2xl flex items-center justify-between transition-colors ${
                  currentView === item.id
                    ? 'bg-gradient-to-r from-[#0072ff] to-[#00f2fe] text-white uppercase tracking-wider shadow-lg shadow-blue-500/15'
                    : 'text-[#a3a3a3] hover:text-white hover:bg-[#141416] transition-colors'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className="w-4.5 h-4.5" />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && item.count > 0 && (
                  <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full ${
                    currentView === item.id ? 'bg-white/20 text-white font-bold' : 'bg-[#262626] text-[#ededed]'
                  }`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer profile card or info block */}
        <div className="p-4 border-t border-[#262626]">
          <div className="space-y-3">
            <div className="flex items-center space-x-3 px-2">
              <div className="w-8.5 h-8.5 bg-[#262626] border border-[#262626] text-[#00f2fe] rounded-full flex items-center justify-center font-bold text-xs font-mono">
                {user.name ? user.name.charAt(0).toUpperCase() : 'G'}
              </div>
              <div className="truncate flex-1">
                <h4 className="text-xs font-bold text-white uppercase tracking-tight truncate leading-none">{user.name}</h4>
                <span className="text-[10px] text-[#a3a3a3] font-mono block truncate mt-1">GUEST SESSION</span>
              </div>
            </div>
          </div>
        </div>

      </aside>

      {/* 4. Main workspace stage routing area */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen bg-[#0a0a0a]">
        
        {/* Top desktop control banner */}
        <header className="print:hidden hidden md:flex h-16 border-b border-[#262626] px-8 items-center justify-between bg-[#0d0d0d]/40 backdrop-blur-md">
          <div className="flex items-center space-x-2 text-xs font-semibold text-[#a3a3a3] uppercase tracking-wider font-sans">
            <span>Workspace</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white uppercase font-mono tracking-widest">{currentView}</span>
          </div>

          <div className="flex items-center space-x-4">
            {/* Quick theme toggler */}
            <button
              onClick={() => setCurrentTheme(currentTheme === 'dark' ? 'light' : 'dark')}
              className="p-2 text-[#a3a3a3] hover:text-white transition-colors cursor-pointer"
              title="Toggle Theme"
            >
              {currentTheme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {token && user && (
              <span className="text-xs font-mono font-semibold text-[#a3a3a3] bg-[#0d0d0d] px-3 py-1.5 rounded-full border border-[#262626] uppercase tracking-wider">
                OPERATOR: {user.name.toUpperCase()}
              </span>
            )}
          </div>
        </header>

        {/* Primary Views Content Render */}
        <div className="flex-1 relative overflow-y-auto">
          {renderCurrentView()}
        </div>

      </main>

    </div>
  );
}
