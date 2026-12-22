import type { ThemeConfig } from "antd";

/** Единственное место для цветов, шрифтов и размеров. */
export const theme: ThemeConfig = {
  token: {
    colorPrimary: "#1f2de6",
    colorInfo: "#1f2de6",
    colorLink: "#1f2de6",
    colorSuccess: "#0b7a4b",
    colorError: "#c02626",
    // Светлые фоны заданы явно: из тёмных основных цветов Ant Design выводит грязные оттенки.
    colorPrimaryBg: "#eceefd",
    colorPrimaryBgHover: "#dde0fb",
    colorInfoBg: "#eceefd",
    colorSuccessBg: "#e9f5ef",
    colorSuccessBorder: "#a9d6c0",
    colorErrorBg: "#fdeeee",
    colorErrorBorder: "#f0b4b4",
    colorTextBase: "#0b0c0e",
    colorTextSecondary: "#4d535c",
    colorTextDescription: "#4d535c",
    colorBgLayout: "#eef0f3",
    colorBorderSecondary: "#e2e5ea",
    borderRadius: 6,
    borderRadiusLG: 10,
    fontSize: 15,
    fontSizeHeading1: 48,
    fontSizeHeading2: 26,
    fontSizeHeading3: 22,
    fontSizeHeading4: 18,
    fontWeightStrong: 600,
    controlHeight: 38,
  },
  components: {
    Table: { headerBg: "transparent", headerColor: "#4d535c", headerSplitColor: "transparent", cellPaddingInlineSM: 12 },
    Typography: { titleMarginTop: 0 },
    Menu: { horizontalItemSelectedColor: "#0b0c0e", itemColor: "#4d535c" },
    Button: { primaryShadow: "none", defaultShadow: "none" },
  },
};
