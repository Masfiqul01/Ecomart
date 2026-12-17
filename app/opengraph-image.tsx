import { ImageResponse } from "next/og";

export const alt = "EcoMarket — Sustainable Marketplace";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #022c22 0%, #065f46 55%, #10b981 100%)",
          color: "#ecfdf5",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, letterSpacing: 6, color: "#a7f3d0", display: "flex" }}>
          SUSTAINABLE MARKETPLACE
        </div>
        <div style={{ fontSize: 110, fontWeight: 700, marginTop: 24, display: "flex" }}>
          EcoMarket
        </div>
        <div style={{ fontSize: 44, marginTop: 20, color: "#d1fae5", display: "flex" }}>
          Shop better. Live greener.
        </div>
        <div
          style={{
            fontSize: 30,
            marginTop: 48,
            color: "#a7f3d0",
            display: "flex",
          }}
        >
          ecomart.masfiqul.me
        </div>
      </div>
    ),
    { ...size },
  );
}
