import { renderMashEcoEmailLayout } from './emailLayout';

export const welcomeUserTemplate = (userName: string): string => {
  const loginUrl = 'https://merchant.masheco.com';
  const name = userName && userName.trim() ? userName.trim() : 'সম্মানিত গ্রাহক';

  const bodyHtml = `
    <p style="margin: 0 0 14px 0; font-size: 17px; font-weight: 600; color: #0f172a; line-height: 1.6;">
      হ্যালো <strong>${name}</strong>,
    </p>

    <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 1.8; color: #334155;">
      MASH ECO-তে আপনাকে স্বাগতম! আপনার ব্যবসার অনলাইন যাত্রাকে আরও সহজ, দ্রুত ও পেশাদার করতে <strong>MASH ECO</strong> আপনার পাশে আছে।
    </p>

    <!-- Setup Guide Box -->
    <div style="background-color: #eff6ff; border-left: 4px solid #2563eb; border-radius: 10px; padding: 14px; margin: 18px 0;">
      <p style="margin: 0 0 6px 0; font-size: 14px; font-weight: 700; color: #1e3a8a;">
        কীভাবে শুরু করবেন?
      </p>
      <p style="margin: 0; font-size: 14px; line-height: 1.75; color: #334155;">
        আপনার স্টোর সেটআপ শুরু করতে প্রথমে বিজনেস ডিটেইলস ও প্রয়োজনীয় সেটিংস ঠিকঠাক করে নিন। এরপর আপনার পছন্দ অনুযায়ী ক্যাটাগরি ও প্রোডাক্ট তৈরি করুন এবং নিজের ব্র্যান্ড ও প্রোডাক্ট দিয়ে সাজিয়ে ফেলুন আপনার নিজস্ব অনলাইন স্টোর।
      </p>
    </div>

    <p style="margin: 0 0 22px 0; font-size: 15px; line-height: 1.8; color: #334155;">
      আপনার ব্যবসাকে অনলাইনে আরও সুন্দরভাবে এগিয়ে নিতে MASH ECO-এর সঙ্গে আপনার যাত্রা সফল হোক—এই শুভকামনা রইল।
    </p>

    <!-- CTA Button -->
    <div style="text-align: center; margin: 26px 0 24px 0;">
      <a href="${loginUrl}" target="_blank" style="display: inline-block; background-color: #2563eb; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; font-size: 15px; font-weight: 700; text-decoration: none; padding: 13px 30px; border-radius: 10px; box-shadow: 0 6px 18px rgba(37, 99, 235, 0.30);">
        আপনার স্টোর সেটআপ শুরু করুন
      </a>
    </div>

    <!-- Support Note -->
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px;">
      <p style="margin: 0; font-size: 13px; line-height: 1.7; color: #475569;">
        কোনো সমস্যা বা অসুবিধার সম্মুখীন হলে অনুগ্রহ করে ড্যাশবোর্ডের সাপোর্ট টিকেট অথবা আমাদের সাপোর্ট টিমের সঙ্গে যোগাযোগ করুন।
      </p>
    </div>
  `;

  return renderMashEcoEmailLayout({
    lang: 'bn',
    title: 'MASH ECO-তে আপনাকে স্বাগতম',
    preheader: 'MASH ECO-তে স্বাগতম! আপনার অনলাইন স্টোর সেটআপ শুরু করুন।',
    badgeText: 'WELCOME TO MASH ECO',
    badgeVariant: 'brand',
    headerTitle: 'MASH ECO-তে আপনাকে স্বাগতম!',
    headerSubtitle: 'আপনার নিজস্ব ই-কমার্স স্টোর গড়ার যাত্রা শুরু হোক আজই',
    bodyHtml,
  });
};
