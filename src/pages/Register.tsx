/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  User,
  Phone,
  ArrowRight,
  ShieldAlert,
  Loader2,
  CheckCircle2,
  Cpu,
  Laptop
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { StorageService } from '../services/storage';
import { WebAuthnService } from '../services/webauthn';
import BiometricSimulator from '../components/BiometricSimulator';
import CaptchaCheckbox from '../components/CaptchaCheckbox';
import { WEBAUTHN_STEPS } from '../constants';

interface ValidationErrors {
  username?: string;
  firstname?: string;
  lastname?: string;
  phone?: string;
}

export default function Register() {
  const navigate = useNavigate();
  const { registerUser, authMode, setAuthMode, addLog } = useAuth();
  const { success, error, warning, info } = useToast();
  const isWebAuthnSupported = WebAuthnService.isSupported();

  // Form Fields
  const [username, setUsername] = useState('');
  const [firstname, setFirstname] = useState('');
  const [lastname, setLastname] = useState('');
  const [phone, setPhone] = useState('');

  // States
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [hardwareStep, setHardwareStep] = useState<number | null>(null);
  const [isCaptchaVerified, setIsCaptchaVerified] = useState(false);

  // Validate fields in real time
  const validateForm = (submitting: boolean = false): boolean => {
    const tempErrors: ValidationErrors = {};
    const cleanUsername = username.trim().toLowerCase();

    // Username validation
    if (!username) {
      if (submitting) tempErrors.username = 'กรุณากรอกชื่อผู้ใช้ (Username)';
    } else if (cleanUsername.length < 3 || cleanUsername.length > 30) {
      tempErrors.username = 'ชื่อผู้ใช้ต้องมีความยาวระหว่าง 3 ถึง 30 ตัวอักษร';
    } else if (!/^[a-z0-9_]+$/.test(cleanUsername)) {
      tempErrors.username = 'อนุญาตเฉพาะภาษาอังกฤษ ตัวเลข และขีดล่าง (_) เท่านั้น';
    } else {
      // Check for uniqueness in LocalStorage
      const userExists = StorageService.findUser(cleanUsername);
      if (userExists) {
        tempErrors.username = 'Username already exists (ชื่อผู้ใช้นี้ถูกใช้งานไปแล้วบนเบราว์เซอร์นี้)';
      }
    }

    // First name validation
    if (!firstname && submitting) {
      tempErrors.firstname = 'กรุณากรอกชื่อจริง';
    }

    // Last name validation
    if (!lastname && submitting) {
      tempErrors.lastname = 'กรุณากรอกนามสกุล';
    }

    // Phone number validation
    if (!phone) {
      if (submitting) tempErrors.phone = 'กรุณากรอกเบอร์โทรศัพท์';
    } else if (!/^\d+$/.test(phone)) {
      tempErrors.phone = 'เบอร์โทรศัพท์ต้องเป็นตัวเลขเท่านั้น';
    } else if (phone.length !== 10) {
      tempErrors.phone = 'เบอร์โทรศัพท์ต้องมีความยาว 10 หลัก';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handlePhoneChange = (val: string) => {
    // Only allow numbers
    const numeric = val.replace(/\D/g, '').substring(0, 10);
    setPhone(numeric);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isCaptchaVerified) {
      error('ความปลอดภัยล้มเหลว', 'กรุณายืนยันว่าคุณไม่ใช่โปรแกรมอัตโนมัติ (CAPTCHA) ก่อนสมัครใช้งาน');
      return;
    }

    const isValid = validateForm(true);
    if (!isValid) {
      error('ตรวจสอบข้อมูลไม่ผ่าน', 'กรุณากรอกข้อมูลในช่องสีแดงให้ถูกต้องก่อนลงทะเบียน');
      return;
    }

    setIsSubmitting(true);
    addLog(username, 'register_attempt', `เริ่มกระบวนการลงทะเบียนผ่าน ${authMode === 'simulator' ? 'ตัวจำลอง' : 'อุปกรณ์จริง'}`);

    if (authMode === 'simulator') {
      // Trigger interactive simulator modal overlay
      setIsSubmitting(false);
      setShowSimulator(true);
    } else {
      // Hardware WebAuthn flow
      try {
        setHardwareStep(1); // Challenge Generation
        await new Promise((r) => setTimeout(r, 600)); // Visual spacing delay

        setHardwareStep(2); // Call standard Navigator API
        const fullName = `${firstname} ${lastname}`;
        info('คำร้องขอ WebAuthn', 'กำลังติดต่อระบบรักษาความปลอดภัยของระบบปฏิบัติการ...');

        const credential = await WebAuthnService.registerHardware(
          username.toLowerCase().trim(),
          fullName
        );

        setHardwareStep(3); // Public Key Processing
        const successRegistered = await registerUser(
          username,
          firstname,
          lastname,
          phone,
          credential.credentialId,
          credential.publicKey
        );

        if (successRegistered) {
          success('สร้างข้อมูลประจำตัวสำเร็จ', `Registration completed successfully. บันทึกข้อมูล FIDO2 เรียบร้อยแล้ว กำลังนำท่านไปหน้าเข้าสู่ระบบ`);
          navigate('/login');
        } else {
          throw new Error('ชื่อผู้ใช้นี้ลงทะเบียนแล้วหรือซ้ำในฐานข้อมูล');
        }
      } catch (err: any) {
        console.error(err);
        error('การลงทะเบียนล้มเหลว', err.message || 'การลงทะเบียนถูกยกเลิกหรือถูกปฏิเสธโดยผู้ใช้งาน');
        addLog(username || 'anonymous', 'register_failed', err.message || 'User cancelled or failed WebAuthn registration');
      } finally {
        setIsSubmitting(false);
        setHardwareStep(null);
      }
    }
  };

  const handleSimulatorSuccess = async (credentialId: string, publicKey: string) => {
    try {
      const successRegistered = await registerUser(
        username,
        firstname,
        lastname,
        phone,
        credentialId,
        publicKey
      );

      if (successRegistered) {
        success('ลงทะเบียนสำเร็จ (โหมดจำลอง)', 'จำลองการลงทะเบียนเสร็จสมบูรณ์ ยินดีต้อนรับเข้าสู่ระบบ!');
        navigate('/login');
      } else {
        throw new Error('ชื่อผู้ใช้นี้ซ้ำหรือลงทะเบียนไปแล้ว');
      }
    } catch (err: any) {
      error('การลงทะเบียนล้มเหลว', err.message);
    } finally {
      setShowSimulator(false);
    }
  };

  const handleSimulatorFailure = (errMsg: string) => {
    error('การจำลองล้มเหลว', errMsg);
    setShowSimulator(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-5xl mx-auto">
      {/* Registration Form Card */}
      <div className="lg:col-span-7 bg-[#08080a] border border-amber-500/20 shadow-[0_0_25px_rgba(245,158,11,0.05)] rounded-2xl p-6 sm:p-8 space-y-6 font-mono">
        <div>
          <h2 id="register-header" className="text-2xl font-bold text-amber-400 text-glow-gold tracking-wider">
            &gt; SECURE_REGISTRATION // สร้างบัญชี
          </h2>
          <p className="text-xs text-slate-400 mt-2">
            บันทึกข้อมูลประจำตัวเข้ารหัสลับ (Cryptographic Keypair) ผูกตรงเข้ากับอุปกรณ์ส่วนตัวของคุณ
          </p>
        </div>

        {!isWebAuthnSupported && (
          <div id="webauthn-not-supported-warning" className="p-4 bg-amber-950/20 border border-amber-500/30 text-amber-400 rounded-xl text-xs space-y-2">
            <p className="font-bold text-xs">// SYSTEM_WARN: BROWSER_SECURITY_RESTRICTION_DETECTED</p>
            <p className="leading-relaxed text-slate-300">
              ข้อกำหนดความปลอดภัย FIDO2/WebAuthn อนุญาตให้ใช้เครื่องจริงบนสภาพแวดล้อมที่ปลอดภัย (HTTPS / localhost) เท่านั้น
            </p>
            <div className="pt-1.5 space-y-1">
              <p className="font-bold text-amber-300">💡 การแก้ไขเพื่อทดสอบโครงงาน:</p>
              <ul className="list-disc pl-4 space-y-1 text-slate-400">
                <li>เปิดใช้งาน <strong className="text-amber-400">"SIMULATOR"</strong> เพื่อทดสอบสแกนจำลอง</li>
                <li>สลับไปใช้งานผ่านหน้าเว็บที่เป็น HTTPS ปลอดภัย</li>
              </ul>
            </div>
          </div>
        )}

        {/* Current Active Auth Mode Badge banner */}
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
            id="toggle-register-mode-btn"
            type="button"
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
                id="reg-username-input"
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setErrors((prev) => ({ ...prev, username: undefined }));
                }}
                onBlur={() => validateForm(false)}
                placeholder="เช่น john_doe"
                disabled={isSubmitting}
                className={`w-full pl-11 pr-4 py-2.5 bg-black/60 border text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all placeholder:text-slate-600 ${
                  errors.username
                    ? 'border-rose-500/50 focus:ring-rose-500'
                    : 'border-amber-500/20 focus:border-amber-500/40'
                }`}
              />
            </div>
            {errors.username && (
              <span id="username-err-msg" className="text-xs text-rose-400 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                {errors.username}
              </span>
            )}
          </div>

          {/* First & Last Name Fields (Row) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase">
                // FIRST_NAME (ชื่อจริง)
              </label>
              <input
                id="reg-firstname-input"
                type="text"
                value={firstname}
                onChange={(e) => {
                  setFirstname(e.target.value);
                  setErrors((prev) => ({ ...prev, firstname: undefined }));
                }}
                placeholder="สมชาย"
                disabled={isSubmitting}
                className={`w-full px-4 py-2.5 bg-black/60 border text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all placeholder:text-slate-600 ${
                  errors.firstname
                    ? 'border-rose-500/50 focus:ring-rose-500'
                    : 'border-amber-500/20 focus:border-amber-500/40'
                }`}
              />
              {errors.firstname && (
                <span id="firstname-err-msg" className="text-xs text-rose-400 block">
                  {errors.firstname}
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase">
                // LAST_NAME (นามสกุล)
              </label>
              <input
                id="reg-lastname-input"
                type="text"
                value={lastname}
                onChange={(e) => {
                  setLastname(e.target.value);
                  setErrors((prev) => ({ ...prev, lastname: undefined }));
                }}
                placeholder="ใจดี"
                disabled={isSubmitting}
                className={`w-full px-4 py-2.5 bg-black/60 border text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all placeholder:text-slate-600 ${
                  errors.lastname
                    ? 'border-rose-500/50 focus:ring-rose-500'
                    : 'border-amber-500/20 focus:border-amber-500/40'
                }`}
              />
              {errors.lastname && (
                <span id="lastname-err-msg" className="text-xs text-rose-400 block">
                  {errors.lastname}
                </span>
              )}
            </div>
          </div>

          {/* Phone Number Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300 uppercase">
              // TELEPHONE (เบอร์โทรศัพท์)
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500/60" />
              <input
                id="reg-phone-input"
                type="tel"
                value={phone}
                onChange={(e) => {
                  handlePhoneChange(e.target.value);
                  setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="ตัวเลข 10 หลักเท่านั้น"
                disabled={isSubmitting}
                className={`w-full pl-11 pr-4 py-2.5 bg-black/60 border text-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-sm transition-all placeholder:text-slate-600 ${
                  errors.phone
                    ? 'border-rose-500/50 focus:ring-rose-500'
                    : 'border-amber-500/20 focus:border-amber-500/40'
                }`}
              />
            </div>
            {errors.phone && (
              <span id="phone-err-msg" className="text-xs text-rose-400 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                {errors.phone}
              </span>
            )}
          </div>

          {/* Registration Active Status Steps */}
          {hardwareStep !== null && (
            <div className="bg-amber-500/5 p-4 rounded-xl border border-amber-500/20 space-y-2 animate-pulse">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>[ WEBAUTHN_PROCESS_STATUS ]</span>
              </div>
              <ul className="text-[10px] text-slate-400 space-y-1">
                <li className={hardwareStep >= 1 ? 'text-amber-400 font-bold' : ''}>
                  &gt;&gt; STEP_01: สร้างตัวเลขท้าทายความปลอดภัย 32 ไบต์สำหรับการลงทะเบียน
                </li>
                <li className={hardwareStep >= 2 ? 'text-amber-400 font-bold' : ''}>
                  &gt;&gt; STEP_02: ร้องขออินเตอร์เฟสอุปกรณ์ด้วย navigator.credentials.create()
                </li>
                <li className={hardwareStep >= 3 ? 'text-amber-400 font-bold' : ''}>
                  &gt;&gt; STEP_03: จัดเก็บข้อมูลคู่กุญแจส่วนตัว-สาธารณะเข้าคลาวด์/LocalStorage เรียบร้อย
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

          {/* Form Submit Trigger */}
          <button
            id="register-submit-btn"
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
                EXECUTING_WEBAUTHN_HANDSHAKE...
              </>
            ) : (authMode === 'hardware' && !isWebAuthnSupported) ? (
              'ERR::HARDWARE_UNSUPPORTED'
            ) : (
              <>
                REGISTER_CREDENTIAL
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 pt-2">
          มีข้อมูลประจำตัวในเซกเตอร์อยู่แล้ว?{' '}
          <Link to="/login" className="text-amber-400 hover:underline font-bold">
            ACCESS_GATEWAY
          </Link>
        </p>
      </div>

      {/* Protocol Explanation Panel / Visual Timeline */}
      <div className="lg:col-span-5 bg-[#08080a] border border-amber-500/15 shadow-[0_0_15px_rgba(245,158,11,0.03)] rounded-2xl p-6 sm:p-8 space-y-6 font-mono">
        <div>
          <h3 className="font-bold text-amber-400 text-glow-gold text-xs tracking-wider uppercase">
            // REGISTRATION_PROTOCOL_TIMELINE
          </h3>
          <p className="text-[10px] text-slate-400 mt-1">
            กระบวนการสร้างและจัดเก็บ FIDO2 Credential:
          </p>
        </div>

        <div className="relative border-l border-amber-500/20 pl-5 ml-2 space-y-6">
          {WEBAUTHN_STEPS.registration.map((st) => (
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

      {/* Biometric simulation overlay modal */}
      <BiometricSimulator
        isOpen={showSimulator}
        type="register"
        username={username}
        onSuccess={handleSimulatorSuccess}
        onFailure={handleSimulatorFailure}
        onCancel={() => {
          setShowSimulator(false);
          addLog(username, 'register_fail', 'ผู้ใช้ยกเลิกการสแกนจำลอง');
        }}
      />
    </div>
  );
}
