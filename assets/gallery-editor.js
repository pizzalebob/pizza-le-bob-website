const galleryPanel=$('galleryPhotos');
let galleryBaseline=structuredClone(galleryPhotos);
let removedBaseline=[...removedGalleryPhotos];
let selectedPhoto;

function renderGallery(){
 const originals=originalGalleryPhotos.filter(item=>!removedGalleryPhotos.includes(item.photo));
 const photos=[...originals,...galleryPhotos];
 const grid=document.createElement('div');
 grid.className='gallery-editor-grid';
 photos.forEach((item,index)=>{
  const tile=document.createElement('button');
  tile.type='button';tile.className='gallery-thumbnail';
  tile.setAttribute('aria-label',item.alt||'Gallery photo '+(index+1));
  tile.setAttribute('aria-pressed',String(item===selectedPhoto));
  const img=document.createElement('img');
  img.src=item.photo;img.alt='';img.loading='lazy';
  tile.append(img);
  tile.onclick=()=>{
   selectedPhoto=selectedPhoto===item?undefined:item;
   renderGallery();
   galleryPanel.querySelectorAll('.gallery-thumbnail')[index]?.focus();
  };
  grid.append(tile);
 });
 galleryPanel.replaceChildren(grid);
 if(photos.includes(selectedPhoto)){
  const item=selectedPhoto;
  const row=document.createElement('div');row.className='menu-editor';
  const original=originals.includes(item);
  if(!original){
   const label=document.createElement('label');
   label.htmlFor='gallery-photo-alt';label.textContent='Photo description (for accessibility)';
   const input=document.createElement('input');
   input.id=label.htmlFor;input.maxLength=200;input.value=item.alt;
   input.oninput=()=>{
    item.alt=input.value;
    grid.querySelector('[aria-pressed="true"]').setAttribute('aria-label',item.alt||'Gallery photo '+(photos.indexOf(item)+1));
   };
   row.append(label,input);
  }
  const remove=document.createElement('button');
  remove.type='button';remove.className='secondary';remove.textContent='Remove this photo';
  remove.onclick=()=>{
   if(original)removedGalleryPhotos.push(item.photo);
   else galleryPhotos.splice(galleryPhotos.indexOf(item),1);
   const index=photos.indexOf(item);
   selectedPhoto=undefined;renderGallery();
   (galleryPanel.querySelectorAll('.gallery-thumbnail')[Math.min(index,photos.length-2)]||$('galleryUpload')).focus();
   status.textContent='Photo removed from draft. Press Save to website to publish.';
  };
  row.append(remove);
  galleryPanel.append(row);
 }
 if(!photos.length){
  const note=document.createElement('small');note.textContent='No other Gallery photos.';galleryPanel.append(note);
 }
 if(galleryPhotos.length||galleryBaseline.length||removedGalleryPhotos.length||removedBaseline.length){
  const undo=document.createElement('button');
  undo.type='button';undo.className='secondary';undo.textContent='Undo Gallery changes';
  undo.onclick=()=>{
   galleryPhotos=structuredClone(galleryBaseline);
   removedGalleryPhotos=[...removedBaseline];selectedPhoto=undefined;renderGallery();
  };
  galleryPanel.append(undo);
 }
}
window.addEventListener('galleryPhotosLoaded',()=>{galleryBaseline=structuredClone(galleryPhotos);removedBaseline=[...removedGalleryPhotos];renderGallery();});
window.addEventListener('galleryPhotosSaved',()=>{galleryBaseline=structuredClone(galleryPhotos);removedBaseline=[...removedGalleryPhotos];renderGallery();});
document.getElementById('galleryTab').addEventListener('click',renderGallery);
const galleryUpload=document.getElementById('galleryUpload'),galleryMessage=document.getElementById('galleryUploadStatus');
galleryUpload.onchange=async()=>{
 if(!galleryUpload.files[0])return;
 if(!loaded){galleryMessage.textContent='Website details are still loading. Please retry in a moment.';galleryUpload.value='';return;}
 if(galleryPhotos.length>=20){galleryMessage.textContent='You can add up to 20 Gallery photos. Remove an added photo to make room.';galleryUpload.value='';return;}
 uploading++;galleryUpload.disabled=true;galleryMessage.textContent='Resizing photo…';
 try{const photo=await resizePhoto(galleryUpload.files[0]);selectedPhoto={photo,alt:''};galleryPhotos.push(selectedPhoto);renderGallery();galleryMessage.textContent='Photo ready. Add a description and press Save to website to publish.';status.textContent='Gallery photo ready. Press Save to website to publish.';$('gallery-photo-alt')?.focus();}
 catch(error){galleryMessage.textContent=error.message;}
 finally{uploading--;galleryUpload.disabled=false;galleryUpload.value='';}
};
renderGallery();

const specialsPanel=$('gallerySpecials');
const specialUpload=$('gallerySpecialUpload');
const specialMessage=$('gallerySpecialUploadStatus');
let specialsBaseline=structuredClone(gallerySpecials);

function renderGallerySpecials(openItem){
 specialsPanel.replaceChildren(...gallerySpecials.map((item,index)=>{
  const row=document.createElement('details');row.className='menu-editor';row.open=item===openItem;
  const heading=document.createElement('summary');
  const thumbnail=document.createElement('img');thumbnail.src=item.photo;thumbnail.alt='';thumbnail.loading='lazy';
  const title=document.createElement('span');title.textContent=item.name||'New special';
  heading.append(thumbnail,title);
  const img=document.createElement('img');img.src=item.photo;img.alt='';
  row.append(heading,img);
  for(const [field,labelText,tag,maxLength] of [
   ['name','Pizza name','input',100],
   ['description','Description shown with the enlarged photo','textarea',500],
  ]){
   const label=document.createElement('label');label.textContent=labelText;
   const control=document.createElement(tag);control.id='gallery-special-'+field+'-'+index;
   label.htmlFor=control.id;control.maxLength=maxLength;control.value=item[field];
   control.oninput=()=>{item[field]=control.value;if(field==='name')title.textContent=item.name||'New special';};
   row.append(label,control);
  }
  const actions=document.createElement('div');actions.className='actions';
  const remove=document.createElement('button');remove.type='button';remove.className='secondary';
  remove.textContent='Remove this special';
  remove.onclick=()=>{
   gallerySpecials.splice(index,1);renderGallerySpecials();
   status.textContent='Special removed from draft. Press Save to website to publish.';
  };
  actions.append(remove);row.append(actions);return row;
 }));
 if(gallerySpecials.length||specialsBaseline.length){
  const undo=document.createElement('button');undo.type='button';undo.className='secondary';
  undo.textContent='Undo Specials changes';
  undo.onclick=()=>{gallerySpecials=structuredClone(specialsBaseline);renderGallerySpecials();};
  specialsPanel.append(undo);
 }
}
for(const event of ['galleryPhotosLoaded','galleryPhotosSaved']){
 window.addEventListener(event,()=>{specialsBaseline=structuredClone(gallerySpecials);renderGallerySpecials();});
}
specialUpload.onchange=async()=>{
 const file=specialUpload.files[0];
 specialUpload.value='';
 if(!file)return;
 if(!loaded){specialMessage.textContent='Website details are still loading. Please retry in a moment.';return;}
 if(gallerySpecials.length>=20){specialMessage.textContent='The Specials section can hold up to 20 pizzas.';return;}
 uploading++;specialUpload.disabled=true;specialMessage.textContent='Resizing photo…';
 try{
  const photo=await resizePhoto(file);
  const item={photo,name:'',description:''};
  gallerySpecials.push(item);
  renderGallerySpecials(item);
  specialMessage.textContent='Add the pizza name and description, then press Save to website.';
  $('gallery-special-name-'+(gallerySpecials.length-1)).focus();
 }catch(error){specialMessage.textContent=error.message;}
 finally{uploading--;specialUpload.disabled=false;}
};
renderGallerySpecials();
