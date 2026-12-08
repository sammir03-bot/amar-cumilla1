import {postCoverPath} from '../lib/post-cover';
import type {Post, Area} from '../lib/content';
import type {Profile} from '../lib/profiles';

const daudkandiBridge = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Daudkandi%20Bridge%20in%202021.01.jpg';
const goalmariVillage = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Goalmari%20Village%20Bangladesh%20%2884724953%29.jpeg';
const cumillaRiver = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Meghna%20River%2C%20Cumilla%2C%20Bangladesh%20by%20Rehana%20Sarker.jpg';

// Review the photo and its caption together. An approved URL in one story
// does not make the same photo suitable for another story or area.
const postPhotos: ReadonlyMap<string, string> = new Map([
  ['daudkandi-jamaat-outreach-jul-2025', 'https://meghnanews.com.bd/wp-content/uploads/2025/07/IMG-20250717-WA0001.jpg'],
  ['eliotganj-south-jamaat-meeting-oct-2025', 'https://old.jaijaidin.news/assets/images/post/1760711986Du8fnulA.jpg'],
  ['gallery-daudkandi-bridge', daudkandiBridge],
  ['gallery-goalmari-village', goalmariVillage],
  ['gallery-meghna-river-cumilla', cumillaRiver],
  ['mizanur-rahman-arif-daudkandi-youth', '95aa26be-e42d-4b51-b746-1b33a514cb5c/3ca25660-4874-472d-bde7-a4eaf9e8b5c3.jpg'],
  ['moniruzzaman-bahlul-profile', '95aa26be-e42d-4b51-b746-1b33a514cb5c/eaa59447-c3ae-452f-819f-4ff935b143e0.jpg'],
]);

const portraits: ReadonlyMap<string, string> = new Map([
  ['candidate-cf7b2db1', '95aa26be-e42d-4b51-b746-1b33a514cb5c/7cc6b34d-49f9-4332-abf7-818d7c3ca89a.jpg'],
  ['md-moniruzaman-bahlul', '95aa26be-e42d-4b51-b746-1b33a514cb5c/2a982201-01b2-432b-ad85-b116fe76527a.jpg'],
]);

export function approvedPostPhoto(post: Pick<Post, 'slug'>, path?: string | null) {
  return Boolean(path && postPhotos.get(post.slug) === path);
}

export function approvedPostCover(post: Post) {
  const path = postCoverPath(post);
  return approvedPostPhoto(post, path) ? path : null;
}

export function approvedPortrait(profile: Pick<Profile, 'slug' | 'photo_path' | 'photo_url'>) {
  const path = profile.photo_path || profile.photo_url;
  return Boolean(path && portraits.get(profile.slug) === path);
}

export function approvedAreaPhoto(area: Pick<Area, 'upazila' | 'slug' | 'image_url' | 'image_credit' | 'image_license'>) {
  if (!area.image_credit || !area.image_license) return null;
  const key = `${area.upazila}/${area.slug}`;
  if (key === 'daudkandi/daudkandi-north' && area.image_url === daudkandiBridge) return daudkandiBridge;
  if (key === 'daudkandi/goalmari' && area.image_url === goalmariVillage) return goalmariVillage;
  return null;
}
