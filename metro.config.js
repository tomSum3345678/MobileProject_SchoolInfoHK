const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Resolve CommonJS / react-native entry points on Web so packages like Zustand v5
// don't emit ESM `import.meta` into Metro's classic web bundle.
config.resolver.unstable_conditionNames = ['browser', 'require', 'react-native'];

module.exports = config;
