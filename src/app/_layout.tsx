import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "../i18n";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // preventAutoHideAsync garde le splash natif jusqu'à cet appel : sans lui, l'app reste bloquée dessus.
  useEffect(() => {
    SplashScreen.hide();
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}
