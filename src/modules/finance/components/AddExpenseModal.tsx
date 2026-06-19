import { Modal, Pressable, Text, View } from "react-native";

type AddExpenseModalProps = {
  visible: boolean;
  onClose: () => void;
  isDark: boolean;
};

export function AddExpenseModal({ visible, onClose, isDark }: AddExpenseModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        onPress={onClose}
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.5)",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: 360,
            borderRadius: 16,
            backgroundColor: isDark ? "#14141f" : "#ffffff",
            padding: 24,
            gap: 16,
          }}
        >
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              alignItems: "center",
              justifyContent: "center",
              alignSelf: "center",
              backgroundColor: "rgba(59, 130, 246, 0.15)",
            }}
          >
            <Text style={{ fontSize: 28 }}>🚧</Text>
          </View>

          <Text
            style={{
              fontSize: 18,
              fontWeight: "700",
              textAlign: "center",
              color: isDark ? "#ffffff" : "#111827",
            }}
          >
            Adding expenses is coming soon
          </Text>
          <Text
            style={{
              fontSize: 14,
              textAlign: "center",
              color: isDark ? "#9ca3af" : "#6b7280",
              lineHeight: 20,
            }}
          >
            You can browse existing transactions in the meantime. The mobile
            app reads the same data as the web app.
          </Text>

          <Pressable
            onPress={onClose}
            style={{
              paddingVertical: 12,
              borderRadius: 10,
              backgroundColor: "#3b82f6",
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#ffffff", fontSize: 14, fontWeight: "600" }}>
              Got it
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}