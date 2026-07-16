import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  const isLib = mode === 'lib';

  return {
    plugins: [
      vue(),
      isLib && dts({
        include: ['lib/**/*.ts'],
        outDir: 'dist',
      }),
    ],
    build: isLib
      ? {
          lib: {
            entry: resolve(__dirname, 'lib/index.ts'),
            name: 'WebAuthnHelper',
            fileName: (format) => `index.${format === 'es' ? 'js' : 'cjs'}`,
            formats: ['es', 'cjs'],
          },
          rollupOptions: {
            external: ['vue'],
            output: {
              globals: {
                vue: 'Vue',
              },
            },
          },
          outDir: 'dist',
          sourcemap: true,
        }
      : {
          outDir: 'dist-example',
          sourcemap: true,
        },
    resolve: {
      alias: {
        '@': resolve(__dirname, './example/src'),
        'webauthn-helper': resolve(__dirname, './lib/index.ts'),
      },
    },
    root: isLib ? undefined : resolve(__dirname, 'example'),
    server: {
      port: 5173,
      host: '127.0.0.1',
    },
  };
});
