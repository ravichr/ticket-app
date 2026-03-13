"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Result = "idle" | "valid" | "invalid" | "already" | "error";

export function Scanner({ eventId }: { eventId: string }) {
  const [result, setResult] = useState<Result>("idle");
  const [message, setMessage] = useState("");
  const [scanning, setScanning] = useState(false);
  const readerRef = useRef<{ stop: () => Promise<void> } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const stopScanner = useCallback(async () => {
    if (readerRef.current) {
      await readerRef.current.stop();
      readerRef.current = null;
    }
    setScanning(false);
  }, []);

  const verifyToken = useCallback(async (token: string) => {
    setResult("idle");
    setMessage("");
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (data.valid && data.redeemed) {
        setResult("valid");
        setMessage(data.buyerName ? `Welcome, ${data.buyerName}!` : "Ticket valid.");
      } else if (data.valid && data.alreadyRedeemed) {
        setResult("already");
        setMessage("This ticket was already used.");
      } else {
        setResult("invalid");
        setMessage(data.error || "Invalid ticket");
      }
    } catch {
      setResult("error");
      setMessage("Network error");
    }
    setTimeout(() => {
      setResult("idle");
      setMessage("");
    }, 3000);
  }, []);

  useEffect(() => {
    if (!containerRef.current || !eventId) return;
    let mounted = true;
    const start = async () => {
      const Html5Qrcode = (await import("html5-qrcode")).Html5Qrcode;
      const id = "qr-reader";
      if (!document.getElementById(id)) return;
      const html5QrCode = new Html5Qrcode(id);
      try {
        await html5QrCode.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            if (!mounted) return;
            verifyToken(decodedText);
          },
          () => {}
        );
        if (mounted) {
          readerRef.current = { stop: () => html5QrCode.stop() };
          setScanning(true);
        }
      } catch (e) {
        if (mounted) {
          setMessage("Camera access denied or unavailable. You can paste the ticket code below.");
        }
      }
    };
    start();
    return () => {
      mounted = false;
      stopScanner();
    };
  }, [eventId, verifyToken, stopScanner]);

  return (
    <div className="space-y-4">
      <div ref={containerRef} className="relative">
        <div id="qr-reader" className="rounded-xl overflow-hidden bg-black" />
        {result !== "idle" && (
          <div
            className={`absolute inset-0 flex items-center justify-center rounded-xl text-lg font-semibold ${
              result === "valid"
                ? "bg-green-500/90 text-black"
                : result === "already"
                ? "bg-amber-500/90 text-black"
                : "bg-red-500/90 text-white"
            }`}
          >
            {result === "valid" && "✓ Valid"}
            {result === "already" && "Already used"}
            {(result === "invalid" || result === "error") && (message || "Invalid")}
          </div>
        )}
      </div>
      <p className="text-white/60 text-sm text-center">{message || "Point camera at ticket QR code"}</p>
      <div className="pt-4 border-t border-white/10">
        <label className="block text-sm text-white/70 mb-2">Or paste ticket code</label>
        <input
          type="text"
          placeholder="Paste signed ticket token"
          className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/20 text-white placeholder-white/40 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          onPaste={(e) => {
            const text = e.clipboardData.getData("text").trim();
            if (text.length > 50) verifyToken(text);
          }}
        />
      </div>
    </div>
  );
}
