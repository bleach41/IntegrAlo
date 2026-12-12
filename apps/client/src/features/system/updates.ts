import Constants from 'expo-constants';
import { Platform } from 'react-native';

/** Where IntegrAlo is published (release-please creates a GitHub release per version). */
export const DOCS_URL = 'https://bleach41.github.io/IntegrAlo/';
export const CHANGES_URL = `${DOCS_URL}cambios/`;
export const REPO_URL = 'https://github.com/bleach41/IntegrAlo';
const LATEST_RELEASE_API = 'https://api.github.com/repos/bleach41/IntegrAlo/releases/latest';

/** Version of this app, from app.json (release-please keeps it equal to the release). */
export function appVersion(): string {
  return Constants.expoConfig?.version ?? '0.0.0';
}

/** -1, 0 or 1, comparing "0.10.2" with "0.9.0" number by number; a leading "v" is ignored. */
export function compareVersions(a: string, b: string): number {
  const parse = (v: string) => v.replace(/^v/i, '').split(/[.-]/).slice(0, 3).map((n) => Number.parseInt(n, 10) || 0);
  const [x, y] = [parse(a), parse(b)];
  for (let i = 0; i < 3; i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0) ? 1 : -1;
  }
  return 0;
}

export type UpdateCheck =
  | { state: 'latest'; version: string }
  | { state: 'available'; version: string; downloadUrl: string }
  | { state: 'error' };

interface GitHubRelease {
  tag_name: string;
  html_url: string;
  assets: { name: string; browser_download_url: string }[];
}

/**
 * Asks GitHub for the latest published release. On Android the download is the APK attached to
 * it; elsewhere (the web app comes with the server) it is the release page, with the installer.
 * Nothing about the user or the server is sent: it is a plain anonymous request to GitHub.
 */
export async function checkForUpdate(current = appVersion(), fetchFn: typeof fetch = fetch): Promise<UpdateCheck> {
  // AbortSignal.timeout() is not in every React Native engine: a plain timer does the same.
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 10_000);
  try {
    const response = await fetchFn(LATEST_RELEASE_API, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: abort.signal,
    });
    if (!response.ok) return { state: 'error' };
    const release = (await response.json()) as GitHubRelease;
    const version = release.tag_name.replace(/^v/i, '');
    if (compareVersions(version, current) <= 0) return { state: 'latest', version };
    const apk = release.assets.find((a) => a.name.toLowerCase().endsWith('.apk'));
    const downloadUrl = Platform.OS === 'android' && apk ? apk.browser_download_url : release.html_url;
    return { state: 'available', version, downloadUrl };
  } catch {
    return { state: 'error' }; // no Internet, GitHub unreachable or too slow
  } finally {
    clearTimeout(timer);
  }
}
