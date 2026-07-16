import { describe, expect, it, vi } from 'vitest';
import {
  assertWebAuthnSupported,
  base64UrlToBuffer,
  bufferToBase64Url,
  isWebAuthnSupported,
  mapToWebAuthnError,
} from './utils';
import { WebAuthnError, WebAuthnErrorCode } from './types';

describe('utils', () => {
  describe('bufferToBase64Url / base64UrlToBuffer', () => {
    it('should round-trip a buffer', () => {
      const input = new Uint8Array([0, 1, 2, 255, 254, 253]).buffer;
      const encoded = bufferToBase64Url(input);
      const decoded = base64UrlToBuffer(encoded);

      expect(new Uint8Array(decoded)).toEqual(new Uint8Array(input));
    });

    it('should produce base64url without padding', () => {
      const encoded = bufferToBase64Url(new Uint8Array([0, 1, 2]).buffer);
      expect(encoded).not.toContain('=');
      expect(encoded).not.toContain('+');
      expect(encoded).not.toContain('/');
    });
  });

  describe('isWebAuthnSupported', () => {
    it('should return false when window/navigator/credentials is missing', () => {
      expect(isWebAuthnSupported()).toBe(false);
    });

    it('should return true when all required APIs exist', () => {
      const credentials = {} as CredentialsContainer;
      const nav = { credentials } as unknown as Navigator;
      vi.stubGlobal('navigator', nav);
      vi.stubGlobal('PublicKeyCredential', function () {});

      expect(isWebAuthnSupported()).toBe(true);

      vi.unstubAllGlobals();
    });
  });

  describe('assertWebAuthnSupported', () => {
    it('should throw NotSupported when APIs are missing', () => {
      expect(() => assertWebAuthnSupported()).toThrow(WebAuthnError);
      expect(() => assertWebAuthnSupported()).toThrow('WebAuthn is not supported');

      try {
        assertWebAuthnSupported();
      } catch (error) {
        expect((error as WebAuthnError).code).toBe(WebAuthnErrorCode.NotSupported);
      }
    });
  });

  describe('mapToWebAuthnError', () => {
    it('should return the same WebAuthnError', () => {
      const original = new WebAuthnError('original', WebAuthnErrorCode.Cancelled);
      expect(mapToWebAuthnError(original)).toBe(original);
    });

    it('should map DOMException NotAllowedError', () => {
      const error = new DOMException('User cancelled', 'NotAllowedError');
      const mapped = mapToWebAuthnError(error);
      expect(mapped).toBeInstanceOf(WebAuthnError);
      expect(mapped.code).toBe(WebAuthnErrorCode.NotAllowed);
    });

    it('should map DOMException AbortError', () => {
      const error = new DOMException('Aborted', 'AbortError');
      const mapped = mapToWebAuthnError(error);
      expect(mapped.code).toBe(WebAuthnErrorCode.Cancelled);
    });

    it('should map DOMException InvalidStateError', () => {
      const error = new DOMException('', 'InvalidStateError');
      const mapped = mapToWebAuthnError(error);
      expect(mapped.code).toBe(WebAuthnErrorCode.InvalidState);
    });

    it('should map DOMException ConstraintError', () => {
      const error = new DOMException('Constraint', 'ConstraintError');
      const mapped = mapToWebAuthnError(error);
      expect(mapped.code).toBe(WebAuthnErrorCode.Constraint);
    });

    it('should map DOMException SecurityError', () => {
      const error = new DOMException('Security', 'SecurityError');
      const mapped = mapToWebAuthnError(error);
      expect(mapped.code).toBe(WebAuthnErrorCode.Security);
    });

    it('should map unknown errors to Unknown', () => {
      const mapped = mapToWebAuthnError('boom');
      expect(mapped.code).toBe(WebAuthnErrorCode.Unknown);
    });
  });
});
