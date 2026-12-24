import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { find, short } from '@wallet/words';
import { saveProfile, useProfile } from '@/profile';
import { Button, Copy, Field, Loading, Screen, Text, TicketBadge } from '@/ui/parts';
import { color } from '@/ui/theme';
import { Avatar } from '@/ui/top';
import { useLive } from '@/wallet';

export default function ProfileScreen() {
  const live = useLive();
  const profile = useProfile();
  if (!live) return <Loading title="Profile" back />;
  const held = [...live.snapshot.held.keys()].flatMap((id) => find(live.snapshot, id) ?? []);
  return (
    <Screen title="Profile" back>
      <View style={{ alignItems: 'center', gap: 10 }}>
        <Avatar size={104} />
        <Text kind="title">{profile.name || 'My wallet'}</Text>
        <Text kind="soft">{short(live.account.address)}</Text>
      </View>
      <Copy text={live.account.address} label="Copy address" />
      <Field
        label="Name"
        hint="Only shown on this phone"
        value={profile.name}
        maxLength={24}
        onChangeText={(name) => saveProfile({ ...profile, name })}
      />
      <Text kind="heading">Picture</Text>
      <Text kind="soft">
        {held.length
          ? 'Pick a token you hold.'
          : 'Once you hold a token, you can use it as your picture.'}{' '}
        JamaicaCHAIN has no NFTs yet, so NFT pictures come later.
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {held.map((listing) => {
          const on = profile.token === `${listing.id}`;
          return (
            <Pressable
              key={`${listing.id}`}
              accessibilityRole="button"
              accessibilityLabel={`Use ${listing.symbol} as my picture`}
              accessibilityState={{ selected: on }}
              onPress={() => saveProfile({ ...profile, token: on ? null : `${listing.id}` })}
              style={{
                padding: 4,
                borderRadius: 24,
                borderWidth: 2,
                borderColor: on ? color.gold : 'transparent',
              }}
            >
              <TicketBadge symbol={listing.symbol} size={64} />
            </Pressable>
          );
        })}
      </View>
      <Button kind="second" label="Settings" onPress={() => router.push('/settings')} />
    </Screen>
  );
}
