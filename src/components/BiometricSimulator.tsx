/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Fingerprint, Smartphone, Key, CircleAlert, X, ShieldAlert, Cpu } from 'lucide-react';

export type SimulatorType = 'fingerprint' | 'face' | 'pin' | 'key';

interface BiometricSimulatorProps {
  isOpen: boolean;
  type: 'register' | 'login';
  username: string;
  onSuccess: (credentialId: string, publicKey: string) => void;
  onCancel: () => void;
  onFailure: (errorMessage: string) => void;
}

export default function BiometricSimulator({
  isOpen,
  type,
  username,
  onSuccess,
  onCancel,
  onFailure
}: BiometricSimulatorProps) {
  const [selectedType, setSelectedType] = useState<SimulatorType>('fingerprint');
  const [status, setStatus] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [pinCode, setPinCode] = useState('');
  const [errorReason, setErrorReason] = useState('ผู้ใช้กดยกเลิกการสแกน');

  useEffect(() => {
    if (isOpen) {
      setStatus('idle');
      setProgress(0);
      setPinCode('');
    }
  }, [isOpen]);

  // Simulate scanning progress
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === 'scanning') {
      timer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(timer);
            handleAuthenticationSuccess();
            return 100;
          }
          return prev + 8; // Adjust scanning speed
        });
      }, 100);
    }
    return () => clearInterval(timer);
  }, [status]);

  const startScan = () => {
    setStatus('scanning');
    setProgress(0);
  };

  const handleAuthenticationSuccess = () => {
    setStatus('success');
    setTimeout(() => {
      // Create clean simulated public key and credential ID
      const mockCredId = `sim_id_${Math.random().toString(36).substring(2, 15)}`;
      const mockPublicKey = `-----BEGIN PUBLIC KEY-----\nMIIBQDANBgkqhkiG9w0BAQEFAAOCAg8AMIIBCgKCAQEA${Math.random().toString(36).substring(2, 15).toUpperCase()}SIMULATED\nKEYDATA${Math.random().toString(36).substring(2, 15).toUpperCase()}FIDO2WEB\nIDAQAB\n-----END PUBLIC KEY-----`;
      onSuccess(mockCredId, mockPublicKey);
    }, 800);
  };

  const triggerError = (reason: string) => {
    setStatus('error');
    setErrorReason(reason);
    setTimeout(() => {
      onFailure(reason);
    }, 1200);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          id="simulator-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onCancel}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        />

        {/* Simulator Card Modal */}
        <motion.div
          id="simulator-modal"
          initial={{ scale: 0.9, y: 15, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 15, opacity: 0 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="relative w-full max-w-md bg-[#08080a] rounded-2xl border border-amber-500/30 shadow-[0_0_50px_rgba(245,158,11,0.15)] p-6 sm:p-8 overflow-hidden z-10 font-mono text-slate-300"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-amber-500/15 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Cpu className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="font-bold text-amber-400 text-glow-gold text-xs tracking-wider uppercase">
                  // FIDO2_BIOMETRIC_SIMULATOR
                </h3>
                <p className="text-[10px] text-slate-400">
                  {type === 'register' ? 'กำลังลงทะเบียนข้อมูลประจำตัวใหม่' : 'กำลังตรวจสอบกุญแจความปลอดภัยของบัญชี'}
                </p>
              </div>
            </div>
            <button
              id="simulator-close-btn"
              onClick={onCancel}
              className="text-slate-400 hover:text-amber-400 transition-colors p-1.5 rounded-lg hover:bg-amber-500/10"
              aria-label="Close Simulator"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Badge */}
          <div className="mb-4 bg-black border border-amber-500/15 rounded-xl p-3 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">TARGET_USER:</span>
            <span className="text-xs font-bold text-amber-400 font-mono">@{username}</span>
          </div>

          {/* Biometric Type Selector (only in idle state) */}
          {status === 'idle' && (
            <div className="mb-6">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                เลือกรูปแบบเครื่องมือยืนยันสิทธิ์ประจำกาย:
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(['fingerprint', 'face', 'pin', 'key'] as SimulatorType[]).map((t) => (
                  <button
                    key={t}
                    id={`sel-auth-${t}`}
                    onClick={() => setSelectedType(t)}
                    className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl border text-[10px] font-bold backdrop-blur-sm transition-all ${
                      selectedType === t
                        ? 'border-amber-500 bg-amber-500/10 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                        : 'border-amber-500/10 text-slate-500 hover:bg-amber-500/5 hover:text-slate-400'
                    }`}
                  >
                    {t === 'fingerprint' && <Fingerprint className="w-4 h-4 mb-1" />}
                    {t === 'face' && <Smartphone className="w-4 h-4 mb-1" />}
                    {t === 'pin' && <span className="text-[10px] font-bold font-mono mb-1 leading-none">PIN</span>}
                    {t === 'key' && <Key className="w-4 h-4 mb-1" />}
                    <span className="capitalize text-[8px] tracking-tighter">
                      {t === 'fingerprint' ? 'ลายนิ้วมือ' : t === 'face' ? 'สแกนใบหน้า' : t === 'pin' ? 'รหัส PIN' : 'คีย์นิรภัย'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Display State Container */}
          <div className="flex flex-col items-center justify-center py-6 px-4 bg-black/60 border border-amber-500/15 rounded-2xl mb-6 min-h-[230px]">
            {status === 'idle' && (
              <div className="text-center w-full">
                {selectedType === 'fingerprint' && (
                  <div className="flex flex-col items-center">
                    <div className="relative mb-4 p-5 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.15)]">
                      <Fingerprint className="w-12 h-12" />
                    </div>
                    <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">TOUCH_ID_SENSOR</p>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-[260px] leading-relaxed">
                      คลิกปุ่มด้านล่างเพื่อสแกนลายนิ้วมือจำลองบนอุปกรณ์นี้
                    </p>
                    <button
                      id="scan-fingerprint-btn"
                      onClick={startScan}
                      className="mt-4 px-6 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-black text-[10px] font-bold uppercase rounded-lg shadow-md transition-all cursor-pointer"
                    >
                      แตะเซนเซอร์สแกนนิ้ว
                    </button>
                  </div>
                )}

                {selectedType === 'face' && (
                  <div className="flex flex-col items-center">
                    <div className="relative mb-4 p-5 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-400 overflow-hidden shadow-[0_0_15px_rgba(245,158,11,0.15)]">
                      <Smartphone className="w-12 h-12" />
                      <div className="absolute inset-x-0 top-1/2 h-0.5 bg-amber-400 animate-bounce" />
                    </div>
                    <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">FACE_ID_SCANNER</p>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-[260px] leading-relaxed">
                      เปิดกล้องวิเคราะห์แผนภาพ 3 มิติ เพื่อยืนยันตัวตนด้วยใบหน้าของคุณ
                    </p>
                    <button
                      id="scan-face-btn"
                      onClick={startScan}
                      className="mt-4 px-6 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-black text-[10px] font-bold uppercase rounded-lg shadow-md transition-all cursor-pointer"
                    >
                      สแกนใบหน้าตรวจสอบตัวตน
                    </button>
                  </div>
                )}

                {selectedType === 'pin' && (
                  <div className="flex flex-col items-center w-full max-w-[240px]">
                    <p className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2">DEVICE_SECURITY_PIN</p>
                    <input
                      id="simulator-pin-input"
                      type="password"
                      maxLength={6}
                      placeholder="••••••"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                      className="w-full text-center tracking-[0.5em] font-bold text-lg py-2 bg-black border border-amber-500/30 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 text-amber-400 mb-3 placeholder:text-slate-700"
                    />
                    <button
                      id="verify-pin-btn"
                      disabled={pinCode.length < 4}
                      onClick={startScan}
                      className="w-full py-2 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-900 disabled:text-slate-600 disabled:border-slate-800 disabled:cursor-not-allowed text-black text-[10px] font-bold rounded-lg transition-all border border-amber-500/20 cursor-pointer"
                    >
                      ยืนยันรหัส PIN
                    </button>
                  </div>
                )}

                {selectedType === 'key' && (
                  <div className="flex flex-col items-center">
                    <div className="relative mb-4 p-5 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-400 animate-pulse shadow-[0_0_15px_rgba(245,158,11,0.15)]">
                      <Key className="w-12 h-12" />
                    </div>
                    <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">USB_SECURITY_TOKEN</p>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-[260px] leading-relaxed">
                      กรุณาเสียบคีย์นิรภัย USB (เช่น YubiKey) และสัมผัสแถบโลหะสีทองเพื่อส่งสัญญาณลงทะเบียนสิทธิ์
                    </p>
                    <button
                      id="press-key-btn"
                      onClick={startScan}
                      className="mt-4 px-6 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-black text-[10px] font-bold uppercase rounded-lg shadow-md transition-all cursor-pointer"
                    >
                      แตะสัมผัสที่แถบกุญแจนิรภัย
                    </button>
                  </div>
                )}
              </div>
            )}

            {status === 'scanning' && (
              <div className="flex flex-col items-center justify-center w-full">
                <div className="relative w-20 h-20 mb-4 flex items-center justify-center">
                  {/* Outer circle spin */}
                  <div className="absolute inset-0 rounded-full border border-amber-500/10" />
                  <div className="absolute inset-0 rounded-full border-2 border-t-amber-400 animate-spin" />
                  {selectedType === 'fingerprint' && <Fingerprint className="w-8 h-8 text-amber-400 animate-pulse" />}
                  {selectedType === 'face' && <Smartphone className="w-8 h-8 text-amber-400 animate-pulse" />}
                  {selectedType === 'pin' && <span className="text-xs font-bold text-amber-400 animate-pulse">PIN</span>}
                  {selectedType === 'key' && <Key className="w-8 h-8 text-amber-400 animate-pulse" />}
                </div>
                <p className="text-[11px] font-bold text-slate-400 tracking-wider text-center">
                  {selectedType === 'fingerprint' && 'EXECUTING_BIOMETRIC_SCAN...'}
                  {selectedType === 'face' && 'COMPUTING_FACE_VECTOR...'}
                  {selectedType === 'pin' && 'VERIFYING_PIN_INTEGRITY...'}
                  {selectedType === 'key' && 'AWAITING_PHYSICAL_TOUCH_SIGNAL...'}
                </p>
                <div className="w-full max-w-[200px] bg-slate-900 border border-amber-500/10 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div
                    id="scanning-progress-bar"
                    style={{ width: `${progress}%` }}
                    className="h-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)] transition-all duration-100"
                  />
                </div>
                <span className="text-[9px] text-slate-500 mt-1.5">PROGRESS: {progress}%</span>
              </div>
            )}

            {status === 'success' && (
              <div className="flex flex-col items-center">
                <div className="mb-4 p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-full text-emerald-400 animate-bounce">
                  <Fingerprint className="w-12 h-12" />
                </div>
                <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
                  STATUS::SUCCESS
                </p>
                <p className="text-[10px] text-slate-400 mt-1 text-center leading-relaxed">
                  สร้างและลงลายมือชื่อดิจิทัล FIDO2 ด้วยกุญแจส่วนตัวในอุปกรณ์สำเร็จแล้ว
                </p>
              </div>
            )}

            {status === 'error' && (
              <div className="flex flex-col items-center">
                <div className="mb-4 p-4 bg-rose-950/40 border border-rose-500/30 rounded-full text-rose-400 animate-bounce">
                  <ShieldAlert className="w-12 h-12" />
                </div>
                <p className="text-xs font-bold text-rose-400 uppercase tracking-widest">
                  STATUS::FAILED
                </p>
                <p className="text-[10px] text-slate-400 mt-2 text-center font-mono text-rose-400 bg-rose-950/20 border border-rose-500/20 p-2 rounded-lg max-w-[280px]">
                  {errorReason}
                </p>
              </div>
            )}
          </div>

          {/* Controls: Error Simulation Triggers */}
          {status !== 'success' && status !== 'error' && (
            <div className="border-t border-amber-500/15 pt-4">
              <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                จำลองสถานการณ์ล้มเหลวของระบบ FIDO2:
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="sim-cancel-btn"
                  onClick={() => triggerError('ผู้ใช้ปฏิเสธการสแกนหรือยกเลิกสิทธิ์ความยินยอม (User cancelled WebAuthn session)')}
                  className="flex items-center gap-1.5 justify-center py-1.5 border border-dashed border-amber-500/20 text-slate-400 text-[10px] font-bold rounded-lg hover:bg-amber-500/5 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5 text-rose-400" />
                  จำลองการยกเลิก
                </button>
                <button
                  id="sim-timeout-btn"
                  onClick={() => triggerError('สิทธิ์หมดเวลาการยืนยันบนอุปกรณ์ การเชื่อมต่อล้มเหลว (FIDO2 transaction timeout)')}
                  className="flex items-center gap-1.5 justify-center py-1.5 border border-dashed border-amber-500/20 text-slate-400 text-[10px] font-bold rounded-lg hover:bg-amber-500/5 transition-colors cursor-pointer"
                >
                  <CircleAlert className="w-3.5 h-3.5 text-amber-500" />
                  จำลองหมดเวลา
                </button>
              </div>
            </div>
          )}

          {/* Footer cancel */}
          {status === 'idle' && (
            <div className="mt-4 flex justify-end">
              <button
                id="simulator-cancel-footer"
                onClick={onCancel}
                className="text-[10px] font-bold text-slate-500 hover:text-amber-400 transition-colors uppercase cursor-pointer"
              >
                ยกเลิกและปิดหน้านี้
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
