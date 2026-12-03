// Small client-side touches for Player Two Feedback

// Mobile menu toggle
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.main-nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
}

// Confirm before deleting a post
document.querySelectorAll('.delete-form').forEach(form => {
  form.addEventListener('submit', e => {
    if (!confirm('Delete this post? This cannot be undone.')) e.preventDefault();
  });
});

// Flash messages: close button + fade out after 5 seconds
const flash = document.querySelector('.flash');
if (flash) {
  const hide = () => { flash.style.opacity = '0'; setTimeout(() => flash.remove(), 400); };
  flash.querySelector('.flash-close').addEventListener('click', hide);
  setTimeout(hide, 5000);
}

// Register page: live "passwords match" hint
const regForm = document.getElementById('register-form');
if (regForm) {
  const pw = regForm.querySelector('[name=password]');
  const confirmPw = regForm.querySelector('[name=confirm]');
  const hint = regForm.querySelector('.match-hint');
  const check = () => {
    if (!confirmPw.value) { hint.textContent = ''; hint.className = 'match-hint'; return; }
    const match = pw.value === confirmPw.value;
    hint.textContent = match ? 'Passwords match' : 'Passwords do not match';
    hint.className = 'match-hint ' + (match ? 'ok' : 'bad');
  };
  pw.addEventListener('input', check);
  confirmPw.addEventListener('input', check);
}

// Post form: character counter + require a star rating
const postForm = document.getElementById('post-form');
if (postForm) {
  const body = postForm.querySelector('textarea[name=body]');
  const counter = postForm.querySelector('.char-count');
  const max = Number(counter.dataset.max);
  const update = () => { counter.textContent = `${body.value.length} / ${max}`; };
  body.addEventListener('input', update);
  update();

  postForm.addEventListener('submit', e => {
    if (!postForm.querySelector('[name=rating]:checked')) {
      e.preventDefault();
      alert('Please choose a star rating.');
    }
  });
}
