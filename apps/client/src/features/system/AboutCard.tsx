import { BookOpen, Download, Github, History, RefreshCw } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Easing, Linking, Platform, Text, View } from 'react-native';
import { Card, SmallButton } from '@/components/ui';
import { useTheme } from '@/theme/ThemeProvider';
import { CHANGES_URL, DOCS_URL, REPO_URL, UpdateCheck, appVersion, checkForUpdate } from './updates';

/**
 * Version of the app, links to the documentation and the source code, and whether a newer
 * version has been published. The check runs once when the card is shown and again on request;
 * without Internet it only says it could not check. While it checks, only the button's icon
 * turns: the status line keeps its height and its last text, so nothing moves.
 */
export function AboutCard() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [check, setCheck] = useState<UpdateCheck | null>(null);
  const [busy, setBusy] = useState(false);

  const busyRef = useRef(false);

  const run = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    // At least one visible turn, so a fast answer still shows the button reacted.
    const [result] = await Promise.all([checkForUpdate(), new Promise((r) => setTimeout(r, 600))]);
    setCheck(result);
    busyRef.current = false;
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
        {check?.state === 'available' ? (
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
        ) : (
          <View>
            {/* One reserved line: empty until the first answer, then the last answer. */}
            <Text className={`min-h-5 text-sm ${check?.state === 'error' ? 'text-warning' : 'text-ink'}`}>
              {check?.state === 'latest' ? t('about.latest') : check?.state === 'error' ? t('about.error') : ''}
            </Text>
            <View className="mt-3">
              <SmallButton
                label={t('about.check')}
                icon={<SpinningIcon spinning={busy} color={colors.accent} />}
                onPress={() => void run()}
              />
            </View>
          </View>
        )}
      </View>

      <View className="mt-3 flex-row flex-wrap gap-2 border-t border-line pt-3">
        <SmallButton label={t('about.docs')} icon={<BookOpen size={14} color={colors.accent} />} onPress={() => open(DOCS_URL)} />
        <SmallButton label={t('about.source')} icon={<Github size={14} color={colors.accent} />} onPress={() => open(REPO_URL)} />
      </View>
    </Card>
  );
}

/** The refresh icon, turning while a check is in progress. */
function SpinningIcon({ spinning, color }: { spinning: boolean; color: string }) {
  const turn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!spinning) return;
    turn.setValue(0);
    const loop = Animated.loop(
      Animated.timing(turn, { toValue: 1, duration: 900, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }),
    );
    loop.start();
    return () => {
      loop.stop();
      turn.setValue(0);
    };
  }, [spinning, turn]);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <RefreshCw size={14} color={color} />
    </Animated.View>
  );
}
