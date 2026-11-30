"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Copy, Check } from "lucide-react";
import "./contact.css";

const recipient = process.env.NEXT_PUBLIC_ADC_CONTACT_EMAIL?.trim() ?? "";
const topics = ["Farm management", "Agricultural drones", "Agritech & Filahi", "Products & export", "Partnerships", "Other inquiry"];

export default function Contact() {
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
      setFeedback("Please complete the required fields.");
      return;
    }
    setSubject("ADC inquiry — " + topic);
    setDraft(["Name: " + name, "Email: " + email, ...(company ? ["Company: " + company] : []), "Topic: " + topic, "", message].join("\n"));
    setCopied(false);
    setFeedback("Your inquiry is ready. It has not been sent.");
  }

  async function copyInquiry() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setFeedback("Inquiry copied. It has not been sent.");
    } catch {
      setFeedback("Please select and copy the prepared inquiry below.");
    }
  }

  return (
    <section id="contact" className="adc-contact" aria-labelledby="adc-contact-title">
      <div className="adc-container adc-contact-inner">
        <div className="adc-contact-meta">
          <span>09 — Contact</span>
          <span className="adc-contact-chapter">09 <i /> 09</span>
        </div>
        <div className="adc-contact-grid">
          <div className="adc-contact-intro">
            <span className="adc-contact-kicker">The next step starts here</span>
            <h2 id="adc-contact-title">Let’s grow <span>together.</span></h2>
            <p>Tell us about your project, your ambitions or the opportunities you would like to explore.</p>
            <svg viewBox="0 0 400 160" className="adc-contact-art" fill="none" aria-hidden="true" focusable="false">
              {Array.from({ length: 14 }, (_, i) => (
                <path key={i} d={`M${-170+i*38} 168 Q${180+i*8} 145 ${190+i*20} -15`} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            {hasRecipient && <a className="adc-contact-email" href={`mailto:${recipient}`}>{recipient} <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </div>
          <div className="adc-contact-panel">
            <h3>Start a conversation.</h3>
            <p className="adc-contact-note">{hasRecipient ? "Prepare an inquiry, then send it using your email application." : "Online inquiries are not configured yet. You can prepare and copy your message below."}</p>
            <form onSubmit={prepareInquiry} className="adc-contact-form" onChange={() => { setDraft(""); setFeedback(""); setCopied(false); }}>
              <div className="adc-contact-fields">
                <label>Full name *<input name="name" autoComplete="name" required maxLength={120} placeholder="Your name" /></label>
                <label>Email address *<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
                <label>Company<input name="company" autoComplete="organization" maxLength={160} placeholder="Company name" /></label>
                <label>Area of interest *<select name="topic" defaultValue="" required><option value="" disabled>Select a topic</option>{topics.map(topic => <option key={topic}>{topic}</option>)}</select></label>
              </div>
              <label>Your message *<textarea name="message" rows={5} required maxLength={2000} placeholder="Tell us about your project…" /></label>
              <button type="submit" className="adc-contact-submit">Prepare inquiry <ArrowUpRight size={20} aria-hidden="true" /></button>
            </form>
            <p className="adc-contact-feedback" role="status">{feedback}</p>
            {draft && (
              <div className="adc-contact-draft">
                <label>Prepared inquiry<textarea readOnly value={draft} rows={6} /></label>
                <div className="adc-contact-draft-actions">
                  {hasRecipient && <a href={`mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft)}`}>Open email draft <ArrowUpRight size={16} aria-hidden="true" /></a>}
                  <button type="button" onClick={copyInquiry}>{copied ? "Copied" : "Copy inquiry"} {copied ? <Check size={16} /> : <Copy size={16} />}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
