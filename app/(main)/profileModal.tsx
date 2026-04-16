import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { colors, spacingX, spacingY } from "@/constants/theme";
import { scale, verticalScale } from "@/utils/styling";
import ScreenWrapper from "@/components/ScreenWrapper";
import Header from "@/components/Header";
import BackButton from "@/components/BackButton";
import Avatar from "@/components/Avatar";
import { PencilIcon, SignOutIcon } from "phosphor-react-native";
import Typo from "@/components/Typo";
import Input from "@/components/Input";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { UserDataProps } from "@/types";
import Button from "@/components/Button";
import { resetAuth, setCredentials } from "@/redux/features/auth/authSlice";
import { persistor } from "@/redux/store";
import {
  authApi,
  useLogoutMutation,
  useUpdatePictureMutation,
} from "@/redux/services/auth/authApi";
import { disconnectSocket } from "@/socket/socket";
import { updateProfile } from "@/socket/socketEvents";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { setGlobalLoading } from "@/redux/features/ui/uiSlice";
import { resetSocket } from "@/redux/features/socket/socketSlice";
import { deleteToken } from "@/redux/utils/secureStore";

const ProfileModal = () => {
  const route = useRouter();

  const dispatch = useAppDispatch();

  const { user } = useAppSelector((state) => state.auth);

  const [logout, { isLoading }] = useLogoutMutation();
  const [updatePicture, { isLoading: isLoadingPicture }] =
    useUpdatePictureMutation();

  const [loading, setLoading] = useState(false);

  const [userData, setUserData] = useState<UserDataProps>({
    name: "",
    email: "",
    avatar: null,
  });

  const handleLogout = async () => {
    dispatch(setGlobalLoading(true));

    try {
      await logout().unwrap();
    } catch (error) {
      console.log("Logout remoto falló:", error);
    } finally {
      try {
        await deleteToken("refreshToken");
      } catch (error) {
        console.log("Error al borrar refresh token:", error);
      }

      try {
        await disconnectSocket();
      } catch (error) {
        console.log("Error al desconectar socket:", error);
      }

      dispatch(resetAuth());
      dispatch(resetSocket());
      dispatch(authApi.util.resetApiState());

      try {
        await persistor.purge();
      } catch (error) {
        console.log("Error al purgar persistencia:", error);
      }

      dispatch(setGlobalLoading(false));
    }
  };

  const showLogoutAlert = () => {
    Alert.alert(
      "Confirmar",
      "¿Estás seguro de que quieres cerrar sesión?",
      [
        {
          text: "Cancelar",
          onPress: () => console.log("Modal cerrado"),
          style: "cancel",
        },
        {
          text: "Salir",
          onPress: () => handleLogout(),
          style: Platform.OS === "ios" ? "destructive" : "default",
        },
      ],
      { cancelable: true },
    );
  };

  const onSubmit = async () => {
    let { name, avatar } = userData;

    if (!name.trim()) {
      Alert.alert("Error", "Por favor, completa todos los campos");
      return;
    }

    try {
      let data = {
        name,
        avatar,
      };

      if (avatar && avatar?.base64) {
        setLoading(true);
        // Aquí ya tienes el base64
        const base64Img = `data:${avatar?.mimeType};base64,${avatar?.base64}`;
        const formData = { avatar: base64Img };
        const res = await updatePicture(formData).unwrap();
        if (res?.success) {
          data.avatar = res?.data?.avatar;
        } else {
          Alert.alert(
            "Error",
            res?.message || "No se pudo actualizar la imagen",
          );
          setLoading(false);
          return;
        }
      }

      updateProfile(data);
    } catch (error) {
      console.log(error);
    }
  };

  const processUpdateProfile = (res: any) => {
    console.log("got res: ", res);
    setLoading(false);
    if (res?.success) {
      dispatch(setCredentials({ user: { ...user, ...res?.data } }));
      route.back();
    } else {
      Alert.alert("User: ", res?.msg);
    }
  };

  const onPickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      // allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    // console.log(result);

    if (!result.canceled) {
      setUserData({ ...userData, avatar: result.assets[0] });
      // setImage(result.assets[0].uri);
    }
  };

  useEffect(() => {
    setUserData({
      name: user?.name || "",
      email: user?.email || "",
      avatar: user?.avatar || null,
    });
  }, [user]);

  useEffect(() => {
    updateProfile(processUpdateProfile);

    return () => {
      updateProfile(processUpdateProfile, true);
    };
  }, []);

  return (
    <ScreenWrapper isModal={true}>
      <View style={styles.container}>
        <Header
          title={"Modificar perfil"}
          leftIcon={
            Platform.OS === "android" && (
              <BackButton
                color={colors.black}
                style={{ backgroundColor: colors.neutral300 }}
              />
            )
          }
          style={{ marginVertical: spacingY._15 }}
        />

        {/* Form */}
        <ScrollView style={styles.form}>
          <View style={styles.avatarContainer}>
            <Avatar uri={userData?.avatar} size={170} />
            <TouchableOpacity style={styles.editIcon} onPress={onPickImage}>
              <PencilIcon size={verticalScale(20)} color={colors.neutral800} />
            </TouchableOpacity>
          </View>

          <View style={{ gap: spacingY._20 }}>
            {/* Email */}
            <View style={styles.inputContainer}>
              <Typo style={{ paddingLeft: spacingX._10 }}>Correo</Typo>

              <Input
                value={userData?.email}
                containerStyle={{
                  borderColor: colors.neutral350,
                  paddingLeft: spacingX._20,
                  backgroundColor: colors.neutral300,
                }}
                onChangeText={(value) =>
                  setUserData({ ...userData, email: value })
                }
                editable={false}
              />
            </View>
            {/* Name */}
            <View style={styles.inputContainer}>
              <Typo style={{ paddingLeft: spacingX._10 }}>Nombre</Typo>

              <Input
                value={userData?.name}
                containerStyle={{
                  borderColor: colors.neutral350,
                  paddingLeft: spacingX._20,
                  // backgroundColor: colors.neutral300,
                }}
                onChangeText={(value) =>
                  setUserData({ ...userData, name: value })
                }
                // editable={false}
              />
            </View>
          </View>
        </ScrollView>
      </View>

      <View style={styles.footer}>
        {!loading && (
          <Button
            style={{
              backgroundColor: colors.rose,
              height: verticalScale(56),
              width: verticalScale(56),
            }}
            onPress={showLogoutAlert}
            loading={isLoading}
          >
            <SignOutIcon
              size={verticalScale(30)}
              color={colors.white}
              weight="bold"
            />
          </Button>
        )}

        <Button
          style={{ flex: 1 }}
          onPress={onSubmit}
          loading={loading || isLoadingPicture}
        >
          <Typo color={colors.black} fontWeight={"700"}>
            Guardar
          </Typo>
        </Button>
      </View>
    </ScreenWrapper>
  );
};

export default ProfileModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: spacingY._20,
    // paddingVertical: spacingY._30,
  },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    paddingHorizontal: spacingX._20,
    gap: scale(12),
    paddingTop: spacingY._15,
    borderColor: colors.neutral200,
    marginBottom: spacingY._10,
    borderTopWidth: 1,
  },
  form: {
    gap: spacingY._30,
    marginTop: spacingY._15,
  },
  avatarContainer: {
    position: "relative",
    alignSelf: "center",
  },
  avatar: {
    alignSelf: "center",
    backgroundColor: colors.neutral300,
    height: verticalScale(135),
    width: verticalScale(135),
    borderRadius: 200,
    borderWidth: 1,
    borderColor: colors.neutral500,
    // overflow: "hidden",
    // position: "relative",
  },
  editIcon: {
    position: "absolute",
    bottom: spacingY._5,
    right: spacingY._7,
    borderRadius: 100,
    backgroundColor: colors.neutral100,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
    padding: spacingY._7,
  },
  inputContainer: {
    gap: spacingY._7,
  },
});
