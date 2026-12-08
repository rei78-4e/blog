import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { html } from "satori-html";

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_AUTHOR = "れいはる (@rei78_4e)";
export const OG_SITE_NAME = "Compute on Snails";

// 装飾を持たない、白地に黒文字だけの構成
const OG_THEME = {
  background: "#ffffff",
  ink: "#000000",
} as const;

const fontPath = path.resolve(
  process.cwd(),
  "src/assets/fonts/noto_sans/NotoSansJP-Bold.ttf",
);
const fontData = readFileSync(fontPath);

// テンプレート(このファイル)やフォントを変えたときも URL が変わるように、
// 画像の見た目を決める入力をまとめてハッシュする
const templateHash = createHash("sha256")
  .update(readFileSync(path.resolve(process.cwd(), "src/utils/og.ts")))
  .update(fontData)
  .digest();

const ogFonts = [
  {
    name: "Noto Sans JP",
    data: fontData,
    weight: 700 as const,
    style: "normal" as const,
  },
];

export const loadOgFonts = () => ogFonts;

const wrapperStyle = `
  width:${OG_IMAGE_WIDTH}px;
  height:${OG_IMAGE_HEIGHT}px;
  display:flex;
  flex-direction:column;
  justify-content:center;
  box-sizing:border-box;
  padding:88px 104px;
  background:${OG_THEME.background};
  color:${OG_THEME.ink};
  font-family:'Noto Sans JP',sans-serif;
`;

const normalizeOgText = (title: string, description?: string) => ({
  safeTitle: title.trim() || OG_SITE_NAME,
  safeDescription: description?.trim() ?? "",
});

/** OG 画像の URL に、画像の内容から計算したハッシュを `?h=` として付ける */
export const withOgHash = (
  imagePath: string,
  title: string,
  description?: string,
) => {
  const { safeTitle, safeDescription } = normalizeOgText(title, description);
  const hash = createHash("sha256")
    .update(templateHash)
    .update(JSON.stringify([safeTitle, safeDescription]))
    .digest("hex")
    .slice(0, 12);
  return `${imagePath}?h=${hash}`;
};

export const buildOgVNode = (title: string, description?: string) => {
  const { safeTitle, safeDescription } = normalizeOgText(title, description);
  // トップページはタイトルがサイト名と同じなので、ヘッダーを省いて重複を避ける
  const hasHeader = safeTitle !== OG_SITE_NAME;

  return html`
    <div style="${wrapperStyle}">
      <div style="display:flex;flex-direction:column;gap:32px;">
        <div
          style="display:${hasHeader ? "flex" : "none"};font-size:30px;font-weight:700;"
        >
          ${OG_SITE_NAME}
        </div>

        <div
          style="font-size:64px;font-weight:700;line-height:1.25;word-break:break-word;white-space:pre-wrap;"
        >
          ${safeTitle}
        </div>

        <div
          style="display:${safeDescription ? "flex" : "none"};font-size:30px;font-weight:700;line-height:1.5;word-break:break-word;white-space:pre-wrap;"
        >
          ${safeDescription}
        </div>

        <div style="font-size:26px;font-weight:700;">${OG_AUTHOR}</div>
      </div>
    </div>
  `;
};
