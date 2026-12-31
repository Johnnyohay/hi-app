// app.json stays the source of truth. The public web demo (npm run build:demo)
// is served from a sub-folder on GitHub Pages, so only that build gets a base URL.
module.exports = ({ config }) =>
  process.env.EXPO_PUBLIC_DEMO === '1'
    ? { ...config, experiments: { ...config.experiments, baseUrl: '/hi-app/demo' } }
    : config;
