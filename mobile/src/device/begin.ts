import { Platform } from 'react-native';
import { begin } from '@wallet/session';
import { storage } from './storage';

// `npm start` in wallet/ on the computer. Android's simulator reaches the
// computer it runs on at 10.0.2.2.
const COMPUTER = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';
const NODE = process.env.EXPO_PUBLIC_NODE_URL ?? (__DEV__ ? `http://${COMPUTER}:8080/rpc` : '');

begin(storage, NODE);
