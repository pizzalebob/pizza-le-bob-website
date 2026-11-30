const galleryPanel=document.getElementById('galleryPhotos');
let galleryBaseline=structuredClone(galleryPhotos);
function renderGallery(){
 galleryPanel.replaceChildren(...galleryPhotos.map((item,index)=>{
  const row=document.createElement('div');row.className='menu-editor';
  const title=document.createElement('h3');title.textContent='Added Gallery photo '+(index+1);
  const img=document.createElement('img');img.src=item.photo;img.alt=item.alt;
  const label=document.createElement('label');label.htmlFor='gallery-alt-'+index;label.textContent='Photo description (for accessibility)';
  const input=document.createElement('input');input.id=label.htmlFor;input.maxLength=200;input.value=item.alt;input.oninput=()=>{item.alt=input.value;img.alt=input.value;};
  const actions=document.createElement('div');actions.className='actions';
  const remove=document.createElement('button');remove.type='button';remove.className='secondary';remove.textContent='Remove this added photo';remove.onclick=()=>{galleryPhotos.splice(index,1);renderGallery();status.textContent='Photo removed from draft. Press Save to website to publish.';};actions.append(remove);
  row.append(title,img,label,input,actions);return row;
 }));
 if(!galleryPhotos.length){const note=document.createElement('small');note.textContent='No extra Gallery photos added yet. Your existing Gallery photos are still on the website.';galleryPanel.append(note);}
 if(galleryPhotos.length||galleryBaseline.length){const undo=document.createElement('button');undo.type='button';undo.className='secondary';undo.textContent='Undo Gallery changes';undo.onclick=()=>{galleryPhotos=structuredClone(galleryBaseline);renderGallery();};galleryPanel.append(undo);}
}
window.addEventListener('galleryPhotosLoaded',()=>{galleryBaseline=structuredClone(galleryPhotos);renderGallery();});
window.addEventListener('galleryPhotosSaved',()=>{galleryBaseline=structuredClone(galleryPhotos);renderGallery();});
document.getElementById('galleryTab').addEventListener('click',renderGallery);
const galleryUpload=document.getElementById('galleryUpload'),galleryMessage=document.getElementById('galleryUploadStatus');
galleryUpload.onchange=async()=>{
 if(!galleryUpload.files[0])return;
 if(!loaded){galleryMessage.textContent='Website details are still loading. Please retry in a moment.';galleryUpload.value='';return;}
 if(galleryPhotos.length>=20){galleryMessage.textContent='You can add up to 20 Gallery photos. Remove an added photo to make room.';galleryUpload.value='';return;}
 uploading++;galleryUpload.disabled=true;galleryMessage.textContent='Resizing photo…';
 try{const photo=await resizePhoto(galleryUpload.files[0]);galleryPhotos.push({photo,alt:''});renderGallery();galleryMessage.textContent='Photo ready. Add a description and press Save to website to publish.';status.textContent='Gallery photo ready. Press Save to website to publish.';galleryPanel.querySelector('.menu-editor:last-of-type input')?.focus();}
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
  const heading=document.createElement('summary');heading.textContent=item.name||'New special';
  const img=document.createElement('img');img.src=item.photo;img.alt='';
  row.append(heading,img);
  for(const [field,labelText,tag,maxLength] of [
   ['name','Pizza name','input',100],
   ['description','Description shown with the enlarged photo','textarea',500],
  ]){
   const label=document.createElement('label');label.textContent=labelText;
   const control=document.createElement(tag);control.id='gallery-special-'+field+'-'+index;
   label.htmlFor=control.id;control.maxLength=maxLength;control.value=item[field];
   control.oninput=()=>{item[field]=control.value;if(field==='name')heading.textContent=item.name||'New special';};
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
