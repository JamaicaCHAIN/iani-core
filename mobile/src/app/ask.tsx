// Where the assistant will live. Until it has an AI service behind it, this
// answers a fixed set of questions on the phone and says so.

import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Notice, Screen, Text } from '@/ui/parts';
import { color, radius } from '@/ui/theme';

const ANSWERS = [
  [
    'How do I buy food with IANI?',
    'Open Shop, pick something and pay. You get a token. At the counter, open the token and choose "Use at the counter", then let the seller scan your code.',
  ],
  [
    'What if the seller never hands it over?',
    'Part of the price stays locked until you get your goods. If the token expires unused, you can take that locked part back. The part paid to the seller at sale is not refundable.',
  ],
  [
    'What are the 12 words for?',
    'They are your wallet. If you lose this phone, they are the only way back in. Anyone who sees them can take everything, so never type them into a website or send them to anyone.',
  ],
  [
    'Why does my payment say "waiting for a miner"?',
    'A miner has to put it in a block first. After that, each new block on top makes it harder to undo. LIGNUM calls it confirmed at 6 blocks.',
  ],
  [
    'Can a payment be reversed?',
    'No. Check the address and the amount on the approval screen before you agree.',
  ],
] as const;

export default function Ask() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <Screen title="Ask Lignum" back>
      <Notice>
        The AI assistant isn't connected yet. For now, these answers are built into the app. Jam will
        never ask for your 12 words.
      </Notice>
      {ANSWERS.map(([question, answer], i) => (
        <Pressable
          key={question}
          accessibilityRole="button"
          accessibilityState={{ expanded: open === i }}
          onPress={() => setOpen(open === i ? null : i)}
          style={{ backgroundColor: color.card, borderRadius: radius.card, padding: 16, gap: 10 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text kind="strong" style={{ flex: 1 }}>
              {question}
            </Text>
            <Ionicons
              name={open === i ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={color.soft}
            />
          </View>
          {open === i && <Text style={{ color: color.soft }}>{answer}</Text>}
        </Pressable>
      ))}
    </Screen>
  );
}
