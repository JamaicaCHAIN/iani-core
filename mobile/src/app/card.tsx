// Somebody's shop card, just scanned or opened from a link.

import { useLocalSearchParams } from 'expo-router';
import { read } from '@wallet/links';
import { spotText } from '@wallet/places';
import { same, who } from '@wallet/words';
import { saveCard, showOnMap, useCards } from '@/places';
import { Button, Facts, Loading, Missing, Notice, Screen, Text } from '@/ui/parts';
import { useLive } from '@/wallet';

export default function ShopCard() {
  const live = useLive();
  const cards = useCards();
  const { code = '' } = useLocalSearchParams<{ code: string }>();
  const link = read(code);
  if (!live) return <Loading back />;
  if (link?.page !== 'shop') return <Missing what="That shop code is damaged. Scan it again." />;
  const { card } = link;
  const old = cards.find((c) => same(c.seller, card.seller));
  return (
    <Screen title={card.name} back>
      <Facts
        rows={[
          ['Kind', card.kind],
          ['Place', spotText(card.spot)],
          ...(card.site ? [['Website', card.site] as [string, string]] : []),
          ['Seller', who(card.seller)],
        ]}
      />
      <Text kind="soft">
        The seller signed this card. Nobody has checked the name or the place, so be sure you got the
        code from the shop itself.
      </Text>
      {old && old.time > card.time ? (
        <>
          <Notice>You already have a newer card from this seller.</Notice>
          <Button label="See it on the map" onPress={() => showOnMap(old.spot)} />
        </>
      ) : (
        <Button
          label="Add to my map"
          onPress={() => {
            saveCard(card);
            showOnMap(card.spot);
          }}
        />
      )}
    </Screen>
  );
}
