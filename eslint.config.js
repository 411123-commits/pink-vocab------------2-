import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'src/**/*', 'python_version/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
