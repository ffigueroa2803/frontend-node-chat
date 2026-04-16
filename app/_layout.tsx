import AppShell from "@/components/AppShell";
import Loading from "@/components/Loading";
import { persistor, store } from "@/redux/store";
import { Slot } from "expo-router";
import { Provider as ProviderRedux } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

const Layout = () => {
  return (
    <ProviderRedux store={store}>
      <PersistGate loading={<Loading />} persistor={persistor}>
        <AppShell>
          <Slot />
        </AppShell>
      </PersistGate>
    </ProviderRedux>
  );
};

export default Layout;
