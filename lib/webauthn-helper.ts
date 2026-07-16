import {
  AuthenticationOptions,
  AuthenticationResult,
  RegistrationOptions,
  RegistrationResult,
  WebAuthnError,
  WebAuthnErrorCode,
  WebAuthnHelperOptions,
} from './types';
import {
  assertWebAuthnSupported,
  bufferToBase64Url,
  isWebAuthnSupported,
  mapToWebAuthnError,
} from './utils';

/**
 * 框架无关的 WebAuthn 辅助类。
 *
 * 封装了 `navigator.credentials.create` 与 `navigator.credentials.get` 的调用流程，
 * 将二进制响应序列化为 JSON 友好的结构，方便与后端交互。
 */
export class WebAuthnHelper {
  constructor(private readonly options: WebAuthnHelperOptions = {}) {}

  /**
   * 判断当前环境是否支持 WebAuthn。
   */
  static isSupported(): boolean {
    return isWebAuthnSupported();
  }

  /**
   * 执行注册（create）。
   */
  async register(options: RegistrationOptions): Promise<RegistrationResult> {
    assertWebAuthnSupported();

    const publicKey: PublicKeyCredentialCreationOptions = {
      ...this.options.publicKey,
      challenge: options.challenge,
      rp: this.options.rp ?? { name: window.location.hostname, id: window.location.hostname },
      user: {
        id:
          options.userId ??
          crypto.getRandomValues(new Uint8Array(16)),
        name: options.username,
        displayName: options.displayName ?? options.username,
      },
      pubKeyCredParams: this.options.publicKey?.pubKeyCredParams ?? [
        { type: 'public-key', alg: -7 },
        { type: 'public-key', alg: -257 },
      ],
      timeout: this.options.timeout ?? 60000,
      excludeCredentials: options.excludeCredentials ?? [],
      authenticatorSelection: this.options.authenticatorSelection ?? {
        userVerification: this.options.userVerification ?? 'preferred',
        residentKey: 'preferred',
      },
      attestation: this.options.publicKey?.attestation ?? 'none',
    };

    try {
      const credential = (await navigator.credentials.create({ publicKey })) as PublicKeyCredential;

      if (!credential) {
        throw new WebAuthnError('No credential returned.', WebAuthnErrorCode.Unknown);
      }

      const response = credential.response as AuthenticatorAttestationResponse;
      const extResponse = response as AuthenticatorAttestationResponse & {
        authenticatorData?: ArrayBuffer;
        getAuthenticatorData(): ArrayBuffer;
        getTransports(): string[];
        getPublicKey(): ArrayBuffer | null;
        getPublicKeyAlgorithm(): number;
      };

      return {
        id: credential.id,
        rawId: credential.rawId,
        type: 'public-key',
        clientExtensionResults: credential.getClientExtensionResults(),
        response: {
          clientDataJSON: bufferToBase64Url(response.clientDataJSON),
          attestationObject: bufferToBase64Url(response.attestationObject),
          authenticatorData: extResponse.authenticatorData
            ? bufferToBase64Url(extResponse.authenticatorData)
            : undefined,
          transports: extResponse.getTransports() as AuthenticatorTransport[],
          publicKey: extResponse.getPublicKey()
            ? bufferToBase64Url(extResponse.getPublicKey()!)
            : undefined,
          publicKeyAlgorithm: extResponse.getPublicKeyAlgorithm(),
        },
      };
    } catch (error) {
      throw mapToWebAuthnError(error);
    }
  }

  /**
   * 执行认证（get）。
   */
  async authenticate(options: AuthenticationOptions): Promise<AuthenticationResult> {
    assertWebAuthnSupported();

    const publicKey: PublicKeyCredentialRequestOptions = {
      ...this.options.getPublicKey,
      challenge: options.challenge,
      rpId: this.options.rp?.id ?? window.location.hostname,
      allowCredentials: options.allowCredentials ?? [],
      timeout: this.options.timeout ?? 60000,
      userVerification: this.options.userVerification ?? 'preferred',
    };

    try {
      const credential = (await navigator.credentials.get({ publicKey })) as PublicKeyCredential;

      if (!credential) {
        throw new WebAuthnError('No credential returned.', WebAuthnErrorCode.Unknown);
      }

      const response = credential.response as AuthenticatorAssertionResponse;

      return {
        id: credential.id,
        rawId: credential.rawId,
        type: 'public-key',
        clientExtensionResults: credential.getClientExtensionResults(),
        response: {
          clientDataJSON: bufferToBase64Url(response.clientDataJSON),
          authenticatorData: bufferToBase64Url(response.authenticatorData),
          signature: bufferToBase64Url(response.signature),
          userHandle: response.userHandle
            ? bufferToBase64Url(response.userHandle)
            : undefined,
        },
      };
    } catch (error) {
      throw mapToWebAuthnError(error);
    }
  }
}

export { WebAuthnErrorCode } from './types';
