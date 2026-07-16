import { WebAuthnError, WebAuthnErrorCode } from './types';

/**
 * 将 base64url 字符串解码为 ArrayBuffer。
 */
export function base64UrlToBuffer(value: string): ArrayBuffer {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padding = base64.length % 4;
  const paddedBase64 = padding ? base64 + '='.repeat(4 - padding) : base64;
  const binary = atob(paddedBase64);
  const buffer = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    buffer[i] = binary.charCodeAt(i);
  }
  return buffer.buffer;
}

/**
 * 将 ArrayBuffer 编码为 base64url 字符串。
 */
export function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * 检测当前环境是否支持 WebAuthn。
 */
export function isWebAuthnSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.navigator !== 'undefined' &&
    typeof navigator.credentials !== 'undefined' &&
    typeof PublicKeyCredential !== 'undefined'
  );
}

/**
 * 断言当前环境支持 WebAuthn，否则抛出错误。
 */
export function assertWebAuthnSupported(): void {
  if (!isWebAuthnSupported()) {
    throw new WebAuthnError(
      'WebAuthn is not supported in this environment.',
      WebAuthnErrorCode.NotSupported
    );
  }
}

/**
 * 将 DOMException 或 Error 映射为 WebAuthnError。
 */
export function mapToWebAuthnError(error: unknown): WebAuthnError {
  if (error instanceof WebAuthnError) {
    return error;
  }

  const message = error instanceof Error ? error.message : 'Unknown WebAuthn error';
  const name = error instanceof DOMException ? error.name : error instanceof Error ? error.name : '';

  switch (name) {
    case 'NotAllowedError':
      return new WebAuthnError(message, WebAuthnErrorCode.NotAllowed, error);
    case 'AbortError':
      return new WebAuthnError(message, WebAuthnErrorCode.Cancelled, error);
    case 'InvalidStateError':
      return new WebAuthnError(
        message || 'An invalid state error occurred during WebAuthn operation.',
        WebAuthnErrorCode.InvalidState,
        error
      );
    case 'ConstraintError':
      return new WebAuthnError(message, WebAuthnErrorCode.Constraint, error);
    case 'SecurityError':
      return new WebAuthnError(message, WebAuthnErrorCode.Security, error);
    default:
      return new WebAuthnError(message, WebAuthnErrorCode.Unknown, error);
  }
}
