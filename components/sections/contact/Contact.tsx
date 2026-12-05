"use client";

import { editorialLabel } from "@/lib/content/editorial-label";
import { tr, type Locale } from "@/lib/i18n";


import { useState, type FormEvent } from "react";
import Image from "next/image";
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
          <span>{editorialLabel(tr(locale, "09 — Contact"))}</span>

        </div>
        <div className="adc-contact-grid">
          <div className="adc-contact-intro">
            <span className="adc-contact-kicker">{tr(locale, "The next step starts here")}</span>
            <h2 id="adc-contact-title">{tr(locale, "Let’s grow")}{" "}<span>{tr(locale, "together.")}</span></h2>
            <p>{tr(locale, "Tell us about your project, your ambitions or the opportunities you would like to explore.")}</p>
            <div className="adc-contact-landscape" aria-hidden="true">
              <Image className="adc-contact-art" src="/brand/field-atlas.svg" alt="" width={2000} height={1300} unoptimized />
            </div>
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
