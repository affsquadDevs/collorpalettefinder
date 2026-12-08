import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { setRequestLocale, getMessages, getTranslations } from "next-intl/server";
import AnalyticsConsent from "@/app/components/AnalyticsConsent";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import { routing } from "@/i18n/routing";
import "@/app/globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });
const SITE_URL = "https://colorpalettefinder.com";

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: "meta" });

    const languages: Record<string, string> = {};
    for (const l of routing.locales) {
        languages[l] = l === routing.defaultLocale ? SITE_URL : `${SITE_URL}/${l}`;
    }
    languages["x-default"] = SITE_URL;

    const canonical = locale === routing.defaultLocale ? SITE_URL : `${SITE_URL}/${locale}`;

    return {
        metadataBase: new URL(SITE_URL),
        title: { default: t("siteTitle"), template: "%s" },
        description: t("siteDescription"),
        icons: {
            icon: [
                { url: "/favicon.ico" },
                { url: "/favicon.png", type: "image/png" },
            ],
            apple: [{ url: "/apple-touch-icon.png" }],
        },
        alternates: { canonical, languages },
        openGraph: {
            title: t("siteTitle"),
            description: t("siteDescription"),
            url: canonical,
            siteName: "colorPaletteFinder",
            type: "website",
            locale,
        },
        twitter: {
            card: "summary_large_image",
            title: t("siteTitle"),
            description: t("siteDescription"),
        },
    };
}

export default async function LocaleLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) {
        notFound();
    }
    setRequestLocale(locale);
    const messages = await getMessages();
    const analytics = await getTranslations("analyticsConsent");

    return (
        <html lang={locale} className={inter.className}>
            <body>
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            "@context": "https://schema.org",
                            "@type": "Organization",
                            name: "colorPaletteFinder",
                            url: "https://colorpalettefinder.com",
                            logo: "https://colorpalettefinder.com/logo.png",
                            description:
                                "A free color palette generator and WCAG contrast checker built on color theory, for designers and developers.",
                            contactPoint: {
                                "@type": "ContactPoint",
                                contactType: "customer support",
                                email: "hello@colorpalettefinder.com",
                                url: "https://colorpalettefinder.com/contact",
                            },
                            sameAs: [
                                "https://www.facebook.com/people/Color-Palette-Finder/61587989738551/",
                                "https://www.instagram.com/colorpalettefinder/",
                                "https://www.youtube.com/@ColorPaletteFinder",
                                "https://www.threads.com/@colorpalettefinder",
                            ],
                        }),
                    }}
                />
                <NextIntlClientProvider messages={messages}>
                    <Navbar />
                    {children}
                    <Footer />
                    <AnalyticsConsent copy={{
                        title: analytics("title"), description: analytics("description"),
                        allow: analytics("allow"), deny: analytics("deny"), settings: analytics("settings"),
                    }} />
                </NextIntlClientProvider>
            </body>
        </html>
    );
}
