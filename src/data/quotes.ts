export const SECRET_SANTA_QUOTES: readonly string[] = [
  "Somewhere between our 10th-class memories and today, I plotted this little Christmas magic for you!",
  "Plot twist: someone who shared those 10th-standard classroom corridors with you is your Secret Santa!",
  "Consider this officially approved holiday cheer—no homework, no surprise tests, no roll call required!",
  "My stealth skills deserve full marks; your detective skills still need extra tuition!",
  "Wrapped in secrecy, delivered with school-day nostalgia, and 100% exam-stress free!",
  "If you scroll through our 10th-class friends wondering who sent this… just know I'm probably grinning right now!",
  "Think of this surprise as a festive high-five straight from the Class 10 friendship vault!",
  "Zero assignments, zero morning assembly bells—just pure holiday joy from an old classmate!",
  "Santa had the elves, I had a sneaky plan, and our 10th batch's favorite star got the best surprise!",
  "You made school days brighter more than you know—here's a festive sparkle back at you!",
  "This little treasure traveled under strict Class 10 Secret Pact straight to you!",
  "Stop checking who was active in the school friends group—just sit back, smile, and enjoy the magic!",
  "A little bird from our 10th-class days told me you deserved something extraordinary this Christmas!",
  "No clues will crack this case today, so go ahead and claim your holiday happiness!",
  "From 10th-grade memories to every dream ahead—may your year shine bright and unforgettable!",
];

export const GIFT_RECEIVER_NAME = 'CH. SRAVANI';

export const MYSTERY_CLUES = {
  lead: "Your Secret Santa is closer than you think...",
  body: "Someone from your 10th-class school days has a little surprise waiting for you, CH. SRAVANI!",
  observations: [
    "Remembers our 10th-standard classroom laughs, lunch breaks, and inside jokes.",
    "Has quietly cheered for your journey ever since our school days.",
    "Identity sealed in the Class 10 Time Capsule — nice try, detective!",
  ],
};

export const FIND_ME_CHALLENGE = {
  heading: "CHALLENGE: FIND ME IF YOU CAN!",
  taunt:
    "Think your detective skills can crack this case, CH. SRAVANI? Guess which 10th schoolmate sent this—fair warning, my stealth is undefeated!",
  suspects: [
    "The Quiet Last-Bench Legend",
    "The One Borrowing Pens Every Exam",
    "The Lunch-Break Snack Sharer",
    "The Most Innocent Face in Class 10",
  ],
  roasts: [
    "Nice try, Sherlock! That classmate still owes someone a blue ballpoint pen from 10th!",
    "Cold—ice cold! Meanwhile, I'm laughing quietly like it's the back row again.",
    "Nope! Every wrong guess legally earns your Secret Santa a reunion treat from you!",
    "Plot twist: what if we literally sat in the same classroom row back in 10th?",
    "Swinging and missing! Even our class teacher couldn't catch this stealth move.",
    "Access Denied! Even the Class 10 yearbook committee couldn't trace this gift.",
  ],
};

export type AppStage = 'intro' | 'mystery' | 'opening' | 'quotes' | 'finale' | 'swap' | 'egghunt';
