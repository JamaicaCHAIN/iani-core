import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { find, short } from '@wallet/words';
import { checkOwner, lookUp, savePicture, usePicture, type Picture } from '@/nft';
import { saveProfile, useProfile } from '@/profile';
import { Button, Copy, Field, Loading, Notice, Screen, Text, TicketBadge } from '@/ui/parts';
import { color } from '@/ui/theme';
import { Avatar } from '@/ui/top';
import { useLive } from '@/wallet';

/** Paste a link, look at what was found, then choose to use it. */
function NftPicture() {
  const picture = usePicture();
  const [link, setLink] = useState('');
  const [found, setFound] = useState<Picture | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sold, setSold] = useState('');
  useEffect(() => {
    if (picture) void checkOwner(picture).then((gone) => gone && setSold(picture.name));
  }, [picture]);
  const find = async () => {
    setBusy(true);
    setError('');
    setSold('');
    try {
      setFound(await lookUp(link));
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };
  const shown = found ?? picture;
  return (
    <>
      <Text kind="heading">NFT picture</Text>
      {sold !== '' && <Notice>{sold} has a new owner, so it is no longer your picture.</Notice>}
      {shown && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Image source={{ uri: shown.image }} style={{ width: 72, height: 72, borderRadius: 16 }} />
          <View style={{ flexShrink: 1 }}>
            <Text kind="strong">{shown.name}</Text>
            <Text kind="soft">Owned by {short(shown.owner)} on Solana</Text>
          </View>
        </View>
      )}
      {found ? (
        <>
          <Text kind="soft">
            Check that this is your address in your other wallet. LIGNUM can't tell whose it is.
          </Text>
          <Button
            label="Use as my picture"
            onPress={() => {
              savePicture(found);
              setFound(null);
              setLink('');
            }}
          />
          <Button kind="second" label="Cancel" onPress={() => setFound(null)} />
        </>
      ) : picture ? (
        <Button kind="second" label="Stop using this NFT" onPress={() => savePicture(null)} />
      ) : (
        <>
          <Field
            label="Link to your Solana NFT"
            hint="In Phantom, open the NFT and copy its Solscan link"
            error={error}
            value={link}
            autoCapitalize="none"
            onChangeText={(text) => {
              setLink(text);
              setError('');
            }}
          />
          <Button label={busy ? 'Looking…' : 'Find it'} disabled={busy || !link.trim()} onPress={find} />
        </>
      )}
    </>
  );
}

export default function ProfileScreen() {
  const live = useLive();
  const profile = useProfile();
  const picture = usePicture();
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
      <NftPicture />
      <Text kind="heading">Token picture</Text>
      <Text kind="soft">
        {held.length
          ? 'Pick a token you hold.'
          : 'Once you hold a token, you can use it as your picture.'}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {held.map((listing) => {
          const on = !picture && profile.token === `${listing.id}`;
          return (
            <Pressable
              key={`${listing.id}`}
              accessibilityRole="button"
              accessibilityLabel={`Use ${listing.symbol} as my picture`}
              accessibilityState={{ selected: on }}
              onPress={() => {
                savePicture(null);
                saveProfile({ ...profile, token: on ? null : `${listing.id}` });
              }}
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
