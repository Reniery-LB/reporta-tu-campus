import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
} from '@expo-google-fonts/instrument-sans';
import { RedHatMono_500Medium } from '@expo-google-fonts/red-hat-mono';
import {
  WixMadeforDisplay_600SemiBold,
  WixMadeforDisplay_700Bold,
} from '@expo-google-fonts/wix-madefor-display';
import { useFonts } from 'expo-font';

export function useAppFonts() {
  return useFonts({
    WixMadeforDisplay_600SemiBold,
    WixMadeforDisplay_700Bold,
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    InstrumentSans_700Bold,
    RedHatMono_500Medium,
  });
}
