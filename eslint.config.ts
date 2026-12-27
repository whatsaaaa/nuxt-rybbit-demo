import whatsaaaa from '@whatsaaaa/eslint-config'

export default whatsaaaa(
  { vue: true, ignores: ['**/.nuxt/**', '**/.output/**'] },
  // Nuxt names a page's route from its file, so the names index and about are fine
  { files: ['app/pages/**/*.vue'], rules: { 'vue/multi-word-component-names': 'off' } },
)
