import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#1e262c",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 2,
          padding: 4,
        }}
      >
        <div style={{ width: 3, height: 10, background: "#8ea0a8", display: "flex" }} />
        <div style={{ width: 3, height: 14, background: "#8ea0a8", display: "flex" }} />
        <div style={{ width: 3, height: 8, background: "#8ea0a8", display: "flex" }} />
        <div style={{ width: 2, height: 18, background: "#14c4d4", display: "flex" }} />
        <div style={{ width: 3, height: 16, background: "#14c4d4", display: "flex" }} />
        <div style={{ width: 3, height: 20, background: "#14c4d4", display: "flex" }} />
        <div style={{ width: 3, height: 12, background: "#14c4d4", display: "flex" }} />
      </div>
    ),
    size,
  );
}
