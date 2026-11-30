import {originalGalleryPhotos} from '../../lib/gallery-photos.js';
const key='public-content';
const empty={mode:'weekly',events:[],special:{name:'',description:'',price:''}};
export async function onRequestGet({env}){
  const content=await env.CONTENT.get(key,{type:'json'});
  return Response.json({...(content||empty),originalGalleryPhotos},{headers:{'Cache-Control':'no-store'}});
}
