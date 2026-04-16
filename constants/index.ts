import { Platform } from "react-native";

const API_URL =
  Platform.OS === "android"
    ? "http://localhost:8000"
    : "http://192.168.18.24:8000";
