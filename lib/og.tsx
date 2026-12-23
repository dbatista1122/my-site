import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const ogSize = { width: 1200, height: 630 };

/** Shared preview image for links: label in the rail, statement beside it. */
export function renderOgImage(label: string, statement: string) {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          backgroundColor: "#17181a",
          color: "#f1f2f3",
          padding: 48,
        }}
      >
        <div
          style={{
            width: 270,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            borderRight: "2px solid #3a3c41",
            fontSize: 26,
          }}
        >
          <span>{label}</span>
          <div style={{ width: 28, height: 28, borderRadius: 28, backgroundColor: "#ff5148" }} />
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            paddingLeft: 40,
          }}
        >
          <div style={{ fontSize: 76, lineHeight: 1.05, letterSpacing: "-0.04em" }}>
            {statement}
          </div>
          <span style={{ fontSize: 26, color: "#9b9ea5" }}>{siteConfig.name}</span>
        </div>
      </div>
    ),
    ogSize
  );
}
