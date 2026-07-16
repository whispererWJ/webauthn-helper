# webauthn-helper

一个框架无关的 WebAuthn 辅助库，封装了 `navigator.credentials.create` 与 `navigator.credentials.get` 的调用流程，并将二进制响应序列化为 JSON 友好的结构，方便与后端交互。项目同时包含一个基于 Vue 3 的示例应用。

## 功能特性

- 🧩 **框架无关**：核心逻辑仅依赖浏览器原生 WebAuthn API，可在 Vue、React、Angular、Svelte 等任意框架中使用。
- 🔐 **注册与认证**：提供简洁的 API 完成 passkey 注册与认证。
- 🛠️ **错误映射**：将原生 `DOMException` 统一映射为带错误码的 [`WebAuthnError`](lib/types.ts:88)。
- 📦 **类型安全**：使用 TypeScript 编写，提供完整的类型定义。
- 🧪 **测试覆盖**：包含单元测试与基于 Puppeteer 的端到端测试。
- 💡 **Vue 3 示例**：附带可运行的示例应用，展示如何在实际项目中集成。

## 安装

```bash
npm install webauthn-helper
```

## 快速开始

### 1. 注册（Register）

```ts
import { WebAuthnHelper } from 'webauthn-helper';

const helper = new WebAuthnHelper({
  rp: { name: 'My App', id: window.location.hostname },
});

const result = await helper.register({
  username: 'user@example.com',
  challenge: new Uint8Array([/* 服务端返回的 challenge */]),
});

// 将 result 发送给服务端完成注册
console.log(result.id, result.response.clientDataJSON);
```

### 2. 认证（Authenticate）

```ts
const result = await helper.authenticate({
  challenge: new Uint8Array([/* 服务端返回的 challenge */]),
  allowCredentials: [
    { id: credentialId, type: 'public-key' },
  ],
});

// 将 result 发送给服务端完成认证
console.log(result.id, result.response.signature);
```

## API 文档

### `WebAuthnHelper`

#### [`constructor(options?: WebAuthnHelperOptions)`](lib/webauthn-helper.ts:24)

创建辅助类实例。

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `rp` | `PublicKeyCredentialRpEntity` | 依赖方（RP）信息 |
| `publicKey` | `PublicKeyCredentialCreationOptions` | 自定义注册时的 `publicKey` 选项 |
| `getPublicKey` | `PublicKeyCredentialRequestOptions` | 自定义认证时的 `publicKey` 选项 |
| `timeout` | `number` | 超时时间，默认 `60000` 毫秒 |
| `userVerification` | `UserVerificationRequirement` | 用户验证要求，默认 `preferred` |
| `authenticatorSelection` | `AuthenticatorSelectionCriteria` | 验证器选择偏好 |

#### [`static isSupported(): boolean`](lib/webauthn-helper.ts:29)

判断当前环境是否支持 WebAuthn。

#### [`register(options: RegistrationOptions): Promise<RegistrationResult>`](lib/webauthn-helper.ts:36)

执行注册流程。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `username` | `string` | 用户名（必填） |
| `challenge` | `BufferSource` | 服务端返回的 challenge（必填） |
| `displayName` | `string` | 显示名称，缺省使用 `username` |
| `userId` | `BufferSource` | 用户唯一标识，缺省自动生成 |
| `excludeCredentials` | `PublicKeyCredentialDescriptor[]` | 排除的凭据列表 |

#### [`authenticate(options: AuthenticationOptions): Promise<AuthenticationResult>`](lib/webauthn-helper.ts:105)

执行认证流程。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `challenge` | `BufferSource` | 服务端返回的 challenge（必填） |
| `allowCredentials` | `PublicKeyCredentialDescriptor[]` | 允许的凭据列表 |

### 工具函数

| 函数 | 说明 |
| --- | --- |
| [`base64UrlToBuffer(value: string): ArrayBuffer`](lib/utils.ts:6) | 将 base64url 字符串解码为 `ArrayBuffer` |
| [`bufferToBase64Url(buffer: ArrayBuffer): string`](lib/utils.ts:21) | 将 `ArrayBuffer` 编码为 base64url 字符串 |
| [`isWebAuthnSupported(): boolean`](lib/utils.ts:33) | 检测当前环境是否支持 WebAuthn |

### 错误码

[`WebAuthnErrorCode`](lib/types.ts:77) 枚举定义了以下错误码：

- `NotSupported`：当前环境不支持 WebAuthn
- `Cancelled`：用户取消操作
- `InvalidState`：无效状态（如凭据已存在）
- `Constraint`：约束错误
- `NotAllowed`：不被允许（如用户未授权）
- `Security`：安全错误
- `Unknown`：未知错误

## 开发

```bash
# 安装依赖
npm install

# 启动示例应用
npm run dev

# 构建库
npm run build:lib

# 运行单元测试
npm run test

# 运行单元测试 UI
npm run test:ui

# 运行端到端测试
npm run test:e2e

# 构建示例应用
npm run build

# 预览示例应用
npm run preview
```

## 项目结构

```
webauthn-helper/
├── lib/                    # 库源码
│   ├── index.ts            # 入口文件
│   ├── webauthn-helper.ts  # WebAuthnHelper 核心类
│   ├── types.ts            # 类型定义
│   ├── utils.ts            # 工具函数
│   └── *.test.ts           # 单元测试
├── example/                # Vue 3 示例应用
│   ├── src/
│   │   ├── App.vue
│   │   ├── main.ts
│   │   └── style.css
│   └── index.html
├── e2e/                    # 端到端测试
├── package.json
├── vite.config.ts
├── vitest.config.ts
├── tsconfig.json
└── README.md
```

## 浏览器兼容性

本库依赖浏览器的 WebAuthn API，支持以下环境：

- Chrome 67+
- Edge 79+
- Firefox 60+
- Safari 13+（部分功能可能需要更高版本）

> WebAuthn 操作需要在安全上下文（HTTPS 或 `localhost`）中执行。

## 许可证

[ISC](LICENSE)
