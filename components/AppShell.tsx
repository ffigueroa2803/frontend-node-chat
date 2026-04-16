import React from "react";
import { View, StyleSheet } from "react-native";
import { useAppSelector } from "@/redux/hooks";
import Loading from "@/components/Loading";
import { colors } from "@/constants/theme";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const globalLoading = useAppSelector((state) => state.ui.globalLoading);

  return (
    <View style={styles.container}>
      {children}
      {globalLoading ? (
        <View style={styles.overlay}>
          <Loading />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    // zIndex: 999,
    backgroundColor: colors.white,
  },
});
