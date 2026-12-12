import { defineConfig } from 'tsup'
export default defineConfig({ noExternal: ['shared', 'zod'], clean: true })
