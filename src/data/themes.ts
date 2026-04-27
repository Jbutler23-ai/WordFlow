export type Theme = {
  id: string;
  name: string;
  mood: string;
  colors: {
    background: string;
    card: string;
    primaryText: string;
    secondaryText: string;
    accent: string;
    border: string;
    shadow: string;
  };
};

export const themes: Theme[] = [
  {
    id: "cozy-morning",
    name: "Cozy Morning",
    mood: "soft cream",
    colors: {
      background: "#f7f0e6",
      card: "#fff8ee",
      primaryText: "#4a3328",
      secondaryText: "#7a6557",
      accent: "#d98e5f",
      border: "#eadbca",
      shadow: "#4a3328",
    },
  },
  {
    id: "sage-paper",
    name: "Sage Paper",
    mood: "quiet green",
    colors: {
      background: "#f2f0e7",
      card: "#fcfaf4",
      primaryText: "#3b332c",
      secondaryText: "#6e6a5e",
      accent: "#8a9270",
      border: "#dedbcf",
      shadow: "#3b332c",
    },
  },
  {
    id: "soft-interface",
    name: "Soft Interface",
    mood: "warm tech",
    colors: {
      background: "#edf0ea",
      card: "#fbfcf7",
      primaryText: "#242927",
      secondaryText: "#65716c",
      accent: "#5f8f8a",
      border: "#d8ded6",
      shadow: "#242927",
    },
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    mood: "sunlit paper",
    colors: {
      background: "#faf1e2",
      card: "#fff7ea",
      primaryText: "#53341f",
      secondaryText: "#87624c",
      accent: "#e0a64b",
      border: "#ead7b7",
      shadow: "#53341f",
    },
  },
];
