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
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : new Date().toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });

  const bodyHtml = `
    <p style="margin: 0 0 14px 0; font-size: 17px; font-weight: 600; color: #0f172a; line-height: 1.6;">
      প্রিয় <strong>${recipientName}</strong>,
    </p>

    <p style="margin: 0 0 22px 0; font-size: 15px; line-height: 1.7; color: #475569;">
      আপনার স্টোর <strong>${storeName}</strong>-এর জন্য প্রেরিত পেমেন্টটি আমাদের টিম কর্তৃক সফলভাবে যাচাই ও নিশ্চিত করা হয়েছে। আপনার সংশ্লিষ্ট সার্ভিস/প্যাকেজটি সক্রিয় করা হয়েছে।
    </p>

    <!-- Invoice Details Card -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; margin-bottom: 22px;">
      <tr>
        <td style="background-color: #f1f5f9; padding: 10px 14px; border-bottom: 1px solid #e2e8f0;">
          <span style="color: #475569; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">পেমেন্ট বিবরণ (Payment Details)</span>
        </td>
      </tr>
      <tr>
        <td style="padding: 12px 14px;">
          <table width="100%" border="0" cellspacing="0" cellpadding="6">
            <tr>
              <td width="42%" style="font-size: 14px; color: #64748b; font-weight: 500;">স্টোরের নাম:</td>
              <td width="58%" style="font-size: 14px; color: #0f172a; font-weight: 700;">${storeName}</td>
            </tr>
            <tr>
              <td style="font-size: 14px; color: #64748b; font-weight: 500;">উদ্দেশ্য / সার্ভিস:</td>
              <td style="font-size: 14px; color: #1d4ed8; font-weight: 700;">${purposeTitle}</td>
            </tr>
            <tr>
              <td style="font-size: 14px; color: #64748b; font-weight: 500;">পরিশোধিত অর্থ:</td>
              <td style="font-size: 18px; color: #059669; font-weight: 800;">৳ ${Number(amount).toLocaleString('en-BD')} BDT</td>
            </tr>
            <tr>
              <td style="font-size: 14px; color: #64748b; font-weight: 500;">পেমেন্ট মেথড:</td>
              <td style="font-size: 14px; color: #0f172a; font-weight: 600;">${provider}</td>
            </tr>
            <tr>
              <td style="font-size: 14px; color: #64748b; font-weight: 500;">প্রেরক নম্বর:</td>
              <td style="font-size: 14px; color: #0f172a; font-family: monospace; font-weight: 600;">${senderNumber}</td>
            </tr>
            <tr>
              <td style="font-size: 14px; color: #64748b; font-weight: 500;">ট্রানজেকশন আইডি (TrxID):</td>
              <td style="font-size: 14px; color: #0f172a; font-family: monospace; font-weight: 700;">
                <span style="background-color: #eff6ff; color: #1e40af; border: 1px solid #bfdbfe; padding: 2px 8px; border-radius: 6px; display: inline-block;">${transactionId}</span>
              </td>
            </tr>
            <tr>
              <td style="font-size: 14px; color: #64748b; font-weight: 500;">অনুমোদনের সময়:</td>
              <td style="font-size: 13px; color: #475569;">${formattedDate}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    ${
      adminFeedback
        ? `
    <!-- Admin Feedback Note -->
    <div style="background-color: #eff6ff; border-left: 4px solid #2563eb; border-radius: 8px; padding: 14px 16px; margin-bottom: 22px;">
      <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #1d4ed8; letter-spacing: 0.5px;">অ্যাডমিন নোট / বার্তা:</p>
      <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #1e3a8a;">
        ${adminFeedback}
      </p>
    </div>
    `
        : ''
    }

    <!-- Action Button -->
    <div style="text-align: center; margin: 26px 0 22px 0;">
      <a href="${loginUrl}" target="_blank" style="display: inline-block; background-color: #2563eb; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none; padding: 13px 32px; border-radius: 10px; box-shadow: 0 6px 18px rgba(37, 99, 235, 0.30);">
        মার্চেন্ট ড্যাশবোর্ডে প্রবেশ করুন
      </a>
    </div>

    <!-- Help & Support -->
    <div style="background-color: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 10px; padding: 12px 14px; text-align: center;">
      <p style="margin: 0; font-size: 13px; color: #475569; line-height: 1.6;">
        আপনার কোনো প্রশ্ন বা সহায়তার প্রয়োজন হলে ড্যাশবোর্ডের <strong>সাপোর্ট টিকেট</strong> সেকশন থেকে আমাদের মেসেজ দিন অথবা সাপোর্ট টিমের সাথে যোগাযোগ করুন।
      </p>
    </div>
  `;

  return renderMashEcoEmailLayout({
    lang: 'bn',
    title: 'পেমেন্ট অনুমোদন নিশ্চিতকরণ - MASH ECO',
    preheader: `${storeName} - ৳${Number(amount).toLocaleString('en-BD')} BDT পেমেন্ট অনুমোদিত হয়েছে।`,
    badgeText: 'PAYMENT RECEIPT & CONFIRMATION',
    badgeVariant: 'success',
    headerTitle: 'পেমেন্ট সফলভাবে অনুমোদিত হয়েছে!',
    headerSubtitle: 'MASH ECO প্ল্যাটফর্মে আপনার পেমেন্ট ভেরিফিকেশন সম্পন্ন হয়েছে',
    statusRibbon: {
      text: 'STATUS: APPROVED &amp; VERIFIED',
      variant: 'success',
    },
    bodyHtml,
    footerTagline: 'E-commerce Builder Platform',
  });
};
