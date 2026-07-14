/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ShieldCheck, Loader2 } from 'lucide-react';

interface CaptchaCheckboxProps {
  onVerify: (verified: boolean) => void;
  isVerified: boolean;
}

export default function CaptchaCheckbox({ onVerify, isVerified }: CaptchaCheckboxProps) {
  const [loading, setLoading] = useState(false);

  const handleCheckboxClick = () => {
    if (isVerified || loading) return;

    setLoading(true);
    // Simulate real reCAPTCHA token verification delay
    setTimeout(() => {
      setLoading(false);
      onVerify(true);
    }, 1200);
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200/80 dark:border-slate-800/60 rounded-2xl p-4 flex items-center justify-between shadow-sm transition-all">
      <div className="flex items-center gap-3">
        {/* Checkbox Container */}
        <button
          type="button"
          onClick={handleCheckboxClick}
          className={`w-7 h-7 rounded-md border flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
            isVerified
              ? 'bg-green-500 border-green-600 dark:bg-green-600 dark:border-green-700'
              : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-blue-400'
          }`}
          disabled={isVerified || loading}
          aria-label="ฉันไม่ใช่โปรแกรมอัตโนมัติ"
        >
          {loading ? (
            <Loader2 className="w-4.5 h-4.5 animate-spin text-blue-500" />
          ) : isVerified ? (
            <svg
              className="w-4 h-4 text-white animate-[scale_0.2s_ease-out]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3.5"
                d="M5 13l4 4L19 7"
              />
            </svg>
          ) : null}
        </button>

        {/* Text */}
        <div className="flex flex-col select-none">
          <span 
            onClick={handleCheckboxClick}
            className={`text-sm font-semibold cursor-pointer ${
              isVerified ? 'text-slate-600 dark:text-slate-400' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            ฉันไม่ใช่โปรแกรมอัตโนมัติ
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 leading-none mt-0.5">
            I am not a robot
          </span>
        </div>
      </div>

      {/* reCAPTCHA Brand Badge */}
      <div className="flex flex-col items-center justify-center text-right shrink-0">
        <ShieldCheck className="w-6 h-6 text-blue-500 dark:text-blue-400 animate-pulse" />
        <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold tracking-tight mt-0.5 uppercase">
          FIDO2 Secure
        </span>
        <span className="text-[7px] text-slate-400/80 dark:text-slate-500/80">
          Privacy - Terms
        </span>
      </div>
    </div>
  );
}
