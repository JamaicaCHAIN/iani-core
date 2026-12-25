// One place: who is there, what they sell and how to get there.

import { Linking, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { formatIani } from '@wallet/amount';
import { hostOf, spotText } from '@wallet/places';
import { record, who } from '@wallet/words';
import { hide, iconOf, nameOf, type Place } from '@/places';
import type { Live } from '@/wallet';
import { Button, Facts, Notice, RoundIcon, Row, Text, TicketBadge } from './parts';
import { Sheet } from './sheet';
import { PETAL } from './flower';

export const openSite = (site: string) => router.push(`/browser?url=${encodeURIComponent(site)}`);

export function PlaceSheet(props: { place: Place; live: Live; away: string | null; close: () => void }) {
  const { place, live, away, close } = props;
  const { card, site } = place;
  const past = record(live.snapshot, place.seller);
  const go = (then: () => void) => () => {
    close();
    then();
  };
  return (
    <Sheet close={close} closeLabel="Close">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <RoundIcon name={iconOf(place)} tint={PETAL} />
          <View style={{ flex: 1 }}>
            <Text kind="heading" accessibilityRole="header" style={{ marginTop: 0 }}>
              {nameOf(place)}
            </Text>
            <Text kind="soft">{[card?.kind, away && `${away} away`].filter(Boolean).join(', ')}</Text>
          </View>
        </View>
        {place.waiting && <Notice tone="good">You have something to pick up here.</Notice>}
        {site && (
          <View style={{ gap: 6 }}>
            <Button
              label={card?.kind === 'Game' ? 'Play' : 'Open their site'}
              onPress={go(() => openSite(site))}
            />
            <Text kind="label" style={{ textAlign: 'center' }}>
              {hostOf(site)}
            </Text>
          </View>
        )}
        {place.selling.map((listing) => (
          <Row
            key={`${listing.id}`}
            icon={<TicketBadge symbol={listing.symbol} />}
            title={listing.symbol}
            detail={listing.redeemsFor}
            side={formatIani(listing.price)}
            sideDetail={`${listing.maxUnits - listing.sold} left`}
            onPress={go(() => router.push(`/goods/${listing.id}`))}
          />
        ))}
        {place.selling.length === 0 && <Text kind="soft">Nothing for sale in LIGNUM right now.</Text>}
        <Button
          kind="second"
          label="Get directions"
          onPress={() => {
            const at = spotText(place.spot);
            void Linking.openURL(`geo:${at}?q=${at}`).catch(() => undefined);
          }}
        />
        <Facts
          rows={[
            ['Seller', who(place.seller)],
            ['Handed over so far', `${past.redeemed}`],
          ]}
        />
        <Text kind="soft">
          {card
            ? 'The name and place are what this seller says. Nobody has checked them.'
            : 'This seller chose the place, and nobody has checked it. Scan their shop code to see their name here.'}
        </Text>
        <Button kind="plain" label="Hide this seller" onPress={go(() => hide(place.address))} />
      </ScrollView>
    </Sheet>
  );
}
