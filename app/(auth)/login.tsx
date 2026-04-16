import BackButton from "@/components/BackButton";
import Button from "@/components/Button";
import Input from "@/components/Input";
import ScreenWrapper from "@/components/ScreenWrapper";
import Typo from "@/components/Typo";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import {
  setAccessToken,
  setCredentials,
} from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import {
  useLazyProfileQuery,
  useLoginMutation,
} from "@/redux/services/auth/authApi";
import { saveToken } from "@/redux/utils/secureStore";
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

const Login = () => {
  const router = useRouter();

  const dispatch = useAppDispatch();

  const emailRef = useRef("");
  const passwordRef = useRef("");

  const [showPass, setShowPass] = useState(false);

  const [login, { isLoading }] = useLoginMutation();
  const [triggerGetMe] = useLazyProfileQuery();

  const handleShowPass = () => setShowPass(!showPass);

  const handleLogin = async () => {
    if (!emailRef.current || !passwordRef.current) {
      Alert.alert("Acceso", "Por favor rellene todos los campos.");
      return;
    }

    try {
      const res = await login({
        email: emailRef.current.trim(),
        password: passwordRef.current.trim(),
      }).unwrap();

      await saveToken("refreshToken", res?.refreshToken);

      dispatch(setAccessToken(res.accessToken));

      if (res?.success) {
        const response = await triggerGetMe().unwrap();
        dispatch(
          setCredentials({
            user: response?.data,
          }),
        );
        await connectSocket(res?.accessToken);
        router.replace("/(main)/home");
      }
    } catch (error: any) {
      console.log(error);
      Alert.alert(
        "Error de acceso",
        error.message || error.data?.message || error?.error,
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.white }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScreenWrapper showPattern={true}>
        <View style={styles.container}>
          <View style={styles.header}>
            <BackButton iconSize={28} />
            <Typo size={17} color={colors.white}>
              ¿Olvidaste tu contraseña?
            </Typo>
          </View>

          <View style={styles.content}>
            <ScrollView
              contentContainerStyle={styles.form}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
            >
              <View style={{ gap: spacingY._10, marginBottom: spacingY._15 }}>
                <Typo size={28} fontWeight={"600"}>
                  Bienvenido de nuevo
                </Typo>
                <Typo color={colors.neutral600}>¡Nos alegra verte!</Typo>
              </View>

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
              {/* Input name */}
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

              <View style={{ marginTop: spacingY._25, gap: spacingY._15 }}>
                <Button loading={isLoading} onPress={handleLogin}>
                  <Typo size={20} color={colors.black} fontWeight={"bold"}>
                    Acceso
                  </Typo>
                </Button>

                <View style={styles.footer}>
                  <Typo>¿No tienes una cuenta?</Typo>
                  <Pressable onPress={() => router.push("/(auth)/register")}>
                    <Typo color={colors.primaryDark} fontWeight={"bold"}>
                      Inscribirse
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

export default Login;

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
});
