import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { themes, type Theme } from "./src/data/themes";
import { words, type Word } from "./src/data/words";

type Tab = "home" | "dictionary" | "settings";

const tabs: Tab[] = ["home", "dictionary", "settings"];
const logo = require("./assets/appLogo.png");
const storageKeys = {
  activeThemeId: "littleLexicon.activeThemeId",
  customThemes: "littleLexicon.customThemes",
  darkMode: "littleLexicon.darkMode",
  savedWords: "littleLexicon.savedWords",
  wordIndex: "littleLexicon.wordIndex",
};
const cardColorOptions = [
  "#fff8ee",
  "#fbfcf7",
  "#f8f3ec",
  "#f2f0e7",
  "#edf0ea",
  "#fff7ea",
  "#f7eadf",
  "#f1e6d7",
  "#eee5d4",
  "#e8ebe2",
  "#f9f5ed",
  "#fffaf2",
  "#f3eee8",
  "#eef2ef",
];
const textColorOptions = [
  "#4a3328",
  "#242927",
  "#3b332c",
  "#2f2520",
  "#53341f",
  "#3f3329",
  "#1f2422",
  "#46372d",
  "#5b4133",
  "#343a35",
  "#2c2d29",
  "#60402f",
];
const accentColorOptions = [
  "#d98e5f",
  "#5f8f8a",
  "#8a9270",
  "#e0a64b",
  "#c7af8c",
  "#74794e",
  "#c97856",
  "#b96f4f",
  "#9aa67d",
  "#6f9a83",
  "#7ba7a3",
  "#d7a96d",
  "#bb8f6a",
  "#aebd9a",
  "#d5896f",
  "#8b7f62",
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [activeThemeId, setActiveThemeId] = useState(themes[0].id);
  const [customThemes, setCustomThemes] = useState<Theme[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [customName, setCustomName] = useState("My Palette");
  const [customCard, setCustomCard] = useState("#fff8ee");
  const [customText, setCustomText] = useState("#4a3328");
  const [customAccent, setCustomAccent] = useState("#d98e5f");
  const [pendingDeleteThemeId, setPendingDeleteThemeId] = useState("");
  const [wordIndex, setWordIndex] = useState(0);
  const [wordMotion, setWordMotion] = useState<"side" | "up">("side");
  const [showExample, setShowExample] = useState(false);
  const [savedWords, setSavedWords] = useState<Word[]>([]);
  const contentAnim = useRef(new Animated.Value(1)).current;
  const wordAnim = useRef(new Animated.Value(1)).current;
  const paletteAnim = useRef(new Animated.Value(1)).current;
  const scrollY = useRef(new Animated.Value(0)).current;

  const allThemes = [...themes, ...customThemes];
  const theme = allThemes.find((item) => item.id === activeThemeId) ?? themes[0];
  const colors = isDarkMode ? getDarkModeColors(theme.colors) : theme.colors;
  const currentWord = words[wordIndex % words.length];
  const detail = showExample ? currentWord.example : currentWord.short;
  const today = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
  const headerAnimatedStyle = {
    opacity: scrollY.interpolate({
      inputRange: [0, 110],
      outputRange: [1, 0.92],
      extrapolate: "clamp",
    }),
    transform: [
      {
        translateY: scrollY.interpolate({
          inputRange: [0, 110],
          outputRange: [0, -10],
          extrapolate: "clamp",
        }),
      },
    ],
  };
  const paletteAnimatedStyle = {
    transform: [
      {
        scale: paletteAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.985, 1],
        }),
      },
    ],
  };
  const tabAnimatedStyle = {
    opacity: contentAnim,
    transform: [
      {
        translateY: contentAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [16, 0],
        }),
      },
    ],
  };
  const wordAnimatedStyle = {
    opacity: wordAnim,
    transform: [
      {
        translateX: wordAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [wordMotion === "side" ? 18 : 0, 0],
        }),
      },
      {
        translateY: wordAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [wordMotion === "up" ? 18 : 0, 0],
        }),
      },
    ],
  };

  useEffect(() => {
    async function loadSavedState() {
      const [savedThemeId, savedCustomThemes, savedDarkMode, savedDictionary, savedWordIndex] = await Promise.all([
        AsyncStorage.getItem(storageKeys.activeThemeId),
        AsyncStorage.getItem(storageKeys.customThemes),
        AsyncStorage.getItem(storageKeys.darkMode),
        AsyncStorage.getItem(storageKeys.savedWords),
        AsyncStorage.getItem(storageKeys.wordIndex),
      ]);

      if (savedCustomThemes) {
        setCustomThemes(JSON.parse(savedCustomThemes));
      }

      if (savedDictionary) {
        setSavedWords(JSON.parse(savedDictionary));
      }

      if (savedDarkMode) {
        setIsDarkMode(savedDarkMode === "true");
      }

      if (savedWordIndex) {
        setWordIndex(Number(savedWordIndex));
      }

      if (savedThemeId) {
        setActiveThemeId(savedThemeId);
      }
    }

    loadSavedState();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(storageKeys.activeThemeId, activeThemeId);
  }, [activeThemeId]);

  useEffect(() => {
    AsyncStorage.setItem(storageKeys.customThemes, JSON.stringify(customThemes));
  }, [customThemes]);

  useEffect(() => {
    AsyncStorage.setItem(storageKeys.darkMode, String(isDarkMode));
  }, [isDarkMode]);

  useEffect(() => {
    AsyncStorage.setItem(storageKeys.savedWords, JSON.stringify(savedWords));
  }, [savedWords]);

  useEffect(() => {
    AsyncStorage.setItem(storageKeys.wordIndex, String(wordIndex));
  }, [wordIndex]);

  function saveWord() {
    setSavedWords((currentSavedWords) => {
      const alreadySaved = currentSavedWords.some((item) => item.word === currentWord.word);
      return alreadySaved ? currentSavedWords : [currentWord, ...currentSavedWords];
    });
  }

  function nextWord() {
    animateWordChange("up", () => {
      setWordIndex((currentIndex) => (currentIndex + 1) % words.length);
      setShowExample(false);
    });
  }

  function toggleExample() {
    animateWordChange("side", () => {
      setShowExample((value) => !value);
    });
  }

  function animateWordChange(motion: "side" | "up", update: () => void) {
    setWordMotion(motion);
    wordAnim.setValue(0);
    update();

    Animated.timing(wordAnim, {
      toValue: 1,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }

  function changeTab(nextTab: Tab) {
    if (nextTab === activeTab) {
      return;
    }

    contentAnim.setValue(0);
    setActiveTab(nextTab);

    Animated.timing(contentAnim, {
      toValue: 1,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }

  function selectTheme(themeId: string) {
    setActiveThemeId(themeId);
    setPendingDeleteThemeId("");
    paletteAnim.setValue(0);

    Animated.timing(paletteAnim, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }

  function createCustomTheme() {
    const name = customName.trim() || `Custom ${customThemes.length + 1}`;
    const customTheme: Theme = {
      id: `custom-${Date.now()}`,
      name,
      mood: "saved custom",
      colors: {
        background: blendHex(customCard, "#f7f0e6", 0.28),
        card: customCard,
        primaryText: customText,
        secondaryText: blendHex(customText, customCard, 0.36),
        accent: customAccent,
        border: blendHex(customCard, customText, 0.16),
        shadow: customText,
      },
    };

    setCustomThemes((currentThemes) => [...currentThemes, customTheme]);
    selectTheme(customTheme.id);
  }

  function requestDeleteTheme(themeId: string) {
    if (pendingDeleteThemeId === themeId) {
      setCustomThemes((currentThemes) => currentThemes.filter((item) => item.id !== themeId));
      setPendingDeleteThemeId("");

      if (activeThemeId === themeId) {
        setActiveThemeId(themes[0].id);
      }

      return;
    }

    setPendingDeleteThemeId(themeId);
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDarkMode ? "light" : "dark"} />
      <View style={styles.phoneFrame}>
        <Animated.View
          style={[
            styles.appSurface,
            { backgroundColor: colors.background },
            paletteAnimatedStyle,
          ]}
        >
          <Animated.View
            style={[styles.header, { borderBottomColor: colors.border }, headerAnimatedStyle]}
          >
            <Image source={logo} style={[styles.logo, { backgroundColor: colors.card }]} />
            <View>
              <Text style={[styles.eyebrow, { color: colors.secondaryText }]}>Today</Text>
              <Text style={[styles.appTitle, { color: colors.primaryText }]}>Little Lexicon</Text>
              <Text style={[styles.date, { color: colors.secondaryText }]}>{today}</Text>
            </View>
          </Animated.View>

          <Animated.ScrollView
            contentContainerStyle={styles.content}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
              useNativeDriver: true,
            })}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
          >
            <Animated.View style={[styles.tabContent, tabAnimatedStyle]}>
            {activeTab === "home" && (
              <View>
                <View
                  style={[
                    styles.wordCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      shadowColor: colors.shadow,
                    },
                  ]}
                >
                  <View style={styles.wordCardTop}>
                    <Text style={[styles.eyebrow, { color: colors.secondaryText }]}>
                      {currentWord.type}
                    </Text>
                    <Pressable
                      onPress={saveWord}
                      style={({ pressed }) => [
                        styles.primaryButton,
                        { backgroundColor: colors.accent, opacity: pressed ? 0.72 : 1 },
                      ]}
                    >
                      <Text style={[styles.primaryButtonText, { color: colors.card }]}>Save</Text>
                    </Pressable>
                  </View>

                  <Animated.View style={[styles.wordMotion, wordAnimatedStyle]}>
                    <Text
                      adjustsFontSizeToFit
                      numberOfLines={1}
                      style={[styles.wordTitle, { color: colors.primaryText }]}
                    >
                      {currentWord.word}
                    </Text>
                    <Text style={[styles.definition, { color: colors.secondaryText }]}>{detail}</Text>
                  </Animated.View>

                  <View style={styles.actionRow}>
                    <Pressable
                      onPress={toggleExample}
                      style={({ pressed }) => [
                        styles.secondaryButton,
                        { borderColor: colors.border, opacity: pressed ? 0.72 : 1 },
                      ]}
                    >
                      <Text style={[styles.secondaryButtonText, { color: colors.primaryText }]}>
                        {showExample ? "Definition" : "Example"}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={nextWord}
                      style={({ pressed }) => [
                        styles.secondaryButton,
                        { borderColor: colors.border, opacity: pressed ? 0.72 : 1 },
                      ]}
                    >
                      <Text style={[styles.secondaryButtonText, { color: colors.primaryText }]}>
                        Next word
                      </Text>
                    </Pressable>
                  </View>
                </View>

                <View style={styles.previewRow}>
                  <Animated.View
                    style={[
                      styles.widgetPreview,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                        shadowColor: colors.shadow,
                      },
                      wordAnimatedStyle,
                    ]}
                  >
                    <Text style={[styles.widgetLabel, { color: colors.accent }]}>WORD</Text>
                    <Text
                      adjustsFontSizeToFit
                      numberOfLines={1}
                      style={[styles.widgetWord, { color: colors.primaryText }]}
                    >
                      {currentWord.word}
                    </Text>
                    <Text numberOfLines={2} style={[styles.widgetDetail, { color: colors.secondaryText }]}>
                      {currentWord.short}
                    </Text>
                  </Animated.View>

                  <Animated.View
                    style={[
                      styles.lockPreview,
                      { backgroundColor: colors.card, borderColor: colors.border },
                      wordAnimatedStyle,
                    ]}
                  >
                    <Text style={[styles.lockWord, { color: colors.primaryText }]}>
                      {currentWord.word}
                    </Text>
                    <Text style={[styles.lockDetail, { color: colors.secondaryText }]}>
                      {currentWord.lock}
                    </Text>
                  </Animated.View>
                </View>
              </View>
            )}

            {activeTab === "dictionary" && (
              <View>
                <SectionHeading label="Saved" title="Dictionary" colors={colors} />
                {savedWords.length === 0 ? (
                  <View style={[styles.emptyState, { borderColor: colors.border }]}>
                    <Text style={[styles.definition, { color: colors.secondaryText }]}>
                      Saved words will collect here.
                    </Text>
                  </View>
                ) : (
                  savedWords.map((item) => (
                    <View
                      key={item.word}
                      style={[
                        styles.savedItem,
                        { backgroundColor: colors.card, borderColor: colors.border },
                      ]}
                    >
                      <Text style={[styles.savedWord, { color: colors.primaryText }]}>
                        {item.word}
                      </Text>
                      <Text style={[styles.savedDefinition, { color: colors.secondaryText }]}>
                        {item.short}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            )}

            {activeTab === "settings" && (
              <View>
                <SectionHeading label="Style" title="Palette" colors={colors} />
                <Pressable
                  onPress={() => setIsDarkMode((value) => !value)}
                  style={({ pressed }) => [
                    styles.modeToggle,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      opacity: pressed ? 0.76 : 1,
                    },
                  ]}
                >
                  <View>
                    <Text style={[styles.modeTitle, { color: colors.primaryText }]}>Dark mode</Text>
                    <Text style={[styles.modeSubtitle, { color: colors.secondaryText }]}>
                      {isDarkMode ? "Warm night palette enabled" : "Tap to switch the app darker"}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.modeSwitch,
                      {
                        backgroundColor: isDarkMode ? colors.accent : colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.modeSwitchThumb,
                        {
                          backgroundColor: colors.card,
                          transform: [{ translateX: isDarkMode ? 22 : 0 }],
                        },
                      ]}
                    />
                  </View>
                </Pressable>
                <View style={styles.themeGrid}>
                  {allThemes.map((item) => {
                    const isCustomTheme = item.id.startsWith("custom-");
                    const isConfirmingDelete = pendingDeleteThemeId === item.id;

                    return (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        selectTheme(item.id);
                      }}
                      style={({ pressed }) => [
                        styles.themeCard,
                        {
                          backgroundColor: item.colors.card,
                          borderColor: activeThemeId === item.id ? colors.accent : item.colors.border,
                          opacity: pressed ? 0.72 : 1,
                        },
                      ]}
                    >
                      <View style={styles.themeCardHeader}>
                        <View style={styles.themeCopy}>
                          <Text style={[styles.themeName, { color: item.colors.primaryText }]}>
                            {item.name}
                          </Text>
                          <Text style={[styles.themeMood, { color: item.colors.secondaryText }]}>
                            {item.mood}
                          </Text>
                        </View>
                        {isCustomTheme && (
                          <Pressable
                            onPress={() => requestDeleteTheme(item.id)}
                            style={[
                              styles.deleteButton,
                              { backgroundColor: isConfirmingDelete ? colors.accent : "transparent" },
                            ]}
                          >
                            <Text
                              style={[
                                styles.deleteButtonText,
                                {
                                  color: isConfirmingDelete ? colors.card : item.colors.secondaryText,
                                },
                              ]}
                            >
                              {isConfirmingDelete ? "Sure?" : "Delete"}
                            </Text>
                          </Pressable>
                        )}
                      </View>
                      <View style={styles.swatchRow}>
                        {[
                          item.colors.background,
                          item.colors.card,
                          item.colors.primaryText,
                          item.colors.accent,
                        ].map((swatch) => (
                          <View
                            key={swatch}
                            style={[styles.swatch, { backgroundColor: swatch }]}
                          />
                        ))}
                      </View>
                    </Pressable>
                  );
                  })}
                </View>

                <View style={[styles.customPaletteForm, { borderColor: colors.border, backgroundColor: colors.card }]}>
                  <Text style={[styles.formTitle, { color: colors.primaryText }]}>Custom palette</Text>
                  <TextInput
                    value={customName}
                    onChangeText={setCustomName}
                    placeholder="Palette name"
                    placeholderTextColor={colors.secondaryText}
                    style={[
                      styles.textInput,
                      {
                        borderColor: colors.border,
                        color: colors.primaryText,
                      },
                    ]}
                  />
                  <PaletteField
                    label="Card"
                    value={customCard}
                    onSelect={setCustomCard}
                    options={cardColorOptions}
                    colors={colors}
                  />
                  <PaletteField
                    label="Text"
                    value={customText}
                    onSelect={setCustomText}
                    options={textColorOptions}
                    colors={colors}
                  />
                  <PaletteField
                    label="Accent"
                    value={customAccent}
                    onSelect={setCustomAccent}
                    options={accentColorOptions}
                    colors={colors}
                  />
                  <Pressable
                    onPress={createCustomTheme}
                    style={({ pressed }) => [
                      styles.savePaletteButton,
                      { backgroundColor: colors.accent, opacity: pressed ? 0.72 : 1 },
                    ]}
                  >
                    <Text style={[styles.primaryButtonText, { color: colors.card }]}>
                      Save palette
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
            </Animated.View>
          </Animated.ScrollView>

          <View style={[styles.tabBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => changeTab(tab)}
                  style={[
                    styles.tabButton,
                    isActive && { backgroundColor: colors.primaryText },
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      { color: isActive ? colors.card : colors.secondaryText },
                    ]}
                  >
                    {tab}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

function PaletteField({
  label,
  value,
  onSelect,
  options,
  colors,
}: {
  label: string;
  value: string;
  onSelect: (value: string) => void;
  options: string[];
  colors: Theme["colors"];
}) {
  return (
    <View style={styles.paletteField}>
      <Text style={[styles.paletteFieldLabel, { color: colors.secondaryText }]}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.colorWheel}
      >
        {options.map((option) => {
          const isSelected = option.toLowerCase() === value.toLowerCase();

          return (
            <Pressable
              key={option}
              accessibilityLabel={`${label} color ${option}`}
              onPress={() => onSelect(option)}
              style={[
                styles.colorSwatchButton,
                {
                  backgroundColor: option,
                  borderColor: isSelected ? colors.accent : colors.border,
                },
                isSelected && styles.colorSwatchButtonSelected,
              ]}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}

function blendHex(colorA: string, colorB: string, amount: number) {
  const a = hexToRgb(colorA);
  const b = hexToRgb(colorB);

  return rgbToHex({
    r: Math.round(a.r + (b.r - a.r) * amount),
    g: Math.round(a.g + (b.g - a.g) * amount),
    b: Math.round(a.b + (b.b - a.b) * amount),
  });
}

function hexToRgb(hex: string) {
  const safeHex = /^#[0-9a-f]{6}$/i.test(hex) ? hex : "#fff8ee";
  const value = Number.parseInt(safeHex.replace("#", ""), 16);

  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function rgbToHex({ r, g, b }: { r: number; g: number; b: number }) {
  return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

function getDarkModeColors(colors: Theme["colors"]): Theme["colors"] {
  return {
    background: "#191714",
    card: "#24211d",
    primaryText: "#fff8ee",
    secondaryText: "#c8b9a7",
    accent: colors.accent,
    border: "#3a332d",
    shadow: "#000000",
  };
}

function SectionHeading({
  label,
  title,
  colors,
}: {
  label: string;
  title: string;
  colors: Theme["colors"];
}) {
  return (
    <View style={[styles.sectionHeading, { borderBottomColor: colors.border }]}>
      <Text style={[styles.eyebrow, { color: colors.secondaryText }]}>{label}</Text>
      <Text style={[styles.sectionTitle, { color: colors.primaryText }]}>{title}</Text>
    </View>
  );
}

const displayFont = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "serif",
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  phoneFrame: {
    flex: 1,
    padding: 16,
  },
  appSurface: {
    flex: 1,
    overflow: "hidden",
    borderRadius: 28,
  },
  header: {
    minHeight: 126,
    flexDirection: "row",
    gap: 14,
    alignItems: "flex-start",
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 18,
    borderBottomWidth: 1,
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 8,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  appTitle: {
    marginTop: 4,
    fontSize: 25,
    fontWeight: "900",
  },
  date: {
    marginTop: 10,
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  content: {
    padding: 22,
    paddingBottom: 104,
  },
  tabContent: {
    flex: 1,
  },
  wordCard: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 18,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.14,
    shadowRadius: 28,
    elevation: 6,
  },
  wordCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  primaryButton: {
    minHeight: 40,
    justifyContent: "center",
    borderRadius: 8,
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  wordTitle: {
    marginTop: 0,
    fontFamily: displayFont,
    fontSize: 74,
    lineHeight: 82,
  },
  definition: {
    fontSize: 17,
    lineHeight: 26,
  },
  wordMotion: {
    marginTop: 18,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 22,
  },
  secondaryButton: {
    minHeight: 40,
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
  },
  secondaryButtonText: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  previewRow: {
    flexDirection: "row",
    gap: 14,
    marginTop: 18,
  },
  widgetPreview: {
    flex: 1.25,
    aspectRatio: 1,
    justifyContent: "flex-end",
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 4,
  },
  widgetLabel: {
    position: "absolute",
    top: 18,
    left: 18,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  widgetWord: {
    fontFamily: displayFont,
    fontSize: 42,
    lineHeight: 48,
  },
  widgetDetail: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 17,
  },
  lockPreview: {
    flex: 0.75,
    minHeight: 112,
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
  },
  lockWord: {
    fontFamily: displayFont,
    fontSize: 24,
  },
  lockDetail: {
    marginTop: 4,
    fontSize: 12,
  },
  sectionHeading: {
    borderBottomWidth: 1,
    paddingBottom: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    marginTop: 5,
    fontSize: 28,
    fontWeight: "900",
  },
  emptyState: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 8,
    padding: 18,
  },
  savedItem: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
  },
  savedWord: {
    fontFamily: displayFont,
    fontSize: 24,
  },
  savedDefinition: {
    marginTop: 5,
    fontSize: 14,
    lineHeight: 20,
  },
  themeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  modeToggle: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 14,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 16,
    padding: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
  },
  modeTitle: {
    fontSize: 15,
    fontWeight: "900",
  },
  modeSubtitle: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
  },
  modeSwitch: {
    width: 52,
    height: 30,
    justifyContent: "center",
    borderRadius: 999,
    padding: 3,
  },
  modeSwitchThumb: {
    width: 24,
    height: 24,
    borderRadius: 999,
  },
  themeCard: {
    width: "48%",
    minHeight: 112,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  themeName: {
    fontSize: 14,
    fontWeight: "900",
  },
  themeCardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  themeCopy: {
    flex: 1,
  },
  themeMood: {
    marginTop: 4,
    fontSize: 12,
  },
  deleteButton: {
    minHeight: 26,
    justifyContent: "center",
    borderRadius: 999,
    paddingHorizontal: 8,
  },
  deleteButtonText: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  swatchRow: {
    flexDirection: "row",
    marginTop: "auto",
    paddingTop: 18,
  },
  swatch: {
    width: 18,
    height: 18,
    marginRight: -5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(47, 37, 32, 0.18)",
  },
  customPaletteForm: {
    gap: 12,
    marginTop: 18,
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: "900",
  },
  textInput: {
    minHeight: 42,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: "700",
  },
  paletteField: {
    gap: 8,
  },
  paletteFieldLabel: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  colorWheel: {
    gap: 10,
    paddingVertical: 4,
    paddingRight: 8,
  },
  colorSwatchButton: {
    width: 44,
    height: 44,
    borderWidth: 2,
    borderRadius: 999,
    shadowColor: "#242927",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  colorSwatchButtonSelected: {
    transform: [{ scale: 1.08 }],
    shadowOpacity: 0.16,
  },
  savePaletteButton: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  tabBar: {
    position: "absolute",
    right: 18,
    bottom: 18,
    left: 18,
    flexDirection: "row",
    gap: 6,
    borderWidth: 1,
    borderRadius: 16,
    padding: 6,
  },
  tabButton: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  tabText: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
});
