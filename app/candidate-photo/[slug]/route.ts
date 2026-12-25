import {photo as barpara} from '../../../lib/candidate-photos/barpara';
import {photo as biteshwar} from '../../../lib/candidate-photos/biteshwar';
import {photo as daudkandiNorth} from '../../../lib/candidate-photos/daudkandi-north';
import {photo as eliotganjNorth} from '../../../lib/candidate-photos/eliotganj-north';
import {photo as maligaon} from '../../../lib/candidate-photos/maligaon';
import {photo as maruka} from '../../../lib/candidate-photos/maruka';
import {photo as mohammadpurWest} from '../../../lib/candidate-photos/mohammadpur-west';
import {photo as municipality} from '../../../lib/candidate-photos/municipality';
import {photo as padua} from '../../../lib/candidate-photos/padua';

export const runtime = 'nodejs';
export const dynamic = 'force-static';

const photos: Record<string, string> = {
  barpara,
  biteshwar,
  'daudkandi-north': daudkandiNorth,
  'eliotganj-north': eliotganjNorth,
  maligaon,
  maruka,
  'mohammadpur-west': mohammadpurWest,
  municipality,
  padua,
};

export function generateStaticParams() {
  return Object.keys(photos).map(slug => ({slug}));
}

export async function GET(_request: Request, {params}: {params: Promise<{slug: string}>}) {
  const {slug} = await params;
  const encoded = photos[slug];
  if (!encoded) return new Response('Not found', {status: 404});
  const data = Buffer.from(encoded, 'base64');
  return new Response(data, {
    status: 200,
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Length': String(data.length),
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
