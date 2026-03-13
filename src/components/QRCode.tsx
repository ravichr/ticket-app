"use client";

import { useEffect, useRef, useState } from "react";

export function QRCode({ value, size = 200 }: { value: string; size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!value || !canvasRef.current) return;
    import("qrcode").then((QRCodeLib) => {
      QRCodeLib.toCanvas(canvasRef.current, value, {
        width: size,
        margin: 2,
        color: { dark: "#000", light: "#fff" },
      }).then(() => setLoaded(true));
    });
  }, [value, size]);

  if (!value) return null;
  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="bg-white rounded-lg"
      aria-hidden
    />
  );
}
