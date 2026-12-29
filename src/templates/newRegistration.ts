import { renderMashEcoEmailLayout } from './emailLayout';

export const newRegistrationTemplate = (userEmail: string, userName: string): string => {
  const adminUrl = 'https://admin.masheco.com';

  const bodyHtml = `
    <p style="margin: 0 0 14px 0; font-size: 16px; font-weight: 600; color: #0f172a; line-height: 1.6;">
      Hello Admin,
    </p>
    <p style="margin: 0 0 22px 0; font-size: 15px; line-height: 1.7; color: #475569;">
      A new merchant/user has completed their registration on <strong>MASH ECO</strong>. Here are the account details:
    </p>

    <!-- Account Info Card -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin-bottom: 24px;">
      <tr>
        <td style="background-color: #f1f5f9; padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">
          <span style="color: #475569; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">Account Details</span>
        </td>
      </tr>
      <tr>
        <td style="padding: 12px 14px;">
          <table width="100%" border="0" cellspacing="0" cellpadding="6">
            <tr>
              <td width="30%" style="color: #64748b; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px;">Name</td>
              <td width="70%" style="color: #0f172a; font-size: 15px; font-weight: 600;">${userName || 'N/A'}</td>
            </tr>
            <tr>
              <td width="30%" style="color: #64748b; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px;">Email</td>
              <td width="70%" style="color: #0f172a; font-size: 15px; font-weight: 500;">
                <a href="mailto:${userEmail}" style="color: #2563eb; text-decoration: none; font-weight: 600;">${userEmail}</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="margin: 0 0 22px 0; font-size: 14px; line-height: 1.7; color: #475569;">
      Log in to the Admin Dashboard to review their account, store status, and subscription plan.
    </p>

    <div style="text-align: center; margin: 24px 0 8px 0;">
      <a href="${adminUrl}" target="_blank" style="display: inline-block; background-color: #2563eb; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; font-size: 14px; font-weight: 700; text-decoration: none; padding: 12px 28px; border-radius: 10px; box-shadow: 0 6px 18px rgba(37, 99, 235, 0.28);">
        Open Admin Dashboard
      </a>
    </div>
  `;

  return renderMashEcoEmailLayout({
    lang: 'en',
    title: 'New User Registration - MASH ECO',
    preheader: `New registration: ${userName || userEmail}`,
    badgeText: 'NEW REGISTRATION ALERT',
    badgeVariant: 'brand',
    headerTitle: 'New User Joined the Platform',
    headerSubtitle: 'A new account has just been created on MASH ECO',
    bodyHtml,
    footerTagline: 'E-commerce Builder Platform',
    showSupportEmail: false,
  });
};
