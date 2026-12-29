import { renderMashEcoEmailLayout } from './emailLayout';

export interface SubscriptionExpiryReminderData {
  storeName: string;
  ownerName?: string;
  planName: string;
  isTrial?: boolean;
  expiryDate: Date | string;
  daysRemaining?: number;
  renewalUrl?: string;
}

export const subscriptionExpiryReminderTemplate = (data: SubscriptionExpiryReminderData): string => {
  const {
    storeName,
    ownerName,
    planName,
    isTrial = false,
    expiryDate,
    daysRemaining = 2,
    renewalUrl = 'https://merchant.masheco.com/dashboard/subscription',
  } = data;

  const recipientName = ownerName && ownerName.trim() ? ownerName.trim() : storeName || 'সম্মানিত মার্চেন্ট';

  const formattedDate = expiryDate
    ? new Date(expiryDate).toLocaleDateString('bn-BD', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'শীঘ্রই';

  const daysTextBangla = daysRemaining === 1 ? '১ দিন' : `${daysRemaining} দিন`;
  const planLabel = isTrial ? `ফ্রি ট্রায়াল (${planName || '৫ দিন'})` : `${planName || 'স্ট্যান্ডার্ড'} প্ল্যান`;

  const bodyHtml = `
    <p style="margin: 0 0 14px 0; font-size: 16px; line-height: 1.6; color: #0f172a;">
      আসসালামু আলাইকুম <strong>${recipientName}</strong>,
    </p>

    <p style="margin: 0 0 22px 0; font-size: 15px; line-height: 1.7; color: #475569;">
      আপনার <strong>${storeName}</strong> স্টোরের বর্তমান <strong>${planLabel}</strong>-এর মেয়াদ আগামী <strong>${formattedDate}</strong> তারিখে শেষ হতে চলেছে। মেয়াদ শেষ হয়ে গেলে আপনার ওয়েবসাইটের অর্ডার প্রসেসিং ও কুরিয়ার অটোমেশন সাময়িকভাবে বাধাগ্রস্ত হতে পারে।
    </p>

    <!-- Subscription Details Box -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; margin-bottom: 22px;">
      <tr>
        <td style="background-color: #f1f5f9; padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">
          <span style="color: #475569; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">সাবস্ক্রিপশন বিবরণী</span>
        </td>
      </tr>
      <tr>
        <td style="padding: 12px 14px;">
          <table width="100%" border="0" cellspacing="0" cellpadding="6" style="font-size: 14px;">
            <tr>
              <td style="color: #64748b; font-weight: 500;">স্টোরের নাম:</td>
              <td style="text-align: right; font-weight: 700; color: #0f172a;">${storeName}</td>
            </tr>
            <tr>
              <td style="color: #64748b; font-weight: 500;">বর্তমান প্ল্যান:</td>
              <td style="text-align: right; font-weight: 700; color: #2563eb;">${planLabel}</td>
            </tr>
            <tr>
              <td style="color: #64748b; font-weight: 500;">মেয়াদ উত্তীর্ণের তারিখ:</td>
              <td style="text-align: right; font-weight: 700; color: #e11d48;">${formattedDate}</td>
            </tr>
            <tr>
              <td style="color: #64748b; font-weight: 500;">অবশিষ্ট সময়:</td>
              <td style="text-align: right;">
                <span style="background-color: #fef3c7; color: #92400e; border: 1px solid #fde68a; padding: 3px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700;">
                  আর মাত্র ${daysTextBangla}
                </span>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Why Renew Section -->
    <div style="background-color: #eff6ff; border-left: 4px solid #2563eb; border-radius: 10px; padding: 14px; margin-bottom: 24px;">
      <p style="margin: 0 0 8px 0; color: #1e3a8a; font-size: 14px; font-weight: 700;">
        কেন সময়মতো রিনিউ করবেন?
      </p>
      <ul style="margin: 0; padding-left: 18px; color: #2563eb; font-size: 13px; line-height: 1.7;">
        <li style="color: #334155; margin-bottom: 4px;">স্টোর সার্বক্ষণিক লাইভ থাকবে এবং কাস্টমাররা সহজে অর্ডার দিতে পারবেন</li>
        <li style="color: #334155; margin-bottom: 4px;">কুরিয়ার অটোমেশন ও চেকআউট লিডস সক্রিয় থাকবে</li>
        <li style="color: #334155;">ডাটা বা প্রোডাক্ট সেটিংসে কোনো ব্যাঘাত ঘটবে না</li>
      </ul>
    </div>

    <!-- Renewal CTA Button -->
    <div style="text-align: center; margin: 24px 0 8px 0;">
      <a href="${renewalUrl}" target="_blank" style="display: inline-block; background-color: #2563eb; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none; padding: 13px 32px; border-radius: 10px; box-shadow: 0 6px 18px rgba(37, 99, 235, 0.30);">
        এখনই সাবস্ক্রিপশন রিনিউ করুন
      </a>
    </div>
  `;

  return renderMashEcoEmailLayout({
    lang: 'bn',
    title: 'সাবস্ক্রিপশনের মেয়াদ সংক্রান্ত জরুরি বিজ্ঞপ্তি - MASH ECO',
    preheader: `${storeName} - আপনার সাবস্ক্রিপশনের মেয়াদ আর মাত্র ${daysTextBangla} বাকি!`,
    badgeText: 'মেয়াদ শেষ হওয়ার সতর্কতা',
    badgeVariant: 'warning',
    headerTitle: `আপনার সাবস্ক্রিপশনের মেয়াদ আর মাত্র ${daysTextBangla} বাকি!`,
    headerSubtitle: 'অনলাইন স্টোর ও অর্ডার গ্রহণ নিরবচ্ছিন্ন রাখতে এখনই রিনিউ করুন',
    statusRibbon: {
      text: `ACTION REQUIRED: ${daysTextBangla} REMAINING`,
      variant: 'warning',
    },
    bodyHtml,
    footerTagline: 'আপনার ইকমার্স বিজনেসের বিশ্বস্ত সমাধান',
  });
};
