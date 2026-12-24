import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { screenFor } from '@/codes';
import { Button, Notice, Screen, Text } from '@/ui/parts';

export default function Scan() {
  const [permission, ask] = useCameraPermissions();
  const [error, setError] = useState('');
  // The camera reports the same code many times a second.
  const done = useRef(false);
  const found = (text: string) => {
    if (done.current) return;
    const screen = screenFor(text);
    if (!screen) return setError('That is not a JamWallet code.');
    done.current = true;
    router.replace(screen);
  };
  return (
    <Screen title="Scan a code" back>
      {permission?.granted ? (
        <View style={styles.frame}>
          <CameraView
            style={StyleSheet.absoluteFill}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => found(data)}
          />
        </View>
      ) : (
        <>
          <Text>JamWallet needs the camera to read codes. Nothing it sees is saved or sent.</Text>
          {permission?.canAskAgain === false ? (
            <Notice>The camera is off for JamWallet. Turn it on in your phone's settings.</Notice>
          ) : (
            <Button label="Use the camera" onPress={() => void ask()} />
          )}
        </>
      )}
      {error !== '' && <Notice tone="bad">{error}</Notice>}
    </Screen>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 0.8, borderRadius: 28, overflow: 'hidden' },
});
