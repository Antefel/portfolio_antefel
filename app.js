
// ══════════════════════════════════════════════════════
//  ⚙️  URL Apps Script déployée
// ══════════════════════════════════════════════════════
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxKIASngvBF2Au0pxFABRxz-SJ_VyVZbC3Ljgg55qM18R4OykDZ-sjpweuTL7NSG93v/exec';
// ══════════════════════════════════════════════════════
 
let currentProject = { name: '', fileUrl: '' };
 
// ── Ouvrir la modale ──
document.querySelectorAll('.dl-btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    e.preventDefault();
    currentProject.name    = this.dataset.project || 'Projet Antefel';
    currentProject.fileUrl = this.dataset.file    || '#';
    document.getElementById('modal-proj-name').textContent = '📄 ' + currentProject.name;
    document.getElementById('dl-form').style.display    = '';
    document.getElementById('dl-success').style.display = 'none';
    document.getElementById('dl-error').style.display   = 'none';
    document.getElementById('dl-name').value  = '';
    document.getElementById('dl-email').value = '';
    document.getElementById('dl-btn-text').textContent = 'Recevoir le projet';
    document.getElementById('dl-submit').disabled = false;
    document.getElementById('dl-modal').style.display = 'flex';
    setTimeout(() => document.getElementById('dl-name').focus(), 100);
  });
});
 
// ── Fermer la modale ──
function closeModal() {
  document.getElementById('dl-modal').style.display = 'none';
}
document.getElementById('dl-close').addEventListener('click', closeModal);
document.getElementById('dl-overlay').addEventListener('click', closeModal);
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closeModal(); });
 
// ── Soumission ──
document.getElementById('dl-form').addEventListener('submit', async function(e) {
  e.preventDefault();
 
  const name    = document.getElementById('dl-name').value.trim();
  const email   = document.getElementById('dl-email').value.trim();
  const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const errEl   = document.getElementById('dl-error');
 
  if (!name || !emailRx.test(email)) {
    errEl.textContent   = 'Veuillez saisir un nom et un email valides.';
    errEl.style.display = 'block';
    return;
  }
  errEl.style.display = 'none';
 
  const btn = document.getElementById('dl-submit');
  const txt = document.getElementById('dl-btn-text');
  btn.disabled    = true;
  txt.textContent = 'Envoi en cours…';
 
  // ── Envoi Apps Script en no-cors ──
  // POURQUOI no-cors : Apps Script ne renvoie pas les headers CORS
  // nécessaires pour que le navigateur autorise la lecture de la réponse.
  // Avec no-cors le POST arrive bien côté serveur, on ne lit pas la réponse
  // mais ça ne génère aucune erreur côté client.
  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method:  'POST',
      mode:    'no-cors',                        // ✅ clé de la correction
      headers: { 'Content-Type': 'text/plain' }, // text/plain évite le preflight OPTIONS
      body: JSON.stringify({
        nom:     name,
        email:   email,
        projet:  currentProject.name,
        fichier: currentProject.fileUrl,
        date:    new Date().toISOString(),
      }),
    });
    console.log('✅ Lead envoyé à Apps Script');
  } catch (err) {
    // En no-cors, les vraies erreurs réseau sont extrêmement rares
    // On log mais on n'affiche pas d'erreur à l'utilisateur
    console.warn('Apps Script fetch :', err);
  }
 
  // ── Succès affiché dans tous les cas ──
  document.getElementById('dl-form').style.display    = 'none';
  document.getElementById('dl-success').style.display = 'block';
 
  // ── Téléchargement automatique ──
  if (currentProject.fileUrl && currentProject.fileUrl !== '#') {
    setTimeout(() => {
      const a = document.createElement('a');
      a.href     = currentProject.fileUrl;
      a.download = '';
      a.target   = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }, 800);
  }
});

// Intersection Observer pour les animations
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      // Skill bars
      e.target.querySelectorAll('.skill-bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.w + '%';
      });
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.fade-in, .tl-item').forEach(el => io.observe(el));

// Skill bars on section load too
const skillsSection = document.getElementById('competences');
const skillsObs = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) {
    document.querySelectorAll('.skill-bar-fill').forEach(bar => {
      setTimeout(() => { bar.style.width = bar.dataset.w + '%'; }, 200);
    });
    skillsObs.disconnect();
  }
}, { threshold: 0.2 });
skillsObs.observe(skillsSection);
