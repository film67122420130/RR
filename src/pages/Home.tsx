/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Fingerprint,
  ShieldCheck,
  KeyRound,
  Globe,
  ChevronRight,
  ShieldAlert,
  Cpu,
  Award
} from 'lucide-react';
import { FIDO_BENEFITS } from '../constants';
import { WebAuthnService } from '../services/webauthn';

// Simple helper to match string to icons from lucide-react
const renderIcon = (iconName: string) => {
  switch (iconName) {
    case 'ShieldCheck':
      return <ShieldCheck className="w-6 h-6 text-amber-400" />;
    case 'KeyRound':
      return <KeyRound className="w-6 h-6 text-amber-400" />;
    case 'Fingerprint':
      return <Fingerprint className="w-6 h-6 text-amber-400" />;
    case 'Globe':
      return <Globe className="w-6 h-6 text-amber-400" />;
    default:
      return <Fingerprint className="w-6 h-6 text-amber-400" />;
  }
};

export default function Home() {
  const isWebAuthnSupported = WebAuthnService.isSupported();

  return (
    <div className="space-y-16">
      
      {/* Hero Section */}
      <section className="text-center py-12 sm:py-20 max-w-4xl mx-auto flex flex-col items-center">
        
        {/* Browser support warning */}
        {!isWebAuthnSupported && (
          <motion.div
            id="browser-support-alert"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-amber-950/20 border border-amber-500/30 text-amber-400 rounded-2xl text-sm font-semibold shadow-sm w-full max-w-xl text-center font-mono"
          >
            [!] SYSTEM_ALERT: BROWSER_DOES_NOT_SUPPORT_HARDWARE_WEBAUTHN
          </motion.div>
        )}

        {/* Academic Project Badge */}
        <motion.div
          id="academic-project-badge"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/25 rounded-full w-fit text-amber-400 text-xs font-mono font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(245,158,11,0.15)] backdrop-blur-md"
        >
          <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-pulse"></span>
          <span>PROTOCOL::FIDO2_ACTIVE_NODE</span>
        </motion.div>

        {/* Primary Title */}
        <motion.h1
          id="project-title-header"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-7xl font-extrabold text-slate-100 tracking-tight leading-[1.1] mt-6"
        >
          เข้าสู่ระบบความปลอดภัย <br />
          <span className="text-amber-400 text-glow-gold font-mono uppercase tracking-wider">ไร้รหัสผ่าน</span>
        </motion.h1>

        {/* Subtitle / Description */}
        <motion.p
          id="project-description-paragraph"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed"
        >
          ปกป้องบัญชีของคุณจากการโดมิงและฟิชชิง 100% ด้วยมาตรฐาน FIDO2 ใช้ลายนิ้วมือ ใบหน้า หรือรหัสความปลอดภัยของเครื่องเพื่อถอดรหัสคู่กุญแจเข้ารหัสลับ (Cryptographic Keypairs) ที่มีความหนาแน่นสูง
        </motion.p>

        {/* Action Button Group */}
        <motion.div
          id="hero-actions-container"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 flex flex-wrap gap-4 justify-center"
        >
          {isWebAuthnSupported ? (
            <Link
              to="/register"
              id="hero-register-btn"
              className="px-8 py-4 bg-gradient-to-r from-amber-400 to-yellow-600 text-black rounded-2xl font-bold font-mono text-base shadow-[0_0_20px_rgba(245,158,11,0.35)] hover:from-amber-500 hover:to-yellow-700 transition-all hover:scale-[1.02] flex items-center gap-2 cursor-pointer border border-amber-300/30"
            >
              INITIALIZE_GATEWAY
              <ChevronRight className="w-5 h-5" />
            </Link>
          ) : (
            <button
              disabled
              id="hero-register-btn"
              className="px-8 py-4 bg-slate-900/60 border border-slate-800 text-slate-500 rounded-2xl font-bold font-mono text-base cursor-not-allowed flex items-center gap-2 opacity-65"
              aria-disabled="true"
            >
              HARDWARE_LOCKED
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          {isWebAuthnSupported ? (
            <Link
              to="/login"
              id="hero-login-btn"
              className="px-8 py-4 bg-black/60 border border-amber-500/25 text-amber-400 hover:text-amber-300 hover:border-amber-500/40 rounded-2xl font-bold font-mono text-base shadow-[0_0_15px_rgba(245,158,11,0.1)] hover:bg-[#0c0c0e] transition-all hover:scale-[1.02] cursor-pointer"
            >
              TEST_AUTHENTICATOR
            </Link>
          ) : (
            <button
              disabled
              id="hero-login-btn"
              className="px-8 py-4 bg-slate-900/60 border border-slate-800 text-slate-500 rounded-2xl font-bold font-mono text-base cursor-not-allowed opacity-65"
              aria-disabled="true"
            >
              SIMULATION_TEST_ONLY
            </button>
          )}
        </motion.div>

        {/* System Warning Fallback Note */}
        <motion.div
          id="iframe-educational-callout"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 p-4 rounded-2xl bg-black/80 border border-amber-500/20 flex items-start gap-3 max-w-xl text-left shadow-[0_0_20px_rgba(245,158,11,0.05)]"
        >
          <Cpu className="w-5 h-5 text-amber-400 mt-0.5 shrink-0 animate-pulse" />
          <p className="text-[12px] text-slate-400 leading-relaxed font-mono">
            <strong className="text-amber-400">// HYBRID_SANDBOX_SIMULATOR</strong>
            <br />
            สืบเนื่องจาก Sandbox ของเบราว์เซอร์บน iframe จะบล็อกพอร์ตดั้งเดิมของฮาร์ดแวร์จริง เราจึงได้จัดทำ <strong className="text-amber-400">"Biometric Simulator" (ตัวจำลองชีวภาพ)</strong> เพื่อความราบรื่นในการประเมินโครงงาน โดยสามารถจำลองสแกนลายนิ้วมือหรือใบหน้าและบันทึกรหัสลงฐานข้อมูล Supabase ได้อย่างถูกต้อง 100%
          </p>
        </motion.div>
      </section>

      {/* Core Benefits of FIDO2 */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 id="benefits-title" className="text-3xl font-bold font-mono text-amber-400 tracking-wide text-glow-gold">
            &gt; SYSTEM_ADVANTAGES // ปลดแอกรหัสผ่าน
          </h2>
          <p id="benefits-desc" className="text-sm text-slate-400 font-mono">
            โครงสร้าง FIDO2 ขจัดความเสี่ยงจากการแฮ็กฐานข้อมูลแบบเดิมๆ โดยรหัสผ่านจะไม่อยู่บนเซิร์ฟเวอร์ใดๆ ในโลก
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FIDO_BENEFITS.map((benefit, index) => (
            <motion.div
              key={benefit.id}
              id={`benefit-card-${benefit.id}`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="p-8 bg-black/60 border border-amber-500/15 rounded-2xl shadow-[0_0_15px_rgba(245,158,11,0.03)] flex gap-4 hover:border-amber-500/30 hover:shadow-[0_0_20px_rgba(245,158,11,0.1)] transition-all"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0 border border-amber-500/20">
                {renderIcon(benefit.icon)}
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-amber-400 font-mono text-sm sm:text-base">
                  &gt; {benefit.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-mono">
                  {benefit.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Protocol Visual Flow Section */}
      <section className="p-8 bg-black/90 text-slate-100 rounded-2xl border border-amber-500/20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_120%,rgba(245,158,11,0.08),transparent_50%)] opacity-50" />
        
        <div className="relative z-10 max-w-3xl space-y-6">
          <span className="text-[10px] uppercase font-bold text-amber-500 font-mono tracking-widest block">
            [ CHALLENGE_RESPONSE_ARCHITECTURE ]
          </span>
          <h2 id="protocol-title" className="text-2xl sm:text-3xl font-bold font-mono tracking-wide text-glow-gold">
            กระบวนการสัญญากุญแจเข้ารหัสลับ (Asymmetric Cryptographic Flow)
          </h2>
          <p id="protocol-desc" className="text-xs sm:text-sm text-slate-400 leading-relaxed font-mono">
            เมื่อลงทะเบียน อุปกรณ์ของคุณสร้างคู่กุญแจสาธารณะ-ส่วนตัว (Keypair) โดยเก็บกุญแจส่วนตัวในฮาร์ดแวร์เก็บข้อมูลที่ปลอดภัย (Secure Enclave) ของเครื่องอย่างถาวร มีเพียงกุญแจสาธารณะเท่านั้นที่จะส่งขึ้นเก็บในระบบความปลอดภัยของ Supabase เมื่อผู้ใช้ร้องขอเข้าสู่ระบบ เซิร์ฟเวอร์จะท้าทายเครื่องผู้ใช้เพื่อให้ถอดรหัสลงลายมือชื่อที่ถูกต้อง
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 font-mono">
            <div className="bg-[#0b0b0d] p-5 rounded-xl border border-amber-500/10 hover:border-amber-500/25 transition-colors">
              <span className="text-xs font-bold text-amber-400">[ PHASE_01 ]</span>
              <h4 className="font-bold text-sm text-slate-200 mt-1">GENERATE_CHALLENGE</h4>
              <p className="text-[11px] text-slate-400 mt-1">เซิร์ฟเวอร์สุ่มตัวเลขความหนาแน่นสูง (Cryptographic Challenge) ส่งให้ไคลเอนต์เพื่อความปลอดภัย</p>
            </div>
            <div className="bg-[#0b0b0d] p-5 rounded-xl border border-amber-500/10 hover:border-amber-500/25 transition-colors">
              <span className="text-xs font-bold text-amber-400">[ PHASE_02 ]</span>
              <h4 className="font-bold text-sm text-slate-200 mt-1">UNLOCK_KEYRING</h4>
              <p className="text-[11px] text-slate-400 mt-1">อุปกรณ์จริงร้องขอระบบสแกน เพื่อปลดล็อกลายมือชื่อประจำตัวเครื่องและสร้างรหัสกลับคืน</p>
            </div>
            <div className="bg-[#0b0b0d] p-5 rounded-xl border border-amber-500/10 hover:border-amber-500/25 transition-colors">
              <span className="text-xs font-bold text-amber-400">[ PHASE_03 ]</span>
              <h4 className="font-bold text-sm text-slate-200 mt-1">VERIFY_SIGNATURE</h4>
              <p className="text-[11px] text-slate-400 mt-1">เซิร์ฟเวอร์รับกุญแจสาธารณะเพื่อเทียบรหัสลายมือชื่อดั้งเดิม หากถูกต้องสอดรับกันจะส่งสัญญาณอนุมัติ</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
