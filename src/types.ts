/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FidoUser {
  username: string;
  firstname: string;
  lastname: string;
  phone: string;
  credentialId: string;
  publicKey: string;
  signCount: number;
  createdAt: string;
}

export interface FidoSession {
  currentUser: FidoUser | null;
  isAuthenticated: boolean;
}

export type WebAuthnMode = 'hardware' | 'simulator';

export interface AuditLog {
  id: string;
  timestamp: string;
  username: string;
  action: 'register_attempt' | 'register_success' | 'register_fail' | 'login_attempt' | 'login_success' | 'login_fail' | 'logout';
  details: string;
  mode: WebAuthnMode;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}
