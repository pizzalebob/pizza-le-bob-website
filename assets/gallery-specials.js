const gallery = document.getElementById('gallerySpecials');
const dialog = document.getElementById('gallerySpecialDialog');
const photo = dialog.querySelector('img');
const title = dialog.querySelector('h3');
const description = dialog.querySelector('p');
let opener;

gallery.addEventListener('click', event => {
  const button = event.target.closest('.gallery-special');
  if (!button) return;
  opener = button;
  photo.src = button.querySelector('img').src;
  title.textContent = button.lastElementChild.textContent;
  description.textContent = button.dataset.description;
  dialog.showModal();
});

dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener('close', () => opener?.focus());
