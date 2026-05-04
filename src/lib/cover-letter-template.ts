interface UserSettings {
  fullName: string;
  email: string;
  phone?: string;
  linkedIn?: string;
  github?: string;
}

// Default settings when user hasn't configured their profile
const DEFAULT_USER_SETTINGS: UserSettings = {
  fullName: "Your Name",
  email: "your.email@example.com",
  phone: undefined,
  linkedIn: undefined,
  github: undefined,
};

interface CoverLetterData {
  opening: string;
  bodyStrengths: string;
  bodyValue: string;
  closing: string;
  companyName: string;
  roleTitle: string;
  userSettings?: UserSettings;
}

export function generateCoverLetterHTML(data: CoverLetterData): string {
  const {
    opening,
    bodyStrengths,
    bodyValue,
    closing,
    companyName,
    roleTitle,
    userSettings = DEFAULT_USER_SETTINGS,
  } = data;

  const { fullName, email, phone, linkedIn, github } = userSettings;

  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Build contact section dynamically based on available info
  const contactParts: string[] = [];
  contactParts.push(`<a href="mailto:${escapeHtml(email)}" class="contact-link contact-link--underline">${escapeHtml(email)}</a>`);
  if (phone) {
    const phoneDigits = phone.replace(/\D/g, "");
    contactParts.push(`<a href="tel:+1${phoneDigits}" class="contact-link">${escapeHtml(phone)}</a>`);
  }
  if (linkedIn) {
    contactParts.push(`<a href="${escapeHtml(linkedIn)}" class="contact-link contact-link--underline">LinkedIn <span class="external-icon">↗</span></a>`);
  }
  if (github) {
    contactParts.push(`<a href="${escapeHtml(github)}" class="contact-link contact-link--underline">GitHub <span class="external-icon">↗</span></a>`);
  }
  const contactHTML = contactParts.join('<span class="contact-sep">·</span>');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cover Letter - ${roleTitle} at ${companyName}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    @page {
      size: letter;
      margin: 0.5in 0.6in;
    }

    body {
      font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 11pt;
      line-height: 1.6;
      color: #111827;
      background: white;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .letter {
      width: 8.5in;
      min-height: 11in;
      margin: 0 auto;
      padding: 0.5in 0.6in;
      background: white;
      position: relative;
    }

    /* Header - matching resume style */
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .name {
      font-size: 26pt;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: #111827;
      line-height: 1;
    }

    .contact-text {
      display: flex;
      align-items: center;
      font-family: 'JetBrains Mono', monospace;
      font-size: 9pt;
    }

    .contact-link {
      color: #4b5563;
      text-decoration: none;
    }

    .contact-link--underline {
      text-decoration: underline;
      text-decoration-color: #e5e7eb;
      text-underline-offset: 2px;
    }

    .contact-sep {
      margin: 0 10px;
      color: #9ca3af;
    }

    .external-icon {
      font-size: 7pt;
      opacity: 0.6;
      margin-left: 2px;
    }

    .date {
      font-family: 'JetBrains Mono', monospace;
      font-size: 10pt;
      color: #6b7280;
      margin-bottom: 1.5rem;
    }

    .recipient {
      margin-bottom: 1.5rem;
    }

    .recipient-line {
      color: #4b5563;
      font-size: 10.5pt;
    }

    .subject {
      font-weight: 600;
      font-size: 12pt;
      color: #111827;
      margin-bottom: 1.5rem;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #e5e7eb;
    }

    .subject-label {
      font-family: 'JetBrains Mono', monospace;
      font-size: 9pt;
      font-weight: 500;
      color: #9ca3af;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.25rem;
    }

    .content {
      margin-bottom: 1.5rem;
    }

    .paragraph {
      margin-bottom: 1rem;
      text-align: left;
      hyphens: none;
    }

    .paragraph:last-child {
      margin-bottom: 0;
    }

    .signature {
      margin-top: 2rem;
    }

    .signature-closing {
      margin-bottom: 2rem;
      color: #4b5563;
    }

    .signature-name {
      font-weight: 600;
      font-size: 12pt;
    }

    @media print {
      body {
        background: white;
      }

      .letter {
        padding: 0;
        max-width: none;
      }
    }

    @media screen {
      body {
        background: #f1f5f9;
        padding: 40px 0;
        display: flex;
        justify-content: center;
      }

      .letter {
        box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.05), 0 10px 15px -3px rgba(0, 0, 0, 0.1);
      }
    }
  </style>
</head>
<body>
  <div class="letter">
    <!-- Header with name and contact - matching resume -->
    <div class="header-top">
      <h1 class="name">${escapeHtml(fullName)}</h1>
      <div class="contact-text">
        ${contactHTML}
      </div>
    </div>

    <div class="date">${today}</div>

    <div class="recipient">
      <div class="recipient-line">Hiring Manager</div>
      <div class="recipient-line">${companyName}</div>
    </div>

    <div class="subject-label">Re:</div>
    <div class="subject">${roleTitle}</div>

    <div class="content">
      <p class="paragraph">${escapeHtml(opening)}</p>
      <p class="paragraph">${escapeHtml(bodyStrengths)}</p>
      <p class="paragraph">${escapeHtml(bodyValue)}</p>
      <p class="paragraph">${escapeHtml(closing)}</p>
    </div>

    <div class="signature">
      <div class="signature-closing">Sincerely,</div>
      <div class="signature-name">${escapeHtml(fullName)}</div>
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

export function downloadCoverLetterHTML(
  data: CoverLetterData,
  filename?: string
): void {
  const html = generateCoverLetterHTML(data);
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || `cover-letter-${data.companyName.toLowerCase().replace(/\s+/g, "-")}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function previewCoverLetterHTML(data: CoverLetterData): void {
  const html = generateCoverLetterHTML(data);
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  // Clean up after a delay to allow the tab to load
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
