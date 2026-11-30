import {gallerySpecialId} from '../../lib/gallery-likes.js';

const idPattern = /^[a-f0-9]{64}$/;
const votePattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const headers = {'Cache-Control':'no-store'};
const prefixFor = id => 'gallery-like:v1:' + id + ':';

export async function onRequest({request, env}) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') || '';
  const vote = url.searchParams.get('vote') || '';
  if (!idPattern.test(id) || (vote && !votePattern.test(vote))) {
    return new Response(null, {status:400, headers});
  }
  const method = request.method;
  if (!['GET', 'PUT', 'DELETE'].includes(method)) return new Response(null, {status:405, headers});
  if (method !== 'GET' && (request.headers.get('Origin') !== url.origin || !vote)) {
    return new Response(null, {status:403, headers});
  }

  const storage = env.CONTENT;
  const prefix = prefixFor(id);
  try {
    if (method === 'GET') {
      let count = 0;
      let liked = false;
      let cursor;
      do {
        const page = await storage.list({prefix, cursor});
        count += page.keys.length;
        liked ||= page.keys.some(key => key.name === prefix + vote);
        cursor = page.list_complete ? undefined : page.cursor;
      } while (cursor);
      return Response.json({count, liked}, {headers});
    }

    const content = await storage.get('public-content', {type:'json'});
    const specials = Array.isArray(content?.gallerySpecials) ? content.gallerySpecials : [];
    const ids = await Promise.all(specials.map(item => gallerySpecialId(item.photo)));
    if (!ids.includes(id)) return new Response(null, {status:404, headers});

    // Independent keys prevent simultaneous votes from overwriting each other.
    if (method === 'PUT') await storage.put(prefix + vote, '1');
    else await storage.delete(prefix + vote);
    return new Response(null, {status:204, headers});
  } catch {
    return new Response(null, {status:503, headers});
  }
}
