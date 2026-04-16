import { colors, radius } from "@/constants/theme";
import { InputProps } from "@/types";
import { verticalScale } from "@/utils/styling";
import React, { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { spacingX } from "../constants/theme";

const Input = (props: InputProps) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        props?.containerStyle,
        isFocused && styles.primaryBorder,
      ]}
    >
      {props?.icon}
      <TextInput
        style={[styles.input, props?.inputStyle]}
        placeholderTextColor={colors.neutral400}
        ref={props?.inputRef}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        {...props}
      />
      <Pressable onPress={props?.iconRight ? props?.onPressIcon : undefined}>
        {props?.iconRight}
      </Pressable>
    </View>
  );
};

export default Input;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    height: verticalScale(56),
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral200,
    borderRadius: radius.full,
    borderCurve: "continuous",
    paddingHorizontal: spacingX._15,
    backgroundColor: colors.neutral100,
    gap: spacingX._10,
  },
  primaryBorder: {
    borderColor: colors.primary,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: verticalScale(14),
  },
});
