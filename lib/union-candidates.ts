// বাংলাদেশ জামায়াতে ইসলামী মনোনীত ইউনিয়ন চেয়ারম্যান ও পৌর মেয়র পদপ্রার্থী।
// শুধু সূত্রে স্পষ্টভাবে মনোনীত হিসেবে যাচাই করা নামই এখানে বসানো হয়েছে
// (যাচাই: ২০২৬-১২-২৬)। অনিশ্চিত/অযাচাইকৃত নাম পরে যাচাই শেষে যোগ হবে।
export type UnionCandidate = {
  name: string;
  office: string;
  note?: string;
  upazila: 'daudkandi' | 'meghna';
  areaSlug: string;
  areaName: string;
  photo: string;
  profileSlug: string;
};

export const unionCandidates: UnionCandidate[] = [
  {
    name: 'ইঞ্জিনিয়ার মিজানুর রহমান আরিফ',
    office: 'চেয়ারম্যান পদপ্রার্থী',
    upazila: 'daudkandi',
    areaSlug: 'biteshwar',
    areaName: 'বিটেশ্বর ইউনিয়ন',
    photo: '/candidate-photo/biteshwar',
    profileSlug: 'candidate-cf7b2db1',
  },
  {
    name: 'মাওলানা মোশাররফ হোসেন',
    office: 'চেয়ারম্যান পদপ্রার্থী',
    note: 'সেক্রেটারি, বাংলাদেশ শ্রমিক কল্যাণ ফেডারেশন, কুমিল্লা উত্তর জেলা',
    upazila: 'daudkandi',
    areaSlug: 'maruka',
    areaName: 'মারুকা ইউনিয়ন',
    photo: '/candidate-photo/maruka',
    profileSlug: 'candidate-mosharraf-hossain',
  },
  {
    name: 'মোহাম্মদ আক্তার সরকার',
    office: 'চেয়ারম্যান পদপ্রার্থী',
    note: 'সমাজসেবক',
    upazila: 'daudkandi',
    areaSlug: 'maligaon',
    areaName: 'মালিগাঁও ইউনিয়ন',
    photo: '/candidate-photo/maligaon',
    profileSlug: 'candidate-aktar-sarkar',
  },
  {
    name: 'মোঃ শাহজালাল',
    office: 'চেয়ারম্যান পদপ্রার্থী',
    note: 'সেক্রেটারি, মোহাম্মদপুর পশ্চিম ইউনিয়ন জামায়াত · এমএসএস, জগন্নাথ বিশ্ববিদ্যালয়',
    upazila: 'daudkandi',
    areaSlug: 'mohammadpur-west',
    areaName: 'মোহাম্মদপুর পশ্চিম ইউনিয়ন',
    photo: '/candidate-photo/mohammadpur-west',
    profileSlug: 'candidate-shahjalal',
  },
  {
    name: 'আলী আজম সরকার',
    office: 'চেয়ারম্যান পদপ্রার্থী',
    note: 'গঙ্গাপ্রসাদ গ্রাম',
    upazila: 'daudkandi',
    areaSlug: 'daudkandi-north',
    areaName: 'দাউদকান্দি উত্তর ইউনিয়ন',
    photo: '/candidate-photo/daudkandi-north',
    profileSlug: 'candidate-ali-azam-sarkar',
  },
  {
    name: 'অধ্যাপক মো. শাহজালাল সুমন',
    office: 'চেয়ারম্যান পদপ্রার্থী',
    note: 'অধ্যাপক',
    upazila: 'daudkandi',
    areaSlug: 'eliotganj-north',
    areaName: 'ইলিয়টগঞ্জ উত্তর ইউনিয়ন',
    photo: '/candidate-photo/eliotganj-north',
    profileSlug: 'candidate-shahjalal-sumon',
  },
  {
    name: 'মো: মহিউদ্দিন',
    office: 'চেয়ারম্যান পদপ্রার্থী',
    upazila: 'daudkandi',
    areaSlug: 'padua',
    areaName: 'পদুয়া ইউনিয়ন',
    photo: '/candidate-photo/padua',
    profileSlug: 'candidate-mohiuddin',
  },
  {
    name: 'মাওলানা মোঃ শাহজাহান তালুকদার',
    office: 'চেয়ারম্যান পদপ্রার্থী',
    note: 'অধ্যাপক',
    upazila: 'daudkandi',
    areaSlug: 'barpara',
    areaName: 'বারপাড়া ইউনিয়ন',
    photo: '/candidate-photo/barpara',
    profileSlug: 'candidate-shahjahan-talukdar',
  },
  {
    name: 'রেজাউল হক সরকার',
    office: 'মেয়র পদপ্রার্থী',
    upazila: 'daudkandi',
    areaSlug: 'municipality',
    areaName: 'দাউদকান্দি পৌরসভা',
    photo: '/candidate-photo/municipality',
    profileSlug: 'candidate-rezaul-haque-sarkar',
  },
];

export function candidateForArea(upazila: string, slug: string) {
  return unionCandidates.find(c => c.upazila === upazila && c.areaSlug === slug) ?? null;
}

export function candidateForProfile(slug: string) {
  return unionCandidates.find(candidate => candidate.profileSlug === slug) ?? null;
}
