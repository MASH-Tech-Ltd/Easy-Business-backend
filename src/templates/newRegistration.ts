import { renderMashEcoEmailLayout } from './emailLayout';

export const newRegistrationTemplate = (userEmail: string, userName: string): string => {
  const adminUrl = 'https://admin.masheco.com';

  const bodyHtml = `
    <p style="margin: 0 0 14px 0; font-size: 15px; color: #334155; line-height: 1.65;">
      Hello Admin, a new user has completed registration on MASH ECO.
    </p>

    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="border: 1px solid #e2e8f0; border-radius: 6px; border-collapse: separate; margin: 16px 0 22px 0;">
      <tr>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; width: 32%; font-size: 13px; color: #64748b; font-weight: 500;">Name</td>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #0f172a; font-weight: 600;">${userName || 'N/A'}</td>
      </tr>
      <tr>
        <td style="padding: 11px 14px; font-size: 13px; color: #64748b; font-weight: 500;">Email</td>
        <td style="padding: 11px 14px; font-size: 14px; color: #0f172a; font-weight: 500;">
          <a href="mailto:${userEmail}" style="color: #2563eb; text-decoration: none;">${userEmail}</a>
        </td>
      </tr>
    </table>

    <div style="margin: 20px 0 4px 0;">
      <a href="${adminUrl}" target="_blank" style="display: inline-block; background-color: #2563eb; color: #ffffff; font-size: 14px; font-weight: 600; text-decoration: none; padding: 11px 22px; border-radius: 6px;">
        Open Admin Dashboard
      </a>
    </div>
  `;

  return renderMashEcoEmailLayout({
    lang: 'en',
    title: 'New User Registration - MASH ECO',
    preheader: `New registration: ${userName || userEmail}`,
    categoryLabel: 'Admin Alert',
    headerTitle: 'New User Registration',
    headerSubtitle: 'A new merchant account has been created',
    bodyHtml,
    footerTagline: 'E-commerce Builder Platform',
    showSupportEmail: false,
  });
};
