import { describe, expect, it, vi, afterEach } from 'vitest';
import { WebAuthnHelper } from './webauthn-helper';
import { WebAuthnError, WebAuthnErrorCode } from './types';
import { bufferToBase64Url } from './utils';

function createFakeCredential(createResponse: unknown, id = 'credential-id'): PublicKeyCredential {
  return {
    id,
    rawId: new ArrayBuffer(8),
    type: 'public-key',
    getClientExtensionResults: () => ({}),
    response: createResponse,
    authenticatorAttachment: null,
  } as unknown as PublicKeyCredential;
}

function setupCreateSuccess(response: unknown, id = 'credential-id') {
  const credential = createFakeCredential(response, id);
  vi.stubGlobal('navigator', {
    credentials: {
      create: vi.fn().mockResolvedValue(credential),
      get: vi.fn(),
    },
  });
  vi.stubGlobal('PublicKeyCredential', function () {});
  return credential;
}

function setupCreateError(error: unknown) {
  vi.stubGlobal('navigator', {
    credentials: {
      create: vi.fn().mockRejectedValue(error),
      get: vi.fn(),
    },
  });
  vi.stubGlobal('PublicKeyCredential', function () {});
}

function setupGetSuccess(response: unknown, id = 'credential-id') {
  const credential = createFakeCredential(response, id);
  vi.stubGlobal('navigator', {
    credentials: {
      create: vi.fn(),
      get: vi.fn().mockResolvedValue(credential),
    },
  });
  vi.stubGlobal('PublicKeyCredential', function () {});
  return credential;
}

function setupGetError(error: unknown) {
  vi.stubGlobal('navigator', {
    credentials: {
      create: vi.fn(),
      get: vi.fn().mockRejectedValue(error),
    },
  });
  vi.stubGlobal('PublicKeyCredential', function () {});
}

describe('WebAuthnHelper', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('static isSupported', () => {
    it('returns false when APIs are missing', () => {
      expect(WebAuthnHelper.isSupported()).toBe(false);
    });

    it('returns true when APIs are present', () => {
      vi.stubGlobal('navigator', { credentials: {} });
      vi.stubGlobal('PublicKeyCredential', function () {});
      expect(WebAuthnHelper.isSupported()).toBe(true);
      vi.unstubAllGlobals();
    });
  });

  describe('register', () => {
    it('throws NotSupported when WebAuthn is unavailable', async () => {
      const helper = new WebAuthnHelper();
      await expect(
        helper.register({ username: 'alice', challenge: new ArrayBuffer(8) })
      ).rejects.toThrow(WebAuthnError);

      try {
        await helper.register({ username: 'alice', challenge: new ArrayBuffer(8) });
      } catch (error) {
        expect((error as WebAuthnError).code).toBe(WebAuthnErrorCode.NotSupported);
      }
    });

    it('returns serialized registration result', async () => {
      const challenge = new Uint8Array([1, 2, 3]).buffer;
      const clientDataJSON = new Uint8Array([4, 5, 6]).buffer;
      const attestationObject = new Uint8Array([7, 8, 9]).buffer;
      const authenticatorData = new Uint8Array([10, 11, 12]).buffer;

      setupCreateSuccess({
        clientDataJSON,
        attestationObject,
        authenticatorData,
        getTransports: () => ['usb', 'nfc'],
        getPublicKey: () => new ArrayBuffer(16),
        getPublicKeyAlgorithm: () => -7,
      });

      const helper = new WebAuthnHelper({
        rp: { name: 'Test RP', id: 'test.local' },
      });

      const result = await helper.register({ username: 'alice', challenge });

      expect(result.id).toBe('credential-id');
      expect(result.type).toBe('public-key');
      expect(result.response.clientDataJSON).toBe(bufferToBase64Url(clientDataJSON));
      expect(result.response.attestationObject).toBe(bufferToBase64Url(attestationObject));
      expect(result.response.authenticatorData).toBe(bufferToBase64Url(authenticatorData));
      expect(result.response.transports).toEqual(['usb', 'nfc']);
      expect(result.response.publicKeyAlgorithm).toBe(-7);
      expect(result.response.publicKey).toBe(bufferToBase64Url(new ArrayBuffer(16)));
    });

    it('maps DOMException to WebAuthnError', async () => {
      setupCreateError(new DOMException('User cancelled', 'NotAllowedError'));

      const helper = new WebAuthnHelper();
      await expect(
        helper.register({ username: 'alice', challenge: new ArrayBuffer(8) })
      ).rejects.toMatchObject({ code: WebAuthnErrorCode.NotAllowed });
    });

    it('throws Unknown when no credential is returned', async () => {
      vi.stubGlobal('navigator', {
        credentials: {
          create: vi.fn().mockResolvedValue(null),
          get: vi.fn(),
        },
      });
      vi.stubGlobal('PublicKeyCredential', function () {});

      const helper = new WebAuthnHelper();
      await expect(
        helper.register({ username: 'alice', challenge: new ArrayBuffer(8) })
      ).rejects.toMatchObject({ code: WebAuthnErrorCode.Unknown });
    });
  });

  describe('authenticate', () => {
    it('throws NotSupported when WebAuthn is unavailable', async () => {
      const helper = new WebAuthnHelper();
      await expect(helper.authenticate({ challenge: new ArrayBuffer(8) })).rejects.toMatchObject({
        code: WebAuthnErrorCode.NotSupported,
      });
    });

    it('returns serialized authentication result', async () => {
      const challenge = new Uint8Array([1, 2, 3]).buffer;
      const clientDataJSON = new Uint8Array([4, 5, 6]).buffer;
      const authenticatorData = new Uint8Array([7, 8, 9]).buffer;
      const signature = new Uint8Array([10, 11, 12]).buffer;
      const userHandle = new Uint8Array([13, 14, 15]).buffer;

      setupGetSuccess({
        clientDataJSON,
        authenticatorData,
        signature,
        userHandle,
      });

      const helper = new WebAuthnHelper({ rp: { name: 'Test RP', id: 'test.local' } });
      const result = await helper.authenticate({ challenge });

      expect(result.id).toBe('credential-id');
      expect(result.type).toBe('public-key');
      expect(result.response.clientDataJSON).toBe(bufferToBase64Url(clientDataJSON));
      expect(result.response.authenticatorData).toBe(bufferToBase64Url(authenticatorData));
      expect(result.response.signature).toBe(bufferToBase64Url(signature));
      expect(result.response.userHandle).toBe(bufferToBase64Url(userHandle));
    });

    it('maps DOMException to WebAuthnError', async () => {
      setupGetError(new DOMException('Aborted', 'AbortError'));

      const helper = new WebAuthnHelper();
      await expect(helper.authenticate({ challenge: new ArrayBuffer(8) })).rejects.toMatchObject({
        code: WebAuthnErrorCode.Cancelled,
      });
    });

    it('throws Unknown when no credential is returned', async () => {
      vi.stubGlobal('navigator', {
        credentials: {
          create: vi.fn(),
          get: vi.fn().mockResolvedValue(null),
        },
      });
      vi.stubGlobal('PublicKeyCredential', function () {});

      const helper = new WebAuthnHelper();
      await expect(helper.authenticate({ challenge: new ArrayBuffer(8) })).rejects.toMatchObject({
        code: WebAuthnErrorCode.Unknown,
      });
    });
  });
});
