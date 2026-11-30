(async () => {
  const nav = document.getElementById('models');
  const currentName = document.getElementById('current-name');
  const currentUrl = document.getElementById('current-url');
  const currentDot = document.getElementById('current-dot');
  const btnReload = document.getElementById('btn-reload');

  const models = await window.chatShell.getModels();
  let active = null;

  function setAccent(color) {
    document.documentElement.style.setProperty('--accent', color || '#4f8cff');
  }

  function showModel(model) {
    active = model;
    nav.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.id === model.id);
    });
    currentName.textContent = model.name;
    currentUrl.textContent = model.url;
    currentDot.style.background = model.color || 'var(--accent)';
    setAccent(model.color);
    window.chatShell.switchModel(model.id);
  }

  models.forEach((m) => {
    const btn = document.createElement('button');
    btn.className = 'model-btn';
    btn.dataset.id = m.id;
    btn.title = m.url;
    btn.innerHTML =
      '<span class="dot" style="background:' + (m.color || '#4f8cff') + '"></span>' +
      '<span class="label"></span>';
    btn.querySelector('.label').textContent = m.name;
    btn.addEventListener('click', () => showModel(m));
    nav.appendChild(btn);
  });

  btnReload.addEventListener('click', () => window.chatShell.reloadModel());

  if (models.length) showModel(models[0]);
})();
