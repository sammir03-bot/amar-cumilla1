export const categories = ['সব', 'ভাষণ', 'জনসভা', 'যোগদান', 'শুভেচ্ছা', 'অন্যান্য'] as const;
export type Category = typeof categories[number];

type Video = {
  title: string;
  category: Exclude<Category, 'সব'>;
  date: string;
  url: string;
  // Use an existing portrait or a typeset cover when the source preview is dark or blurry.
  cover: {image: string} | {label: string};
};

function reel(id: string, date: string, category: Video['category'], title: string,
  cover: Video['cover'] = {image: `/videos/${id}.webp`}): Video {
  return {date, category, title, url: `https://www.facebook.com/reel/${id}/`, cover};
}

function pageVideo(id: string, date: string, category: Video['category'], title: string): Video {
  return {date, category, title, url: `https://facebook.com/61584822074639/videos/${id}/`, cover: {image: `/videos/${id}.webp`}};
}

const victory = pageVideo('1644504354360726', '2026-12-16', 'শুভেচ্ছা', 'মহান বিজয় দিবসের শুভেচ্ছা — মনিরুজ্জামান বাহলুল');
const prayer = reel('3686670438157425', '2026-11-30', 'অন্যান্য', 'শহীদ ওসমান বিন হাদীর কবর জিয়ারত ও মোনাজাত');
const traffic = reel('1510639577063750', '2026-12-25', 'অন্যান্য', 'গৌরীপুর–হোমনা সড়কে তীব্র যানজট (RTV)');
const arif = reel('1911382520207168', '2026-12-20', 'অন্যান্য', 'চলো একসাথে গড়ি বিটেশ্বর ইউনিয়ন — আরিফ', {image: '/candidate-photo/biteshwar'});
const mosharraf = reel('4717082958562205', '2026-12-20', 'অন্যান্য', 'চলো একসাথে গড়ি মারুকা ইউনিয়ন — মোশাররফ হোসেন', {image: '/candidate-photo/maruka'});
const titas = reel('1202388795488955', '2026-12-17', 'যোগদান', 'তিতাসে জামায়াতে যোগদানের ঢল');
const gathering = reel('3020865831594445', '2026-11-20', 'জনসভা', 'শিকড়ের টানে, মায়ার বন্ধনে — প্রীতি সমাবেশ-২০২৬', {label: 'প্রীতি সমাবেশ–২০২৬'});

export const bahlulVideos: Video[] = [
  victory, prayer,
  reel('949869548061982', '2026-11-27', 'অন্যান্য', 'আমরা ছিলাম, আমরা আছি, আমরা থাকবো — সংগ্রামের পথচলা', {label: 'সংগ্রামের পথচলা'}),
  reel('1082720404774427', '2026-11-26', 'ভাষণ', 'দাউদকান্দির মাটিই আসল আবাস'),
  reel('1497429758929753', '2026-11-25', 'ভাষণ', 'মানুষ জেগে উঠেছে — এই দেশ নিরাপদ একমাত্র জামায়াতে ইসলামীর কাছে'),
  reel('4572568013004517', '2026-11-24', 'অন্যান্য', 'মনিরুজ্জামান বাহলুল — আমীর ২০২৭–২০২৮'),
];

export const campaignVideos: Video[] = [
  traffic,
  reel('1715523633253217', '2026-12-20', 'ভাষণ', 'আমাদের মানচিত্রের দিকে কেউ লাল চোখে তাকালে — ডা. শফিকুর রহমান'),
  reel('2573622876467636', '2026-12-20', 'ভাষণ', 'আল্লামা সাঈদীর কথাগুলো এখনো জীবন্ত', {label: 'আল্লামা সাঈদীর কথাগুলো'}),
  arif, mosharraf,
  pageVideo('1776394346763265', '2026-12-19', 'অন্যান্য', 'সীমান্ত পাহারায় বিজিবির পাশে জামায়াতের নেতাকর্মীরা'),
  titas,
  reel('1496469185875879', '2026-11-21', 'অন্যান্য', 'আমীরে জামায়াতকে ঘিরে নেতাকর্মীদের ভালোবাসা', {label: 'আমীরে জামায়াত'}),
  gathering,
  reel('1429613029244033', '2026-11-20', 'অন্যান্য', 'জুলাইয়ের শহীদদের প্রতি গভীর শ্রদ্ধা'),
];

export type Activity = {
  date: string;
  place: string;
  title: string;
  url: string;
  candidateArea?: string;
};

export const activities: Activity[] = [
  {date: '2026-12-26', place: 'ওয়েবসাইট', title: 'Amar Cumilla-1 ওয়েবসাইটে ৯ জন প্রার্থীর পরিচিতি প্রকাশ', url: 'https://amar-cumilla1.vercel.app/#union-candidates'},
  {date: traffic.date, place: 'গৌরীপুর–হোমনা সড়ক', title: 'যানজট নিয়ে RTV প্রতিবেদন প্রকাশ', url: traffic.url},
  {date: arif.date, place: 'বিটেশ্বর ইউনিয়ন', title: 'প্রার্থী আরিফের প্রচারণা ভিডিও প্রকাশ', url: arif.url, candidateArea: 'biteshwar'},
  {date: mosharraf.date, place: 'মারুকা ইউনিয়ন', title: 'প্রার্থী মোশাররফ হোসেনের প্রচারণা ভিডিও প্রকাশ', url: mosharraf.url, candidateArea: 'maruka'},
  {date: titas.date, place: 'তিতাস', title: 'শতাধিক নেতাকর্মীর জামায়াতে যোগদান, মাল্যদানে বরণ', url: titas.url},
  {date: victory.date, place: 'দাউদকান্দি–মেঘনা', title: 'বাহলুলের বিজয় দিবসের শুভেচ্ছা বার্তা', url: victory.url},
  {date: prayer.date, place: 'ঢাকা', title: 'শহীদ ওসমান বিন হাদীর কবর জিয়ারত ও মোনাজাত', url: prayer.url},
  // The event date differs from the publication date of the linked video.
  {date: '2026-11-23', place: 'IDEB মিলনায়তন, কাকরাইল, ঢাকা', title: 'প্রীতি সমাবেশ-২০২৬, সভাপতি মনিরুজ্জামান বাহলুল', url: gathering.url},
];
