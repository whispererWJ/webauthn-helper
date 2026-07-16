<script setup lang="ts">
import { ref } from 'vue';
import { WebAuthnHelper, base64UrlToBuffer } from 'webauthn-helper';

const helper = new WebAuthnHelper({
  rp: { name: 'WebAuthn Helper Example', id: window.location.hostname },
});

const username = ref('');
const status = ref('');
const registeredId = ref('');
const isRegistering = ref(false);
const isAuthenticating = ref(false);

const isSupported = WebAuthnHelper.isSupported();

function generateChallenge(): ArrayBuffer {
  return crypto.getRandomValues(new Uint8Array(32)).buffer;
}

async function handleRegister() {
  if (!username.value.trim()) {
    status.value = '请输入用户名';
    return;
  }

  isRegistering.value = true;
  status.value = '正在请求注册...';

  try {
    const result = await helper.register({
      username: username.value,
      challenge: generateChallenge(),
    });

    registeredId.value = result.id;
    status.value = `注册成功：${result.id}`;
  } catch (error) {
    status.value = `注册失败：${(error as Error).message}`;
  } finally {
    isRegistering.value = false;
  }
}

async function handleAuthenticate() {
  isAuthenticating.value = true;
  status.value = '正在请求认证...';

  try {
    const result = await helper.authenticate({
      challenge: generateChallenge(),
      allowCredentials: registeredId.value
        ? [
            {
              id: base64UrlToBuffer(registeredId.value),
              type: 'public-key',
            } as PublicKeyCredentialDescriptor,
          ]
        : [],
    });

    status.value = `认证成功：${result.id}`;
  } catch (error) {
    status.value = `认证失败：${(error as Error).message}`;
  } finally {
    isAuthenticating.value = false;
  }
}
</script>

<template>
  <main class="min-h-screen flex items-center justify-center p-6">
    <section
      class="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 space-y-6"
      aria-label="WebAuthn 示例"
    >
      <h1 class="text-2xl font-bold text-center">WebAuthn Helper</h1>

      <div
        v-if="!isSupported"
        class="p-3 bg-red-50 text-red-700 rounded-lg text-sm"
        data-testid="unsupported-banner"
      >
        当前浏览器不支持 WebAuthn。
      </div>

      <div class="space-y-2">
        <label for="username" class="block text-sm font-medium text-gray-700">用户名</label>
        <input
          id="username"
          v-model="username"
          type="text"
          placeholder="输入用户名"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          data-testid="username-input"
        />
      </div>

      <div class="grid grid-cols-2 gap-4">
        <button
          type="button"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          :disabled="isRegistering || isAuthenticating"
          data-testid="register-button"
          @click="handleRegister"
        >
          {{ isRegistering ? '注册中...' : '注册' }}
        </button>

        <button
          type="button"
          class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          :disabled="isAuthenticating"
          data-testid="authenticate-button"
          @click="handleAuthenticate"
        >
          {{ isAuthenticating ? '认证中...' : '认证' }}
        </button>
      </div>

      <div
        v-if="status"
        class="p-3 bg-gray-100 rounded-lg text-sm break-words"
        data-testid="status-message"
      >
        {{ status }}
      </div>
    </section>
  </main>
</template>
