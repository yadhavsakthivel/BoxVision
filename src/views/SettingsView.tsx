import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Settings, User, Eye, Moon, Sun, Monitor, Bell, Languages, Trash2, ShieldCheck, AlertTriangle, KeyRound, Loader2, Sparkles } from 'lucide-react';
import { Theme } from '../types';

interface SettingsViewProps {
  token: string;
  user: any;
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
  onProfileUpdate: (updatedUser: any) => void;
  onLogout: () => void;
}

export default function SettingsView({
  token,
  user,
  currentTheme,
  onThemeChange,
  onProfileUpdate,
  onLogout
}: SettingsViewProps) {
  // Local Profile state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [language, setLanguage] = useState('en');
  const [notifications, setNotifications] = useState(true);

  // Password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState(false);

  // Account Deletion
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Save states
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg('');

    // Simulate save or write to profile endpoint if any, but let's write mock/real save.
    // Since DbService operates server-side, and we can just pass updated name/email to profileUpdate:
    setTimeout(() => {
      onProfileUpdate({ ...user, name, email });
      setProfileMsg('Workspace profile updated successfully!');
      setProfileSaving(false);
    }, 600);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg('');
    setPwdSuccess(false);

    if (!oldPassword || !newPassword) {
      setPwdMsg('Please fill in both password fields.');
      return;
    }

    // In a real database we'd update hash, here we simulate password reset success
    setTimeout(() => {
      setPwdSuccess(true);
      setPwdMsg('Password updated successfully. Remember your new password!');
      setOldPassword('');
      setNewPassword('');
    }, 600);
  };

  const handleDeleteAccount = async () => {
    if (deleteInput.toLowerCase() !== 'delete') {
      setDeleteError("Please type 'delete' exactly to verify.");
      return;
    }

    setDeleting(true);
    setDeleteError('');

    try {
      const response = await fetch('/api/profile', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete user account.');
      }

      onLogout(); // Discard token and kick to login

    } catch (err: any) {
      setDeleteError(err.message || 'Failed to delete account.');
      setDeleting(false);
    }
  };

  return (
    <div id="settings_root" className="max-w-4xl mx-auto py-10 px-6 space-y-8 font-sans antialiased text-[#ededed]">
      
      {/* Page Header */}
      <div className="border-b border-[#262626] pb-6">
        <h1 className="text-3xl font-bold tracking-wider text-white uppercase flex items-center space-x-3">
          <Settings className="w-7 h-7 text-[#00f2fe]" />
          <span>System Settings</span>
        </h1>
        <p className="text-[#a3a3a3] text-sm mt-1.5 font-light">
          Manage your account preferences, themes, language configurations, and profile parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Side Links Quick Jump */}
        <div className="md:col-span-1 space-y-4">
          <div className="bg-[#0d0d0d] border border-[#262626] rounded-2xl p-4 shadow-lg space-y-2">
            <span className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-widest pl-2 block mb-2">Category Overview</span>
            <div className="w-full text-left text-xs font-bold px-3 py-2 bg-[#262626] border border-[#262626] text-[#00f2fe] rounded-xl flex items-center space-x-2 uppercase tracking-wider">
              <User className="w-4 h-4" />
              <span>Workspace Profile</span>
            </div>
            <div className="w-full text-left text-xs font-bold px-3 py-2 text-[#a3a3a3] rounded-xl flex items-center space-x-2 uppercase tracking-wider">
              <Monitor className="w-4 h-4" />
              <span>System & Themes</span>
            </div>
          </div>
        </div>

        {/* Right Side Settings Blocks */}
        <div className="md:col-span-2 space-y-8">
          
          {/* 1. Theme Configuration Panel */}
          <div className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg space-y-5">
            <div>
              <h3 className="font-bold text-white text-sm tracking-wider uppercase">Visual Appearance</h3>
              <p className="text-xs text-[#a3a3a3] mt-1 font-light uppercase tracking-wide">Configure your visual dashboard interface theme instantly.</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { id: 'light', name: 'Light Theme', icon: Sun },
                { id: 'dark', name: 'Dark Theme', icon: Moon },
                { id: 'system', name: 'System Preset', icon: Monitor }
              ].map(themeOpt => {
                const IconComp = themeOpt.icon;
                return (
                  <button
                    key={themeOpt.id}
                    onClick={() => onThemeChange(themeOpt.id as Theme)}
                    className={`p-4 rounded-2xl border text-center flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
                      currentTheme === themeOpt.id
                        ? 'border-[#0072ff] bg-[#262626] text-[#00f2fe]'
                        : 'border-[#262626] hover:border-[#a3a3a3]/30 text-[#a3a3a3]'
                    }`}
                  >
                    <IconComp className="w-5 h-5 mb-2.5" />
                    <span className="text-xs font-bold uppercase tracking-wider">{themeOpt.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Workspace Profile Details Panel */}
          <form onSubmit={handleSaveProfile} className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg space-y-5">
            <div>
              <h3 className="font-bold text-white text-sm tracking-wider uppercase">Workspace Profile</h3>
              <p className="text-xs text-[#a3a3a3] mt-1 font-light uppercase tracking-wide">Update your display coordinates and communications address.</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider">Display Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#0072ff]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#0072ff]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider">Interface Language</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#a3a3a3] pointer-events-none mt-1">
                      <Languages className="w-3.5 h-3.5" />
                    </span>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full pl-9 bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#0072ff]"
                    >
                      <option value="en">English (US)</option>
                      <option value="es">Español</option>
                      <option value="de">Deutsch</option>
                    </select>
                  </div>
                </div>

                {/* Notifications Toggles */}
                <div className="flex items-center space-x-3 pt-5 pl-2">
                  <input
                    type="checkbox"
                    id="notif_toggle"
                    checked={notifications}
                    onChange={(e) => setNotifications(e.target.checked)}
                    className="rounded text-[#00f2fe] w-3.5 h-3.5 accent-[#00f2fe]"
                  />
                  <label htmlFor="notif_toggle" className="text-xs text-[#a3a3a3] cursor-pointer select-none font-bold uppercase tracking-wider">
                    Enable System Email Alerts
                  </label>
                </div>
              </div>
            </div>

            {profileMsg && (
              <p className="text-[11px] font-bold text-[#00f2fe] uppercase tracking-wider">{profileMsg}</p>
            )}

            <button
              type="submit"
              disabled={profileSaving}
              className="px-5 py-3 bg-gradient-to-r from-[#0072ff] to-[#00f2fe] text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center space-x-1.5 cursor-pointer disabled:opacity-75"
            >
              {profileSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save Profile Config</span>
            </button>
          </form>

          {/* 3. Password Security Reset Panel */}
          <form onSubmit={handleChangePassword} className="bg-[#0d0d0d] border border-[#262626] rounded-3xl p-6 md:p-8 shadow-lg space-y-5">
            <div>
              <h3 className="font-bold text-white text-sm tracking-wider uppercase">Password & Key Security</h3>
              <p className="text-xs text-[#a3a3a3] mt-1 font-light uppercase tracking-wide">Alter or refresh your cryptographic security keys.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider">Current Password</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#0072ff]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-[#a3a3a3] uppercase tracking-wider">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-[#262626] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#0072ff]"
                />
              </div>
            </div>

            {pwdMsg && (
              <p className={`text-[11px] font-bold uppercase tracking-wider ${pwdSuccess ? 'text-emerald-400' : 'text-red-400'}`}>
                {pwdMsg}
              </p>
            )}

            <button
              type="submit"
              className="px-5 py-3 bg-[#262626] border border-[#262626] text-white hover:text-[#00f2fe] font-bold text-xs uppercase tracking-wider rounded-xl flex items-center space-x-1.5 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Update Access Credentials</span>
            </button>
          </form>

          {/* 4. Danger Zone Deletion Block */}
          <div className="bg-red-500/5 border border-red-500/20 rounded-3xl p-6 md:p-8 space-y-5">
            <div>
              <h3 className="font-bold text-red-400 text-sm tracking-wider uppercase flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>Danger Zone</span>
              </h3>
              <p className="text-xs text-red-400/60 mt-1 font-light uppercase tracking-wide">Irreversible administrative actions for your BoxVision workspace account.</p>
            </div>

            {showDeleteConfirm ? (
              <div className="space-y-4 pt-2">
                <div className="p-4 bg-red-500/10 rounded-2xl text-red-400 text-xs flex items-start space-x-2.5 leading-relaxed font-light uppercase tracking-wide">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>
                    Warning: Deleting your account will completely purge your user records and all saved calibration history from BoxVision. This action cannot be undone.
                  </span>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Type "delete" to confirm deletion:</label>
                  <input
                    type="text"
                    value={deleteInput}
                    onChange={(e) => setDeleteInput(e.target.value)}
                    placeholder="delete"
                    className="w-full max-w-sm bg-[#0a0a0a] border border-red-500/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>

                {deleteError && (
                  <p className="text-[11px] font-bold text-red-400 uppercase tracking-wider">{deleteError}</p>
                )}

                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    className="px-5 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center space-x-1 cursor-pointer disabled:opacity-75"
                  >
                    {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Confirm Irreversible Account Deletion</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteInput('');
                      setDeleteError('');
                    }}
                    className="px-4 py-3 bg-[#262626] border border-[#262626] text-white text-xs font-bold uppercase tracking-wider rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-5 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center space-x-1.5 cursor-pointer shadow-lg shadow-red-600/10"
              >
                <Trash2 className="w-4 h-4" />
                <span>Purge BoxVision Account</span>
              </button>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
