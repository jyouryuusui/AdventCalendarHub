import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { readdir, readFile, unlink } from 'fs/promises'

const path = require('path')

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => ({
  base: '/AdventCalendarHub/',
  build: {
    outDir: '../docs',
  },
  plugins: [
    vue(),
    // https://github.com/vuetifyjs/vuetify-loader/tree/next/packages/vite-plugin
    vuetify({
      autoImport: true,
    }),
    {
      name: 'remove-old-submission-bundles',
      apply: 'build',
      async writeBundle({ dir }, bundle) {
        if (!dir) return
        // Pages also has hand-maintained pages, so preserve the rest of the output directory.
        const assets = path.join(dir, 'assets')
        for (const name of await readdir(assets)) {
          if (!/^index\.[0-9a-f]{8}\.js$/.test(name) || `assets/${name}` in bundle) continue
          const file = path.join(assets, name)
          const source = await readFile(file, 'utf8')
          if (source.includes('houdiniachubdb') && source.includes('myCollection')) await unlink(file)
        }
      },
    },
  ],
  define: {
    'process.env': {},
    __ENABLE_SUBMISSIONS__: command === 'serve' && mode === 'submissions',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  /* remove the need to specify .vue files https://vitejs.dev/config/#resolve-extensions
  resolve: {
    extensions: [
      '.js',
      '.json',
      '.jsx',
      '.mjs',
      '.ts',
      '.tsx',
      '.vue',
    ]
  },
  */
}))
