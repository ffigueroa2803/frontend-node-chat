import { DecodedTokenProps, ResponseProps } from "@/types";
import { jwtDecode } from "jwt-decode";
import moment from "moment";

const CLOUDINARY_API_URL = `https://api.cloudinary.com/v1_1/${process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`;

export const uploadFileToCloudinary = async (
  file: { uri?: string } | string,
  folderName: string
): Promise<ResponseProps> => {
  try {
    if (!file) return { success: true, data: null };

    //already uploaded file url
    if (typeof file === "string") return { success: true, data: file };

    if (file && file.uri) {
      const formData = new FormData();
      formData.append("file", {
        uri: file?.uri,
        type: "image/jpeg",
        name: file?.uri?.split("/").pop() || "file.jpg",
      } as any);

      formData.append(
        "upload_preset",
        process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET!
      );
      formData.append("folder", folderName);

      // const response = await axios.post(CLOUDINARY_API_URL,formData,{
      //   headers:{
      //     "Content-Type:"multipart/form-data"
      //   }
      // });

      // return { success: true,data:response?.data?.secure_url};

      return { success: true, data: {} };
    }

    return { success: true, data: null };
  } catch (error: any) {
    console.log("got error uploading file: ", error);
    return { success: false, msg: error.message || "Could not upload file" };
  }
};

export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const isEmail = (email: string) => {
  const regex =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return regex.test(email);
};

export const hasExpiredToken = (token: string) => {
  const { exp } = jwtDecode<DecodedTokenProps>(token);

  if (exp && exp < Date.now() / 1000) return true;

  return false;
};

export const getAvatarPath = (file: any, isGroup = false) => {
  if (file && typeof file == "string") return file;
  if (file && typeof file == "object") return file.uri;
  if (isGroup) return require("../assets/images/defaultGroupAvatar.png");
  return require("../assets/images/defaultAvatar.png");
};

export const getLastMessageDate = (lastMessage: any) => {
  if (!lastMessage?.createdAt) return null;

  const messageDate = moment(lastMessage.createdAt);
  const today = moment();

  if (messageDate.isSame(today, "day")) {
    return messageDate.format("h:mm A");
  }

  if (messageDate.isSame(today, "year")) {
    return messageDate.format("MMM D");
  }

  return messageDate.format("MMM D, YYYY");
};
