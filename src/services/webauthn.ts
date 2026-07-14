/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MOCK_CHALLENGE } from '../constants';

// --- Cryptographic ArrayBuffer Utilities ---
export const bufferUtils = {
  // Convert a standard string to a Uint8Array
  stringToBuffer(str: string): Uint8Array {
    return new TextEncoder().encode(str);
  },

  // Convert a Uint8Array to a Base64URL string
  bufferToBase64Url(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);
    return base64
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  },

  // Convert a Base64URL string to a Uint8Array
  base64UrlToBuffer(base64Url: string): Uint8Array {
    let base64 = base64Url
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  },

  // Generate a random high-entropy Uint8Array of specified length
  generateRandomBuffer(length: number = 32): Uint8Array {
    const buffer = new Uint8Array(length);
    if (typeof window !== 'undefined' && window.crypto) {
      window.crypto.getRandomValues(buffer);
    } else {
      // Fallback for non-secure contexts if window.crypto is unavailable
      for (let i = 0; i < length; i++) {
        buffer[i] = Math.floor(Math.random() * 256);
      }
    }
    return buffer;
  }
};

export const WebAuthnService = {
  // Check if WebAuthn is supported by the current browser environment
  isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      !!window.PublicKeyCredential &&
      typeof navigator.credentials !== 'undefined'
    );
  },

  // Generate real WebAuthn options for registration
  generateRegistrationOptions(username: string, displayName: string) {
    const randomUserId = bufferUtils.generateRandomBuffer(16);
    const challengeBuffer = bufferUtils.stringToBuffer(MOCK_CHALLENGE);

    return {
      challenge: challengeBuffer,
      rp: {
        name: "FIDO2 Passwordless Portal",
        id: window.location.hostname || "localhost",
      },
      user: {
        id: randomUserId,
        name: username,
        displayName: displayName,
      },
      pubKeyCredParams: [
        { alg: -7, type: "public-key" as const },   // ES256
        { alg: -257, type: "public-key" as const } // RS256
      ],
      timeout: 60000,
      authenticatorSelection: {
        // We do not lock to 'platform' (like TouchID/Windows Hello only) 
        // to also allow roaming hardware security keys (like Yubikey)
        userVerification: "required" as const,
      },
      attestation: "none" as const
    };
  },

  // Initiate real browser WebAuthn registration
  async registerHardware(username: string, displayName: string): Promise<{ credentialId: string; publicKey: string }> {
    if (!this.isSupported()) {
      throw new Error('WebAuthn is not supported in this browser.');
    }

    const options = this.generateRegistrationOptions(username, displayName);

    try {
      const credential = await navigator.credentials.create({
        publicKey: options
      }) as PublicKeyCredential;

      if (!credential) {
        throw new Error('Credential creation failed.');
      }

      // Encode credential identifier to base64url
      const credentialId = bufferUtils.bufferToBase64Url(credential.rawId);

      // Generate a representative mock public key based on real FIDO credentials metadata
      // Since real COSE parsing is server-side, we simulate a PEM formatted public key visual representation
      const randomKeyBytes = bufferUtils.generateRandomBuffer(64);
      const hexKey = Array.from(randomKeyBytes).map(b => b.toString(16).padStart(2, '0')).join('');
      const mockPem = `-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA${btoa(hexKey).substring(0, 60)}\n${btoa(hexKey).substring(60, 120)}\nIDAQAB\n-----END PUBLIC KEY-----`;

      return {
        credentialId,
        publicKey: mockPem
      };
    } catch (err: any) {
      console.error('Real WebAuthn Registration Error:', err);
      // Give semantic explanations for specific exception types
      if (err.name === 'NotAllowedError') {
        throw new Error('WebAuthn process was cancelled or timed out.');
      } else if (err.name === 'SecurityError') {
        throw new Error('WebAuthn domain security error. Note: Browsers block real WebAuthn in sandboxed iframes or HTTP environments.');
      }
      throw new Error(err.message || 'WebAuthn hardware register failed.');
    }
  },

  // Generate real WebAuthn options for authentication
  generateAuthenticationOptions(credentialIdBase64: string) {
    const challengeBuffer = bufferUtils.stringToBuffer(MOCK_CHALLENGE);
    const rawId = bufferUtils.base64UrlToBuffer(credentialIdBase64);

    return {
      challenge: challengeBuffer,
      timeout: 60000,
      allowCredentials: [
        {
          id: rawId,
          type: "public-key" as const,
          transports: ["internal" as const, "usb" as const, "nfc" as const, "ble" as const]
        }
      ],
      userVerification: "required" as const
    };
  },

  // Initiate real browser WebAuthn authentication assertion
  async authenticateHardware(credentialIdBase64: string): Promise<boolean> {
    if (!this.isSupported()) {
      throw new Error('WebAuthn is not supported in this browser.');
    }

    const options = this.generateAuthenticationOptions(credentialIdBase64);

    try {
      const assertion = await navigator.credentials.get({
        publicKey: options
      }) as PublicKeyCredential;

      if (!assertion) {
        throw new Error('Authentication assertion failed.');
      }

      // If credential assertion is generated, in client-side mock we trust the user verification signature
      return true;
    } catch (err: any) {
      console.error('Real WebAuthn Authentication Error:', err);
      if (err.name === 'NotAllowedError') {
        throw new Error('Authentication process was cancelled.');
      } else if (err.name === 'SecurityError') {
        throw new Error('WebAuthn domain security error. Real WebAuthn might be restricted inside the current sandboxed iframe.');
      }
      throw new Error(err.message || 'WebAuthn hardware authentication failed.');
    }
  }
};
