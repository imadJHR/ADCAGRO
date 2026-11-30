"use client";
import { tr, type Locale } from "@/lib/i18n";


import { useState, type FormEvent } from "react";
import { ArrowUpRight, Copy, Check } from "lucide-react";
import "./contact.css";

const recipient = process.env.NEXT_PUBLIC_ADC_CONTACT_EMAIL?.trim() ?? "";
const topics = ["Farm management", "Agricultural drones", "Agritech & Filahi", "Products & export", "Partnerships", "Other inquiry"];

export default function Contact({ locale }: { locale: Locale }) {
  const [draft, setDraft] = useState("");
  const [subject, setSubject] = useState("");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);
  const hasRecipient = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient);

  function prepareInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();
    const topic = String(data.get("topic") ?? "");
    const message = String(data.get("message") ?? "").trim();
    if (!name || !email || !topics.includes(topic) || !message) {
      setFeedback(tr(locale, "Please complete the required fields."));
      return;
    }
    setSubject(tr(locale, "ADC inquiry — ") + tr(locale, topic));
    setDraft([tr(locale, "Name: ") + name, tr(locale, "Email: ") + email, ...(company ? [tr(locale, "Company: ") + company] : []), tr(locale, "Topic: ") + tr(locale, topic), "", message].join("\n"));
    setCopied(false);
    setFeedback(tr(locale, "Your inquiry is ready. It has not been sent."));
  }

  async function copyInquiry() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setFeedback(tr(locale, "Inquiry copied. It has not been sent."));
    } catch {
      setFeedback(tr(locale, "Please select and copy the prepared inquiry below."));
    }
  }

  return (
    <section id="contact" className="adc-contact" aria-labelledby="adc-contact-title">
      <div className="adc-container adc-contact-inner">
        <div className="adc-contact-meta">
          <span>{tr(locale, "09 — Contact")}</span>
          <span className="adc-contact-chapter">09 <i /> 09</span>
        </div>
        <div className="adc-contact-grid">
          <div className="adc-contact-intro">
            <span className="adc-contact-kicker">{tr(locale, "The next step starts here")}</span>
            <h2 id="adc-contact-title">{tr(locale, "Let’s grow")}{" "}<span>{tr(locale, "together.")}</span></h2>
            <p>{tr(locale, "Tell us about your project, your ambitions or the opportunities you would like to explore.")}</p>
            <figure className="adc-contact-landscape" aria-hidden="true">
              <svg viewBox="0 0 640 350" className="adc-contact-art" fill="none" focusable="false">
                <defs>
                  <pattern id="adc-contact-rows-a" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
                    <path d="M2 0V15 M7 0V15" stroke="#f4f0e5" strokeOpacity=".65" strokeWidth="1.6"/>
                  </pattern>
                  <pattern id="adc-contact-rows-b" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-26)">
                    <path d="M3 0V16" stroke="#252c1b" strokeOpacity=".55" strokeWidth="2.2"/>
                  </pattern>
                  <pattern id="adc-contact-orchard" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
                    <circle cx="10" cy="10" r="3.7" fill="#dce4b8"/>
                    <circle cx="10" cy="10" r="6.3" stroke="#dce4b8" strokeOpacity=".35" strokeWidth=".7"/>
                  </pattern>
                </defs>
                <path d="M0 0H640V350H0Z" fill="#c9c8a7"/>
                <path d="M0 0H270L218 133 0 110Z" fill="#636f3d"/>
                <path d="M0 0H270L218 133 0 110Z" fill="url(#adc-contact-rows-a)"/>
                <path d="M286 0H640V102L422 161 236 132Z" fill="#a9b47a"/>
                <path d="M286 0H640V102L422 161 236 132Z" fill="url(#adc-contact-rows-b)"/>
                <path d="M0 127L218 150 198 350H0Z" fill="#9d875e"/>
                <path d="M0 127L218 150 198 350H0Z" fill="url(#adc-contact-rows-b)"/>
                <path d="M235 150L415 178 486 350H215Z" fill="#404f1d"/>
                <path d="M235 150L415 178 486 350H215Z" fill="url(#adc-contact-orchard)"/>
                <path d="M437 173L640 118V350H505Z" fill="#7c914c"/>
                <g stroke="#f4f0e5" strokeOpacity=".62" strokeWidth="1.6">
                  {Array.from({length: 12}, (_, i) => (
                    <path key={i} d={`M${445+i*15} ${173-i*4} Q${465+i*15} 267 ${515+i*15} 350`} />
                  ))}
                </g>
                <path d="M-8 117C180 139 325 155 430 166L650 109" stroke="#f4f0e5" strokeWidth="5" strokeOpacity=".85"/>
                <path d="M278 -8L226 143 205 358M426 166L495 358" stroke="#f4f0e5" strokeWidth="4" strokeOpacity=".85"/>
              </svg>
              <figcaption><span>{tr(locale, "ADC / LAND STUDY")}</span><span>{tr(locale, "01 — CULTIVATED LAND")}</span></figcaption>
            </figure>
            {hasRecipient && <a className="adc-contact-email" href={`mailto:${recipient}`}>{recipient} <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </div>
          <div className="adc-contact-panel">
            <h3>{tr(locale, "Start a conversation.")}</h3>
            <p className="adc-contact-note">{hasRecipient ? tr(locale, "Prepare an inquiry, then send it using your email application.") : tr(locale, "Online inquiries are not configured yet. You can prepare and copy your message below.")}</p>
            <form onSubmit={prepareInquiry} className="adc-contact-form" onChange={() => { setDraft(""); setFeedback(""); setCopied(false); }}>
              <div className="adc-contact-fields">
                <label>{tr(locale, "Full name *")}<input name="name" autoComplete="name" required maxLength={120} placeholder={tr(locale, "Your name")} /></label>
                <label>{tr(locale, "Email address *")}<input name="email" type="email" dir="ltr" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
                <label>{tr(locale, "Company")}<input name="company" autoComplete="organization" maxLength={160} placeholder={tr(locale, "Company name")} /></label>
                <label>{tr(locale, "Area of interest *")}<select name="topic" defaultValue="" required><option value="" disabled>{tr(locale, "Select a topic")}</option>{topics.map(topic => <option key={topic} value={topic}>{tr(locale, topic)}</option>)}</select></label>
              </div>
              <label>{tr(locale, "Your message *")}<textarea name="message" rows={5} required maxLength={2000} placeholder={tr(locale, "Tell us about your project…")} /></label>
              <button type="submit" className="adc-contact-submit">{tr(locale, "Prepare inquiry")}<ArrowUpRight size={20} aria-hidden="true" /></button>
            </form>
            <p className="adc-contact-feedback" role="status">{feedback}</p>
            {draft && (
              <div className="adc-contact-draft">
                <label>{tr(locale, "Prepared inquiry")}<textarea readOnly value={draft} rows={6} /></label>
                <div className="adc-contact-draft-actions">
                  {hasRecipient && <a href={`mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft)}`}>{tr(locale, "Open email draft")}<ArrowUpRight size={16} aria-hidden="true" /></a>}
                  <button type="button" onClick={copyInquiry}>{copied ? tr(locale, "Copied") : tr(locale, "Copy inquiry")} {copied ? <Check size={16} /> : <Copy size={16} />}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
