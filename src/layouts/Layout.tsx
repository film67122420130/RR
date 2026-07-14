/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Fingerprint,
  ShieldCheck,
  Cpu,
  Laptop,
  Menu,
  X,
  LogOut,
  User,
  Info,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { WebAuthnService } from '../services/webauthn';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { currentUser, isAuthenticated, authMode, setAuthMode, logoutUser } = useAuth();
  const { success } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showModeTooltip, setShowModeTooltip] = useState(false);

  const isWebAuthnSupported = WebAuthnService.isSupported();

  const handleLogout = () => {
    logoutUser();
    success('ออกจากระบบสำเร็จ', 'คุณได้ออกจากระบบของแผงควบคุมความปลอดภัยเรียบร้อยแล้ว');
    navigate('/');
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { path: '/', label: 'หน้าแรก' },
    { path: '/register', label: 'ลงทะเบียน' },
    { path: '/login', label: 'เข้าสู่ระบบ' },
    ...(isAuthenticated ? [{ path: '/dashboard', label: 'แดชบอร์ด' }] : [])
  ];

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100 font-sans transition-colors duration-300 relative overflow-x-hidden cyber-grid">
      {/* Laser line moving across screen */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-30 animate-cyber-scan pointer-events-none z-10" />

      {/* Glow Orbs in Golden Amber */}
      <div className="absolute top-[-100px] left-[-100px] w-80 h-80 bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-96 h-96 bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-black/60 backdrop-blur-xl border-b border-amber-500/15 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo Branding */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-black font-bold shadow-[0_0_15px_rgba(245,158,11,0.4)] group-hover:scale-105 transition-all">
              <Fingerprint className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <span className="font-mono font-bold text-amber-400 text-glow-gold text-base leading-tight tracking-wider block">
                SECURE::FIDO2
              </span>
              <span className="text-[9px] text-slate-400 font-mono tracking-widest uppercase block">
                [ AUTH_GATEWAY_v1.2 ]
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2 font-mono">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  id={`nav-link-${link.label.toLowerCase()}`}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                    isActive
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 glow-gold'
                      : 'border-transparent text-slate-400 hover:text-amber-400 hover:border-amber-500/10 hover:bg-amber-500/5'
                  }`}
                >
                  &gt; {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Settings, Mode Switcher, & User Status */}
          <div className="hidden md:flex items-center gap-4">
            
            {/* Advanced API Selector Panel */}
            <div className="relative flex items-center bg-black/50 p-1 rounded-xl border border-amber-500/15">
              <button
                id="mode-simulator-btn"
                onClick={() => setAuthMode('simulator')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-all ${
                  authMode === 'simulator'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 glow-gold'
                    : 'text-slate-400 hover:text-amber-400'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                SIMULATOR
              </button>
              <button
                id="mode-hardware-btn"
                onClick={() => setAuthMode('hardware')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-all ${
                  authMode === 'hardware'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 glow-gold'
                    : 'text-slate-400 hover:text-amber-400'
                }`}
              >
                <Laptop className="w-3.5 h-3.5" />
                HARDWARE_API
              </button>

              {/* Mode tooltip trigger */}
              <button
                id="mode-info-trigger"
                onMouseEnter={() => setShowModeTooltip(true)}
                onMouseLeave={() => setShowModeTooltip(false)}
                className="p-1 ml-1 text-slate-400 hover:text-amber-400 transition-colors"
                aria-label="ข้อมูลโหมดยืนยันตัวตน"
              >
                <Info className="w-3.5 h-3.5" />
              </button>

              {/* Tooltip render */}
              <AnimatePresence>
                {showModeTooltip && (
                  <motion.div
                    id="mode-tooltip"
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="absolute top-full right-0 mt-2.5 w-72 bg-black/95 border border-amber-500/30 p-4 rounded-xl shadow-2xl z-50 text-xs font-mono text-slate-300 pointer-events-none"
                  >
                    <p className="font-bold text-amber-400 mb-2">// SELECT_AUTH_MODE</p>
                    <p className="leading-relaxed mb-2">
                      <strong>SIMULATOR:</strong> จำลองกระบวนการสแกนนิ้ว/ใบหน้าและสร้าง Cryptographic Keys ในแซนด์บ็อกซ์ โดยไม่ต้องใช้สิทธิ์เครื่องจริง
                    </p>
                    <p className="leading-relaxed">
                      <strong>HARDWARE_API:</strong> เรียกใช้ระบบ WebAuthn มาตรฐานสากลเพื่อเชื่อมเข้ากับฮาร์ดแวร์จริง เช่น Windows Hello, Touch ID, Face ID
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Browser Support Check */}
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-mono font-semibold backdrop-blur-md ${
              isWebAuthnSupported
                ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400'
                : 'bg-amber-950/20 border-amber-500/30 text-amber-400'
            }`}>
              {isWebAuthnSupported ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  WEBAUTHN_SUPPORTED
                </>
              ) : (
                <>
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0 animate-pulse text-amber-500" />
                  NO_HARDWARE_WEBAUTHN
                </>
              )}
            </div>

            {/* Auth Session State Buttons */}
            {isAuthenticated ? (
              <div className="flex items-center gap-3 font-mono">
                <Link
                  to="/dashboard"
                  id="header-user-badge"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 transition-colors text-xs font-semibold border border-amber-500/25"
                >
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <span>@{currentUser?.username}</span>
                </Link>
                <button
                  id="header-logout-btn"
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-rose-400 bg-black/40 hover:bg-rose-500/10 rounded-xl border border-amber-500/15 hover:border-rose-500/30 transition-colors"
                  title="ออกจากระบบ"
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                id="header-login-cta"
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-black text-xs font-bold font-mono rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.3)] hover:shadow-[0_0_20px_rgba(245,158,11,0.5)] transition-all"
              >
                LOGIN_GATE
              </Link>
            )}
          </div>

          {/* Mobile hamburger menu button */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              id="mobile-hamburger-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 rounded-xl hover:bg-amber-500/10 hover:text-amber-400"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-nav-panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b border-amber-500/20 bg-[#08080a]"
          >
            <div className="px-4 py-4 space-y-3 font-mono">
              {/* Navigation links */}
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-3 py-2 rounded-xl text-sm font-semibold ${
                      location.pathname === link.path
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
                        : 'text-slate-400 hover:text-amber-400 hover:bg-amber-500/5'
                    }`}
                  >
                    &gt; {link.label}
                  </Link>
                ))}
              </div>

              {/* Mode Toggles */}
              <div className="bg-[#0c0c0e] p-3 rounded-xl border border-amber-500/15 space-y-2">
                <span className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wide">
                  // FIDO2_AUTH_MODE:
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="mobile-mode-sim-btn"
                    onClick={() => setAuthMode('simulator')}
                    className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold text-center flex items-center justify-center gap-1.5 ${
                      authMode === 'simulator'
                        ? 'bg-amber-500 text-black shadow-sm'
                        : 'bg-black border border-amber-500/15 text-slate-400'
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5" />
                    SIMULATOR
                  </button>
                  <button
                    id="mobile-mode-hard-btn"
                    onClick={() => setAuthMode('hardware')}
                    className={`py-1.5 px-2.5 rounded-lg text-xs font-semibold text-center flex items-center justify-center gap-1.5 ${
                      authMode === 'hardware'
                        ? 'bg-amber-500 text-black shadow-sm'
                        : 'bg-black border border-amber-500/15 text-slate-400'
                    }`}
                  >
                    <Laptop className="w-3.5 h-3.5" />
                    HARDWARE_API
                  </button>
                </div>
              </div>

              {/* Account buttons */}
              {isAuthenticated ? (
                <div className="flex flex-col gap-2 pt-2 border-t border-amber-500/15">
                  <div className="flex items-center gap-2 px-3 py-2 text-xs text-slate-300">
                    <User className="w-4 h-4 text-amber-400" />
                    <span>LOGGED_IN:: <strong>@{currentUser?.username}</strong></span>
                  </div>
                  <button
                    id="mobile-logout-btn"
                    onClick={handleLogout}
                    className="w-full py-2.5 bg-rose-950/20 text-rose-400 text-xs font-semibold rounded-xl text-center flex items-center justify-center gap-1.5 transition-all border border-rose-500/20"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    DISCONNECT_SECURELY
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-black text-xs font-semibold rounded-xl text-center shadow-md hover:shadow-lg transition-all"
                >
                  REQUEST_ACCESS
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main page canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10 flex flex-col justify-start">
        {children}
      </main>

      {/* Educational Footer */}
      <footer className="border-t border-amber-500/15 bg-black/60 backdrop-blur-xl transition-colors mt-auto py-8 text-xs text-slate-500 font-mono relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="font-semibold text-amber-400">
              SECURE_GATEWAY // FIDO2_WEBAUTHN
            </span>
            <span className="text-slate-700">|</span>
            <span className="text-slate-400">ระบบจำลองและเชื่อมต่อความปลอดภัยระดับสูง</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>SECURITY_LEVEL: <strong className="text-emerald-400">A+ [MIL_SPEC]</strong></span>
            <span className="text-slate-700">•</span>
            <span className="text-amber-500/80">CRYPTOGRAPHIC_SIGNATURE: VERIFIED</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
