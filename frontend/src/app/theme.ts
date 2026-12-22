import type { ThemeConfig } from "antd";

const INK = "#17244d";

/** Цвет закреплён за смыслом: синий — товар, бирюзовые — расходы, жёлтый — только прибыль. */
export const cssVars = {
  "--ink": INK,
  "--ink-soft": "#56618a",
  "--on-ink": "#ffffff",
  "--on-ink-soft": "#c3cdea",
  "--money-cogs": "#6c86d9",
  "--money-commission": "#12877f",
  "--money-logistics": "#3fb5a8",
  "--money-ads": "#9adbd1",
  "--money-profit": "#ffd21f",
  "--money-loss": "#c02626",
  "--money-loss-on-ink": "#ff9d94",
  "--track": "#e8ecf5",
};

/** Единственное место для цветов, шрифтов и размеров. */
export const theme: ThemeConfig = {
  token: {
    fontFamily: "'Onest Variable', system-ui, sans-serif",
    colorPrimary: "#2f4fb8",
    colorInfo: "#2f4fb8",
    colorLink: "#2f4fb8",
    colorSuccess: "#0b7a4b",
    colorError: "#c02626",
    // Светлые фоны заданы явно: из тёмных основных цветов Ant Design выводит грязные оттенки.
    colorPrimaryBg: "#e8ecf8",
    colorPrimaryBgHover: "#d8dff3",
    colorInfoBg: "#e8ecf8",
    colorSuccessBg: "#e9f5ef",
    colorSuccessBorder: "#a9d6c0",
    colorErrorBg: "#fdeeee",
    colorErrorBorder: "#f0b4b4",
    colorTextBase: INK,
    colorTextSecondary: "#56618a",
    colorTextDescription: "#56618a",
    colorBgLayout: "#ffffff",
    colorBorderSecondary: "#dfe4f0",
    borderRadius: 4,
    borderRadiusLG: 8,
    fontSize: 15,
    fontSizeHeading1: 44,
    fontSizeHeading2: 28,
    fontSizeHeading3: 22,
    fontSizeHeading4: 18,
    fontWeightStrong: 650,
    controlHeight: 38,
  },
  components: {
    Table: { headerBg: "transparent", headerColor: "#56618a", headerSplitColor: "transparent", cellPaddingInlineSM: 12 },
    Typography: { titleMarginTop: 0 },
    Button: { primaryShadow: "none", defaultShadow: "none", fontWeight: 550 },
  },
};
