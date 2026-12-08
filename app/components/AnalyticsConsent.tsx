"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const HOST = "colorpalettefinder.com";
const KEY = "cpf-analytics-consent-v1";
const ID = "G-Z66M0PB80X";

type Choice = "allow" | "deny";
type Copy = { title: string; description: string; allow: string; deny: string; settings: string };
type AnalyticsWindow = Window & {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
};

function forgetCookies() {
    for (const cookie of document.cookie.split(";")) {
        const name = cookie.split("=")[0].trim();
        if (name !== "_ga" && !name.startsWith("_ga_")) continue;
        document.cookie = `${name}=; Max-Age=0; Path=/`;
        document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${HOST}`;
    }
}

function readPreference(): Choice | "unset" | "unavailable" {
    if (window.location.origin !== `https://${HOST}`) {
        return "unavailable";
    }
    try {
        const saved = localStorage.getItem(KEY);
        return saved === "allow" || saved === "deny" ? saved : "unset";
    } catch {
        return "unavailable";
    }
}

function subscribePreference(update: () => void) {
    const synchronize = (event: StorageEvent) => {
        if (event.key === KEY && event.newValue !== "allow") {
            forgetCookies();
            window.location.reload();
        }
    };
    window.addEventListener("storage", synchronize);
    window.addEventListener(KEY, update);
    return () => {
        window.removeEventListener("storage", synchronize);
        window.removeEventListener(KEY, update);
    };
}

export default function AnalyticsConsent({ copy }: { copy: Copy }) {
    const choice = useSyncExternalStore<Choice | "unset" | "unavailable">(subscribePreference, readPreference, () => "unavailable");
    const [expanded, setExpanded] = useState<boolean | null>(null);
    const open = expanded ?? choice === "unset";
    const settings = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (choice !== "allow") return;
        const analytics = window as AnalyticsWindow;
        if (analytics.gtag) return;
        analytics.dataLayer = [];
        // The Google tag consumes the arguments object used by its standard dataLayer stub.
        // eslint-disable-next-line prefer-rest-params
        analytics.gtag = function () { analytics.dataLayer?.push(arguments); };
        analytics.gtag("consent", "default", {
            analytics_storage: "granted",
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied",
        });
        analytics.gtag("js", new Date());
        analytics.gtag("config", ID, {
            // The verified stream tracks browser history changes via Enhanced Measurement.
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            cookie_domain: HOST,
            page_location: window.location.origin + window.location.pathname,
        });
        const script = document.createElement("script");
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
        document.head.append(script);
    }, [choice]);

    function save(next: Choice) {
        localStorage.setItem(KEY, next);
        if (choice === "allow" && next === "deny") {
            forgetCookies();
            window.location.reload();
            return;
        }
        window.dispatchEvent(new Event(KEY));
        setExpanded(false);
        settings.current?.focus();
    }

    if (choice === "unavailable") return null;
    return (
        <aside className="mx-auto max-w-3xl px-4 py-4">
            <button type="button" ref={settings} className="underline" aria-expanded={open}
                aria-controls="analytics-preferences" onClick={() => setExpanded(!open)}>{copy.settings}</button>
            <section id="analytics-preferences" hidden={!open} aria-labelledby="analytics-title"
                className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-lg rounded-xl border bg-white p-5 text-slate-950 shadow-lg">
                <h2 id="analytics-title" className="font-semibold">{copy.title}</h2>
                <p className="mt-2 text-sm">{copy.description}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                    <button type="button" className="rounded border px-3 py-2" onClick={() => save("deny")}>{copy.deny}</button>
                    <button type="button" className="rounded bg-slate-900 px-3 py-2 text-white" onClick={() => save("allow")}>{copy.allow}</button>
                </div>
            </section>
        </aside>
    );
}
