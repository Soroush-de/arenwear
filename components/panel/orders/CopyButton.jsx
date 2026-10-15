"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

const FEEDBACK_DURATION_MS = 1600;

export default function CopyButton({ text, label }) {
  const [isCopied, setIsCopied] = useState(false);

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), FEEDBACK_DURATION_MS);
    } catch {
      // کلیپ‌بورد در بعضی مرورگرها/آدرس‌های ناامن بسته است؛ بی‌صدا رد می‌شویم.
    }
  }

  return (
    <button type="button" className="pn-copy" onClick={copyText} aria-label={isCopied ? "کپی شد" : label}>
      {isCopied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
    </button>
  );
}
