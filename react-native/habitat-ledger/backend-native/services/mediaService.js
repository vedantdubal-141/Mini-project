import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

export async function saveImageLocally(uri) {
  if (Platform.OS === 'web' || !FileSystem.documentDirectory || !uri) return uri;

  const dir = `${FileSystem.documentDirectory}media/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });

  const clean = uri.split('?')[0];
  const ext = clean.includes('.') ? clean.split('.').pop().toLowerCase() : 'jpg';
  const dest = `${dir}${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

  await FileSystem.copyAsync({ from: uri, to: dest });
  return dest;
}
