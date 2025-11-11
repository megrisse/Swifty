import 'dotenv/config';

export default ({ config }) => {
  const extra = {
    ...(config.extra || {}),
    API_BASE: process.env.API_BASE || config.extra?.API_BASE || 'https://api.intra.42.fr/v2',
    UID: process.env.UID || config.extra?.UID,
    SECRET: process.env.SECRET || config.extra?.SECRET,
    router: config.extra?.router || {}
  };

  const android = {
    ...(config.android || {}),
    package: config.android?.package || 'com.megrisse.swiftycompanion'
  };

  return {
    ...config,
    android,
    extra
  };
};