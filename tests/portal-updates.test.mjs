import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {unionCandidates, candidateForArea, candidateForProfile} from '../lib/union-candidates.ts';
import {activities, bahlulVideos, campaignVideos, categories} from '../lib/portal-updates.ts';

const videos = [...bahlulVideos, ...campaignVideos];

test('every area card maps to a unique profile, preserving the existing Biteshwar URL', () => {
  assert.equal(unionCandidates.length, 9);
  assert.equal(candidateForArea('daudkandi', 'biteshwar').profileSlug, 'candidate-cf7b2db1');
  for (const candidate of unionCandidates) {
    assert.match(candidate.profileSlug, /^[a-z0-9-]+$/);
    assert.equal(candidateForArea(candidate.upazila, candidate.areaSlug), candidate);
    assert.equal(candidateForProfile(candidate.profileSlug), candidate);
  }
  assert.equal(candidateForProfile('unknown'), null);
});

test('only the two supplied campaign items appear in candidate profiles', () => {
  assert.equal(activities.length, 8);
  assert.deepEqual(activities.filter(a => a.candidateArea).map(a => [a.candidateArea, a.url]), [
    ['biteshwar', 'https://www.facebook.com/reel/1911382520207168/'],
    ['maruka', 'https://www.facebook.com/reel/4717082958562205/'],
  ]);
  assert.equal(activities[0].url, 'https://amar-cumilla1.vercel.app/#union-candidates');
  for (const activity of activities.slice(1)) assert.ok(videos.some(v => v.url === activity.url));
  const gathering = videos.find(v => v.url.includes('3020865831594445'));
  assert.equal(gathering.date, '2026-11-20');
  assert.equal(activities.find(a => a.url === gathering.url).date, '2026-11-23');
});

test('all video categories have real links and lightweight local covers', () => {
  assert.equal(bahlulVideos.length, 6);
  assert.equal(campaignVideos.length, 10);
  assert.equal(new Set(videos.map(v => v.url)).size, 16);
  assert.deepEqual(categories.slice(1).map(c => videos.filter(v => v.category === c).length), [4, 1, 1, 1, 9]);
  for (const video of videos) {
    assert.match(video.url, /^https:\/\/(www\.facebook\.com\/reel|facebook\.com\/61584822074639\/videos)\/\d+\/$/);
    const {image, label} = video.cover;
    if (label) assert.ok(label.trim());
    else if (image.startsWith('/candidate-photo/')) assert.ok(unionCandidates.some(c => c.photo === image));
    else assert.ok(existsSync(new URL('../public' + image, import.meta.url)), image);
  }
});
