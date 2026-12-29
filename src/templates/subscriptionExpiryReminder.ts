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
    <p style="margin: 0 0 12px 0; font-size: 15px; font-weight: 600; color: #0f172a; line-height: 1.6;">
      আসসালামু আলাইকুম ${recipientName},
    </p>

    <p style="margin: 0 0 18px 0; font-size: 14px; line-height: 1.7; color: #475569;">
      আপনার <strong>${storeName}</strong> স্টোরের বর্তমান <strong>${planLabel}</strong>-এর মেয়াদ আগামী <strong>${formattedDate}</strong> তারিখে শেষ হতে চলেছে। স্টোর ও অর্ডার প্রক্রিয়া নিরবচ্ছিন্ন রাখতে সময়মতো রিনিউ করুন।
    </p>

    <!-- Subscription Summary Table -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="border: 1px solid #e2e8f0; border-radius: 6px; border-collapse: separate; margin-bottom: 18px;">
      <tr>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">স্টোরের নাম</td>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; text-align: right; font-size: 14px; font-weight: 600; color: #0f172a;">${storeName}</td>
      </tr>
      <tr>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">বর্তমান প্ল্যান</td>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; text-align: right; font-size: 14px; font-weight: 600; color: #0f172a;">${planLabel}</td>
      </tr>
      <tr>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">মেয়াদ উত্তীর্ণের তারিখ</td>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; text-align: right; font-size: 14px; font-weight: 600; color: #0f172a;">${formattedDate}</td>
      </tr>
      <tr>
        <td style="padding: 11px 14px; font-size: 13px; color: #64748b;">অবশিষ্ট সময়</td>
        <td style="padding: 11px 14px; text-align: right; font-size: 13px; font-weight: 700; color: #b45309;">আর মাত্র ${daysTextBangla}</td>
      </tr>
    </table>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px; margin-bottom: 20px;">
      <p style="margin: 0 0 6px 0; color: #0f172a; font-size: 13px; font-weight: 700;">
        সময়মতো রিনিউ করলে যা নিশ্চিত থাকবে
      </p>
      <ul style="margin: 0; padding-left: 18px; color: #475569; font-size: 13px; line-height: 1.7;">
        <li>স্টোর সার্বক্ষণিক লাইভ থাকবে ও কাস্টমাররা অর্ডার দিতে পারবেন</li>
        <li>কুরিয়ার অটোমেশন ও চেকআউট লিডস সক্রিয় থাকবে</li>
        <li>প্রোডাক্ট বা স্টোর সেটিংসে কোনো ব্যাঘাত ঘটবে না</li>
      </ul>
    </div>

    <div style="margin: 20px 0 4px 0;">
      <a href="${renewalUrl}" target="_blank" style="display: inline-block; background-color: #2563eb; color: #ffffff; font-size: 14px; font-weight: 600; text-decoration: none; padding: 11px 22px; border-radius: 6px;">
        সাবস্ক্রিপশন রিনিউ করুন
      </a>
    </div>
  `;

  return renderMashEcoEmailLayout({
    lang: 'bn',
    title: 'সাবস্ক্রিপশন রিনিউয়াল রিমাইন্ডার - MASH ECO',
    preheader: `${storeName} - আপনার সাবস্ক্রিপশনের মেয়াদ আর মাত্র ${daysTextBangla} বাকি।`,
    categoryLabel: 'Subscription Reminder',
    headerTitle: `সাবস্ক্রিপশনের মেয়াদ আর মাত্র ${daysTextBangla} বাকি`,
    headerSubtitle: 'অনলাইন স্টোর নিরবচ্ছিন্ন রাখতে সময়মতো রিনিউ করুন',
    bodyHtml,
    footerTagline: 'আপনার ইকমার্স বিজনেসের বিশ্বস্ত সমাধান',
  });
};
