import React, { useEffect } from "react";
import {
  Dimensions,
  ImageBackground,
  Platform,
  StatusBar,
  View,
} from "react-native";
import { ScreenWrapperProps } from "@/types";
import { colors } from "@/constants/theme";

const { height } = Dimensions.get("window");

const ScreenWrapper = ({
  style,
  children,
  isModal,
  showPattern = false,
  bgOpacity = 1,
}: ScreenWrapperProps) => {
  let paddingTop = Platform.OS === "ios" ? height * 0.06 : 40;
  let paddingBottom = 0;

  if (isModal) {
    paddingTop = Platform.OS === "ios" ? height * 0.02 : 45;
    paddingBottom = height * 0.02;
  }

  useEffect(() => {
    if (Platform.OS === "android") {
      StatusBar.setTranslucent(true);
    }
  }, []);

  return (
    <ImageBackground
      style={{
        flex: 1,
        backgroundColor: isModal ? colors.white : colors.neutral900,
      }}
      imageStyle={{
        opacity: showPattern ? bgOpacity : 0,
      }}
      source={require("@/assets/images/bgPattern.png")}
    >
      <View style={[{ flex: 1, paddingTop, paddingBottom }, style]}>
        <StatusBar
          translucent
          barStyle={"light-content"}
          backgroundColor={"transparent"}
        />
        {children}
      </View>
    </ImageBackground>
  );
};

export default ScreenWrapper;
