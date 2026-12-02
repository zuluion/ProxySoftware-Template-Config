/**
 * Clash Party / FlClash / Clash Verge Rev 订阅链接覆写脚本示例
 * 适用于通用配置模板（如 output/Clash-Template-Config.yml）
 *
 * 使用说明：
 * 1. 复制本脚本内容至客户端的「扩展 / 脚本 (Script)」中。
 * 2. 将下方 providerUrls 中的占位符替换为你的真实订阅链接；未使用的项保持空字符串 '' 或占位符即可。
 * 3. 若填入 add-on / warp / local 等默认被注释的 provider 链接，脚本会自动激活对应 provider 并追加到策略组的 use 列表中。
 * 4. 若同时启用 clash-party-override.example.js（设置 age-secret-key 等），请确保本脚本排在前面执行。
 */
function main(config) {
  // 1. 各 Provider 对应的配置订阅链接 (请替换为你的真实链接，未使用请留空)
  const providerUrls = {
    'airport': 'REPLACE_WITH_YOUR_AIRPORT_URL',
    'add-on':  '',
    'warp':    '',
    'local':   ''
  };

  const isValidUrl = function (url) {
    return (
      typeof url === 'string' &&
      url.trim() !== '' &&
      !url.includes('REPLACE_WITH_YOUR_')
    );
  };

  const activeEntries = Object.entries(providerUrls)
    .filter(function (entry) {
      return isValidUrl(entry[1]);
    })
    .map(function (entry) {
      return [entry[0], entry[1].trim()];
    });

  if (activeEntries.length === 0) {
    return config;
  }

  const baseData = config['BASE-DATA'];
  const providersConfig =
    baseData && baseData['proxy-providers-config']
      ? baseData['proxy-providers-config']
      : null;
  const providersCommon =
    providersConfig && providersConfig['proxy-providers-common']
      ? providersConfig['proxy-providers-common']
      : {};
  const baseUseList =
    providersConfig && Array.isArray(providersConfig['proxy-providers-use'])
      ? providersConfig['proxy-providers-use'].slice()
      : null;
  const defaultInterval = providersCommon['airport-interval'] || 36000;

  const hasProxyDialer =
    Array.isArray(config['proxy-groups']) &&
    config['proxy-groups'].some(function (group) {
      return group && group.name === 'ProxyDialer';
    });

  if (!config['proxy-providers'] || typeof config['proxy-providers'] !== 'object') {
    config['proxy-providers'] = {};
  }

  const newlyEnabledProviders = [];

  // 2. 更新已有 provider 的 url，或激活模板中被注释的 provider
  activeEntries.forEach(function (entry) {
    const name = entry[0];
    const url = entry[1];

    if (config['proxy-providers'][name]) {
      config['proxy-providers'][name].url = url;
    } else {
      const providerDef = {
        type: 'http',
        url: url,
        interval: defaultInterval,
        path:
          providersCommon['proxy-file-path-' + name] ||
          'myprovider/proxies/provider-' + name + '.yml'
      };

      if (hasProxyDialer) {
        providerDef.override = {
          'dialer-proxy': 'ProxyDialer'
        };
      }

      config['proxy-providers'][name] = providerDef;
    }

    if (!baseUseList || !baseUseList.includes(name)) {
      newlyEnabledProviders.push(name);
    }

    if (providersCommon && Object.prototype.hasOwnProperty.call(providersCommon, 'url-' + name)) {
      providersCommon['url-' + name] = url;
    }
  });

  // 3. 将新激活的 provider 同步追加到引用 *proxy-providers-use 的策略组中
  if (newlyEnabledProviders.length > 0) {
    if (Array.isArray(config['proxy-groups'])) {
      config['proxy-groups'].forEach(function (group) {
        if (!group || !Array.isArray(group.use)) {
          return;
        }

        const isSharedUseGroup = baseUseList
          ? group.use.length === baseUseList.length &&
            baseUseList.every(function (item, idx) {
              return group.use[idx] === item;
            })
          : group.use.includes('airport');

        if (isSharedUseGroup) {
          newlyEnabledProviders.forEach(function (name) {
            if (!group.use.includes(name)) {
              group.use.push(name);
            }
          });
        }
      });
    }

    if (providersConfig && Array.isArray(providersConfig['proxy-providers-use'])) {
      newlyEnabledProviders.forEach(function (name) {
        if (!providersConfig['proxy-providers-use'].includes(name)) {
          providersConfig['proxy-providers-use'].push(name);
        }
      });
    }
  }

  return config;
}
