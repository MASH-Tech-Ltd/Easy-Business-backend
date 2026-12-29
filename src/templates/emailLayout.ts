export interface EmailLayoutOptions {
  lang?: 'bn' | 'en';
  title: string;
  preheader?: string;
  badgeText?: string;
  badgeVariant?: 'brand' | 'success' | 'warning' | 'danger';
  headerTitle: string;
  headerSubtitle?: string;
  statusRibbon?: {
    text: string;
    variant?: 'success' | 'warning' | 'info';
  };
  bodyHtml: string;
  footerTagline?: string;
  showSupportEmail?: boolean;
}

const BADGE_STYLES: Record<NonNullable<EmailLayoutOptions['badgeVariant']>, string> = {
  brand: 'background-color: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.35); color: #7dd3fc;',
  success: 'background-color: rgba(16, 185, 129, 0.16); border: 1px solid rgba(52, 211, 153, 0.35); color: #6ee7b7;',
  warning: 'background-color: rgba(251, 191, 36, 0.15); border: 1px solid rgba(251, 191, 36, 0.38); color: #fcd34d;',
  danger: 'background-color: rgba(244, 63, 94, 0.16); border: 1px solid rgba(251, 113, 133, 0.38); color: #fda4af;',
};

const RIBBON_STYLES: Record<NonNullable<NonNullable<EmailLayoutOptions['statusRibbon']>['variant']>, { bg: string; border: string; dot: string; text: string }> = {
  success: { bg: '#ecfdf5', border: '#a7f3d0', dot: '#10b981', text: '#065f46' },
  warning: { bg: '#fffbeb', border: '#fde68a', dot: '#f59e0b', text: '#92400e' },
  info: { bg: '#eff6ff', border: '#bfdbfe', dot: '#2563eb', text: '#1e40af' },
};

export const renderMashEcoEmailLayout = (options: EmailLayoutOptions): string => {
  const {
    lang = 'bn',
    title,
    preheader,
    badgeText,
    badgeVariant = 'brand',
    headerTitle,
    headerSubtitle,
    statusRibbon,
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

  const ribbon = statusRibbon ? RIBBON_STYLES[statusRibbon.variant || 'info'] : null;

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
<body style="margin: 0; padding: 0; font-family: ${fontStack}; background-color: #f1f5f9; color: #1e293b; -webkit-font-smoothing: antialiased;">
  ${
    preheader
      ? `<div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">${preheader}</div>`
      : ''
  }
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f1f5f9; padding: 16px 0;">
    <tr>
      <td align="center">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);">
          
          <!-- Brand Header -->
          <tr>
            <td style="background-color: #0f172a; background: linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #1d4ed8 100%); padding: 26px 18px 24px 18px; text-align: center;">
              <div style="margin-bottom: 14px;">
                <span style="font-size: 20px; font-weight: 800; letter-spacing: 0.6px; color: #ffffff;">MASH <span style="color: #38bdf8;">ECO</span></span>
              </div>
              ${
                badgeText
                  ? `<div style="display: inline-block; ${BADGE_STYLES[badgeVariant]} padding: 5px 14px; border-radius: 9999px; margin-bottom: 12px;">
                      <span style="font-size: 12px; font-weight: 700; letter-spacing: 0.4px;">${badgeText}</span>
                    </div>`
                  : ''
              }
              <h1 style="margin: 0 0 8px 0; color: #ffffff; font-size: 23px; font-weight: 700; line-height: 1.35;">
                ${headerTitle}
              </h1>
              ${
                headerSubtitle
                  ? `<p style="margin: 0; color: #cbd5e1; font-size: 14px; line-height: 1.55;">
                      ${headerSubtitle}
                    </p>`
                  : ''
              }
            </td>
          </tr>

          ${
            ribbon
              ? `<tr>
                  <td style="background-color: ${ribbon.bg}; border-bottom: 1px solid ${ribbon.border}; padding: 10px 16px; text-align: center;">
                    <span style="display: inline-block; width: 9px; height: 9px; background-color: ${ribbon.dot}; border-radius: 50%; margin-right: 8px; vertical-align: middle;"></span>
                    <span style="color: ${ribbon.text}; font-size: 13px; font-weight: 700; letter-spacing: 0.4px; vertical-align: middle;">${statusRibbon?.text}</span>
                  </td>
                </tr>`
              : ''
          }

          <!-- Main Body -->
          <tr>
            <td style="padding: 24px 18px 22px 18px; background-color: #ffffff;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Standard Brand Footer -->
          <tr>
            <td style="background-color: #0f172a; padding: 22px 18px; text-align: center; border-top: 1px solid #1e293b;">
              <p style="margin: 0 0 6px 0; font-size: 15px; font-weight: 700; color: #38bdf8;">
                MASH ECO — ${footerTagline}
              </p>
              ${
                showSupportEmail
                  ? `<p style="margin: 0 0 10px 0; font-size: 13px; color: #cbd5e1;">
                      Support: <a href="mailto:support@masheco.com" style="color: #7dd3fc; text-decoration: none; font-weight: 600;">support@masheco.com</a>
                    </p>`
                  : ''
              }
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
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
