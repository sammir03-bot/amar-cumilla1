import type {ElectionSettings} from '../lib/election';
import type {Profile} from '../lib/profiles';
import type {Post} from '../lib/content';

const upazilaOffice = /(?:উপজেলা\s*(?:পরিষদ\s*)?(?:(?:মহিলা|ভাইস)\s*)*চে[য়য়]+ারম্যান|upazila\s+(?:parishad\s+)?(?:(?:female|vice)\s+)*chair(?:man|person))/iu;
const chair = /(?:চে[য়য়]+ারম্যান|\bchair(?:man|person)\b)/iu;
const union = /(?:ইউনি[য়য়]+ন|\bunion\b)/iu;

export function candidateOffice(profile: Pick<Profile, 'profile_type' | 'designation' | 'area_name' | 'union_name'>) {
  if (profile.profile_type !== 'candidate') return null;
  const designation = profile.designation.normalize();
  const unionOffice = union.test(designation) || Boolean(profile.union_name.trim()) || union.test(profile.area_name.normalize());
  if (upazilaOffice.test(designation) || (!unionOffice && chair.test(designation) && /উপজেলা\s*পরিষদ|upazila\s+parishad/iu.test(designation))) return 'upazila';
  if (unionOffice && chair.test(designation) && !/(?:ভাইস|\bvice\b)/iu.test(designation)) return 'union';
  return null;
}

const bangladeshDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function upcomingUnionDay(settings: ElectionSettings | null, now = new Date()) {
  const day = settings?.public_enabled ? settings.election_day : null;
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day) || day < bangladeshDay.format(now)) return null;
  return day;
}

export function videoSource(post: Pick<Post, 'source_url' | 'body'>) {
  const bodyLinks = Array.from(post.body.matchAll(/https:\/\/[^\s<>"')\]]+/giu), ([link]) => link);
  const links = [post.source_url, ...bodyLinks];
  for (const link of links) {
    if (!link) continue;
    try {
      const url = new URL(link);
      if (url.protocol !== 'https:' || url.username || url.password || url.port) continue;
      const host = url.hostname.replace(/^www\./, '');
      const path = url.pathname;
      if (
        ((host === 'youtube.com' || host === 'm.youtube.com') &&
          ((path === '/watch' && /^[\w-]{11}$/.test(url.searchParams.get('v') ?? '')) || /^\/(?:shorts|live)\/[\w-]{11}\/?$/.test(path))) ||
        (host === 'youtu.be' && /^\/[\w-]{11}\/?$/.test(path)) ||
        (host === 'vimeo.com' && /^\/\d+\/?$/.test(path)) ||
        ((host === 'facebook.com' || host === 'm.facebook.com') &&
          ((path.replace(/\/$/, '') === '/watch' && /^\d+$/.test(url.searchParams.get('v') ?? '')) || /^\/reel\/\d+\/?$/.test(path))) ||
        (host === 'fb.watch' && /^\/[\w-]+\/?$/.test(path)) ||
        /\.(?:mp4|webm)$/i.test(path)
      ) return url.href;
    } catch {
      // A plain-text source field can contain malformed links.
    }
  }
  return null;
}
