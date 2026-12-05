import next from 'eslint-config-next/core-web-vitals'

const config = [
  { ignores: ['.next/**', 'out/**', 'build/**', 'src/vendor/**'] },
  ...next,
]

export default config
