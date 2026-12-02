const theme = document.querySelector('#theme');
function applyTheme(value) {
  document.documentElement.dataset.theme = value;
  theme.setAttribute('aria-label', 'Switch to ' + (value === 'dark' ? 'light' : 'dark') + ' theme');
}
let preferred = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
try { preferred = localStorage.getItem('portfolio-theme') || preferred; } catch {}
applyTheme(preferred);
theme.onclick = () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('portfolio-theme', next); } catch {}
};
document.querySelector('#copy').onclick = async () => {
  const result = document.querySelector('#copied');
  try {
    await navigator.clipboard.writeText('anishthota96@gmail.com');
    result.textContent = ' Email copied.';
  } catch {
    result.textContent = ' Select the email address to copy it.';
  }
};

const routes = {
  infra: ['Network change selects the Terraform job.', 'Plan the changed Terragrunt units.', 'Apply the approved infrastructure changes.'],
  image: ['Image template selects the Packer job.', 'Build the golden AMI.', 'Publish the AMI ID to SSM Parameter Store.'],
  lambda: ['Function change selects the Lambda job.', 'Check the package hash and publish a version.', 'Promote the function alias.']
};
const change = document.querySelector('#change');
const pipeline = document.querySelector('.pipeline');
const trace = document.querySelector('#deploy');
const output = document.querySelector('#status');
let traceTimer;
function selectRoute() {
  clearTimeout(traceTimer);
  pipeline.classList.remove('tracing');
  for (const element of pipeline.querySelectorAll('[data-job], [data-wire]')) {
    element.classList.toggle('selected', (element.dataset.job || element.dataset.wire) === change.value);
  }
  output.textContent = routes[change.value][0];
  trace.disabled = false;
  trace.textContent = '▷ Trace release';
}
change.addEventListener('change', selectRoute);
selectRoute();
trace.addEventListener('click', () => {
  trace.disabled = true;
  pipeline.classList.add('tracing');
  const steps = routes[change.value];
  output.textContent = steps[1];
  traceTimer = setTimeout(() => {
    output.textContent = steps[2];
    traceTimer = setTimeout(() => {
      pipeline.classList.remove('tracing');
      trace.textContent = '▷ Replay trace';
      trace.disabled = false;
    }, 1300);
  }, 1100);
});

function openLinkedCase(hash) {
  const panel = document.getElementById(hash.slice(1));
  if (panel?.matches('#systems details')) panel.open = true;
}
for (const link of document.querySelectorAll('.metric')) {
  link.addEventListener('click', () => openLinkedCase(link.hash));
}
openLinkedCase(location.hash);
window.addEventListener('hashchange', () => openLinkedCase(location.hash));

const search = document.querySelector('#tool-search');
const cards = [...document.querySelectorAll('.stack-card')];
search.addEventListener('input', () => {
  const term = search.value.trim().toLowerCase();
  let count = 0;
  for (const card of cards) {
    card.hidden = !card.textContent.toLowerCase().includes(term);
    if (!card.hidden) count++;
  }
  document.querySelector('#matches').textContent = term ? (count ? count + ' matching skill groups' : 'No matches. Try another tool.') : '';
});

const sections = [...document.querySelectorAll('nav a[href^="#"]')];
let scrollFrame = 0;
function updateNavigation() {
  const marker = innerHeight * .35;
  let active;
  for (const link of sections) {
    if (document.querySelector(link.hash).getBoundingClientRect().top <= marker) active = link;
    link.removeAttribute('aria-current');
  }
  active?.setAttribute('aria-current', 'location');
  scrollFrame = 0;
}
function queueNavigation() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateNavigation);
}
window.addEventListener('scroll', queueNavigation, { passive: true });
window.addEventListener('resize', queueNavigation);
updateNavigation();

// Keep light on the surface under the pointer. Touch and keyboard use native controls.
const surfaces = document.querySelectorAll('.blueprint, .metric, summary, .stack-card, .award-card, footer');
const pointerEffects = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
for (const surface of surfaces) {
  surface.classList.add('lit-surface');
  surface.addEventListener('pointermove', event => {
    if (!pointerEffects.matches || event.pointerType === 'touch') return;
    const box = surface.getBoundingClientRect();
    surface.style.setProperty('--light-x', event.clientX - box.left + 'px');
    surface.style.setProperty('--light-y', event.clientY - box.top + 'px');
    surface.classList.add('lit');
  });
  surface.addEventListener('pointerleave', () => surface.classList.remove('lit'));
}
