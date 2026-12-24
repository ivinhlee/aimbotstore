import { ImageResponse } from "next/og";

export const alt = "aimbot — Gaming gear tinh tuyển";
export const size = { width: 1200, height: 630 } as const;
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#0A0A0B",
          fontFamily: "sans-serif",
          padding: "0 96px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative rings, upper right */}
        <div
          style={{
            position: "absolute",
            top: -160,
            right: -120,
            width: 480,
            height: 480,
            borderRadius: "50%",
            border: "1px solid rgba(185,154,95,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 300,
              height: 300,
              borderRadius: "50%",
              border: "1px solid rgba(28,59,50,0.9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 170,
                height: 170,
                borderRadius: "50%",
                border: "1px solid rgba(244,240,232,0.18)",
              }}
            />
          </div>
        </div>

        {/* Small ring lower left */}
        <div
          style={{
            position: "absolute",
            bottom: -120,
            left: -80,
            width: 280,
            height: 280,
            borderRadius: "50%",
            border: "1px solid rgba(28,59,50,0.8)",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginBottom: 28,
          }}
        >
          <div style={{ width: 48, height: 1, background: "#B99A5F" }} />
          <div
            style={{
              fontSize: 18,
              letterSpacing: 8,
              color: "#B99A5F",
              textTransform: "uppercase",
            }}
          >
            GAMING GEAR
          </div>
        </div>

        <div
          style={{
            fontSize: 132,
            fontWeight: 600,
            letterSpacing: 4,
            color: "#F4F0E8",
            lineHeight: 1,
          }}
        >
          aimbot
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginTop: 26,
          }}
        >
          <div style={{ width: 64, height: 1, background: "#B99A5F" }} />
          <div
            style={{
              fontSize: 20,
              letterSpacing: 6,
              color: "rgba(244,240,232,0.72)",
              textTransform: "uppercase",
            }}
          >
            Curated gaming gear
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 56,
            left: 96,
            display: "flex",
            gap: 12,
            alignItems: "center",
          }}
        >
          <div style={{ width: 96, height: 1, background: "rgba(244,240,232,0.16)" }} />
          <div style={{ fontSize: 16, letterSpacing: 5, color: "rgba(244,240,232,0.5)" }}>
            PRECISION IN EVERY DETAIL
          </div>
        </div>
      </div>
    ),
    size,
  );
}