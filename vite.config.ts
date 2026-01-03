import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3001,
        host: '0.0.0.0',
        strictPort: true,
        proxy: {
          '/api/minimax-image': {
            target: 'https://api.minimax.io/v1/image_generation',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api\/minimax-image/, ''),
            headers: {
              'Authorization': `Bearer ${env.VITE_MINIMAX_API_KEY.replace(/'/g, "")}`,
              'GroupId': env.VITE_MINIMAX_GROUP_ID.replace(/'/g, ""),
            }
          },
          '/api/minimax-video': {
            target: 'https://api.minimax.io/v1',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api\/minimax-video/, ''),
            headers: {
              'Authorization': `Bearer ${env.VITE_MINIMAX_API_KEY.replace(/'/g, "")}`,
            }
          },
          '/api/openrouter': {
            target: 'https://openrouter.ai/api/v1',
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api\/openrouter/, ''),
            headers: {
              'Authorization': `Bearer ${env.VITE_OPENROUTER_API_KEY.replace(/'/g, "")}`,
              'HTTP-Referer': 'http://localhost:3001',
              'X-Title': 'Draw-A-Girl AI Companion',
            }
          }
        }
      },
      plugins: [react()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
