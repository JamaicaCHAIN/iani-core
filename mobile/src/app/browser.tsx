// The browser inside LIGNUM. A page gets nothing from the wallet: not the
// address, not the balance, no way to ask for a signature. All it can do is link
// to a LIGNUM screen, the same as a QR code, and paying still asks first.

import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { hostOf, siteFrom } from '@wallet/places';
import { screenFor } from '@/codes';
import { toggleSite, useSites } from '@/sites';
import { Button, exact, Field, Notice, RoundIcon, Row, Screen, Text } from '@/ui/parts';
import { color } from '@/ui/theme';
import { RoundButton } from '@/ui/top';

export default function Browser() {
  const { url } = useLocalSearchParams<{ url?: string }>();
  const [site, setSite] = useState(url && hostOf(url) ? url : null);
  return site ? <Page site={site} close={() => (url ? router.back() : setSite(null))} /> : <Start open={setSite} />;
}

function Start({ open }: { open: (site: string) => void }) {
  const saved = useSites();
  const [text, setText] = useState('');
  const site = siteFrom(text);
  // A LIGNUM link pasted here opens the screen it names.
  const screen = text.includes('#/') ? screenFor(text) : null;
  const go = () => (screen ? router.push(screen) : site && open(site));
  return (
    <Screen title="Open a link" back>
      <Field
        label="Link to a shop, app or website"
        placeholder="myshop.com"
        error={text.trim() && /\.\S|:/.test(text) && !site && !screen ? 'LIGNUM opens secure links only, the ones that start with https.' : null}
        value={text}
        onChangeText={setText}
        onSubmitEditing={go}
        returnKeyType="go"
        {...exact}
        keyboardType="url"
      />
      <Button label="Go" disabled={!site && !screen} onPress={go} />
      <Notice tone="warn">
        LIGNUM doesn't check websites. Never type your 12 words or password into one.
      </Notice>
      <Text kind="heading">Saved</Text>
      {saved.length === 0 && <Text kind="soft">Tap the star on a site to keep it here.</Text>}
      {saved.map((s) => (
        <Row key={s} icon={<RoundIcon name="globe-outline" />} title={hostOf(s)!} detail={s} onPress={() => open(s)} />
      ))}
    </Screen>
  );
}

function Page({ site, close }: { site: string; close: () => void }) {
  const inset = useSafeAreaInsets();
  const web = useRef<WebView<object>>(null);
  const [at, setAt] = useState({ url: site, back: false, loading: true });
  const [refused, setRefused] = useState('');
  const saved = useSites().includes(at.url);
  useEffect(() => {
    const watching = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!at.back) return false;
      web.current?.goBack();
      return true;
    });
    return () => watching.remove();
  }, [at.back]);
  const host = hostOf(at.url);
  return (
    <View style={{ flex: 1, backgroundColor: color.ground, paddingTop: inset.top }}>
      <View style={styles.bar}>
        <RoundButton icon="close" label="Close the site" onPress={close} />
        <View style={styles.host} accessible accessibilityLabel={host ? `You are at ${host}` : 'Unknown site'}>
          <Ionicons name={host ? 'lock-closed' : 'warning'} size={14} color={host ? color.green : color.bad} />
          {/* The end of a name says whose it is, so a long one loses its start. */}
          <Text kind="strong" numberOfLines={1} ellipsizeMode="head" style={{ flexShrink: 1 }}>
            {host ?? 'Unknown site'}
          </Text>
        </View>
        <RoundButton
          icon={saved ? 'star' : 'star-outline'}
          label={saved ? 'Remove from saved' : 'Save this site'}
          tint={saved ? color.gold : undefined}
          onPress={() => host && toggleSite(at.url)}
        />
        <RoundButton icon="refresh" label="Reload" onPress={() => web.current?.reload()} />
      </View>
      <View style={[styles.loading, !at.loading && { opacity: 0 }]} />
      {refused !== '' && <Notice>{refused}</Notice>}
      <WebView<object>
        ref={web}
        style={{ flex: 1, backgroundColor: color.ground }}
        source={{ uri: site }}
        // Every address comes to the function below, which decides.
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={({ url }) => {
          if (hostOf(url) || url === 'about:blank' || url === 'about:srcdoc') {
            setRefused('');
            return true;
          }
          const screen = url.startsWith('jamwallet://') ? screenFor(url) : null;
          if (screen) router.push(screen);
          else setRefused('LIGNUM stopped this page from opening something that is not a secure website.');
          return false;
        }}
        onNavigationStateChange={({ url, canGoBack, loading }) => setAt({ url, back: canGoBack, loading })}
        renderError={() => (
          <View style={styles.error}>
            <Text kind="strong">This site did not open.</Text>
            <Text kind="soft">Check the link and your connection, then reload.</Text>
          </View>
        )}
        allowFileAccess={false}
        geolocationEnabled={false}
        javaScriptCanOpenWindowsAutomatically={false}
        mixedContentMode="never"
        paymentRequestEnabled={false}
        setSupportMultipleWindows={false}
        thirdPartyCookiesEnabled={false}
        webviewDebuggingEnabled={false}
      />
      <View style={{ height: inset.bottom }} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8 },
  host: {
    flex: 1,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: 24,
    backgroundColor: color.card,
  },
  loading: { height: 2, backgroundColor: color.gold },
  error: { ...StyleSheet.absoluteFill, padding: 20, gap: 6, backgroundColor: color.ground },
});
