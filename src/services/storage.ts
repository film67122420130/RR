/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FidoUser, AuditLog, WebAuthnMode } from '../types';

const KEYS = {
  USERS: 'users',
  SESSION: 'fido_current_session',
  AUDIT_LOGS: 'fido_audit_logs',
  MODE: 'fido_auth_mode'
};

export const StorageService = {
  // --- USERS ---
  getUsers(): FidoUser[] {
    try {
      const data = localStorage.getItem(KEYS.USERS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error parsing users from LocalStorage:', e);
      return [];
    }
  },

  saveUser(user: FidoUser): void {
    const users = this.getUsers();
    // Filter out previous entry if replacing
    const updated = users.filter(u => u.username.toLowerCase() !== user.username.toLowerCase());
    updated.push(user);
    localStorage.setItem(KEYS.USERS, JSON.stringify(updated));
  },

  findUser(username: string): FidoUser | null {
    const users = this.getUsers();
    return users.find(u => u.username.toLowerCase() === username.toLowerCase()) || null;
  },

  updateUserSignCount(username: string, newSignCount: number): void {
    const users = this.getUsers();
    const updated = users.map(u => {
      if (u.username.toLowerCase() === username.toLowerCase()) {
        return { ...u, signCount: newSignCount };
      }
      return u;
    });
    localStorage.setItem(KEYS.USERS, JSON.stringify(updated));
  },

  // --- SESSION ---
  getSession(): FidoUser | null {
    try {
      const data = localStorage.getItem(KEYS.SESSION);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Error parsing session from LocalStorage:', e);
      return null;
    }
  },

  setSession(user: FidoUser | null): void {
    if (user) {
      localStorage.setItem(KEYS.SESSION, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.SESSION);
    }
  },

  // --- MODE: HARDWARE OR SIMULATOR ---
  getAuthMode(): WebAuthnMode {
    const mode = localStorage.getItem(KEYS.MODE) as WebAuthnMode;
    return (mode === 'hardware' || mode === 'simulator') ? mode : 'simulator';
  },

  setAuthMode(mode: WebAuthnMode): void {
    localStorage.setItem(KEYS.MODE, mode);
  },

  // --- AUDIT LOGS ---
  getLogs(): AuditLog[] {
    try {
      const data = localStorage.getItem(KEYS.AUDIT_LOGS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error parsing audit logs from LocalStorage:', e);
      return [];
    }
  },

  addLog(username: string, action: AuditLog['action'], details: string): void {
    const logs = this.getLogs();
    const newLog: AuditLog = {
      id: Math.random().toString(36).substring(2, 11),
      timestamp: new Date().toISOString(),
      username,
      action,
      details,
      mode: this.getAuthMode()
    };
    logs.unshift(newLog); // Put latest logs first
    // Keep max 100 logs
    localStorage.setItem(KEYS.AUDIT_LOGS, JSON.stringify(logs.slice(0, 100)));
  },

  clearLogs(): void {
    localStorage.setItem(KEYS.AUDIT_LOGS, '[]');
  },

  // --- CLEAR ALL FOR DEV RESET ---
  resetAll(): void {
    localStorage.removeItem(KEYS.USERS);
    localStorage.removeItem(KEYS.SESSION);
    localStorage.removeItem(KEYS.AUDIT_LOGS);
  }
};
