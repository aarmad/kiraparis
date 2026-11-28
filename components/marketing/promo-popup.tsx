"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { Logo } from "@/components/ui/brand";
import { useBodyLock } from "@/lib/use-body-lock";

/**
 * Pop-up de bienvenue : -10 % sur la première commande contre une adresse e-mail.
 * (Offre réelle de la boutique actuelle, déjà proposée via Shopify Forms.)
 *
 * - S'ouvre après 8 s ou à mi-page, jamais au chargement, jamais sur le panier/légal.
 * - Une fois fermé : ne revient pas avant 7 jours. Une fois inscrit : ne revient plus.
 * - Prototype : l'inscription n'est envoyée nulle part. En production, brancher l'envoi
 *   sur Shopify (customerCreate avec acceptsMarketing) ou l'outil d'emailing de la marque,
 *   qui enverra le code automatiquement. Aucun code n'est inventé ici.
 */
const STORAGE_KEY = "kira-promo-popup";
const DELAY_MS = 8000;
const SNOOZE_DAYS = 7;
const EXCLUDED = ["/legal", "/compte", "/contact"];

type Stored = { state: "dismissed" | "subscribed"; at: number };

function readStored(): Stored | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Stored) : null;
  } catch {
    return null;
  }
}
function writeStored(value: Stored) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* stockage indisponible : le pop-up pourra réapparaître, sans gravité */
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function PromoPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const excluded = EXCLUDED.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (excluded) return;
    const stored = readStored();
    if (stored?.state === "subscribed") return;
    if (stored?.state === "dismissed" && Date.now() - stored.at < SNOOZE_DAYS * 864e5) return;

    let fired = false;
    const show = () => {
      if (fired) return;
      fired = true;
      setOpen(true);
    };
    const timer = window.setTimeout(show, DELAY_MS);
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max > 0.5) show();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [excluded]);

  const close = useCallback(() => {
    setOpen(false);
    if (!done) writeStored({ state: "dismissed", at: Date.now() });
  }, [done]);

  useBodyLock(open, close);

  useEffect(() => {
    if (open && !done) window.setTimeout(() => inputRef.current?.focus(), 350);
  }, [open, done]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Entre une adresse e-mail valide.");
      return;
    }
    if (!consent) {
      setError("Coche la case pour recevoir ton code et nos e-mails.");
      return;
    }
    setError(null);
    setDone(true);
    writeStored({ state: "subscribed", at: Date.now() });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center md:items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <button type="button" aria-label="Fermer" onClick={close} className="absolute inset-0 bg-ink/50" />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="promo-title"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
            className="relative grid w-full max-w-[860px] overflow-hidden bg-clay-50 md:grid-cols-2"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Fermer"
              className="absolute right-2 top-2 z-10 grid size-11 place-items-center text-ink md:text-ink"
            >
              <X className="size-5" strokeWidth={1.6} />
            </button>

            {/* Visuel (desktop) */}
            <div className="relative hidden min-h-[480px] md:block">
              <Image
                src="/images/lifestyle/campagne-athletics-hero.jpg"
                alt="Campagne Kira Athletics"
                fill
                sizes="430px"
                className="object-cover object-[50%_25%]"
              />
            </div>

            {/* Contenu */}
            <div className="flex flex-col justify-center px-6 pb-8 pt-10 text-center md:px-10 md:py-12">
              <Logo className="mx-auto h-[26px]" />

              {!done ? (
                <>
                  <h2 id="promo-title" className="mt-6 text-[26px] font-bold uppercase leading-tight tracking-[0.02em] md:text-[30px]">
                    -10 % sur ta première commande
                  </h2>
                  <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
                    Inscris-toi pour recevoir ton code et accéder en avant-première au prochain drop.
                  </p>

                  <form onSubmit={submit} noValidate className="mt-6 text-left">
                    <label htmlFor="promo-email" className="sr-only">
                      Adresse e-mail
                    </label>
                    <input
                      ref={inputRef}
                      id="promo-email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError(null);
                      }}
                      placeholder="Ton adresse e-mail"
                      aria-invalid={!!error}
                      aria-describedby={error ? "promo-error" : undefined}
                      className="h-12 w-full border border-ink/30 bg-clay-50 px-4 text-[15px] placeholder:text-muted focus:border-ink focus:outline-none"
                    />
                    <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-[12px] leading-snug text-ink-soft">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => {
                          setConsent(e.target.checked);
                          setError(null);
                        }}
                        className="mt-0.5 size-4 shrink-0 accent-ink"
                      />
                      J&apos;accepte de recevoir les e-mails de KIRA Paris (drops, offres). Désinscription en un clic.
                    </label>
                    {error && (
                      <p id="promo-error" role="alert" className="mt-2 text-[13px] font-medium text-terracotta">
                        {error}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="mt-4 h-12 w-full bg-ink text-[13px] font-bold uppercase tracking-[0.04em] text-clay-50 transition-colors hover:bg-ink-soft"
                    >
                      Recevoir mon code
                    </button>
                  </form>

                  <button type="button" onClick={close} className="mt-4 text-[12px] text-muted underline underline-offset-2 hover:text-ink">
                    Non merci
                  </button>
                </>
              ) : (
                <div role="status" className="mt-6">
                  <span className="mx-auto grid size-12 place-items-center rounded-full bg-ink text-clay-50">
                    <Check className="size-6" />
                  </span>
                  <h2 id="promo-title" className="mt-5 text-[24px] font-bold uppercase leading-tight tracking-[0.02em]">
                    Bienvenue chez KIRA
                  </h2>
                  <p className="mt-3 text-[14px] leading-relaxed text-ink-soft">
                    Ton code de -10 % t&apos;attend dans ta boîte mail ({email.trim()}).
                  </p>
                  <p className="mt-3 text-[12px] text-muted">
                    Prototype : l&apos;inscription n&apos;est pas encore reliée à l&apos;outil d&apos;e-mailing, aucun e-mail n&apos;est envoyé.
                  </p>
                  <button
                    type="button"
                    onClick={close}
                    className="mt-6 h-12 w-full bg-ink text-[13px] font-bold uppercase tracking-[0.04em] text-clay-50"
                  >
                    Continuer mes achats
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
