"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DEFAULT_SITE_SETTINGS } from "@/lib/site-settings-defaults";

const DEFAULT_LOGO = {
  src: DEFAULT_SITE_SETTINGS.logoSrc,
  alt: DEFAULT_SITE_SETTINGS.logoAlt,
};

let cachedLogo = null;
let inflightLogoPromise = null;

function fetchLogoOnce() {
  if (cachedLogo) return Promise.resolve(cachedLogo);
  if (inflightLogoPromise) return inflightLogoPromise;

  inflightLogoPromise = fetch("/api/site-settings", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const settings = data?.settings;
      if (settings?.logoSrc) {
        cachedLogo = {
          src: settings.logoSrc,
          alt: settings.logoAlt || settings.clubName || DEFAULT_LOGO.alt,
        };
      }
      return cachedLogo || DEFAULT_LOGO;
    })
    .catch(() => DEFAULT_LOGO)
    .finally(() => {
      inflightLogoPromise = null;
    });

  return inflightLogoPromise;
}

export default function BrandLogo() {
  const [logo, setLogo] = useState(() => cachedLogo || DEFAULT_LOGO);

  useEffect(() => {
    let cancelled = false;

    fetchLogoOnce().then((nextLogo) => {
      if (!cancelled && nextLogo) {
        setLogo(nextLogo);
      }
    });

    const handleUpdated = (event) => {
      const settings = event?.detail;
      if (!settings?.logoSrc) return;
      const next = {
        src: settings.logoSrc,
        alt: settings.logoAlt || settings.clubName || DEFAULT_LOGO.alt,
      };
      cachedLogo = next;
      setLogo(next);
    };

    window.addEventListener("site-settings-updated", handleUpdated);
    return () => {
      cancelled = true;
      window.removeEventListener("site-settings-updated", handleUpdated);
    };
  }, []);

  return (
    <Link
      href="/"
      className="inline-flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logo.src}
        alt={logo.alt}
        className="h-10 w-auto max-w-[180px] object-contain"
        onError={() => {
          if (logo.src !== DEFAULT_LOGO.src) {
            setLogo(DEFAULT_LOGO);
          }
        }}
      />
    </Link>
  );
}
