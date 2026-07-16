/**
 * 公共凭据创建/请求选项扩展，允许传入自定义 publicKey。
 */
export interface WebAuthnHelperOptions {
  /** 自定义 navigator.credentials.create 的 publicKey 选项 */
  publicKey?: Omit<PublicKeyCredentialCreationOptions, 'challenge' | 'user'> & {
    challenge?: BufferSource;
    user?: PublicKeyCredentialUserEntity;
  };
  /** 自定义 navigator.credentials.get 的 publicKey 选项 */
  getPublicKey?: Omit<PublicKeyCredentialRequestOptions, 'challenge'> & {
    challenge?: BufferSource;
  };
  /** 注册时是否要求用户验证 (userVerification) */
  userVerification?: UserVerificationRequirement;
  /** 验证器选择偏好 */
  authenticatorSelection?: AuthenticatorSelectionCriteria;
  /** 依赖方 (RP) 信息 */
  rp?: PublicKeyCredentialRpEntity;
  /** 超时时间（毫秒） */
  timeout?: number;
}

/** 注册入参 */
export interface RegistrationOptions {
  /** 用户名 */
  username: string;
  /** 用户显示名称，缺省使用 username */
  displayName?: string;
  /** 用户唯一标识，缺省自动生成 */
  userId?: BufferSource;
  /** 服务端返回的 challenge */
  challenge: BufferSource;
  /** 排除的凭据列表（例如防止重复注册） */
  excludeCredentials?: PublicKeyCredentialDescriptor[];
}

/** 认证入参 */
export interface AuthenticationOptions {
  /** 服务端返回的 challenge */
  challenge: BufferSource;
  /** 允许的凭据列表 */
  allowCredentials?: PublicKeyCredentialDescriptor[];
}

/** 注册结果，采用 WebAuthn L3 JSON 序列化响应 */
export interface RegistrationResult {
  id: string;
  rawId: ArrayBuffer;
  response: {
    clientDataJSON: string;
    attestationObject: string;
    authenticatorData?: string;
    transports?: AuthenticatorTransport[];
    publicKey?: string;
    publicKeyAlgorithm?: number;
  };
  type: 'public-key';
  clientExtensionResults: AuthenticationExtensionsClientOutputs;
}

/** 认证结果，采用 WebAuthn L3 JSON 序列化响应 */
export interface AuthenticationResult {
  id: string;
  rawId: ArrayBuffer;
  response: {
    clientDataJSON: string;
    authenticatorData: string;
    signature: string;
    userHandle?: string;
  };
  type: 'public-key';
  clientExtensionResults: AuthenticationExtensionsClientOutputs;
}

/** 错误码 */
export enum WebAuthnErrorCode {
  NotSupported = 'NotSupported',
  Cancelled = 'Cancelled',
  InvalidState = 'InvalidState',
  Constraint = 'Constraint',
  NotAllowed = 'NotAllowed',
  Security = 'Security',
  Unknown = 'Unknown',
}

/** WebAuthn 辅助类错误 */
export class WebAuthnError extends Error {
  constructor(
    message: string,
    public readonly code: WebAuthnErrorCode,
    public readonly cause?: unknown
  ) {
    super(message);
    this.name = 'WebAuthnError';
  }
}
