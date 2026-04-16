import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { spacingX, spacingY } from "@/constants/theme";
import { ConversationListItemProps } from "@/types";
import Avatar from "./Avatar";
import Typo from "./Typo";
import { getLastMessageDate } from "@/utils";

const ConversationItem = ({
  item,
  showDivider,
  isGroup,
  router,
}: ConversationListItemProps) => {
  const isDirect = item.type === "direct";

  const openConversation = () => {};

  return (
    <View>
      <TouchableOpacity
        style={styles.conversationItem}
        onPress={openConversation}
      >
        <View>
          <Avatar uri={null} isGroup={item?.type === "group"} />
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.row}>
            <Typo size={17} fontWeight={"600"}>
              {item?.name}
            </Typo>

            {item?.lastMessage && (
              <Typo size={15}>{getLastMessageDate(item?.lastMessage)}</Typo>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default ConversationItem;

const styles = StyleSheet.create({
  conversationItem: {
    gap: spacingX._10,
    marginVertical: spacingY._12,
    flexDirection: "row",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dividir: {
    height: 1,
    width: "95%",
    alignSelf: "center",
    backgroundColor: "rgba(0, 0, 0, 0.07)",
  },
});
