const DATA_SUBJECTS_URL = '../data/materias.json';
const DATA_CLASSES_URL = '../data/clases.json';

const sidebarList = document.getElementById('sidebar-list');
const mainContent = document.getElementById('main-content');
const btnToggle = document.getElementById('btn-toggle');
const sidebar = document.getElementById('sidebar');
const linkHome = document.getElementById('link-home');

let subjects = [];
let clases = [];

async function loadData() {
  try {
    // Carga paralela de materias y clases
    const [resSubjects, resClases] = await Promise.all([
      fetch(DATA_SUBJECTS_URL),
      fetch(DATA_CLASSES_URL)
    ]);

    if (!resSubjects.ok) throw new Error('No se pudo cargar materias.json');
    if (!resClases.ok) throw new Error('No se pudo cargar clases.json');

    const jsonSubjects = await resSubjects.json();
    const jsonClases = await resClases.json();

    subjects = jsonSubjects.subjects || [];
    clases = jsonClases.clases || [];

    buildSidebar(subjects);
    handleRouting();
  } catch (err) {
    console.error(err);
    mainContent.innerHTML = `<div class="error">Error al cargar datos: ${err.message}</div>`;
  }
}

function buildSidebar(items) {
  sidebarList.innerHTML = '';
  items.forEach(s => {
    const a = document.createElement('a');
    a.href = `#${s.id}`;
    a.className = 'sidebar-item';
    a.dataset.id = s.id;
    a.innerHTML = `<i class="fa-solid ${s.icon || 'fa-book'}"></i><span>${s.title}</span>`;
    sidebarList.appendChild(a);
  });

  sidebarList.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      if (window.innerWidth < 900) toggleSidebar(false);
    });
  });
}

function renderSubject(subjectId) {
  const subject = subjects.find(s => s.id === subjectId);
  if (!subject) {
    renderWelcome();
    return;
  }
  document.title = `${subject.title} — DWM4AP`;

  const clasesDeMateria = clases
    .filter(c => c.subjectId === subjectId)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  const clasesHtml = clasesDeMateria.length > 0
    ? clasesDeMateria.map(c => `
      <article class="clase" id="${c.id}">
        <div class="clase-header">
          <h3>${c.title}</h3>
          <p class="fecha">${formatDate(c.fecha)}</p>
        </div>
        <div class="clase-body">
          ${c.content || '<p>Contenido pendiente.</p>'}
        </div>
      </article>
    `).join('\n')
    : '<p class="muted">No hay clases cargadas todavía.</p>';

  mainContent.innerHTML = `
    <section>
      <div class="section-banner">
        <h2>${subject.title}</h2>
        <p class="lead">${subject.description || ''}</p>
      </div>

      <div class="subject-meta">
        <p><strong>Clases:</strong> ${clasesDeMateria.length}</p>
      </div>

      <div class="subject-classes">
        ${clasesHtml}
      </div>
    </section>
  `;

  mainContent.focus();
}

function renderWelcome() {
  document.title = 'DWM4AP - Apuntes';
  mainContent.innerHTML = `
    <section class="welcome">
      <div class="section-banner">
        <h2>Seleccionar materia</h2>
      </div>
      <div class="grid-sample">
        ${subjects.slice(0,6).map(s => {
          const count = clases.filter(c => c.subjectId === s.id).length;
          return `
            <a class="card-subject" href="#${s.id}">
              <h3>${s.title}</h3>
              <p class="sm">${s.description || ''}</p>
              <small>${count} clases</small>
            </a>
          `;
        }).join('')}
      </div>
    </section>
  `;
  mainContent.focus();
}

function handleRouting() {
  const idFromHash = location.hash ? location.hash.replace('#','') : null;
  if (!idFromHash) {
    renderWelcome();
  } else {
    renderSubject(idFromHash);
  }
}

window.addEventListener('hashchange', handleRouting);

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return `${String(d.getDate()).padStart(2,'0')} / ${String(d.getMonth()+1).padStart(2,'0')}`;
}

function toggleSidebar(force) {
  const expanded = typeof force === 'boolean' ? force : !sidebar.classList.contains('open');
  sidebar.classList.toggle('open', expanded);
  btnToggle.setAttribute('aria-expanded', String(expanded));
}

btnToggle.addEventListener('click', () => toggleSidebar());

linkHome.addEventListener('click', (e) => {
  e.preventDefault();
  location.hash = '';
  toggleSidebar(false);
});

document.addEventListener('click', (e) => {
  if (window.innerWidth >= 900) return;
  if (!sidebar.contains(e.target) && !btnToggle.contains(e.target)) {
    toggleSidebar(false);
  }
});

loadData();
