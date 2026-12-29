import { renderMashEcoEmailLayout } from './emailLayout';

export interface PaymentConfirmationEmailData {
  storeName: string;
  ownerName?: string | undefined;
  purposeTitle: string;
  amount: number;
  provider: string;
  senderNumber: string;
  transactionId: string;
  approvalDate?: string | Date | undefined;
  adminFeedback?: string | undefined;
}

export const paymentConfirmationTemplate = (data: PaymentConfirmationEmailData): string => {
  const {
    storeName,
    ownerName,
    purposeTitle,
    amount,
    provider,
    senderNumber,
    transactionId,
    approvalDate,
    adminFeedback,
  } = data;

  const loginUrl = 'https://merchant.masheco.com';
  const recipientName = ownerName && ownerName.trim() ? ownerName.trim() : storeName || 'সম্মানিত মার্চেন্ট';
  const formattedDate = approvalDate
    ? new Date(approvalDate).toLocaleString('en-US', {
        timeZone: 'Asia/Dhaka',
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : new Date().toLocaleString('en-US', {
        timeZone: 'Asia/Dhaka',
        dateStyle: 'medium',
        timeStyle: 'short',
      });

  const bodyHtml = `
    <p style="margin: 0 0 12px 0; font-size: 15px; font-weight: 600; color: #0f172a; line-height: 1.6;">
      প্রিয় ${recipientName},
    </p>

    <p style="margin: 0 0 18px 0; font-size: 14px; line-height: 1.7; color: #475569;">
      আপনার স্টোর <strong>${storeName}</strong>-এর জন্য প্রেরিত পেমেন্টটি সফলভাবে যাচাই ও অনুমোদন করা হয়েছে। আপনার সংশ্লিষ্ট সার্ভিস বা প্যাকেজটি এখন সক্রিয়।
    </p>

    <!-- Clean Receipt Table (Stripe-style hairline rows) -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="border: 1px solid #e2e8f0; border-radius: 6px; border-collapse: separate; margin-bottom: 20px;">
      <tr>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">স্ট্যাটাস</td>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; text-align: right; font-size: 13px; color: #059669; font-weight: 700;">Approved</td>
      </tr>
      <tr>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">স্টোরের নাম</td>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; text-align: right; font-size: 14px; color: #0f172a; font-weight: 600;">${storeName}</td>
      </tr>
      <tr>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">উদ্দেশ্য / সার্ভিস</td>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; text-align: right; font-size: 14px; color: #0f172a; font-weight: 600;">${purposeTitle}</td>
      </tr>
      <tr>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">পরিশোধিত অর্থ</td>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; text-align: right; font-size: 16px; color: #0f172a; font-weight: 700;">৳ ${Number(amount).toLocaleString('en-BD')} BDT</td>
      </tr>
      <tr>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">পেমেন্ট মেথড</td>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; text-align: right; font-size: 14px; color: #0f172a;">${provider}</td>
      </tr>
      <tr>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">প্রেরক নম্বর</td>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; text-align: right; font-size: 14px; color: #0f172a; font-family: monospace;">${senderNumber}</td>
      </tr>
      <tr>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 13px; color: #64748b;">ট্রানজেকশন আইডি</td>
        <td style="padding: 11px 14px; border-bottom: 1px solid #f1f5f9; text-align: right; font-size: 14px; color: #0f172a; font-family: monospace; font-weight: 600;">${transactionId}</td>
      </tr>
      <tr>
        <td style="padding: 11px 14px; font-size: 13px; color: #64748b;">অনুমোদনের সময়</td>
        <td style="padding: 11px 14px; text-align: right; font-size: 13px; color: #475569;">${formattedDate}</td>
      </tr>
    </table>

    ${
      adminFeedback
        ? `
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 14px; margin-bottom: 20px;">
      <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 700; color: #475569;">অ্যাডমিন নোট</p>
      <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #334155;">${adminFeedback}</p>
    </div>
    `
        : ''
    }

    <div style="margin: 22px 0 18px 0;">
      <a href="${loginUrl}" target="_blank" style="display: inline-block; background-color: #2563eb; color: #ffffff; font-size: 14px; font-weight: 600; text-decoration: none; padding: 11px 22px; border-radius: 6px;">
        মার্চেন্ট ড্যাশবোর্ডে প্রবেশ করুন
      </a>
    </div>

    <p style="margin: 0; font-size: 13px; color: #64748b; line-height: 1.6;">
      কোনো প্রশ্ন বা সহায়তার প্রয়োজন হলে ড্যাশবোর্ডের সাপোর্ট টিকেট সেকশন থেকে আমাদের মেসেজ দিন।
    </p>
  `;

  return renderMashEcoEmailLayout({
    lang: 'bn',
    title: 'পেমেন্ট অনুমোদন নিশ্চিতকরণ - MASH ECO',
    preheader: `${storeName} - ৳${Number(amount).toLocaleString('en-BD')} BDT পেমেন্ট অনুমোদিত হয়েছে।`,
    categoryLabel: 'Payment Receipt',
    headerTitle: 'পেমেন্ট অনুমোদিত হয়েছে',
    headerSubtitle: `রসিদ · ${storeName}`,
    bodyHtml,
    footerTagline: 'E-commerce Builder Platform',
  });
};
