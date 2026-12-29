import { renderMashEcoEmailLayout } from './emailLayout';

export const resetPasswordTemplate = (
  otp: string,
  _frontendUrl?: string,
  purpose: 'reset' | 'change' = 'reset'
): string => {
  const isChange = purpose === 'change';
  const heading = isChange ? 'Password Change Verification' : 'Password Reset Request';
  const badgeText = isChange ? 'SECURITY VERIFICATION' : 'PASSWORD RESET OTP';
  const introText = isChange
    ? 'We received a request to change your MASH ECO account password. Use the verification code below to confirm this change.'
    : 'We received a request to reset your MASH ECO account password. Use the verification code below to proceed.';

  const bodyHtml = `
    <p style="margin: 0 0 14px 0; font-size: 16px; font-weight: 600; color: #0f172a; line-height: 1.6;">
      Hello,
    </p>
    <p style="margin: 0 0 22px 0; font-size: 15px; line-height: 1.7; color: #475569;">
      ${introText} This OTP is valid for <strong>10 minutes</strong>.
    </p>

    <!-- OTP Card -->
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px 16px; text-align: center; margin: 22px 0;">
      <p style="margin: 0 0 10px 0; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b;">
        Your 6-Digit Verification Code
      </p>
      <div style="display: inline-block; background-color: #eff6ff; border: 2px dashed #2563eb; border-radius: 10px; padding: 12px 26px;">
        <span style="font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #1d4ed8;">
          ${otp}
        </span>
      </div>
    </div>

    <!-- Security Notice -->
    <div style="background-color: #f8fafc; border-left: 4px solid #0f172a; border-radius: 8px; padding: 13px 16px; margin-top: 20px;">
      <p style="margin: 0; font-size: 13px; line-height: 1.65; color: #475569;">
        <strong>Security Note:</strong> Never share this code with anyone. If you did not request this, you can safely ignore this email — your account remains secure.
      </p>
    </div>
  `;

  return renderMashEcoEmailLayout({
    lang: 'en',
    title: `${heading} - MASH ECO`,
    preheader: `Your MASH ECO verification code is ${otp} (valid for 10 minutes).`,
    badgeText,
    badgeVariant: 'brand',
    headerTitle: heading,
    headerSubtitle: 'One-Time Verification Code for your MASH ECO account',
    bodyHtml,
    footerTagline: 'E-commerce Builder Platform',
  });
};
