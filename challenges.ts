
import { Challenge, Difficulty, Category } from './types';

export const challenges: Challenge[] = [
  { 
    id: 1, 
    title_en: "Morning Stretch", title_bn: "সকালের ব্যায়াম", title_ar: "تمارين الصباح",
    desc_en: "Spend 10 minutes stretching your body to wake up your muscles.", 
    desc_bn: "আপনার পেশী জাগিয়ে তুলতে ১০ মিনিট শরীর স্ট্রেচিং করুন।",
    desc_ar: "قم بتمارين التمدد لمدة 10 دقائق لتنشيط عضلاتك.",
    difficulty: "Easy", xp: 10, coins: 5, category: "Health" 
  },
  { 
    id: 101, 
    title_en: "24-Hour Fast", title_bn: "২৪ ঘণ্টা উপবাস", title_ar: "صيام ٢٤ ساعة",
    desc_en: "Only drink water or black coffee/tea for 24 hours to reset your system.", 
    desc_bn: "আপনার শরীরকে বিষমুক্ত করতে ২৪ ঘণ্টা শুধুমাত্র পানি বা ব্ল্যাক কফি পান করুন।",
    desc_ar: "اشرب الماء فقط أو الشاي المر لمدة ٢٤ ساعة لتنقية جسمك.",
    difficulty: "Epic", xp: 50, coins: 25, category: "Health" 
  },
  { 
    id: 102, 
    title_en: "Digital Minimalism", title_bn: "ডিজিটাল মিনিমালিজম", title_ar: "التقليل الرقمي",
    desc_en: "Delete 3 apps you haven't used in a month.", 
    desc_bn: "এক মাস ব্যবহার করেননি এমন ৩টি অ্যাপ ফোন থেকে মুছে ফেলুন।",
    desc_ar: "قم بحذف ٣ تطبيقات لم تستخدمها منذ شهر.",
    difficulty: "Medium", xp: 20, coins: 10, category: "Productivity" 
  }
];

// Dynamically generate the rest...
for(let i = 2; i < 80; i++) {
    if (challenges.find(c => c.id === i)) continue;
    challenges.push({
        id: i,
        title_en: `Challenge ${i}`,
        title_bn: `চ্যালেঞ্জ ${i}`,
        title_ar: `تحدي ${i}`,
        desc_en: "Scale your daily habits and improve your mindset.",
        desc_bn: "আপনার দৈনন্দিন অভ্যাস উন্নত করুন এবং মানসিকতা পরিবর্তন করুন।",
        desc_ar: "حسن عاداتك اليومية وطور تفكيرك.",
        difficulty: (i % 5 === 0 ? "Epic" : (i % 3 === 0 ? "Hard" : "Medium")) as Difficulty,
        xp: i % 5 === 0 ? 50 : 25,
        coins: i % 5 === 0 ? 25 : 12,
        category: "Productivity"
    });
}
