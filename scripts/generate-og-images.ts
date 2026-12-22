import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { ImageResponse } from "@vercel/og";
import resumeData from "../data/resumeData.json" assert { type: "json" };
import type { JSX } from "react";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Ensure public directory exists
const publicDir = join(__dirname, "..", "public");
mkdirSync(publicDir, { recursive: true });

interface ImageResponseOptions {
  width?: number;
  height?: number;
  [key: string]: unknown;
}

async function generateOGImage(
  filename: string,
  jsx: JSX.Element,
  options: ImageResponseOptions = {},
): Promise<void> {
  // satori fetches a fallback font online for any character the bundled fonts lack, and drops
  // the character when that fails; refuse instead, so a missing glyph fails here, not in a preview
  const realFetch = globalThis.fetch;
  const fallbackRequests: string[] = [];
  globalThis.fetch = (async (input: Parameters<typeof fetch>[0]) => {
    fallbackRequests.push(String(input));
    throw new Error("font fallback disabled");
  }) as typeof fetch;

  try {
    const response = new ImageResponse(jsx, {
      width: 1200,
      height: 630,
      ...options,
    });

    const imageBuffer = await response.arrayBuffer();
    if (fallbackRequests.length > 0) {
      throw new Error(
        `text uses characters neither bundled font has (${fallbackRequests.join(", ")})`,
      );
    }
    const outputPath = join(publicDir, filename);

    writeFileSync(outputPath, Buffer.from(imageBuffer));
    console.log(`✅ Generated: ${filename}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`❌ Failed to generate ${filename}:`, errorMessage);
    process.exitCode = 1;
  } finally {
    globalThis.fetch = realFetch;
  }
}

type Style = Record<string, string | number>;

// satori needs display:flex on every element with more than one child
const el = (
  style: Style,
  children?: JSX.Element | string | (JSX.Element | string)[],
): JSX.Element => ({
  type: "div",
  key: null,
  props: { style: { display: "flex", ...style }, children },
});

// the notebook's own palette (app/notebook.css)
const nb = {
  paper: "#fbf5e4",
  paperEdge: "#ece2c6",
  ink: "#28374f",
  inkSoft: "#56678a",
  inkFaint: "#8b96ad",
  accent: "#c44e4e",
  rule: "rgba(88, 124, 178, 0.26)",
  mline: "rgba(214, 86, 92, 0.45)",
  cover1: "#30604a",
  cover2: "#1b3a2e",
  stickies: ["#fdf0a0", "#ffd3de", "#c8f0d0", "#cfe4ff", "#ffdcaa"],
};

const PAGE = { left: 70, top: 38, width: 1060, height: 548 };
const LINE = 44;

function fontFile(pkg: string, file: string): Buffer {
  return readFileSync(
    join(__dirname, "..", "node_modules", "@fontsource", pkg, "files", file),
  );
}

async function generateResumeOGImage(): Promise<void> {
  const { name } = resumeData.personalInfo;
  const role = resumeData.personalInfo.title.split("|")[0]?.trim() ?? "";
  const [firstName, ...rest] = name.split(" ");
  const site = resumeData.personalInfo.links.portfolio.replace(
    /^https?:\/\//,
    "",
  );

  const rules = Array.from({ length: Math.floor(PAGE.height / LINE) }, (_, i) =>
    el({
      position: "absolute",
      left: 0,
      right: 0,
      top: (i + 1) * LINE,
      height: 2,
      background: nb.rule,
    }),
  );

  const rings = Array.from({ length: 10 }, (_, i) => {
    const y = 34 + i * 52;
    return [
      el({
        position: "absolute",
        left: 22,
        top: y + 2,
        width: 16,
        height: 16,
        borderRadius: 8,
        background: "#5b4a34",
      }),
      el({
        position: "absolute",
        left: -34,
        top: y - 6,
        width: 74,
        height: 16,
        borderRadius: 8,
        background: "linear-gradient(180deg, #ffffff, #c9c9c9 45%, #8d8d8d)",
        boxShadow: "0 3px 4px rgba(40, 25, 10, 0.45)",
        transform: "rotate(-24deg)",
      }),
    ];
  }).flat();

  const photo = `data:image/jpeg;base64,${readFileSync(join(publicDir, "Abdullah_Almofleh_image.jpg")).toString("base64")}`;
  const city = resumeData.personalInfo.location.split(",")[0] ?? "";

  // the same polaroid the notebook's identity page uses, taped onto the note
  const polaroid = el(
    {
      position: "relative",
      flexDirection: "column",
      alignItems: "center",
      padding: "8px 8px 0",
      background: "#fdfdf8",
      borderRadius: 2,
      boxShadow: "0 10px 16px rgba(74, 50, 24, 0.3)",
      transform: "rotate(-5deg)",
    },
    [
      {
        type: "img",
        key: null,
        props: {
          src: photo,
          width: 124,
          height: 124,
          style: { objectFit: "cover" },
        },
      },
      el(
        {
          fontFamily: "Caveat",
          fontWeight: 700,
          fontSize: 22,
          color: "#4a4f63",
          height: 34,
          alignItems: "center",
        },
        city,
      ),
      el({
        position: "absolute",
        top: -12,
        left: 36,
        width: 68,
        height: 24,
        background: "rgba(255, 255, 255, 0.6)",
        transform: "rotate(-4deg)",
      }),
    ],
  );

  const sticky = el(
    {
      position: "absolute",
      left: 150,
      top: 74,
      width: 410,
      height: 392,
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(180deg, #fff4ad, #f6e07a)",
      boxShadow: "0 22px 30px rgba(74, 50, 24, 0.32)",
      transform: "rotate(-3deg)",
    },
    [
      el({
        position: "absolute",
        top: -16,
        left: 135,
        width: 140,
        height: 38,
        background: "rgba(255, 255, 255, 0.55)",
        transform: "rotate(2deg)",
      }),
      el({ alignItems: "center", gap: 18 }, [
        polaroid,
        el(
          { flexDirection: "column" },
          [firstName ?? name, rest.join(" ")].map((line) =>
            el(
              {
                fontFamily: "Caveat",
                fontWeight: 700,
                fontSize: 70,
                color: nb.ink,
                lineHeight: 0.95,
              },
              line,
            ),
          ),
        ),
      ]),
      {
        type: "svg",
        key: null,
        props: {
          width: 260,
          height: 22,
          viewBox: "0 0 260 22",
          style: { marginTop: 18 },
          children: {
            type: "path",
            key: null,
            props: {
              d: "M4 14 C 60 4, 120 20, 180 10 S 240 8, 256 12",
              stroke: nb.accent,
              strokeWidth: 5,
              fill: "none",
              strokeLinecap: "round",
            },
          },
        },
      },
      el(
        { flexDirection: "column", alignItems: "center", marginTop: 12 },
        role.split(/ (?=at )/).map((line) =>
          el(
            {
              fontFamily: "Patrick Hand",
              fontSize: 30,
              color: nb.inkSoft,
              lineHeight: 1.2,
            },
            line,
          ),
        ),
      ),
    ],
  );

  const chips = el(
    { flexWrap: "wrap", gap: 12, marginTop: 20, width: 440 },
    resumeData.og.topSkills.map((skill, i) =>
      el(
        {
          fontFamily: "Patrick Hand",
          fontSize: 25,
          color: nb.ink,
          padding: "4px 16px",
          background: nb.stickies[i % nb.stickies.length] ?? nb.paper,
          border: "2px solid rgba(40, 55, 79, 0.55)",
          borderRadius: 8,
          transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)`,
        },
        skill,
      ),
    ),
  );

  const notes = el(
    {
      position: "absolute",
      left: 606,
      top: 54,
      width: 430,
      flexDirection: "column",
    },
    [
      el(
        { fontFamily: "Patrick Hand", fontSize: 26, color: nb.inkFaint },
        "field notes · full-stack engineering",
      ),
      el(
        {
          fontFamily: "Caveat",
          fontWeight: 700,
          fontSize: 54,
          color: nb.ink,
          lineHeight: 1.0,
          marginTop: 6,
        },
        resumeData.og.identityLine,
      ),
      el(
        {
          fontFamily: "Patrick Hand",
          fontSize: 25,
          color: nb.inkSoft,
          lineHeight: 1.35,
          marginTop: 14,
        },
        resumeData.og.experienceLine,
      ),
      chips,
      el(
        {
          fontFamily: "Caveat",
          fontWeight: 700,
          fontSize: 38,
          color: nb.cover1,
          marginTop: 16,
          alignItems: "center",
          gap: 10,
        },
        [
          site,
          // drawn rather than typed: neither font has "→", and a missing glyph makes satori fetch a font online
          {
            type: "svg",
            key: null,
            props: {
              width: 44,
              height: 20,
              viewBox: "0 0 44 20",
              children: {
                type: "path",
                key: null,
                props: {
                  d: "M3 11 C 14 9, 26 11, 39 10 M30 3 L 40 10 L 31 17",
                  stroke: nb.cover1,
                  strokeWidth: 3.5,
                  fill: "none",
                  strokeLinecap: "round",
                  strokeLinejoin: "round",
                },
              },
            },
          },
        ],
      ),
    ],
  );

  const jsx = el(
    {
      width: "100%",
      height: "100%",
      position: "relative",
      background: "linear-gradient(180deg, #c69d6c, #ad814e)",
    },
    [
      el({
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(circle at 50% 40%, rgba(255, 240, 210, 0.18), rgba(50, 25, 5, 0.28))",
      }),
      // back cover, then the page stack's edge, then the page
      el({
        position: "absolute",
        left: PAGE.left + 14,
        top: PAGE.top + 12,
        width: PAGE.width,
        height: PAGE.height,
        borderRadius: 18,
        background: `linear-gradient(140deg, ${nb.cover1}, ${nb.cover2})`,
        boxShadow: "0 24px 40px rgba(50, 25, 5, 0.45)",
      }),
      el({
        position: "absolute",
        left: PAGE.left + 5,
        top: PAGE.top + 5,
        width: PAGE.width,
        height: PAGE.height,
        borderRadius: 14,
        background: nb.paperEdge,
      }),
      el(
        {
          position: "absolute",
          left: PAGE.left,
          top: PAGE.top,
          width: PAGE.width,
          height: PAGE.height,
          borderRadius: 14,
          background: nb.paper,
          overflow: "hidden",
        },
        [
          ...rules,
          el({
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 116,
            width: 3,
            background: nb.mline,
          }),
          sticky,
          notes,
        ],
      ),
      el(
        {
          position: "absolute",
          left: PAGE.left,
          top: PAGE.top,
          width: 60,
          height: PAGE.height,
        },
        rings,
      ),
    ],
  );

  await generateOGImage("og-main.png", jsx, {
    fonts: [
      {
        name: "Caveat",
        data: fontFile("caveat", "caveat-latin-700-normal.woff"),
        weight: 700,
        style: "normal",
      },
      {
        name: "Patrick Hand",
        data: fontFile("patrick-hand", "patrick-hand-latin-400-normal.woff"),
        weight: 400,
        style: "normal",
      },
    ],
  });
}

async function main(): Promise<void> {
  console.log("🎨 Generating static OG image...");
  console.log("");

  await generateResumeOGImage();

  console.log("");
  console.log("✨ OG image generated successfully!");
  console.log("📁 Files saved to: ./public/");
  console.log("");
  console.log("Generated files:");
  console.log("  - og-main.png (Resume/Main page)");
}

main().catch(console.error);

export { generateResumeOGImage };
