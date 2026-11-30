"use client";

import { useEffect, useState } from "react";
import { useConsent } from "@/contexts/ConsentContext";
import { useLanguage } from "@/contexts/LanguageContext";

// Wording prepared for owner review (privacy-release.json gate). EN/TR; other site languages show English.
const TEXT = {
  en: {
    title: "Your privacy choices",
    body: "With your permission we use Google Analytics to understand how our website is used, and Google Ads and the Meta Pixel to measure whether our advertising leads to enquiries. All of these stay off unless you turn them on. We never send them the contents of our contact form, the treatment you are interested in or your contact details, and we do not use them for personalised advertising (remarketing). No tracking tool is loaded when you view our treatment pages.",
    policy: "Privacy Policy",
    legend: "Choose which tools to allow",
    analytics: "Analytics",
    analyticsDesc: "(Google Analytics) – visit statistics with generic page names.",
    advertising: "Advertising measurement",
    advertisingDesc: "(Google Ads, Meta Pixel) – measures visits from our ads and enquiries or WhatsApp clicks that follow, without personalised advertising.",
    reject: "Reject all",
    save: "Save choices",
    choose: "Choose",
    accept: "Accept all",
    close: "Close",
  },
  tr: {
    title: "Gizlilik tercihleriniz",
    body: "İzninizle, web sitemizin nasıl kullanıldığını anlamak için Google Analytics'i; reklamlarımızın talep getirip getirmediğini ölçmek için de Google Ads ve Meta Pixel'i kullanırız. Siz açmadığınız sürece bunların hepsi kapalı kalır. İletişim formunun içeriğini, ilgilendiğiniz tedaviyi veya iletişim bilgilerinizi bu araçlara asla göndermeyiz ve bunları kişiselleştirilmiş reklam (yeniden pazarlama) için kullanmayız. Tedavi sayfalarımızı görüntülerken hiçbir izleme aracı yüklenmez.",
    policy: "Gizlilik Politikası",
    legend: "İzin vereceğiniz araçları seçin",
    analytics: "Analitik",
    analyticsDesc: "(Google Analytics) – genel sayfa adlarıyla ziyaret istatistikleri.",
    advertising: "Reklam ölçümü",
    advertisingDesc: "(Google Ads, Meta Pixel) – reklamlarımızdan gelen ziyaretleri ve ardından gelen talepleri veya WhatsApp tıklamalarını, kişiselleştirilmiş reklam olmadan ölçer.",
    reject: "Tümünü reddet",
    save: "Seçimleri kaydet",
    choose: "Seç",
    accept: "Tümünü kabul et",
    close: "Kapat",
  },
};

export default function ConsentBanner() {
  const { decided, settingsOpen, analytics, advertising, save, acceptAll, rejectAll, closeSettings } = useConsent();
  const { language } = useLanguage();
  const b = language === "tr" ? TEXT.tr : TEXT.en;
  const [mounted, setMounted] = useState(false);
  const [showChoices, setShowChoices] = useState(false);
  const [draft, setDraft] = useState({ analytics: false, advertising: false });

  // Render only on the client, after the stored choice has been read.
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (settingsOpen) {
      setDraft({ analytics, advertising });
      setShowChoices(true);
    }
  }, [settingsOpen, analytics, advertising]);

  if (!mounted || (decided && !settingsOpen)) return null;

  const btn = "px-4 py-2 rounded-lg border border-[#9B7E3E] text-[#9B7E3E] font-semibold hover:bg-[#9B7E3E]/10";
  return (
    <div role="dialog" aria-modal="false" aria-labelledby="consent-title" className="fixed inset-x-0 bottom-0 z-[60] p-3 md:p-4">
      <div className="mx-auto max-w-3xl max-h-[85vh] overflow-y-auto rounded-xl border border-[#9B7E3E]/40 bg-white p-4 md:p-5 shadow-2xl text-sm text-gray-700">
        <h2 id="consent-title" className="text-base font-semibold text-gray-900 mb-1">{b.title}</h2>
        <p className="leading-relaxed">
          {b.body}{" "}
          <a href="/privacy-policy" className="text-[#9B7E3E] underline">{b.policy}</a>
        </p>

        {showChoices && (
          <fieldset className="mt-3 space-y-2">
            <legend className="sr-only">{b.legend}</legend>
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                name="consent-analytics"
                className="mt-1 accent-[#9B7E3E]"
                checked={draft.analytics}
                onChange={(e) => setDraft({ ...draft, analytics: e.target.checked })}
              />
              <span><strong className="text-gray-900">{b.analytics}</strong> {b.analyticsDesc}</span>
            </label>
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                name="consent-advertising"
                className="mt-1 accent-[#9B7E3E]"
                checked={draft.advertising}
                onChange={(e) => setDraft({ ...draft, advertising: e.target.checked })}
              />
              <span><strong className="text-gray-900">{b.advertising}</strong> {b.advertisingDesc}</span>
            </label>
          </fieldset>
        )}

        <div className="mt-4 flex flex-wrap gap-2 justify-end">
          <button type="button" onClick={rejectAll} className={btn}>{b.reject}</button>
          {showChoices ? (
            <button type="button" onClick={() => save(draft)} className={btn}>{b.save}</button>
          ) : (
            <button type="button" onClick={() => setShowChoices(true)} className={btn}>{b.choose}</button>
          )}
          <button type="button" onClick={acceptAll} className="px-4 py-2 rounded-lg bg-[#9B7E3E] hover:bg-[#B8965A] text-white font-semibold">
            {b.accept}
          </button>
          {settingsOpen && (
            <button type="button" onClick={closeSettings} className="px-4 py-2 rounded-lg text-gray-500 hover:underline">
              {b.close}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
