import BackButton from "@/components/BackButton";
import Button from "@/components/Button";
import Input from "@/components/Input";
import ScreenWrapper from "@/components/ScreenWrapper";
import Typo from "@/components/Typo";
import { genderTypes } from "@/constants/data";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import {
  setAccessToken,
  setCredentials,
} from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import {
  useLazyProfileQuery,
  useRegisterMutation,
} from "@/redux/services/auth/authApi";
import { connectSocket } from "@/socket/socket";
import { verticalScale } from "@/utils/styling";
import { useRouter } from "expo-router";
import * as Icons from "phosphor-react-native";
import React, { useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";

const Register = () => {
  const router = useRouter();

  const dispatch = useAppDispatch();

  const [showPass, setShowPass] = useState(false);
  const [genderType, setGenderType] = useState<string | null>(null);

  const nameRef = useRef("");
  const emailRef = useRef("");
  const passwordRef = useRef("");

  const [register, { isLoading }] = useRegisterMutation();
  const [triggerGetMe] = useLazyProfileQuery();

  const handleShowPass = () => setShowPass(!showPass);

  const handleRegister = async () => {
    if (
      !nameRef.current ||
      !emailRef.current ||
      !passwordRef.current ||
      !genderType
    ) {
      Alert.alert("Inscribirse", "Por favor rellene todos los campos.");
      return;
    }

    try {
      const res = await register({
        name: nameRef.current.trim(),
        email: emailRef.current.trim(),
        password: passwordRef.current.trim(),
        gender: genderType,
      }).unwrap();

      dispatch(setAccessToken(res.accessToken));

      if (res?.success) {
        const response = await triggerGetMe().unwrap();
        dispatch(setCredentials({ user: response?.data }));
        await connectSocket(res.accessToken);
        router.replace("/(main)/home");
      }
    } catch (error: any) {
      console.log(error);
      Alert.alert(
        "Error de registro",
        error.message || error.data?.message || error?.error
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScreenWrapper showPattern={true}>
        <View style={styles.container}>
          <View style={styles.header}>
            <BackButton iconSize={28} />
            <Typo size={17} color={colors.white}>
              ¿Necesitas ayuda?
            </Typo>
          </View>

          <View style={styles.content}>
            <ScrollView
              contentContainerStyle={styles.form}
              showsVerticalScrollIndicator={false}
            >
              <View style={{ gap: spacingY._10, marginBottom: spacingY._15 }}>
                <Typo size={28} fontWeight={"600"}>
                  Empezando
                </Typo>
                <Typo color={colors.neutral600}>
                  Crea una cuenta para continuar
                </Typo>
              </View>
              {/* Input name */}
              <Input
                placeholder="Introduce tu nombre"
                onChangeText={(value: string) => (nameRef.current = value)}
                icon={
                  <Icons.UsersIcon
                    size={verticalScale(26)}
                    color={colors.neutral600}
                  />
                }
              />
              {/* Input email */}
              <Input
                placeholder="Introduce tu correo electrónico"
                onChangeText={(value: string) => (emailRef.current = value)}
                icon={
                  <Icons.AtIcon
                    size={verticalScale(26)}
                    color={colors.neutral600}
                  />
                }
              />
              {/* Input password */}
              <Input
                placeholder="Introduce tu contraseña"
                secureTextEntry={!showPass}
                onChangeText={(value: string) => (passwordRef.current = value)}
                icon={
                  <Icons.LockIcon
                    size={verticalScale(26)}
                    color={colors.neutral600}
                  />
                }
                iconRight={
                  showPass ? (
                    <Icons.EyeIcon
                      size={verticalScale(26)}
                      color={colors.neutral600}
                    />
                  ) : (
                    <Icons.EyeClosedIcon
                      size={verticalScale(26)}
                      color={colors.neutral600}
                    />
                  )
                }
                onPressIcon={handleShowPass}
              />

              {/* DropdownList type gender */}
              <Dropdown
                style={styles.dropdownContainer}
                activeColor={colors.neutral700}
                placeholderStyle={styles.dropdownPlaceHolder}
                selectedTextStyle={styles.dropdownSelectedText}
                iconStyle={styles.dropdownIcon}
                data={genderTypes}
                maxHeight={300}
                labelField="label"
                valueField="value"
                itemTextStyle={styles.dropdownItemText}
                itemContainerStyle={styles.dropdownItemContainer}
                containerStyle={styles.dropdownListContainer}
                placeholder={"Seleccionar genero"}
                value={genderType}
                onChange={(item) => {
                  setGenderType(item.value);
                }}
              />

              <View style={{ marginTop: spacingY._25, gap: spacingY._15 }}>
                <Button loading={isLoading} onPress={handleRegister}>
                  <Typo size={20} color={colors.black} fontWeight={"bold"}>
                    Inscribirse
                  </Typo>
                </Button>

                <View style={styles.footer}>
                  <Typo>¿Ya tienes una cuenta?</Typo>
                  <Pressable onPress={() => router.push("/(auth)/login")}>
                    <Typo color={colors.primaryDark} fontWeight={"bold"}>
                      Acceso
                    </Typo>
                  </Pressable>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </ScreenWrapper>
    </KeyboardAvoidingView>
  );
};

export default Register;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // gap:spacingY._30,
    // marginHorizontal: spacingX._20,
    justifyContent: "space-between",
  },
  header: {
    paddingHorizontal: spacingX._20,
    paddingTop: spacingY._15,
    paddingBottom: spacingY._25,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  content: {
    flex: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: radius._50,
    borderTopRightRadius: radius._50,
    borderCurve: "continuous",
    paddingHorizontal: spacingX._20,
    paddingTop: spacingY._20,
  },
  form: {
    gap: spacingY._15,
    marginTop: spacingY._20,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },
  dropdownContainer: {
    height: verticalScale(56),
    borderWidth: 1,
    borderColor: colors.neutral200,
    paddingHorizontal: spacingY._15,
    borderRadius: radius.full,
    borderCurve: "continuous",
    backgroundColor: colors.neutral100,
  },
  dropdownItemText: {
    color: colors.white,
  },
  dropdownSelectedText: {
    color: colors.text,
    fontSize: verticalScale(14),
  },
  dropdownListContainer: {
    backgroundColor: colors.neutral900,
    borderRadius: radius._15,
    borderCurve: "continuous",
    paddingVertical: spacingY._7,
    top: 5,
    borderColor: colors.neutral500,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 5,
  },
  dropdownPlaceHolder: {
    color: colors.neutral400,
    fontSize: verticalScale(14),
  },
  dropdownItemContainer: {
    borderRadius: radius._15,
    marginHorizontal: spacingX._7,
  },
  dropdownIcon: {
    height: verticalScale(30),
    tintColor: colors.neutral300,
  },
});
