import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Mail } from "lucide-react";
import { siteConfig } from "../config";
import type { Rgb } from "../lib/color";
import { rgbToCss, rgbToRgba } from "../lib/color";
import { GlassPanel } from "./GlassPanel";

/** Maintenance screen shown at "/" while siteConfig.maintenance.enabled is on.
 *  One glass panel over the aurora background with a contact email. The dot
 *  and progress bar follow the live accent (album-art color while music plays). */
export function Maintenance({ accent }: { accent: Rgb }) {
  const reduced = useReducedMotion();
  const { email } = siteConfig.maintenance;
  const color = rgbToCss(accent);

  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return;
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };

  return (
    <motion.main
      className="flex min-h-[100dvh] flex-col items-center justify-center px-4 py-10"
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0.2 : 0.6, ease: "easeOut" }}
    >
      <GlassPanel accent={accent} className="w-full max-w-md p-7 sm:p-9">
        <div className="relative flex flex-col gap-6">
          {/* Status: pulsing dot + label + indeterminate bar. */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                {!reduced && (
                  <span
                    className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
                    style={{ backgroundColor: color }}
                  />
                )}
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }}
                />
              </span>
              <span
                className="font-mono text-[10px] uppercase tracking-[0.18em]"
                style={{ color: rgbToRgba(accent, 0.85) }}
              >
                Under maintenance
              </span>
            </div>
            <div className="relative h-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="absolute inset-y-0 w-1/3 rounded-full"
                style={{
                  background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                }}
                initial={{ x: "-110%" }}
                animate={reduced ? { x: "100%" } : { x: ["-110%", "320%"] }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
                }
              />
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-semibold text-white sm:text-3xl">
              {siteConfig.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-white/60 sm:text-[15px]">
              The site is getting rebuilt from scratch. Back soon.
            </p>
          </div>

          {/* Contact. */}
          <div className="flex flex-col gap-2 border-t border-white/10 pt-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
              Inquiries
            </span>
            <div className="flex items-stretch gap-2">
              <a
                href={`mailto:${email}`}
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white/85 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                <Mail className="h-4 w-4 shrink-0 text-white/50" />
                <span className="truncate">{email}</span>
              </a>
              <button
                type="button"
                onClick={copy}
                aria-label={copied ? "Copied" : "Copy email address"}
                title={copied ? "Copied" : "Copy"}
                className="inline-flex w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/55 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </GlassPanel>

      <footer className="mt-8 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-white/25">
        {siteConfig.name} · {new Date().getFullYear()}
      </footer>
    </motion.main>
  );
}
