// Next.js 16 removed `next lint` and legacy `.eslintrc.json` in favor of ESLint 9 flat config.
import next from 'eslint-config-next/core-web-vitals'

const config = [
  { ignores: ['.next/**', 'out/**', 'build/**', 'src/vendor/**'] },
  ...next,
]

export default config
