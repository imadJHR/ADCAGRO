# Section 09 — Contact & Footer

The form prepares a local email draft and offers copying. No submission API,
database, email provider or recipient is configured. No inquiry is sent by the
website and no personal information is stored by this implementation.

Set NEXT_PUBLIC_ADC_CONTACT_EMAIL to an ADC-approved public recipient in the
deployment environment and rebuild to enable the mailto draft action. The
visitor must send that draft in their own email client. For true website
submission, implement an approved server-side email service with validation,
anti-spam and privacy disclosures before launch.

No phone number, address, social link or certification has been invented.
Confirm content and contact details with ADC. Verify required fields, copy
fallback, configured email draft, all footer anchors, keyboard access, mobile
layout, typecheck, lint and build before merging to main.
