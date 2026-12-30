'use strict';
// Enable only after the app accepts public /signup registrations.
const openRegistration = false;
if (openRegistration) {
  document.querySelectorAll('[data-access]').forEach(link => {
    link.href = 'https://app.patchflow.io/signup';
    link.textContent = 'Create account';
  });
}
const menu = document.querySelector('.menu');
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  document.querySelector('nav').classList.toggle('open', open);
}
menu.onclick = () => showMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (!menu.contains(e.target)) showMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { showMenu(false); menu.focus(); }
});
