/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  User,
  ShieldAlert,
  Loader2,
  KeyRound,
  Fingerprint,
  Cpu,
  Laptop
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { StorageService } from '../services/storage';
import { WebAuthnService } from '../services/webauthn';
import { SupabaseService } from '../services/supabase';
import BiometricSimulator from '../components/BiometricSimulator';
import CaptchaCheckbox from '../components/CaptchaCheckbox';
import { WEBAUTHN_STEPS } from '../constants';

export default function Login() {
  const navigate = useNavigate();
  const { loginUser, authMode, setAuthMode, addLog } = useAuth();
  const { success, error, warning, info } = useToast();
  const isWebAuthnSupported = WebAuthnService.isSupported();

  const [username, setUsername] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [hardwareStep, setHardwareStep] = useState<number | null>(null);
  const [isCaptchaVerified, setIsCaptchaVerified] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!isCaptchaVerified) {
      setFormError('กรุณายืนยันว่าคุณไม่ใช่โปรแกรมอัตโนมัติ (CAPTCHA)');
      error('ความปลอดภัยล้มเหลว', 'กรุณายืนยันว่าคุณไม่ใช่โปรแกรมอัตโนมัติ (CAPTCHA) ก่อนเข้าสู่ระบบ');
      return;
    }

    const cleanUsername = username.trim().toLowerCase();
    if (!cleanUsername) {
      setFormError('กรุณากรอกชื่อผู้ใช้ (Username)');
      return;
    }

    setIsSubmitting(true);

    // Step 1: Query LocalStorage for user profile, or fallback to Supabase
    let user = StorageService.findUser(cleanUsername);
    if (!user) {
      addLog(cleanUsername, 'login_attempt', 'ไม่พบโปรไฟล์เครื่องในเบราว์เซอร์ กำลังลองตรวจสอบสิทธิ์บนคลาวด์ Supabase...');
      const supabaseUser = await SupabaseService.fetchUserFromSupabase(cleanUsername);
      if (supabaseUser) {
        StorageService.saveUser(supabaseUser);
        user = supabaseUser;
        info('กู้คืนกุญแจความปลอดภัย', 'ดาวน์โหลดข้อมูลประจำตัว WebAuthn จาก Supabase คลาวด์สำเร็จแล้ว!');
      }
    }

    if (!user) {
      setIsSubmitting(false);
      setFormError('User not found (ไม่พบชื่อผู้ใช้นี้ กรุณาลงทะเบียนข้อมูลประจำตัวของคุณก่อนเข้าใช้งาน)');
      error('ปฏิเสธการเข้าถึง', 'User not found (ชื่อผู้ใช้ที่ป้อนยังไม่ได้ลงทะเบียนอุปกรณ์บนเครื่องนี้)');
      addLog(cleanUsername, 'login_fail', 'User not found ในฐานข้อมูลของเบราว์เซอร์และ Supabase');
      return;
    }

    addLog(cleanUsername, 'login_attempt', `เริ่มขั้นตอนการยืนยันตัวตนผ่าน ${authMode === 'simulator' ? 'ตัวจำลอง' : 'อุปกรณ์จริง'}`);

    if (authMode === 'simulator') {
      setIsSubmitting(false);
      setShowSimulator(true);
    } else {
      // Real WebAuthn Hardware Login flow
      try {
        setHardwareStep(1); // Generating client options
        await new Promise((r) => setTimeout(r, 600));

        setHardwareStep(2); // navigator.credentials.get() API trigger
        info('คำร้องขอความถูกต้อง WebAuthn', 'กำลังเรียกใช้งานตัวล็อกเกอร์สแกนลายนิ้วมือ/ใบหน้าของอุปกรณ์...');

        await WebAuthnService.authenticateHardware(user.credentialId);

        setHardwareStep(3); // Completing log-in session
        const loggedIn = await loginUser(cleanUsername);

        if (loggedIn) {
          success('Authentication Success', `ยินดีต้อนรับกลับเข้าสู่ระบบ (Authentication Success)`);
          navigate('/dashboard');
        } else {
          throw new Error('ไม่สามารถเชื่อมต่อเซสชันความปลอดภัยได้');
        }
      } catch (err: any) {
        console.error(err);
        error('Authentication Failed', err.message || 'การตรวจสอบยืนยันถูกยกเลิกหรือถูกปฏิเสธ (Authentication Failed)');
        addLog(cleanUsername, 'login_fail', `การสแกนฮาร์ดแวร์ล้มเหลว: ${err.message}`);

        if (err.message.includes('SecurityError') || err.message.includes('sandboxed iframe')) {
          warning(
            'ข้อจำกัดระบบจำลอง',
            'ระบบรักษาความปลอดภัยจำกัดสิทธิ์บนหน้าต่าง iframe ขอแนะนำให้คลิกสลับเป็น "ตัวจำลอง (Simulator)" ด้านบน'
          );
        }
      } finally {
        setIsSubmitting(false);
        setHardwareStep(null);
      }
    }
  };

  const handleSimulatorSuccess = async (credId: string, pubKey: string) => {
    setShowSimulator(false);
    const loggedIn = await loginUser(username.trim().toLowerCase());

    if (loggedIn) {
      success('Authentication Success', 'ตรวจสอบตัวตนแบบชีวภาพและยืนยันลายมือชื่อดิจิทัลสำเร็จ! (Authentication Success)');
      navigate('/dashboard');
    } else {
      error('Authentication Failed', 'ไม่สามารถเชื่อมเซสชันการเข้าใช้งานได้ (Authentication Failed)');
    }
  };

  const handleSimulatorFailure = (errorMessage: string) => {
    setShowSimulator(false);
    error('Authentication Failed', `ระบบจำลองเกิดข้อผิดพลาด: ${errorMessage} (Authentication Failed)`);
    addLog(username.trim().toLowerCase(), 'login_fail', `ระบบจำลองเกิดข้อผิดพลาด: ${errorMessage}`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-5xl mx-auto">
      {/* Login Credentials Form Card */}
      <div className="lg:col-span-7 bg-[#08080a] border border-amber-500/20 shadow-[0_0_25px_rgba(245,158,11,0.05)] rounded-2xl p-6 sm:p-8 space-y-6 font-mono">
        <div>
          <h2 id="login-header" className="text-2xl font-bold text-amber-400 text-glow-gold tracking-wider">
            &gt; SECURE_AUTHENTICATION // เข้าสู่ระบบ
          </h2>
          <p className="text-xs text-slate-400 mt-2">
            เข้าถึงพื้นที่ทำงานความปลอดภัยสูงของคุณโดยไม่ต้องป้อนรหัสผ่านแม้แต่ตัวเดียว
          </p>
        </div>

        {!isWebAuthnSupported && (
          <div id="webauthn-login-unsupported-warning" className="p-4 bg-amber-950/20 border border-amber-500/30 text-amber-400 rounded-xl text-xs space-y-2">
            <p className="font-bold text-xs text-amber-300">// SYSTEM_WARN: BROWSER_SECURITY_RESTRICTION_DETECTED</p>
            <p className="leading-relaxed text-slate-300">
              เนื่องจากโปรโตคอลความปลอดภัย FIDO2/WebAuthn กำหนดให้<strong>ใช้งานบนการเชื่อมต่อแบบปลอดภัย (HTTPS หรือ localhost) เท่านั้น</strong> หากเข้าใช้งานผ่านหน้าต่างจำกัดสิทธิ์ ระบบปฏิบัติการจะบล็อกการร้องขอใช้สแกนลายนิ้วมือหรือใบหน้าฮาร์ดแวร์จริงทันที
            </p>
            <div className="pt-1.5 space-y-1">
              <p className="font-bold text-amber-300">💡 วิธีเข้าทดสอบ:</p>
              <ul className="list-disc pl-4 space-y-1 text-slate-400">
                <li>เปิดใช้งาน <strong className="text-amber-400">"SIMULATOR"</strong> เพื่อทดสอบสแกนจำลอง</li>
                <li>สลับไปใช้งานผ่านหน้าเว็บที่เป็น HTTPS ปลอดภัย</li>
              </ul>
            </div>
          </div>
        )}

        {/* Verification mode selection header */}
        <div className="p-3 bg-black border border-amber-500/15 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            {authMode === 'simulator' ? (
              <>
                <Cpu className="w-4 h-4 text-amber-400 animate-pulse" />
                <span className="text-[11px] font-bold text-amber-400">
                  MODE::SIMULATOR_PORT
                </span>
              </>
            ) : (
              <>
                <Laptop className="w-4 h-4 text-amber-500" />
                <span className="text-[11px] font-bold text-amber-500">
                  MODE::HARDWARE_WEBAUTHN
                </span>
              </>
            )}
          </div>
          <button
            id="toggle-login-mode-btn"
            onClick={() => setAuthMode(authMode === 'simulator' ? 'hardware' : 'simulator')}
            className="text-[9px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2.5 py-1 rounded-md font-bold transition-all"
          >
            SWITCH_MODE
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase">
              // USERNAME (ชื่อผู้ใช้)
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500/60" />
              <input
                id="login-username-input"
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setFormError(null);
                }}
                placeholder="ป้อนชื่อผู้ใช้ที่ลงทะเบียนไว้"
                disabled={isSubmitting}
                className={`w-full pl-11 pr-4 py-2.5 bg-black/60 border text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all placeholder:text-slate-600 ${
                  formError
                    ? 'border-rose-500/50 focus:ring-rose-500'
                    : 'border-amber-500/20 focus:border-amber-500/40'
                }`}
              />
            </div>
            {formError && (
              <span id="login-err-msg" className="text-xs text-rose-400 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                {formError}
              </span>
            )}
          </div>

          {/* Active WebAuthn Hardware Logging */}
          {hardwareStep !== null && (
            <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 space-y-2 animate-pulse">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>[ WEBAUTHN_ASSERTION_STATUS ]</span>
              </div>
              <ul className="text-[10px] text-slate-400 space-y-1">
                <li className={hardwareStep >= 1 ? 'text-amber-400 font-bold' : ''}>
                  &gt;&gt; STEP_01: สร้างตัวท้าทายแบบครั้งเดียวและวิเคราะห์พารามิเตอร์ความถูกต้อง
                </li>
                <li className={hardwareStep >= 2 ? 'text-amber-400 font-bold' : ''}>
                  &gt;&gt; STEP_02: ร้องขออินเตอร์เฟสสแกนลายนิ้วมือ/ใบหน้าด้วย navigator.credentials.get()
                </li>
                <li className={hardwareStep >= 3 ? 'text-amber-400 font-bold' : ''}>
                  &gt;&gt; STEP_03: สำรวจตัวนับจำนวนลายเซ็น (Signature Counter) เพื่อความปลอดภัยสูงสุด
                </li>
              </ul>
            </div>
          )}

          {/* CAPTCHA "I am not a robot" Verification */}
          <div className="py-2">
            <CaptchaCheckbox
              isVerified={isCaptchaVerified}
              onVerify={setIsCaptchaVerified}
            />
          </div>

          {/* Login Submit Trigger */}
          <button
            id="login-submit-btn"
            type="submit"
            disabled={isSubmitting || (authMode === 'hardware' && !isWebAuthnSupported) || !isCaptchaVerified}
            className={`w-full py-3.5 font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-xs uppercase font-mono ${
              (authMode === 'hardware' && !isWebAuthnSupported)
                ? 'bg-slate-900 border border-slate-800 text-slate-600 cursor-not-allowed opacity-65'
                : !isCaptchaVerified
                ? 'bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed opacity-65'
                : 'bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-black shadow-[0_0_15px_rgba(245,158,11,0.2)] hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] cursor-pointer'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                VERIFYING_KEYPAIR_SIGNATURE...
              </>
            ) : (authMode === 'hardware' && !isWebAuthnSupported) ? (
              'ERR::HARDWARE_UNSUPPORTED'
            ) : (
              <>
                <Fingerprint className="w-4 h-4" />
                VERIFY_ASSERTION
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 pt-2">
          ใช้งานเซกเตอร์นี้ครั้งแรก?{' '}
          <Link to="/register" className="text-amber-400 hover:underline font-bold">
            CREATE_NEW_IDENTITY
          </Link>
        </p>
      </div>

      {/* Protocol Visual Timeline Explanation */}
      <div className="lg:col-span-5 bg-[#08080a] border border-amber-500/15 shadow-[0_0_15px_rgba(245,158,11,0.03)] rounded-2xl p-6 sm:p-8 space-y-6 font-mono">
        <div>
          <h3 className="font-bold text-amber-400 text-glow-gold text-xs tracking-wider uppercase">
            // AUTHENTICATION_PROTOCOL_TIMELINE
          </h3>
          <p className="text-[10px] text-slate-400 mt-1">
            กระบวนการยืนยันลายเซ็นดิจิทัล FIDO2 / WebAuthn ในระหว่างเข้าสู่ระบบ:
          </p>
        </div>

        <div className="relative border-l border-amber-500/20 pl-5 ml-2 space-y-6">
          {WEBAUTHN_STEPS.authentication.map((st) => (
            <div key={st.step} className="relative">
              {/* Timeline bubble */}
              <div className="absolute -left-[26px] top-1 w-3 h-3 rounded-full border border-amber-400 bg-black flex items-center justify-center shadow-[0_0_8px_rgba(245,158,11,0.5)]">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-amber-400 uppercase">
                  {st.step}. {st.title}
                </h4>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  {st.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Simulator Modal overlay */}
      <BiometricSimulator
        isOpen={showSimulator}
        type="login"
        username={username}
        onSuccess={handleSimulatorSuccess}
        onFailure={handleSimulatorFailure}
        onCancel={() => {
          setShowSimulator(false);
          addLog(username, 'login_fail', 'ผู้ใช้ยกเลิกการสแกนจำลอง');
        }}
      />
    </div>
  );
}
