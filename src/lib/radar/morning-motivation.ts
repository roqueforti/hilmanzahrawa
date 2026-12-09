interface MotivationEntry {
  theme: string;
  quote: string;
  reminder: string;
}

const MORNING_MOTIVATIONS: MotivationEntry[] = [
  {
    theme: 'Steady Work',
    quote: 'Quiet, consistent execution beats bursts of motivation every single time.',
    reminder: 'Build something solid today—one step closer to the life you are creating for Mom, Dad, Favian, and Afidah Ilhama Fikri (my beloved gf).',
  },
  {
    theme: 'Value & Income',
    quote: 'Income follows the real problems you solve for people who trust your work.',
    reminder: 'Focus on delivering clear, reliable outcomes today. Good work compounds faster than luck.',
  },
  {
    theme: 'Calm Progress',
    quote: 'You do not need to rush to build something lasting; you just need to keep showing up.',
    reminder: 'Take a breath, stay grounded, and protect your peace of mind for the people you love.',
  },
  {
    theme: 'Purpose',
    quote: 'Hard work feels lighter when you know who you are building a future for.',
    reminder: 'Keep your focus sharp today—every effort is an investment in Mom, Dad, Favian, and Afidah Ilhama Fikri.',
  },
  {
    theme: 'Craftsmanship',
    quote: 'Small details done well today become your reputation tomorrow.',
    reminder: 'Ship clean work, honor your commitments, and let reliability open bigger doors.',
  },
  {
    theme: 'Financial Clarity',
    quote: 'Earning well matters, and managing what you earn with discipline is what builds freedom.',
    reminder: 'Make thoughtful decisions with your time and money today—your future household will thank you.',
  },
  {
    theme: 'Momentum',
    quote: 'One focused hour before noon is worth more than three distracted hours later.',
    reminder: 'Start with the task that moves the needle most, then enjoy your day without guilt.',
  },
  {
    theme: 'Resilience',
    quote: 'Slow days are not wasted days as long as you stay in the game and keep learning.',
    reminder: 'Be patient with the timeline. Stability for Mom, Dad, Favian, and Afidah Ilhama Fikri is built brick by brick.',
  },
  {
    theme: 'Opportunity',
    quote: 'Prepared people do not wait for luck; they recognize good opportunities the moment they appear.',
    reminder: 'Stay sharp, keep improving your skills, and put your best work forward today.',
  },
  {
    theme: 'Balance',
    quote: 'Ambition without peace burns you out; steady focus lets you win and still enjoy life.',
    reminder: 'Work hard during work hours, then be fully present for Mom, Dad, Favian, and Afidah Ilhama Fikri.',
  },
  {
    theme: 'Ownership',
    quote: 'Take full ownership of your output, and you never have to worry about your worth.',
    reminder: 'Solve the hardest problem on your plate first—everything else gets easier after that.',
  },
  {
    theme: 'Long-Term Thinking',
    quote: 'Real wealth is built by stacking good habits, honest income, and calm decisions over time.',
    reminder: 'Stay disciplined today. You are laying a foundation that lasts.',
  },
  {
    theme: 'Gratitude & Drive',
    quote: 'Appreciate how far you have come, while staying hungry enough to keep growing.',
    reminder: 'Do work today that makes Mom, Dad, Favian, and Afidah Ilhama Fikri proud.',
  },
  {
    theme: 'Simplicity',
    quote: 'Do fewer things, do them better, and finish what you start.',
    reminder: 'Clarity creates speed. Keep today simple and intentional.',
  },
  {
    theme: 'Trust',
    quote: 'Being easy to work with and dependable under pressure is a rare competitive edge.',
    reminder: 'Communicate clearly, deliver on time, and let your work speak for itself.',
  },
  {
    theme: 'Health & Energy',
    quote: 'Your energy is the engine behind everything you earn and everyone you care for.',
    reminder: 'Drink water, take breaks when needed, and take care of yourself for Mom, Dad, Favian, and Afidah Ilhama Fikri.',
  },
  {
    theme: 'Courage',
    quote: 'Send the pitch, ship the feature, and ask for what your work is worth.',
    reminder: 'Growth lives right outside hesitation. Take one bold, practical step today.',
  },
  {
    theme: 'Consistency',
    quote: 'Success rarely looks dramatic from the inside—it mostly looks like doing the basics well every day.',
    reminder: 'Keep stacking small wins today. They add up faster than you think.',
  },
  {
    theme: 'Perspective',
    quote: 'A good career supports a good life; never forget which one serves which.',
    reminder: 'Chase meaningful work, build financial peace, and keep happiness at home at the center.',
  },
  {
    theme: 'Integrity',
    quote: 'Clean income and clear sleep go hand in hand.',
    reminder: 'Keep your standards high today—for yourself, Mom, Dad, Favian, and Afidah Ilhama Fikri.',
  },
  {
    theme: 'Adaptability',
    quote: 'Tools change fast, but clear thinking and problem-solving never go out of style.',
    reminder: 'Stay curious today. Every problem you figure out raises your value.',
  },
  {
    theme: 'Stewardship',
    quote: 'Financial peace starts long before you hit your target number—it starts with how you handle today.',
    reminder: 'Track what matters, spend intentionally, and keep building.',
  },
  {
    theme: 'Presence',
    quote: 'Give your full attention to whatever is in front of you right now.',
    reminder: 'Finish your deep work cleanly so your evenings belong to rest, Mom, Dad, Favian, and Afidah Ilhama Fikri.',
  },
  {
    theme: 'Execution',
    quote: 'Plans only turn into income when they meet consistent execution.',
    reminder: 'Pick one concrete goal for today and see it all the way through.',
  },
  {
    theme: 'Calm Confidence',
    quote: 'You do not have to prove anything loudly—just keep building real results quietly.',
    reminder: 'Let patience and skill carry you forward today.',
  },
  {
    theme: 'Patience',
    quote: 'Good seeds take time underground before anything shows above the surface.',
    reminder: 'Keep putting in honest effort. Mom, Dad, Favian, and Afidah Ilhama Fikri are worth every bit of patience.',
  },
  {
    theme: 'Initiative',
    quote: 'Look for what needs fixing before anyone asks, and you become indispensable.',
    reminder: 'Bring thoughtful solutions to the table today.',
  },
  {
    theme: 'Joy in Work',
    quote: 'Satisfaction comes from doing difficult work well and knowing why it matters.',
    reminder: 'Stay light-hearted, stay focused, and enjoy the process today.',
  },
  {
    theme: 'Forward Motion',
    quote: 'Yesterday is done; today is a clean slate to earn, learn, and live well.',
    reminder: 'Make today count for your future with Mom, Dad, Favian, and Afidah Ilhama Fikri.',
  },
  {
    theme: 'Finish Strong',
    quote: 'Closing loops and finishing small commitments builds unstoppable confidence.',
    reminder: 'Clear one lingering task today and keep your momentum clean.',
  },
  {
    theme: 'Grateful Heart',
    quote: 'A calm mind, honest work, and people who love you are already a strong foundation for wealth.',
    reminder: 'Step into the day with gratitude and steady effort for Mom, Dad, Favian, and Afidah Ilhama Fikri.',
  },
];

export function getDailyMorningMotivation(now = new Date()): {
  dateLabel: string;
  entry: MotivationEntry;
  html: string;
} {
  const jakartaFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const dateLabel = jakartaFormatter.format(now);

  // Rotate deterministically by Asia/Jakarta calendar day so each day is distinct
  const jakartaOffsetMs = 7 * 60 * 60 * 1000;
  const dayIndex = Math.floor((now.getTime() + jakartaOffsetMs) / (24 * 60 * 60 * 1000));
  const entry = MORNING_MOTIVATIONS[Math.abs(dayIndex) % MORNING_MOTIVATIONS.length];

  const html = [
    `<b>Good Morning, Hilman</b>`,
    `<i>${dateLabel} · 07:30 WIB</i>`,
    '',
    `<b>${entry.theme}</b>`,
    `"${entry.quote}"`,
    '',
    `${entry.reminder}`,
    '',
    `Wishing you a calm, productive, and rewarding day—for <b>Mom, Dad, Favian</b>, and <b>Afidah Ilhama Fikri</b> (my beloved gf).`,
  ].join('\n');

  return { dateLabel, entry, html };
}
