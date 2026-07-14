/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { FidoUser, WebAuthnMode, AuditLog } from '../types';
import { StorageService } from '../services/storage';
import { SupabaseService } from '../services/supabase';

interface AuthContextType {
  currentUser: FidoUser | null;
  isAuthenticated: boolean;
  authMode: WebAuthnMode;
  auditLogs: AuditLog[];
  setAuthMode: (mode: WebAuthnMode) => void;
  registerUser: (
    username: string,
    firstname: string,
    lastname: string,
    phone: string,
    credentialId: string,
    publicKey: string
  ) => Promise<boolean>;
  loginUser: (username: string) => Promise<boolean>;
  logoutUser: () => void;
  addLog: (username: string, action: AuditLog['action'], details: string) => void;
  clearAllLogs: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<FidoUser | null>(null);
  const [authMode, setAuthModeState] = useState<WebAuthnMode>('simulator');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Initialize from LocalStorage
  useEffect(() => {
    const session = StorageService.getSession();
    const mode = StorageService.getAuthMode();
    const logs = StorageService.getLogs();

    if (session) {
      setCurrentUser(session);
    }
    setAuthModeState(mode);
    setAuditLogs(logs);
  }, []);

  const setAuthMode = (mode: WebAuthnMode) => {
    StorageService.setAuthMode(mode);
    setAuthModeState(mode);
    StorageService.addLog('System', 'logout', `Security verification mode changed to ${mode.toUpperCase()} authentication`);
    setAuditLogs(StorageService.getLogs());
  };

  const registerUser = async (
    username: string,
    firstname: string,
    lastname: string,
    phone: string,
    credentialId: string,
    publicKey: string
  ): Promise<boolean> => {
    // Double check existence locally first
    const existing = StorageService.findUser(username);
    if (existing) {
      return false;
    }

    // Double check existence in Supabase as well
    const supabaseUser = await SupabaseService.fetchUserFromSupabase(username);
    if (supabaseUser) {
      StorageService.saveUser(supabaseUser); // Keep local in sync
      return false;
    }

    const newUser: FidoUser = {
      username: username.toLowerCase().trim(),
      firstname: firstname.trim(),
      lastname: lastname.trim(),
      phone: phone.trim(),
      credentialId,
      publicKey,
      signCount: 0,
      createdAt: new Date().toISOString()
    };

    // Save to LocalStorage
    StorageService.saveUser(newUser);

    // Sync to Supabase
    const syncRes = await SupabaseService.syncUserToSupabase(newUser);
    if (syncRes.success) {
      StorageService.addLog(newUser.username, 'register_success', `FIDO2 user registered & synced with Supabase Cloud. ID: ${credentialId.substring(0, 10)}...`);
    } else {
      StorageService.addLog(newUser.username, 'register_success', `FIDO2 user registered locally (Supabase offline: ${syncRes.error}). ID: ${credentialId.substring(0, 10)}...`);
    }

    setAuditLogs(StorageService.getLogs());
    return true;
  };

  const loginUser = async (username: string): Promise<boolean> => {
    let user = StorageService.findUser(username);

    // If not found locally, attempt to retrieve from Supabase
    if (!user) {
      const supabaseUser = await SupabaseService.fetchUserFromSupabase(username);
      if (supabaseUser) {
        StorageService.saveUser(supabaseUser);
        user = supabaseUser;
      }
    }

    if (!user) {
      StorageService.addLog(username, 'login_fail', `Failed login attempt. Username not registered.`);
      setAuditLogs(StorageService.getLogs());
      return false;
    }

    // Increment signCount securely
    const updatedSignCount = user.signCount + 1;
    StorageService.updateUserSignCount(username, updatedSignCount);

    // Sync updated count to Supabase
    await SupabaseService.updateSignCount(username, updatedSignCount);

    const updatedUser = { ...user, signCount: updatedSignCount };
    StorageService.setSession(updatedUser);
    setCurrentUser(updatedUser);

    StorageService.addLog(username, 'login_success', `User authenticated successfully. Sync complete. Sign Count incremented to ${updatedSignCount}.`);
    setAuditLogs(StorageService.getLogs());
    return true;
  };

  const logoutUser = () => {
    if (currentUser) {
      StorageService.addLog(currentUser.username, 'logout', `User explicitly signed out of secure dashboard.`);
      StorageService.setSession(null);
      setCurrentUser(null);
      setAuditLogs(StorageService.getLogs());
    }
  };

  const addLog = (username: string, action: AuditLog['action'], details: string) => {
    StorageService.addLog(username, action, details);
    setAuditLogs(StorageService.getLogs());
  };

  const clearAllLogs = () => {
    StorageService.clearLogs();
    setAuditLogs([]);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        authMode,
        auditLogs,
        setAuthMode,
        registerUser,
        loginUser,
        logoutUser,
        addLog,
        clearAllLogs
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
