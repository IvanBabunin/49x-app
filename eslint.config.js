// Layer rules: who may import from whom.
// If ESLint complains about an import, it is a structure violation, not a linter bug.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const COMMON = [
  {
    group: ['@react-navigation/*'],
    message:
      'Since SDK 56, import navigation from expo-router entry points (e.g. expo-router/react-navigation).',
  },
  {
    group: ['@expo/vector-icons', '@expo/vector-icons/*'],
    message: 'Use @react-native-vector-icons/*.',
  },
  {
    group: ['../*', '../../*', '../../../*'],
    message: 'Import across folders via the @/… alias',
  },
];

const deny = (...layers) => [
  'error',
  {
    patterns: [
      ...COMMON,
      ...layers.map((layer) => ({
        group: [`@/${layer}`, `@/${layer}/*`],
        message: `This layer may not import from ${layer}/ (see CLAUDE.md → Layers).`,
      })),
    ],
  },
];

const UI_AND_ABOVE = ['app', 'components', 'hooks', 'providers'];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', 'navigation/*', 'scripts/*', '.expo/*'],
  },
  { rules: { 'no-restricted-imports': deny() } },
  { files: ['providers/**'], rules: { 'no-restricted-imports': deny('app') } },
  {
    files: ['components/shared/**'],
    rules: {
      'no-restricted-imports': deny(
        'app',
        'components/screens',
        'hooks/api',
        'api',
        'store',
        'providers',
      ),
    },
  },
  {
    files: ['components/screens/**'],
    rules: { 'no-restricted-imports': deny('app', 'api', 'providers') },
  },
  {
    files: ['hooks/**'],
    rules: { 'no-restricted-imports': deny('app', 'components', 'providers') },
  },
  { files: ['api/**'], rules: { 'no-restricted-imports': deny(...UI_AND_ABOVE, 'store') } },
  { files: ['store/**'], rules: { 'no-restricted-imports': deny(...UI_AND_ABOVE, 'api') } },
  {
    files: ['types/**'],
    rules: { 'no-restricted-imports': deny(...UI_AND_ABOVE, 'api', 'store', 'theme', 'i18n') },
  },
  {
    files: ['theme/**'],
    rules: { 'no-restricted-imports': deny(...UI_AND_ABOVE, 'api', 'store', 'i18n', 'helpers') },
  },
  {
    files: ['i18n/**'],
    rules: { 'no-restricted-imports': deny(...UI_AND_ABOVE, 'api', 'store', 'theme', 'helpers') },
  },
  {
    files: ['helpers/**'],
    rules: { 'no-restricted-imports': deny(...UI_AND_ABOVE, 'api', 'store', 'theme', 'i18n') },
  },
  {
    files: ['config/**'],
    rules: {
      'no-restricted-imports': deny(...UI_AND_ABOVE, 'api', 'store', 'theme', 'i18n', 'helpers'),
    },
  },
]);
