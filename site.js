const { profile, interests, projects, publications, education, contact } = siteContent;
const svgNamespace = 'http://www.w3.org/2000/svg';

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function icon(name, className = '') {
  const svg = document.createElementNS(svgNamespace, 'svg');
  const use = document.createElementNS(svgNamespace, 'use');
  svg.setAttribute('class', `icon ${className}`.trim());
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', `#icon-${name}`);
  svg.append(use);
  return svg;
}

function link(label, url, iconName) {
  const anchor = element('a', label, iconName ? 'profile-link' : '');
  anchor.href = url;
  if (iconName) anchor.prepend(icon(iconName));
  return anchor;
}

function linkItem(label, url, iconName) {
  const item = element('li');
  item.append(link(label, url, iconName));
  return item;
}

document.title = `${profile.name} — Academic Website`;
document.getElementById('name').textContent = profile.name;
document.getElementById('bio').textContent = profile.bio;
document.getElementById('copyright').textContent = `© ${new Date().getFullYear()} ${profile.name}`;

if (profile.photo) {
  const photo = element('img');
  photo.alt = `Portrait of ${profile.name}`;
  photo.src = profile.photo;
  document.getElementById('portrait').replaceChildren(photo);
}

document.getElementById('interests').append(...interests.map(interest => element('li', interest)));

const projectList = document.getElementById('projects');
const visibleProjects = projects.length ? projects : [{
  title: 'Project details pending',
  description: 'Project summaries, dates and related links will appear here once they are available.',
}];

for (const project of visibleProjects) {
  const details = element('details', '', 'project');
  const summary = element('summary');
  const heading = element('span');
  const meta = [project.status, project.dates].filter(Boolean).join(' · ');
  heading.append(element('span', project.title, 'project-title'));
  if (meta) heading.append(element('span', meta, 'entry-meta'));
  summary.append(heading, icon('chevron', 'chevron'));

  const body = element('div', '', 'project-body');
  body.append(element('p', project.description));
  if (project.url) body.append(link(project.linkLabel || 'Project resource', project.url));
  details.append(summary, body);
  projectList.append(details);
}

const publicationSection = document.getElementById('publication-list');
if (publications.length) {
  const list = element('ul', '', 'publication-list');
  for (const publication of publications) {
    const item = element('li');
    const citation = element('p');
    const volume = publication.volume ? `;${publication.volume}` : '';
    const issue = publication.issue ? `(${publication.issue})` : '';
    const pages = publication.pages ? `:${publication.pages}` : '';
    if (publication.authors) citation.append(`${publication.authors}. `);
    citation.append(
      element('strong', `${publication.title}.`),
      ' ',
      element('cite', `${publication.journal}.`),
      ` ${publication.year}${volume}${issue}${pages}.`,
    );
    item.append(citation);
    if (publication.doi) {
      const doiPath = publication.doi.split('/').map(encodeURIComponent).join('/');
      const doi = link(`DOI ${publication.doi}`, `https://doi.org/${doiPath}`);
      doi.className = 'doi';
      item.append(doi);
    }
    list.append(item);
  }
  publicationSection.append(list);
} else {
  publicationSection.append(element('p', 'Publication details pending.', 'notice'));
}

const monthFormat = new Intl.DateTimeFormat('en-GB', {
  month: 'short', year: 'numeric', timeZone: 'UTC',
});
const timeline = document.getElementById('timeline');

for (const entry of education) {
  const item = element('li');
  const dates = element('p', '', 'dates');
  const start = element('time', monthFormat.format(new Date(`${entry.start}-01T00:00:00Z`)));
  const end = element('time', monthFormat.format(new Date(`${entry.end}-01T00:00:00Z`)));
  start.dateTime = entry.start;
  end.dateTime = entry.end;
  dates.append(start, ' – ', end);

  const institution = element('div');
  institution.append(element('h3', entry.institution), element('p', entry.programme, 'entry-meta'));
  item.append(dates, institution);
  timeline.append(item);
}

const profileLinks = document.getElementById('profile-links');
const contactContent = document.getElementById('contact-content');
const socialLinks = contact.social.filter(({ url }) => url.trim());

if (profile.orcid) profileLinks.append(linkItem(profile.orcid, profile.orcid, 'link'));
profileLinks.append(contact.email
  ? linkItem(contact.email, `mailto:${contact.email}`, 'mail')
  : linkItem('Contact', '#contact', 'mail'));

if (contact.email || socialLinks.length) {
  const contactLinks = element('ul', '', 'contact-links');
  if (contact.email) contactLinks.append(linkItem(contact.email, `mailto:${contact.email}`, 'mail'));
  else contactContent.append(element('p', 'Email address pending.', 'notice'));

  for (const social of socialLinks) {
    contactLinks.append(linkItem(social.label, social.url, 'link'));
  }
  contactContent.append(contactLinks);
} else {
  contactContent.append(element('p', 'Email address and social profiles pending.', 'notice'));
}

const nav = document.querySelector('.site-nav');
const menu = nav.querySelector('.menu-toggle');
const navLinks = nav.querySelectorAll('a');

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}

function markCurrentSection() {
  const hash = window.location.hash || '#home';
  for (const anchor of navLinks) {
    if (anchor.hash === hash) anchor.setAttribute('aria-current', 'location');
    else anchor.removeAttribute('aria-current');
  }
}

nav.classList.add('nav-enhanced');
menu.hidden = false;
menu.addEventListener('click', () => {
  const isOpen = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!isOpen));
});
nav.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
for (const anchor of navLinks) anchor.addEventListener('click', closeMenu);
window.addEventListener('hashchange', markCurrentSection);
markCurrentSection();
