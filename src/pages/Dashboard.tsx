/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  User,
  Phone,
  Calendar,
  KeyRound,
  LogOut,
  ShieldAlert,
  Fingerprint,
  Copy,
  CheckCircle,
  FileText,
  Clock,
  Trash2,
  Lock
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export default function Dashboard() {
  const navigate = useNavigate();
  const { currentUser, isAuthenticated, auditLogs, logoutUser, clearAllLogs } = useAuth();
  const { success, info } = useToast();
  const [copied, setCopied] = useState(false);

  const handleLogout = () => {
    logoutUser();
    success('Logout Success', 'สิ้นสุดเซสชันความปลอดภัยของคุณเรียบร้อยแล้ว (Logout Success)');
    navigate('/');
  };

  const copyPublicKey = () => {
    if (currentUser?.publicKey) {
      navigator.clipboard.writeText(currentUser.publicKey);
      setCopied(true);
      success('คัดลอกกุญแจแล้ว', 'คัดลอกกุญแจสาธารณะ FIDO2 ไปยังคลิปบอร์ดแล้ว');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Format date helper
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'ไม่มีข้อมูล';
    return new Date(dateString).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'register_attempt': return 'พยายามลงทะเบียน';
      case 'register_success': return 'ลงทะเบียนสำเร็จ';
      case 'register_fail': return 'ลงทะเบียนล้มเหลว';
      case 'login_attempt': return 'พยายามเข้าสู่ระบบ';
      case 'login_success': return 'เข้าสู่ระบบสำเร็จ';
      case 'login_fail': return 'เข้าสู่ระบบล้มเหลว';
      default: return action.replace('_', ' ');
    }
  };

  // If NOT authenticated, render a gorgeous secure lockdown screen
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto text-center py-12 font-mono">
        <motion.div
          id="unauthorized-card"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-[#08080a] border border-rose-500/30 shadow-[0_0_25px_rgba(239,68,68,0.15)] rounded-2xl p-8 space-y-6"
        >
          <div className="w-16 h-16 rounded-full bg-rose-950/40 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto animate-bounce">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-rose-400 text-glow-red uppercase tracking-wider">
              &gt; ACCESS_DENIED // จำกัดการเข้าถึง
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              แดชบอร์ดพื้นที่รักษาสิทธิ์นี้ได้รับการปกป้องด้วยรหัสกุญแจเข้ารหัสแบบอสมมาตร คุณต้องลงทะเบียนอุปกรณ์และยืนยันตัวตนชีวภาพลายนิ้วมือ/ใบหน้าก่อนเพื่อเข้าสู่เซสชันความปลอดภัยสูงนี้
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Link
              to="/login"
              id="dash-unauth-login"
              className="py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-black font-bold rounded-lg text-xs transition-all text-center block shadow-[0_0_15px_rgba(245,158,11,0.2)]"
            >
              เข้าสู่ระบบทันที
            </Link>
            <Link
              to="/register"
              id="dash-unauth-register"
              className="py-2.5 bg-black hover:bg-slate-900 text-amber-400 border border-amber-500/30 font-bold rounded-lg text-xs transition-all text-center block"
            >
              ลงทะเบียนอุปกรณ์
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto font-mono">
      
      {/* Welcome Banner Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#08080a] border border-amber-500/20 shadow-[0_0_25px_rgba(245,158,11,0.05)] p-6 sm:p-8 rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shadow-[0_0_10px_rgba(245,158,11,0.2)] shrink-0 animate-pulse">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded">
                SECURE_ESTABLISHED
              </span>
              <span className="text-[9px] text-slate-500">SIGN_COUNT: #{currentUser?.signCount}</span>
            </div>
            <h1 id="dash-welcome-title" className="text-lg sm:text-xl font-bold text-amber-400 text-glow-gold tracking-wider mt-1.5">
              &gt; WELCOME_BACK_AGENT // {currentUser?.firstname}
            </h1>
          </div>
        </div>

        <button
          id="dashboard-logout-btn"
          onClick={handleLogout}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-500/30 text-rose-400 text-xs font-bold rounded-lg transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          TERMINATE_SESSION
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Profile Details & Credentials Card */}
        <div className="lg:col-span-7 space-y-6">
          {/* User Details Grid */}
          <div className="bg-[#08080a] border border-amber-500/20 shadow-[0_0_25px_rgba(245,158,11,0.03)] rounded-2xl p-6 sm:p-8 space-y-4">
            <h2 id="profile-card-header" className="text-xs font-bold text-amber-400 uppercase tracking-wider border-b border-amber-500/15 pb-3">
              // REGISTERED_FIDO2_CREDENTIAL_INFO
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 bg-black border border-amber-500/10 rounded-xl flex items-center gap-3">
                <User className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider">USERNAME</span>
                  <span className="text-xs font-bold text-slate-300">@{currentUser?.username}</span>
                </div>
              </div>

              <div className="p-3 bg-black border border-amber-500/10 rounded-xl flex items-center gap-3">
                <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider">FULL_NAME</span>
                  <span className="text-xs font-bold text-slate-300">
                    {currentUser?.firstname} {currentUser?.lastname}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-black border border-amber-500/10 rounded-xl flex items-center gap-3">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider">PHONE_NUMBER</span>
                  <span className="text-xs font-bold text-slate-300 font-mono">{currentUser?.phone}</span>
                </div>
              </div>

              <div className="p-3 bg-black border border-amber-500/10 rounded-xl flex items-center gap-3">
                <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider">TIMESTAMP</span>
                  <span className="text-xs font-bold text-slate-300">
                    {currentUser?.createdAt ? new Date(currentUser.createdAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* Credential ID info block */}
            <div className="p-4 bg-black border border-amber-500/10 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                WEBAUTHN_CREDENTIAL_ID
              </span>
              <p className="text-[11px] font-bold font-mono text-slate-400 break-all select-all bg-black/40 border border-amber-500/20 p-2.5 rounded-lg">
                {currentUser?.credentialId}
              </p>
              <span className="block text-[9px] text-slate-500">
                รหัสแฮชสาธารณะนี้ใช้ระบุตัวตนและข้อมูลคู่กุญแจที่มีความปลอดภัยเฉพาะตัวของคุณที่ผูกกับโดเมนนี้
              </span>
            </div>
          </div>

          {/* Public Key Display Block */}
          <div className="bg-[#08080a] border border-amber-500/20 shadow-[0_0_25px_rgba(245,158,11,0.03)] rounded-2xl p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between border-b border-amber-500/15 pb-3">
              <h2 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                // CREDENTIAL_PUBLIC_KEY
              </h2>
              <button
                id="copy-key-btn"
                onClick={copyPublicKey}
                className="flex items-center gap-1 text-[10px] font-bold text-amber-400 border border-amber-500/30 px-2.5 py-1 rounded-lg bg-amber-500/5 hover:bg-amber-500/15 transition-all cursor-pointer shadow-sm"
              >
                {copied ? <CheckCircle className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copied ? 'คอปปี้คีย์แล้ว' : 'COPY_PUBLIC_KEY'}
              </button>
            </div>

            <div className="relative">
              <pre className="text-[9px] leading-normal text-slate-400 font-mono bg-black border border-amber-500/15 p-4 rounded-xl overflow-x-auto max-h-[160px] shadow-inner select-all">
                <code>{currentUser?.publicKey}</code>
              </pre>
            </div>
            <span className="block text-[9px] text-slate-500">
              * กุญแจส่วนตัว (Private Key) ที่จับคู่กันถูกเก็บรักษาไว้อย่างปลอดภัยภายในชิปความปลอดภัย Secure Enclave ประจำอุปกรณ์ของคุณ และแอปพลิเคชันไม่มีทางเข้าถึงหรืออ่านออกมาได้
            </span>
          </div>
        </div>

        {/* Real-time Audit logs card */}
        <div className="lg:col-span-5 bg-[#08080a] border border-amber-500/20 shadow-[0_0_25px_rgba(245,158,11,0.03)] rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between border-b border-amber-500/15 pb-3">
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
              <h2 className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                // CRYPTOGRAPHIC_AUDIT_LOG
              </h2>
            </div>
            {auditLogs.length > 0 && (
              <button
                id="clear-logs-btn"
                onClick={clearAllLogs}
                className="text-[9px] font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                aria-label="Clear Security Logs"
              >
                <Trash2 className="w-3 h-3" />
                CLEAR_LOG
              </button>
            )}
          </div>

          <div className="space-y-3 max-h-[390px] overflow-y-auto pr-1">
            {auditLogs.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-xs">ไม่พบบันทึกประวัติทางความปลอดภัยดิจิทัลในขณะนี้</p>
              </div>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3.5 bg-black border border-amber-500/10 rounded-xl space-y-1 text-left font-mono"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] font-mono text-slate-500">
                      {formatDate(log.timestamp)}
                    </span>
                    <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                      log.action.includes('success')
                        ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
                        : log.action.includes('fail')
                        ? 'bg-rose-950/40 border-rose-500/30 text-rose-400'
                        : 'bg-amber-950/40 border-amber-500/30 text-amber-400'
                    }`}>
                      {getActionLabel(log.action)}
                    </span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-400">
                    USER: <span className="font-mono text-amber-400">@{log.username}</span>
                  </p>
                  <p className="text-[10px] text-slate-300 leading-normal font-mono">
                    {log.details}
                  </p>
                  <div className="flex items-center gap-1 text-[8px] text-slate-500 pt-0.5">
                    <span>AUTH_MODE:</span>
                    <span className="bg-amber-500/10 border border-amber-500/20 px-1 rounded font-mono uppercase text-[8px] text-amber-400">
                      {log.mode === 'simulator' ? 'SIMULATOR_PORT' : 'WEBAUTHN_HW'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
