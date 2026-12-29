export interface EmailLayoutOptions {
  lang?: 'bn' | 'en';
  title: string;
  preheader?: string;
  categoryLabel?: string;
  headerTitle: string;
  headerSubtitle?: string;
  bodyHtml: string;
  footerTagline?: string;
  showSupportEmail?: boolean;
}

export const renderMashEcoEmailLayout = (options: EmailLayoutOptions): string => {
  const {
    lang = 'bn',
    title,
    preheader,
    categoryLabel,
    headerTitle,
    headerSubtitle,
    bodyHtml,
    footerTagline = lang === 'bn'
      ? 'আপনার ব্যবসা, আপনার অনলাইন স্টোর।'
      : 'Your Business, Your Online Store.',
    showSupportEmail = true,
  } = options;

  const fontStack =
    lang === 'bn'
      ? "'Hind Siliguri', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
      : "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  const fontImport =
    lang === 'bn'
      ? "@import url('https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap');"
      : "@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');";

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    ${fontImport}
  </style>
</head>
<body style="margin: 0; padding: 0; font-family: ${fontStack}; background-color: #f8fafc; color: #1e293b; -webkit-font-smoothing: antialiased;">
  ${
    preheader
      ? `<div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">${preheader}</div>`
      : ''
  }
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; padding: 20px 0;">
    <tr>
      <td align="center">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 580px; width: 100%; background-color: #ffffff; border: 1px solid #e2e8f0; border-top: 3px solid #2563eb; border-radius: 8px; overflow: hidden;">
          
          <!-- Minimalist Brand Bar -->
          <tr>
            <td style="padding: 20px 20px 16px 20px; border-bottom: 1px solid #f1f5f9;">
              <table width="100%" border="0" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="font-size: 16px; font-weight: 700; letter-spacing: 0.3px; color: #0f172a;">
                    MASH <span style="color: #2563eb;">ECO</span>
                  </td>
                  ${
                    categoryLabel
                      ? `<td align="right" style="font-size: 12px; font-weight: 500; color: #64748b;">
                          ${categoryLabel}
                        </td>`
                      : ''
                  }
                </tr>
              </table>
            </td>
          </tr>

          <!-- Clean Document Title -->
          <tr>
            <td style="padding: 24px 20px 8px 20px;">
              <h1 style="margin: 0 0 6px 0; color: #0f172a; font-size: 20px; font-weight: 700; line-height: 1.35;">
                ${headerTitle}
              </h1>
              ${
                headerSubtitle
                  ? `<p style="margin: 0; color: #64748b; font-size: 14px; line-height: 1.55;">
                      ${headerSubtitle}
                    </p>`
                  : ''
              }
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 16px 20px 26px 20px;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Clean Minimal Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 18px 20px; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 600; color: #475569;">
                MASH ECO &mdash; ${footerTagline}
              </p>
              ${
                showSupportEmail
                  ? `<p style="margin: 0 0 6px 0; font-size: 12px; color: #64748b;">
                      Need help? <a href="mailto:support@masheco.com" style="color: #2563eb; text-decoration: none;">support@masheco.com</a>
                    </p>`
                  : ''
              }
              <p style="margin: 0; font-size: 11px; color: #94a3b8;">
                &copy; ${new Date().getFullYear()} MASH ECO. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};
