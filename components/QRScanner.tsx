'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface QRScannerProps {
  onScan: (data: string) => void;
  paused?: boolean;
}

export default function QRScanner({ onScan, paused = false }: QRScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastScanRef = useRef<string>('');
  const pausedRef = useRef(paused);

  pausedRef.current = paused;

  const startScanner = useCallback(async () => {
    if (scannerRef.current || !containerRef.current) return;

    try {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 280, height: 280 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          if (pausedRef.current) return;
          if (decodedText === lastScanRef.current) return;
          lastScanRef.current = decodedText;
          onScan(decodedText);
          // Reset last scan after 5 seconds to allow re-scanning same QR
          setTimeout(() => {
            lastScanRef.current = '';
          }, 5000);
        },
        () => {
          // QR not found - ignore
        }
      );

      setIsRunning(true);
      setError(null);
    } catch (err) {
      console.error('QR Scanner error:', err);
      setError(
        'No se pudo acceder a la cámara. Verifica los permisos del navegador.'
      );
      setIsRunning(false);
    }
  }, [onScan]);

  const stopScanner = useCallback(async () => {
    if (scannerRef.current && isRunning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {
        console.error('Error stopping scanner:', err);
      }
      scannerRef.current = null;
      setIsRunning(false);
    }
  }, [isRunning]);

  useEffect(() => {
    startScanner();
    return () => {
      const scanner = scannerRef.current;
      if (scanner) {
        const state = scanner.getState();
        // Only stop if scanner is actually scanning or paused
        if (state === 2 || state === 3) { // SCANNING or PAUSED
          scanner
            .stop()
            .then(() => scanner.clear())
            .catch(() => { /* ignore cleanup errors */ });
        } else {
          try { scanner.clear(); } catch { /* ignore */ }
        }
        scannerRef.current = null;
      }
    };
  }, [startScanner]);

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div
        ref={containerRef}
        className="relative w-full max-w-md aspect-square rounded-2xl overflow-hidden border-2 border-[#3a2a30] bg-black"
      >
        <div id="qr-reader" className="w-full h-full" />

        {/* Overlay when paused */}
        {paused && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-10">
            <div className="text-center animate-pulse">
              <span className="text-4xl">⏳</span>
              <p className="text-gray-300 mt-2 text-sm">Procesando...</p>
            </div>
          </div>
        )}

        {/* Scanner frame corners */}
        {!paused && isRunning && (
          <>
            <div className="absolute top-4 left-4 w-8 h-8 border-t-3 border-l-3 border-red-500 rounded-tl-lg" />
            <div className="absolute top-4 right-4 w-8 h-8 border-t-3 border-r-3 border-red-500 rounded-tr-lg" />
            <div className="absolute bottom-4 left-4 w-8 h-8 border-b-3 border-l-3 border-red-500 rounded-bl-lg" />
            <div className="absolute bottom-4 right-4 w-8 h-8 border-b-3 border-r-3 border-red-500 rounded-br-lg" />
            {/* Scanning line animation */}
            <div className="absolute left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent animate-scan-line" />
          </>
        )}
      </div>

      {error && (
        <div className="bg-red-950/60 border border-red-800/50 rounded-xl px-4 py-3 text-center max-w-md">
          <p className="text-red-300 text-sm">{error}</p>
          <button
            onClick={() => {
              stopScanner().then(startScanner);
            }}
            className="mt-2 text-xs text-red-400 underline hover:text-red-300"
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-gray-500">
        <div
          className={`w-2 h-2 rounded-full ${
            isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
          }`}
        />
        {isRunning ? 'Escáner activo' : 'Escáner detenido'}
      </div>
    </div>
  );
}
