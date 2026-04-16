import { Redirect } from "expo-router";
import { useAppSelector } from "@/redux/hooks";

const index = () => {
  const { accessToken } = useAppSelector((state) => state.auth);

  return <Redirect href={accessToken ? "/(main)/home" : "/(auth)/welcome"} />;
};

export default index;
