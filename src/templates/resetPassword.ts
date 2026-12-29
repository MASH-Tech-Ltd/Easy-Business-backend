import { renderMashEcoEmailLayout } from './emailLayout';

export const resetPasswordTemplate = (
  otp: string,
  _frontendUrl?: string,
  purpose: 'reset' | 'change' = 'reset'
): string => {
  const isChange = purpose === 'change';
  const heading = isChange ? 'Password Change Verification' : 'Password Reset Request';
  const categoryLabel = isChange ? 'Security' : 'Password Reset';
  const introText = isChange
    ? 'We received a request to change your MASH ECO account password. Enter the verification code below to confirm this change.'
    : 'We received a request to reset your MASH ECO account password. Enter the verification code below to proceed.';

  const bodyHtml = `
    <p style="margin: 0 0 12px 0; font-size: 15px; font-weight: 600; color: #0f172a; line-height: 1.6;">
      Hello,
    </p>
    <p style="margin: 0 0 18px 0; font-size: 14px; line-height: 1.7; color: #475569;">
      ${introText} This code expires in <strong>10 minutes</strong>.
    </p>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 20px 14px; text-align: center; margin: 18px 0;">
      <p style="margin: 0 0 8px 0; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b;">
        Verification Code
      </p>
      <span style="font-family: monospace; font-size: 30px; font-weight: 700; letter-spacing: 6px; color: #0f172a;">
        ${otp}
      </span>
    </div>

    <p style="margin: 0; font-size: 13px; line-height: 1.65; color: #64748b;">
      If you did not request this, you can safely ignore this email. Never share this code with anyone.
    </p>
  `;

  return renderMashEcoEmailLayout({
    lang: 'en',
    title: `${heading} - MASH ECO`,
    preheader: `Your MASH ECO verification code is ${otp} (valid for 10 minutes).`,
    categoryLabel,
    headerTitle: heading,
    headerSubtitle: 'One-time verification code for your account',
    bodyHtml,
    footerTagline: 'E-commerce Builder Platform',
  });
};
