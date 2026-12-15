import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { project } from "@/content/project";
import { getSiteContent } from "@/lib/cms/content";
import { isLocale } from "@/lib/i18n";
import Logo from "@/components/Logo";
import Footer from "@/components/Footer";
import PreviewBanner from "@/components/PreviewBanner";

// Same cadence as the home page; publishing from /admin revalidates the whole [lang] layout
export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = (await getSiteContent()).dict[lang];
  const title = `${t.privacy.title} | ${project.company}`;
  // alternates, openGraph and twitter replace the layout's objects whole, so they are spelled out here
  return {
    title,
    description: t.privacy.intro,
    alternates: {
      canonical: `/${lang}/privacy/`,
      languages: { "fr-CA": "/fr/privacy/", "en-CA": "/en/privacy/", "x-default": "/fr/privacy/" },
    },
    openGraph: { type: "website", title, description: t.privacy.intro, url: `/${lang}/privacy/` },
    twitter: { card: "summary", title, description: t.privacy.intro },
  };
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const site = await getSiteContent();
  const t = site.dict[lang];
  const p = t.privacy;
  const other = lang === "fr" ? "en" : "fr";

  return (
    <>
      <header className="border-b border-line/70 bg-paper/85">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <a href={`/${lang}/`} aria-label={t.nav.home} className="shrink-0 rounded-md">
            <Logo />
          </a>
          <a href={`/${other}/privacy/`} hrefLang={other} lang={other} className="text-sm font-semibold text-teal hover:text-slate">
            {t.nav.langNames[other]}
          </a>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <h1 className="h2">{p.title}</h1>
        <p className="mt-3 text-sm text-steel">{p.updated}</p>
        <p className="mt-8 text-lg leading-relaxed">{p.intro}</p>
        {p.sections.map((s) => (
          <section key={s.title} className="mt-10">
            <h2 className="h3 text-2xl">{s.title}</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-ink/80">{s.body}</p>
          </section>
        ))}
        <section className="mt-10 rounded-xl border border-line p-6">
          <h2 className="h3 text-2xl">{p.contactTitle}</h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-ink/80">{p.contactBody}</p>
          <p className="mt-3 flex flex-col gap-1 font-semibold">
            {site.contact.email && (
              <a href={`mailto:${site.contact.email}`} className="text-teal hover:text-slate">
                {site.contact.email}
              </a>
            )}
            <a href={`tel:${site.contact.phone}`} className="text-teal hover:text-slate">
              {site.contact.phoneDisplay}
            </a>
          </p>
        </section>
        <p className="mt-12">
          <a href={`/${lang}/`} className="font-semibold text-teal hover:text-slate">
            ← {p.back}
          </a>
        </p>
      </main>
      <Footer t={t} lang={lang} />
      {site.preview && <PreviewBanner lang={lang} />}
    </>
  );
}
