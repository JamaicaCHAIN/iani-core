import { Platform, StyleSheet, View } from 'react-native';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { Text } from './parts';
import { color } from './theme';

// Browsers cannot block screenshots, and the browser preview is never released.
const useNoCapture = Platform.OS === 'web' ? () => undefined : () => usePreventScreenCapture('words');

/** The backup words. Screenshots and recordings are blocked while they show. */
export function Words({ phrase }: { phrase: string }) {
  useNoCapture();
  return (
    <View style={styles.grid}>
      {phrase.split(' ').map((word, i) => (
        <View key={i} style={styles.word}>
          <Text kind="soft" style={{ width: 22 }}>
            {i + 1}
          </Text>
          <Text kind="strong">{word}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  word: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: color.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});
