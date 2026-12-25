import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text as Plain,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import encodeQR from 'qr';
import { formatIani } from '@wallet/amount';
import { lockedPerUnit, type Listing } from '@wallet/chain/node';
import type { Link } from '@wallet/links';
import { refresh } from '@wallet/session';
import { hostOf } from '@wallet/places';
import { expiry, who } from '@wallet/words';
import { textOf } from '@/codes';
import { showOnMap } from '@/places';
import { BAR, color, radius } from './theme';

export type IconName = keyof typeof Ionicons.glyphMap;

type Kind = 'body' | 'title' | 'heading' | 'label' | 'soft' | 'strong' | 'code';

export function Text({ kind = 'body', style, ...rest }: TextProps & { kind?: Kind }) {
  return <Plain {...rest} style={[styles.body, styles[kind], style]} />;
}

export function Button(props: {
  label: string;
  onPress: () => void;
  kind?: 'main' | 'second' | 'plain' | 'danger';
  disabled?: boolean;
  /** Share a row's width evenly. */
  wide?: boolean;
}) {
  const { kind = 'main', disabled } = props;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.button,
        styles[`${kind}Button`],
        props.wide && { flex: 1 },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Plain style={[styles.buttonText, styles[`${kind}ButtonText`]]}>{props.label}</Plain>
    </Pressable>
  );
}

export function Screen(props: {
  title?: string;
  back?: boolean;
  pull?: boolean;
  /** Sits opposite the title. */
  corner?: ReactNode;
  /** Buttons that float above the bar. */
  dock?: ReactNode;
  children: ReactNode;
}) {
  const inset = useSafeAreaInsets();
  const [pulling, setPulling] = useState(false);
  const pull = () => {
    setPulling(true);
    void refresh().finally(() => setPulling(false));
  };
  const bottom = inset.bottom + (props.pull ? BAR + 20 : 32);
  const page = (
    <ScrollView
      style={styles.ground}
      contentContainerStyle={{
        paddingTop: inset.top + 12,
        paddingBottom: bottom + (props.dock ? 72 : 0),
        paddingHorizontal: 20,
        gap: 16,
      }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      refreshControl={
        props.pull ? (
          <RefreshControl refreshing={pulling} onRefresh={pull} tintColor={color.gold} />
        ) : undefined
      }
    >
      {(props.title || props.back) && (
        <View style={styles.header}>
          {props.back && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back"
              hitSlop={12}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            >
              <Ionicons name="chevron-back" size={28} color={color.ink} />
            </Pressable>
          )}
          <Text kind="title" accessibilityRole="header" style={{ flex: 1 }}>
            {props.title}
          </Text>
          {props.corner}
        </View>
      )}
      {props.children}
    </ScrollView>
  );
  if (!props.dock) return page;
  return (
    <View style={styles.ground}>
      {page}
      <View pointerEvents="none" style={[styles.fade, { height: bottom + 90 }]}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color.ground} stopOpacity={0} />
              <Stop offset="0.5" stopColor={color.ground} stopOpacity={0.94} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#fade)" />
        </Svg>
      </View>
      <View style={[styles.dock, { bottom: bottom - 2 }]}>{props.dock}</View>
    </View>
  );
}

export const Card = (props: { children: ReactNode }) => (
  <View style={styles.card}>{props.children}</View>
);

export function Facts(props: { rows: [label: string, value: string][] }) {
  return (
    <View style={styles.card}>
      {props.rows.map(([label, value], i) => (
        <View key={label} style={[styles.fact, i > 0 && styles.divided]}>
          <Text kind="soft" style={{ flexShrink: 0, maxWidth: '45%' }}>
            {label}
          </Text>
          <Text kind="strong" style={styles.factValue}>
            {value}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function Notice(props: { tone?: 'plain' | 'good' | 'warn' | 'bad'; children: ReactNode }) {
  const { tone = 'plain' } = props;
  return (
    <View
      accessibilityRole={tone === 'bad' ? 'alert' : undefined}
      style={[styles.notice, { backgroundColor: TONES[tone] }]}
    >
      <Text style={tone === 'bad' && { color: color.bad }}>{props.children}</Text>
    </View>
  );
}
const TONES = {
  plain: color.card,
  good: color.goodGround,
  warn: color.warnGround,
  bad: color.badGround,
};

export function Field(
  props: TextInputProps & { label: string; hint?: string; error?: string | null },
) {
  const { label, hint, error, style, ...input } = props;
  return (
    <View style={{ gap: 6 }}>
      <Text kind="label">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={color.soft}
        selectionColor={color.gold}
        autoCorrect={false}
        {...input}
        style={[styles.input, !!error && { borderColor: color.bad }, style]}
      />
      {(error || hint) && (
        <Text kind="label" style={!!error && { color: color.bad }}>
          {error || hint}
        </Text>
      )}
    </View>
  );
}

/** Things that must be typed exactly, and must not be learned by a keyboard. */
export const exact: TextInputProps = {
  autoCapitalize: 'none',
  autoComplete: 'off',
  autoCorrect: false,
  spellCheck: false,
  importantForAutofill: 'no',
  // Android keyboards do not learn from or suggest for this type.
  keyboardType: 'visible-password',
};

export const secret: TextInputProps = {
  secureTextEntry: true,
  autoCapitalize: 'none',
  autoCorrect: false,
};

export function Row(props: {
  title: string;
  detail?: string;
  side?: string;
  sideDetail?: string;
  icon: ReactNode;
  /** Without the card around it. */
  flat?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={props.onPress ? 'button' : undefined}
      disabled={!props.onPress}
      onPress={props.onPress}
      style={({ pressed }) => [!props.flat && styles.card, styles.row, pressed && styles.pressed]}
    >
      {props.icon}
      <View style={{ flex: 1, gap: 2 }}>
        <Text kind="strong" numberOfLines={1}>
          {props.title}
        </Text>
        {props.detail && (
          <Text kind="soft" numberOfLines={props.flat ? 1 : 2}>
            {props.detail}
          </Text>
        )}
      </View>
      {(props.side || props.sideDetail) && (
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Text kind="strong">{props.side}</Text>
          {props.sideDetail && <Text kind="soft">{props.sideDetail}</Text>}
        </View>
      )}
    </Pressable>
  );
}

export function Toggle(props: {
  title: string;
  detail: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <View style={[styles.card, styles.row]}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text kind="strong">{props.title}</Text>
        <Text kind="soft">{props.detail}</Text>
      </View>
      <Switch
        accessibilityLabel={props.title}
        value={props.on}
        onValueChange={props.onChange}
        trackColor={{ false: color.line, true: color.gold }}
        thumbColor={color.ink}
      />
    </View>
  );
}

export const RoundIcon = (props: { name: IconName; tint?: string }) => (
  <View style={styles.round}>
    <Ionicons name={props.name} size={20} color={props.tint ?? color.gold} />
  </View>
);

/** A goods token's badge: the meal ticket it stands for. */
export function TicketBadge(props: { symbol: string; size?: number }) {
  const { size = 46 } = props;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 64 64" style={StyleSheet.absoluteFill}>
        <Rect width="64" height="64" rx="18" fill={color.deep} />
        <Path d="M8 17h48v9a6 6 0 0 0 0 12v9H8v-9a6 6 0 0 0 0-12z" fill={color.gold} />
      </Svg>
      <Plain style={{ fontSize: size * 0.24, fontWeight: '800', color: color.deep }}>
        {props.symbol.slice(0, 3)}
      </Plain>
    </View>
  );
}

export function TokenRow(props: {
  listing: Listing;
  height: number;
  spacing: number;
  units?: bigint;
  onPress: () => void;
}) {
  const { listing, units } = props;
  return (
    <Row
      icon={<TicketBadge symbol={listing.symbol} />}
      title={listing.symbol}
      detail={listing.redeemsFor}
      side={units === undefined ? formatIani(listing.price) : `× ${units}`}
      sideDetail={expiry(listing, props.height, props.spacing)}
      onPress={props.onPress}
    />
  );
}

export function TokenFacts(props: { listing: Listing; height: number; spacing: number }) {
  const { listing } = props;
  return (
    <>
      <View style={{ alignItems: 'center', gap: 10, paddingVertical: 8 }}>
        <TicketBadge symbol={listing.symbol} size={88} />
        <Text style={{ textAlign: 'center', fontSize: 18 }}>{listing.redeemsFor}</Text>
      </View>
      <Facts
        rows={[
          ['Price', formatIani(listing.price)],
          ['Locked behind each', formatIani(lockedPerUnit(listing))],
          ['Expires', expiry(listing, props.height, props.spacing)],
          ['Sold by', who(listing.seller)],
        ]}
      />
      {listing.spot && (
        <Row
          icon={<RoundIcon name="location" />}
          title="Where to collect it"
          detail="See it on the map"
          onPress={() => showOnMap(listing.spot!)}
        />
      )}
      {listing.site && (
        <Row
          icon={<RoundIcon name="globe-outline" />}
          title="Seller's website"
          detail={hostOf(listing.site)!}
          onPress={() => router.push(`/browser?url=${encodeURIComponent(listing.site!)}`)}
        />
      )}
    </>
  );
}

export function QrCode(props: { link: Link; label: string }) {
  const text = textOf(props.link);
  const { size, path } = useMemo(() => {
    const cells = encodeQR(text, 'raw', { ecc: 'medium', border: 2 });
    const dark = cells.flatMap((line, y) =>
      line.flatMap((on, x) => (on ? [`M${x} ${y}h1v1h-1z`] : [])),
    );
    return { size: cells.length, path: dark.join('') };
  }, [text]);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={props.label} style={styles.qr}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`}>
        <Path d={path} fill="#06170e" />
      </Svg>
    </View>
  );
}

export function Copy(props: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(false), 2000);
    return () => clearTimeout(timer);
  }, [done]);
  const copy = async () => {
    await Clipboard.setStringAsync(props.text);
    void Haptics.selectionAsync().catch(() => undefined);
    setDone(true);
  };
  return <Button kind="second" label={done ? 'Copied' : props.label} onPress={() => void copy()} />;
}

/** Shown on any screen while the chain has not been read yet. */
export const Loading = (props: { title?: string; back?: boolean }) => (
  <Screen title={props.title} back={props.back}>
    <Text kind="soft" accessibilityLiveRegion="polite">
      Reading the chain…
    </Text>
  </Screen>
);

export const Missing = (props: { what: string }) => (
  <Screen title="Not found" back>
    <Text>{props.what}</Text>
  </Screen>
);

const styles = StyleSheet.create({
  ground: { flex: 1, backgroundColor: color.ground },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  body: { color: color.ink, fontSize: 16, lineHeight: 23 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '800' },
  heading: { fontSize: 23, lineHeight: 30, fontWeight: '800', marginTop: 8 },
  label: { fontSize: 13, lineHeight: 18, color: color.soft },
  soft: { fontSize: 14, lineHeight: 19, color: color.soft },
  strong: { fontSize: 17, fontWeight: '700' },
  code: { fontFamily: 'monospace', fontSize: 14 },
  button: {
    minHeight: 54,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  buttonText: { fontSize: 17, fontWeight: '700' },
  mainButton: { backgroundColor: color.gold },
  mainButtonText: { color: color.onGold },
  secondButton: { backgroundColor: color.raised },
  secondButtonText: { color: color.ink },
  plainButton: { minHeight: 44 },
  plainButtonText: { color: color.soft, fontSize: 15 },
  dangerButton: { backgroundColor: color.bad },
  dangerButtonText: { color: '#2a0b06' },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.4 },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  dock: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', gap: 12 },
  card: {
    backgroundColor: color.card,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.raised,
    padding: 16,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  round: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: color.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fact: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 10 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.line },
  factValue: { flex: 1, textAlign: 'right' },
  notice: { borderRadius: radius.field, padding: 14 },
  input: {
    minHeight: 54,
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: color.card,
    color: color.ink,
    fontSize: 17,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  qr: {
    width: '100%',
    maxWidth: 300,
    aspectRatio: 1,
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 10,
  },
});
