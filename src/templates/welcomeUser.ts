import { renderMashEcoEmailLayout } from './emailLayout';

export const welcomeUserTemplate = (userName: string): string => {
  const loginUrl = 'https://merchant.masheco.com';
  const name = userName && userName.trim() ? userName.trim() : 'সম্মানিত গ্রাহক';

  const bodyHtml = `
    <p style="margin: 0 0 14px 0; font-size: 15px; font-weight: 600; color: #0f172a; line-height: 1.6;">
      হ্যালো ${name},
    </p>

    <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 1.75; color: #334155;">
      MASH ECO-তে আপনাকে স্বাগতম। আপনার ব্যবসার অনলাইন যাত্রাকে আরও সহজ ও গোছানো করতে MASH ECO আপনার পাশে আছে।
    </p>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px; margin: 18px 0;">
      <p style="margin: 0 0 6px 0; font-size: 13px; font-weight: 700; color: #0f172a;">
        কীভাবে শুরু করবেন
      </p>
      <p style="margin: 0; font-size: 14px; line-height: 1.7; color: #475569;">
        প্রথমে বিজনেস ডিটেইলস ও প্রয়োজনীয় সেটিংস ঠিক করে নিন। এরপর ক্যাটাগরি ও প্রোডাক্ট তৈরি করে নিজের ব্র্যান্ড অনুযায়ী অনলাইন স্টোর সাজিয়ে ফেলুন।
      </p>
    </div>

    <div style="margin: 22px 0 20px 0;">
      <a href="${loginUrl}" target="_blank" style="display: inline-block; background-color: #2563eb; color: #ffffff; font-size: 14px; font-weight: 600; text-decoration: none; padding: 11px 22px; border-radius: 6px;">
        স্টোর সেটআপ শুরু করুন
      </a>
    </div>

    <p style="margin: 0; font-size: 13px; line-height: 1.65; color: #64748b;">
      যেকোনো প্রয়োজনে ড্যাশবোর্ডের সাপোর্ট টিকেট সেকশন থেকে আমাদের সাথে যোগাযোগ করতে পারেন।
    </p>
  `;

  return renderMashEcoEmailLayout({
    lang: 'bn',
    title: 'MASH ECO-তে আপনাকে স্বাগতম',
    preheader: 'MASH ECO-তে স্বাগতম! আপনার অনলাইন স্টোর সেটআপ শুরু করুন।',
    categoryLabel: 'Welcome',
    headerTitle: 'MASH ECO-তে আপনাকে স্বাগতম',
    headerSubtitle: 'আপনার নিজস্ব ই-কমার্স স্টোর তৈরি ও পরিচালনার সবকিছু এক জায়গায়',
    bodyHtml,
  });
};
