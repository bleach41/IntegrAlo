import { BookOpen, Download, Github, History, RefreshCw } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Text, View } from 'react-native';
import { Card, SmallButton } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { CHANGES_URL, DOCS_URL, REPO_URL, UpdateCheck, appVersion, checkForUpdate } from './updates';

/**
 * Version of the app, links to the documentation and the source code, and whether a newer
 * version has been published. The check runs once when the card is shown and again on request;
 * without Internet it only says it could not check.
 */
export function AboutCard() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [check, setCheck] = useState<UpdateCheck | null>(null);
  const [busy, setBusy] = useState(false);

  const run = useCallback(async () => {
    setBusy(true);
    setCheck(await checkForUpdate());
    setBusy(false);
  }, []);

  useEffect(() => {
    void run();
  }, [run]);

  const open = (url: string) => void Linking.openURL(url);

  return (
    <Card className="mt-4">
      <Text className="mb-4 text-sm font-medium uppercase tracking-wide text-muted">{t('about.title')}</Text>
      <View className="flex-row items-center justify-between">
        <Text className="text-sm text-muted">{t('about.version')}</Text>
        <Text selectable className="font-mono text-sm text-ink">
          {appVersion()}
        </Text>
      </View>

      <View className="mt-3 border-t border-line pt-3">
        {busy ? (
          <Text className="text-sm text-muted">{t('about.checking')}</Text>
        ) : check?.state === 'available' ? (
          <View>
            <Text className="text-sm font-semibold text-accent">{t('about.available', { version: check.version })}</Text>
            <View className="mt-3 flex-row flex-wrap gap-2">
              <SmallButton
                primary
                label={t('about.download', { version: check.version })}
                icon={<Download size={14} color={colors['on-accent']} />}
                onPress={() => open(check.downloadUrl)}
              />
              <SmallButton label={t('about.changes')} icon={<History size={14} color={colors.accent} />} onPress={() => open(CHANGES_URL)} />
            </View>
          </View>
        ) : check?.state === 'latest' ? (
          <Text className="text-sm text-ink">{t('about.latest')}</Text>
        ) : check?.state === 'error' ? (
          <Text className="text-sm text-warning">{t('about.error')}</Text>
        ) : null}
        {!busy && check?.state !== 'available' ? (
          <View className="mt-3">
            <SmallButton label={t('about.check')} icon={<RefreshCw size={14} color={colors.accent} />} onPress={() => void run()} />
          </View>
        ) : null}
      </View>

      <View className="mt-3 flex-row flex-wrap gap-2 border-t border-line pt-3">
        <SmallButton label={t('about.docs')} icon={<BookOpen size={14} color={colors.accent} />} onPress={() => open(DOCS_URL)} />
        <SmallButton label={t('about.source')} icon={<Github size={14} color={colors.accent} />} onPress={() => open(REPO_URL)} />
      </View>
    </Card>
  );
}
