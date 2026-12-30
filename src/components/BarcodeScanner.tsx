'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, X } from 'lucide-react';

interface BarcodeScannerProps {
  onScanSuccess: (isbn: string) => void;
  onClose: () => void;
}

export default function BarcodeScanner({ onScanSuccess, onClose }: BarcodeScannerProps) {
  const [error, setError] = useState<string>('');
  const [manualIsbn, setManualIsbn] = useState<string>('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    const scanner = new Html5Qrcode('reader', {
      formatsToSupport: [Html5QrcodeSupportedFormats.EAN_13],
      verbose: false,
    });
    scannerRef.current = scanner;

    const config = {
      fps: 15,
      qrbox: { width: 280, height: 120 },
      aspectRatio: 16 / 9,
      videoConstraints: {
        facingMode: { ideal: 'environment' },
        width: { min: 1024, ideal: 1280, max: 1920 },
        height: { min: 576, ideal: 720, max: 1080 },
      },
    };

    scanner
      .start(
        { facingMode: 'environment' },
        config,
        (decodedText) => {
          if (scanner.isScanning) {
            scanner.stop().then(() => onScanSuccess(decodedText)).catch(() => {});
          }
        },
        () => {}
      )
      .then(() => {
        // Kontinuierlichen Autofokus auf unterstützten Smartphones erzwingen
        try {
          scanner.applyVideoConstraints({
            // @ts-expect-error focusMode wird von modernen Mobilbrowsern unterstützt
            advanced: [{ focusMode: 'continuous' }],
          });
        } catch {}
      })
      .catch(() => {
        setError('Kamera konnte nicht gestartet werden. Bitte Kamerazugriff erlauben oder ISBN unten eintippen.');
      });

    return () => {
      if (scanner.isScanning) {
        scanner.stop().catch(() => {});
      }
    };
  }, [onScanSuccess]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = manualIsbn.replace(/[^0-9X]/gi, '');
    if (cleaned.length >= 10) {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
      onScanSuccess(cleaned);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#0EA5E9] font-bold">
            <Camera className="h-5 w-5" />
            <span>ISBN-Barcode scannen</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div id="reader" className="overflow-hidden rounded-xl bg-slate-900 min-h-[210px]" />

        {error && (
          <p className="mt-3 rounded-lg bg-orange-50 p-2.5 text-xs text-orange-700">
            {error}
          </p>
        )}

        <p className="mt-2.5 text-center text-xs text-slate-500">
          Halte den EAN-13 Strichcode auf der Buchrückseite ca. 15–20 cm vor die Kamera.
        </p>

        {/* Direkte ISBN-Eingabe als schnelle Alternative */}
        <form onSubmit={handleManualSubmit} className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
          <input
            type="text"
            value={manualIsbn}
            onChange={(e) => setManualIsbn(e.target.value)}
            placeholder="Oder ISBN eintippen (z. B. 978...)"
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#0EA5E9] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#0EA5E9] px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-600"
          >
            Öffnen
          </button>
        </form>
      </div>
    </div>
  );
}
