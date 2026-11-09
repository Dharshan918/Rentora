# KYC & Identity Verification Policy

## §1.1 Mandatory Verification Thresholds
Identity verification is mandatory for all transactions where the item market value exceeds ₹25,000 or the required security deposit exceeds ₹10,000. Renters must upload government-issued photo identification (Aadhaar, Passport, or Driving License) and complete automated selfie liveness verification prior to handover.

## §1.2 Privacy, Redaction & Encryption
All uploaded identification documents are processed using automatic privacy redaction: the first 8 digits of Aadhaar numbers and private financial identifiers are masked at intake. Identification documents are encrypted at rest using AES-256 and stored in restricted S3/MinIO buckets accessible only to authorized compliance personnel.
