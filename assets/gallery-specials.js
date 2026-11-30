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

for (const button of gallery.querySelectorAll('.gallery-like')) {
  const id = button.dataset.specialId;
  const key = 'pizza-gallery-like:' + id;
  const counter = button.querySelector('.gallery-like-count');
  const heart = button.querySelector('.gallery-heart');
  let vote;
  try { vote = localStorage.getItem(key); } catch { /* Counts still work. */ }
  let count = 0;
  let liked = false;
  const render = () => {
    counter.textContent = count.toLocaleString('en-GB');
    button.setAttribute('aria-pressed', String(liked));
    heart.textContent = liked ? '♥' : '♡';
  };
  const endpoint = () => '/api/gallery-likes?' + new URLSearchParams(vote ? {id, vote} : {id});

  fetch(endpoint()).then(async response => {
    if (!response.ok) throw Error();
    ({count, liked} = await response.json());
    render();
    button.disabled = false;
  }).catch(() => {
    counter.textContent = '—';
    button.title = 'Likes temporarily unavailable. Refresh to retry.';
  });

  button.addEventListener('click', async () => {
    button.disabled = true;
    button.removeAttribute('title');
    try {
      if (!vote) {
        const token = crypto.randomUUID();
        localStorage.setItem(key, token);
        vote = token;
      }
      const response = await fetch(endpoint(), {method: liked ? 'DELETE' : 'PUT'});
      if (!response.ok) throw Error();
      liked = !liked;
      count = Math.max(0, count + (liked ? 1 : -1));
      render();
    } catch {
      button.title = 'Could not save your like. Tap to retry.';
      counter.textContent = 'Retry';
    } finally {
      button.disabled = false;
    }
  });
}
