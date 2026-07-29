import { X } from "lucide-react-native";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";

import {
  FONT_SIZE_RANGE,
  LINE_HEIGHT_RANGE,
  PAGE_WIDTH_RANGE,
  READER_FONTS,
  READER_THEMES,
  THEME_ORDER,
  themeLabel,
  type ReaderSettings,
  type ReaderTheme,
} from "../reader";
import { ReaderSlider } from "./ReaderSlider";

type Props = {
  visible: boolean;
  onClose: () => void;
  settings: ReaderSettings;
  onChange: <K extends keyof ReaderSettings>(
    key: K,
    value: ReaderSettings[K],
  ) => void;
};

export function ReaderSettingsSheet({
  visible,
  onClose,
  settings,
  onChange,
}: Props) {
  const colors = READER_THEMES[settings.theme];
  const trackColor = `${colors.muted}44`;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Dismiss reading settings"
        onPress={onClose}
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.45)",
          justifyContent: "flex-end",
        }}
      >
        <Pressable
          onPress={() => {}}
          style={{
            backgroundColor: colors.bg,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            borderWidth: 1,
            borderColor: colors.border,
            maxHeight: "85%",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 20,
              paddingTop: 16,
              paddingBottom: 8,
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: "700", color: colors.text }}>
              Reading settings
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close reading settings"
              onPress={onClose}
              hitSlop={8}
              style={{ padding: 4 }}
            >
              <X size={18} color={colors.muted} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingBottom: 32,
              gap: 22,
            }}
          >
            <Section label="Theme" colors={colors}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {THEME_ORDER.map((t) => (
                  <ThemeSwatch
                    key={t}
                    theme={t}
                    active={settings.theme === t}
                    activeBorder={colors.text}
                    idleBorder={colors.border}
                    onPress={() => onChange("theme", t)}
                  />
                ))}
              </View>
            </Section>

            <Section label="Font" colors={colors}>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {READER_FONTS.map((font) => {
                  const active = settings.fontId === font.id;
                  return (
                    <Pressable
                      key={font.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={`Font ${font.label}`}
                      onPress={() => onChange("fontId", font.id)}
                      style={{
                        paddingHorizontal: 14,
                        paddingVertical: 8,
                        borderRadius: 10,
                        borderWidth: active ? 2 : 1,
                        borderColor: active ? colors.text : colors.border,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: font.family,
                          fontSize: 14,
                          fontWeight: active ? "700" : "500",
                          color: colors.text,
                        }}
                      >
                        {font.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </Section>

            <Section
              label={`Font size: ${settings.fontSize}px`}
              colors={colors}
            >
              <ReaderSlider
                accessibilityLabel="Font size"
                value={settings.fontSize}
                min={FONT_SIZE_RANGE.min}
                max={FONT_SIZE_RANGE.max}
                step={FONT_SIZE_RANGE.step}
                onChange={(v) => onChange("fontSize", v)}
                color={colors.text}
                trackColor={trackColor}
              />
            </Section>

            <Section
              label={`Line height: ${settings.lineHeight.toFixed(1)}`}
              colors={colors}
            >
              <ReaderSlider
                accessibilityLabel="Line height"
                value={settings.lineHeight}
                min={LINE_HEIGHT_RANGE.min}
                max={LINE_HEIGHT_RANGE.max}
                step={LINE_HEIGHT_RANGE.step}
                onChange={(v) => onChange("lineHeight", v)}
                color={colors.text}
                trackColor={trackColor}
              />
            </Section>

            <Section
              label={`Page width: ${settings.pageWidth}px`}
              colors={colors}
            >
              <ReaderSlider
                accessibilityLabel="Page width"
                value={settings.pageWidth}
                min={PAGE_WIDTH_RANGE.min}
                max={PAGE_WIDTH_RANGE.max}
                step={PAGE_WIDTH_RANGE.step}
                onChange={(v) => onChange("pageWidth", v)}
                color={colors.text}
                trackColor={trackColor}
              />
              <Text style={{ fontSize: 11, color: colors.muted }}>
                Caps the column on wide screens.
              </Text>
            </Section>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function Section({
  label,
  colors,
  children,
}: {
  label: string;
  colors: { muted: string };
  children: React.ReactNode;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontSize: 12, color: colors.muted, fontWeight: "600" }}>
        {label}
      </Text>
      {children}
    </View>
  );
}

function ThemeSwatch({
  theme,
  active,
  activeBorder,
  idleBorder,
  onPress,
}: {
  theme: ReaderTheme;
  active: boolean;
  activeBorder: string;
  idleBorder: string;
  onPress: () => void;
}) {
  const swatch = READER_THEMES[theme];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${themeLabel(theme)} theme`}
      onPress={onPress}
      style={{
        width: 44,
        height: 44,
        borderRadius: 10,
        backgroundColor: swatch.bg,
        borderWidth: active ? 2.5 : 1,
        borderColor: active ? activeBorder : idleBorder,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: "700", color: swatch.text }}>
        Aa
      </Text>
    </Pressable>
  );
}
