export interface AppVersionInfo {
  app: 'SIKU_LAKO';
  version: string;
  buildId: string;
  builtAt: string;
}

const fallbackVersion = '1.0.0';
const fallbackBuildId = 'dev';
const fallbackBuiltAt = new Date(0).toISOString();

export const APP_VERSION_INFO: AppVersionInfo = {
  app: 'SIKU_LAKO',
  version:
    typeof __APP_VERSION__ !== 'undefined' && __APP_VERSION__
      ? __APP_VERSION__
      : fallbackVersion,
  buildId:
    typeof __APP_BUILD_ID__ !== 'undefined' && __APP_BUILD_ID__
      ? __APP_BUILD_ID__
      : fallbackBuildId,
  builtAt:
    typeof __APP_BUILD_TIME__ !== 'undefined' && __APP_BUILD_TIME__
      ? __APP_BUILD_TIME__
      : fallbackBuiltAt,
};

export function formatVersionLabel(info: Pick<AppVersionInfo, 'version' | 'buildId'>): string {
  return `v${info.version} · ${info.buildId}`;
}
