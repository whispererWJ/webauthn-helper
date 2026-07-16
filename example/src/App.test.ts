import { describe, expect, it, vi, afterEach } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import App from './App.vue';

function setupWebAuthnSupported() {
  vi.stubGlobal('navigator', { credentials: { create: vi.fn(), get: vi.fn() } });
  vi.stubGlobal('PublicKeyCredential', function () {});
}

function setupWebAuthnUnsupported() {
  vi.stubGlobal('navigator', {});
  vi.stubGlobal('PublicKeyCredential', undefined);
}

describe('App.vue', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders unsupported banner when WebAuthn is unavailable', () => {
    setupWebAuthnUnsupported();
    const wrapper = mount(App);
    expect(wrapper.find('[data-testid="unsupported-banner"]').exists()).toBe(true);
  });

  it('does not render unsupported banner when WebAuthn is available', () => {
    setupWebAuthnSupported();
    const wrapper = mount(App);
    expect(wrapper.find('[data-testid="unsupported-banner"]').exists()).toBe(false);
  });

  it('shows validation message when registering with empty username', async () => {
    setupWebAuthnSupported();
    const wrapper = mount(App);
    await wrapper.find('[data-testid="register-button"]').trigger('click');
    await flushPromises();
    expect(wrapper.find('[data-testid="status-message"]').text()).toContain('请输入用户名');
  });

  it('calls register and displays success status', async () => {
    setupWebAuthnSupported();
    const credentialId = 'test-credential';
    vi.stubGlobal('navigator', {
      credentials: {
        create: vi.fn().mockResolvedValue({
          id: credentialId,
          rawId: new ArrayBuffer(8),
          type: 'public-key',
          getClientExtensionResults: () => ({}),
          response: {
            clientDataJSON: new ArrayBuffer(8),
            attestationObject: new ArrayBuffer(8),
            getTransports: () => [],
            getPublicKey: () => null,
            getPublicKeyAlgorithm: () => -7,
          },
        }),
        get: vi.fn(),
      },
    });

    const wrapper = mount(App);
    const input = wrapper.find('[data-testid="username-input"]');
    await input.setValue('alice');
    await wrapper.find('[data-testid="register-button"]').trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testid="status-message"]').text()).toContain(`注册成功：${credentialId}`);
  });

  it('displays error status when registration fails', async () => {
    setupWebAuthnSupported();
    vi.stubGlobal('navigator', {
      credentials: {
        create: vi.fn().mockRejectedValue(new DOMException('User cancelled', 'NotAllowedError')),
        get: vi.fn(),
      },
    });

    const wrapper = mount(App);
    await wrapper.find('[data-testid="username-input"]').setValue('alice');
    await wrapper.find('[data-testid="register-button"]').trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-testid="status-message"]').text()).toContain('注册失败');
  });
});
