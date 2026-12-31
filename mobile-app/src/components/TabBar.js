import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../constants/theme.js";

const tabs = [
  { id: "home", label: "Home", icon: "home-outline" },
  { id: "products", label: "Discover", icon: "search-outline" },
  { id: "chat", label: "Chat", icon: "chatbubble-outline" },
  { id: "cart", label: "Cart", icon: "cart-outline" },
];

export function TabBar({ activeScreen, onSelect, cartCount }) {
  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {tabs.map(({ id, label, icon }) => {
        const selected = id === activeScreen;
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => onSelect(id)}
            style={styles.tab}
          >
            <View style={styles.iconWrap}>
              <Ionicons
                name={icon}
                size={20}
                color={selected ? colors.primary : colors.secondary}
              />
              {id === "cart" && cartCount > 0 && (
                <View style={styles.count}>
                  <Text style={styles.countText}>{cartCount > 99 ? "99+" : cartCount}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.label, selected && styles.selected]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    paddingTop: 8,
    paddingBottom: 4,
  },
  tab: {
    minWidth: 62,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  iconWrap: {
    position: "relative",
  },
  label: {
    color: colors.secondary,
    fontSize: 11,
    fontWeight: "600",
  },
  selected: {
    color: colors.primary,
  },
  count: {
    position: "absolute",
    top: -7,
    right: -11,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  countText: {
    color: colors.surface,
    fontSize: 9,
    fontWeight: "800",
  },
});
