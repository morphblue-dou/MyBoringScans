import { useCallback } from 'react'; import * as Clipboard from 'expo-clipboard'; import * as Haptics from 'expo-haptics';
export function useClipboard() {
  const copyToClipboard = useCallback(async (text: string) => { await Clipboard.setStringAsync(text); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); }, []);
  return { copyToClipboard };
}
