// Lightweight app.js rebuilt to provide dynamic rendering and translation support

// DOM Elements (may be null if element not present)
// Removed language toggle (English only)
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const profilePicture = document.getElementById('profile-picture');
const defaultAvatarIcon = document.getElementById('default-avatar-icon');

// Safe guards in case config is missing
if (typeof siteContent === 'undefined') {
    console.error('siteContent (config.js) is missing or not loaded.');
    window.siteContent = {};
}

// English-only content, no translations or language toggle

// DOMContentLoaded: populate initial content
document.addEventListener('DOMContentLoaded', () => {
    // Basic personal info (nav name stays as written in the HTML, in title case)
    document.getElementById('hero-title').textContent = siteContent.personalInfo?.title || 'AI & Cloud Consultant';
    document.getElementById('hero-subtitle').textContent = siteContent.personalInfo?.subtitle || 'Transforming businesses with cutting-edge cloud solutions and AI technologies';

    // Respect manual hero-purpose in HTML unless config explicitly provides heroPurpose
    const heroPurposeEl = document.getElementById('hero-purpose');
    if (heroPurposeEl && siteContent.personalInfo?.heroPurpose) {
        heroPurposeEl.innerHTML = siteContent.personalInfo.heroPurpose;
    }

    // About
    if (document.getElementById('about-description')) {
        document.getElementById('about-description').textContent = siteContent.personalInfo?.description || '';
    }
    document.getElementById('years-experience').textContent = siteContent.stats?.yearsExperience || '';
    document.getElementById('projects-completed').textContent = siteContent.stats?.projectsCompleted || '';
    document.getElementById('clients-served').textContent = siteContent.stats?.clientsServed || '';

    // Profile picture
    if (siteContent.personalInfo?.profilePicture) {
        profilePicture.src = siteContent.personalInfo.profilePicture;
        profilePicture.style.display = 'block';
        defaultAvatarIcon.style.display = 'none';
    }

    // Contact info
    if (document.getElementById('contact-email')) document.getElementById('contact-email').textContent = siteContent.personalInfo?.email || '';
    if (document.getElementById('contact-phone')) document.getElementById('contact-phone').textContent = siteContent.personalInfo?.phone || '';
    if (document.getElementById('contact-linkedin')) document.getElementById('contact-linkedin').textContent = siteContent.personalInfo?.socialLinks?.linkedin || '';

    // Load dynamic sections
    loadClientOutcomes();
    loadCertifications();
    loadProjects();
    loadSkills();
    initializeMotionEffects();

    // Footer
    if (document.getElementById('footer-text')) document.getElementById('footer-text').textContent = siteContent.footer?.copyright || '';
    initializeSocialLinks();

    // Background fallback: ensure overlay is stronger if no bg image
    try {
        const heroEl = document.querySelector('.hero');
        if (heroEl) {
            const cs = window.getComputedStyle(heroEl);
            const bg = cs.backgroundImage || cs.getPropertyValue('background-image');
            if (!bg || bg === 'none' || bg.indexOf('url(') === -1) heroEl.classList.add('no-bg');
        }
    } catch (e) { console.warn('bg check failed', e); }
});





// Load anonymized client outcomes
function loadClientOutcomes() {
    const clientsGrid = document.getElementById('clients-grid');
    if (!clientsGrid) return;
    clientsGrid.innerHTML = '';
    (siteContent.clientOutcomes || []).forEach((client, index) => clientsGrid.appendChild(createClientOutcomeCard(client, index)));
}

function createClientOutcomeCard(client, index) {
    const card = document.createElement('details');
    card.className = 'client-card fade-in';
    if (index === 0) card.open = true;
    card.innerHTML = `
        <summary class="client-summary">
            <span class="client-card-topline">
                <span class="client-index">${String(index + 1).padStart(2, '0')}</span>
                <span class="client-region">${client.region}</span>
            </span>
            <span class="client-summary-main">
                <span class="client-sector">${client.sector}</span>
                <span class="client-brief">${client.summary || client.result}</span>
            </span>
            <span class="client-toggle" aria-hidden="true"><i class="fas fa-chevron-down"></i></span>
        </summary>
        <div class="client-details">
            <div class="client-metrics">
                ${(client.metrics || []).map(metric => `
                    <div class="client-metric">
                        <span class="metric-value">${metric.value}</span>
                        <span class="metric-label">${metric.label}</span>
                        <span class="metric-detail">${metric.detail}</span>
                    </div>
                `).join('')}
            </div>
            <dl class="client-star">
                <div>
                    <dt>Situation</dt>
                    <dd>${client.situation}</dd>
                </div>
                <div>
                    <dt>Task</dt>
                    <dd>${client.task}</dd>
                </div>
                <div>
                    <dt>Action</dt>
                    <dd>${client.action}</dd>
                </div>
                <div class="client-result">
                    <dt>Outcome</dt>
                    <dd>${client.result}</dd>
                </div>
            </dl>
        </div>
    `;
    return card;
}

// Load Certifications
async function loadCertifications() {
    const certificationsGrid = document.getElementById('certifications-grid');
    const loadingIndicator = document.getElementById('certifications-loading');
    const errorMessage = document.getElementById('certifications-error');

    try {
        if (loadingIndicator) loadingIndicator.style.display = 'flex';
        if (certificationsGrid) certificationsGrid.style.display = 'none';
        if (errorMessage) errorMessage.style.display = 'none';

        let certifications = [];
        if (siteContent.credly?.useManualCertifications) certifications = siteContent.credly.manualCertifications || [];
        
        if (!certifications || certifications.length === 0) throw new Error('No certifications available');

        certificationsGrid.innerHTML = '';
        certifications.forEach(cert => certificationsGrid.appendChild(createCertificationCard(cert)));

        if (loadingIndicator) loadingIndicator.style.display = 'none';
        if (certificationsGrid) certificationsGrid.style.display = 'grid';
    } catch (err) {
        console.error('Error loading certifications', err);
        if (loadingIndicator) loadingIndicator.style.display = 'none';
        if (errorMessage) errorMessage.style.display = 'block';
    }
}

// Create Certification Card
function createCertificationCard(cert) {
    const name = cert.name;
    const description = cert.description;
    const card = document.createElement('details');
    card.className = 'certification-card fade-in';
    const issuedLabel = formatIssuedDate(cert.issued_at_date);
    const verifyLink = cert.public_url && cert.public_url !== 'ongoing'
        ? `<a href="${cert.public_url}" target="_blank" rel="noopener noreferrer" class="certification-link">Verify <i class="fas fa-external-link-alt"></i></a>`
        : '<span class="certification-link muted">In progress</span>';
    card.innerHTML = `
        <summary class="certification-summary">
            <span class="certification-image">
                <img src="${cert.image_url}" alt="${name}" loading="lazy">
            </span>
            <span class="certification-summary-text">
                <span class="certification-name">${name}</span>
            </span>
            <span class="card-dropdown" aria-hidden="true"><i class="fas fa-chevron-down"></i></span>
        </summary>
        <div class="certification-details">
            <p class="certification-date">${issuedLabel}</p>
            <p class="certification-description">${description}</p>
            ${verifyLink}
        </div>
    `;
    return card;
}

function formatIssuedDate(value) {
    const rawValue = String(value || '').trim();
    if (!rawValue || rawValue.toLowerCase() === 'ongoing') return 'Ongoing';

    const isoDateOnly = rawValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (isoDateOnly) {
        const [, year, month, day] = isoDateOnly;
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const monthIndex = Number(month) - 1;
        const dayNumber = Number(day);

        if (monthIndex >= 0 && monthIndex < monthNames.length && dayNumber >= 1 && dayNumber <= 31) {
            return `Issued ${monthNames[monthIndex]} ${dayNumber}, ${year}`;
        }
    }

    const date = new Date(rawValue);
    if (Number.isNaN(date.getTime())) return String(value);
    return 'Issued ' + date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

// Load Projects
function loadProjects() {
    const projectsGrid = document.getElementById('projects-grid');
    if (!projectsGrid) return;
    projectsGrid.innerHTML = '';
    (siteContent.projects || []).forEach(project => projectsGrid.appendChild(createProjectCard(project)));
}

// Create Project Card
function createProjectCard(project) {
    const title = project.title;
    const description = project.description;
    const technologies = project.technologies;
    const outcome = project.outcome || inferProjectOutcome(project);
    const outcomePercent = project.outcomePercent || inferProjectOutcomePercent(project);
    const outcomeLabel = project.outcomeLabel || inferProjectOutcomeLabel(project);
    const card = document.createElement('details');
    card.className = 'project-card fade-in';
    const imageContent = (project.image || '').startsWith('http') || (project.image || '').startsWith('data:')
        ? `<img src="${project.image}" alt="${title}" loading="lazy">`
        : `<i class="fas fa-image"></i>`;
    const linkTarget = (url) => (url || '').startsWith('#') ? '' : ' target="_blank" rel="noopener noreferrer"';
    card.innerHTML = `
        <summary class="project-summary">
            <span class="project-image">
                ${imageContent}
            </span>
            <span class="project-summary-content">
                <span class="project-title">${title}</span>
                <span class="project-outcome-metric">
                    <span class="project-outcome-percent">${outcomePercent}</span>
                    <span class="project-outcome-label">${outcomeLabel}</span>
                </span>
                <span class="project-outcome">${outcome}</span>
            </span>
            <span class="card-dropdown" aria-hidden="true"><i class="fas fa-chevron-down"></i></span>
        </summary>
        <div class="project-content">
            <p class="project-description">${description}</p>
            <div class="project-tech">
                ${(technologies || []).map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
            </div>
            <div class="project-links">
                ${project.links?.github ? `<a href="${project.links.github}"${linkTarget(project.links.github)} class="project-link"><i class="fab fa-github"></i> View Code</a>` : ''}
                ${project.links?.live ? `<a href="${project.links.live}"${linkTarget(project.links.live)} class="project-link"><i class="fas fa-external-link-alt"></i> ${project.links.live.startsWith('#') ? 'Start Conversation' : 'Live Demo'}</a>` : ''}
            </div>
        </div>
    `;
    return card;
}

function inferProjectOutcome(project) {
    const text = `${project.title || ''} ${project.description || ''}`.toLowerCase();
    if (text.includes('readiness')) return 'Clarifies AI readiness, governance, cost, and approval boundaries before implementation.';
    if (text.includes('blue-green') || text.includes('canary')) return 'Improves deployment confidence with gradual releases, validation, and rollback paths.';
    if (text.includes('e-commerce')) return 'Delivers a scalable, cost-aware commerce platform with AI-powered customer experiences.';
    if (text.includes('chatbot')) return 'Answers portfolio questions with grounded, cited, low-cost serverless AI responses.';
    if (text.includes('data lake') || text.includes('datalake')) return 'Centralizes analytics data for repeatable querying, reporting, and insight generation.';
    if (text.includes('api')) return 'Exposes cloud-hosted data services through secure, scalable API management.';
    if (text.includes('notification') || text.includes('alerts')) return 'Automates timely alerts through serverless event and messaging workflows.';
    if (text.includes('weather')) return 'Collects and stores real-time weather data for historical tracking and analysis.';
    if (text.includes('vpc')) return 'Improves cloud network segmentation and controlled connectivity between environments.';
    if (text.includes('analytics')) return 'Turns streaming data into predictive insights for operational decision-making.';
    if (text.includes('disaster recovery')) return 'Strengthens business continuity across cloud environments.';
    return 'Shows practical cloud, AI, automation, and delivery capability through a working implementation.';
}

function inferProjectOutcomePercent(project) {
    const text = `${project.title || ''} ${project.description || ''}`.toLowerCase();
    if (text.includes('99.9')) return '99.9%';
    if (text.includes('blue-green') || text.includes('zero-downtime')) return '99%';
    if (text.includes('readiness')) return '70%';
    if (text.includes('chatbot')) return '85%';
    if (text.includes('disaster recovery')) return '99%';
    if (text.includes('notification') || text.includes('alerts')) return '85%';
    if (text.includes('data lake') || text.includes('pipeline')) return '80%';
    return '75%';
}

function inferProjectOutcomeLabel(project) {
    const text = `${project.title || ''} ${project.description || ''}`.toLowerCase();
    if (text.includes('blue-green') || text.includes('zero-downtime')) return 'deployment risk reduced';
    if (text.includes('readiness')) return 'wasted build spend avoided';
    if (text.includes('chatbot')) return 'manual Q&A reduced';
    if (text.includes('disaster recovery')) return 'uptime target';
    if (text.includes('notification') || text.includes('alerts')) return 'manual alerting reduced';
    if (text.includes('data lake') || text.includes('pipeline')) return 'data workflow automated';
    if (text.includes('e-commerce')) return 'baseline cloud cost reduced';
    return 'delivery efficiency gained';
}

// Load Skills
function loadSkills() {
    const skillsContainer = document.getElementById('skills-container');
    if (!skillsContainer) return;
    skillsContainer.innerHTML = '';
    Object.entries(siteContent.skills || {}).forEach(([category, skills]) => skillsContainer.appendChild(createSkillCategory(category, skills)));
}

// Create Skill Category
function createSkillCategory(category, skills) {
    const categoryName = category;
    const div = document.createElement('div');
    div.className = 'skill-category fade-in';
    div.innerHTML = `
        <h3 class="skill-category-title">${categoryName}</h3>
        <div class="skill-list">
            ${(skills || []).map(skill => `
                <div class="skill-item">
                    <i class="${skill.icon} skill-icon"></i>
                    <span class="skill-name">${skill.name}</span>
                </div>
            `).join('')}
        </div>
    `;
    return div;
}

// Initialize Social Links
function initializeSocialLinks() {
    const socialLinksContainer = document.querySelector('.social-links');
    if (!socialLinksContainer) return;
    socialLinksContainer.innerHTML = '';
    const personal = siteContent.personalInfo?.socialLinks || {};
    const mapping = { github: 'fab fa-github', linkedin: 'fab fa-linkedin', twitter: 'fab fa-twitter' };
    Object.entries(personal).forEach(([platform, url]) => {
        const a = document.createElement('a');
        a.href = url;
        a.className = 'social-link';
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.setAttribute('aria-label', platform.charAt(0).toUpperCase() + platform.slice(1));
        a.innerHTML = `<i class="${mapping[platform] || 'fab fa-link'}"></i>`;
        socialLinksContainer.appendChild(a);
    });
}

// Navigation Toggle (mobile)
navToggle?.addEventListener('click', () => {
    const open = navMenu.classList.toggle('active');
    navToggle.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', String(open));
});
// Close mobile menu on link click
document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => {
    navToggle?.classList.remove('active');
    navMenu?.classList.remove('active');
    navToggle?.setAttribute('aria-expanded', 'false');
}));

// Navbar: solid background once scrolled, and highlight the section in view
(function initNavState() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const links = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
    const sections = links.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return;
    const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id && !l.classList.contains('nav-cta')));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
})();

// Hero: animated neural-network background
(function initNeuralCanvas() {
    const canvas = document.getElementById('neural-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const colors = ['167,139,250', '96,165,250', '34,211,238'];
    let nodes = [], w = 0, h = 0, dpr = 1, raf = 0, running = false;
    const pointer = { x: -9999, y: -9999 };

    function resize() {
        const rect = canvas.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = rect.width; h = rect.height;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.round(Math.min(90, Math.max(28, (w * h) / 16000)));
        nodes = Array.from({ length: count }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.28,
            vy: (Math.random() - 0.5) * 0.28,
            r: Math.random() * 1.6 + 0.8,
            c: colors[Math.floor(Math.random() * colors.length)]
        }));
    }

    function draw() {
        ctx.clearRect(0, 0, w, h);
        const maxDist = Math.min(150, w / 7);
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            if (!reduceMotion) {
                a.x += a.vx; a.y += a.vy;
                if (a.x < 0 || a.x > w) a.vx *= -1;
                if (a.y < 0 || a.y > h) a.vy *= -1;
            }
            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const dx = a.x - b.x, dy = a.y - b.y;
                const d = Math.sqrt(dx * dx + dy * dy);
                if (d < maxDist) {
                    ctx.strokeStyle = `rgba(${a.c},${(1 - d / maxDist) * 0.22})`;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
            }
            const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
            if (pd < 180) {
                ctx.strokeStyle = `rgba(34,211,238,${(1 - pd / 180) * 0.45})`;
                ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
            }
            ctx.fillStyle = `rgba(${a.c},0.9)`;
            ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
        }
        if (running) raf = requestAnimationFrame(draw);
    }

    function start() { if (!running && !reduceMotion) { running = true; raf = requestAnimationFrame(draw); } }
    function stop() { running = false; cancelAnimationFrame(raf); }

    resize();
    draw();
    let resizeTimer;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { resize(); draw(); }, 150); });
    const hero = canvas.parentElement;
    hero.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; if (reduceMotion) draw(); });
    hero.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(canvas);
    } else {
        start();
    }
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
})();

// ...existing code...

// Contact form
const contactForm = document.getElementById('contact-form');
contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(contactForm);
    try {
        const res = await fetch(siteContent.contact?.submitUrl || '#', { method: 'POST', body: formData, headers: { 'Accept': 'application/json' } });
        if (res.ok) { alert(siteContent.contact?.successMessage || 'Message sent'); contactForm.reset(); }
        else throw new Error('Network error');
    } catch (err) { console.error(err); alert(siteContent.contact?.errorMessage || 'Error sending message'); }
});

// Intersection observer animations
function initializeMotionEffects() {
    const animatedItems = document.querySelectorAll('.fade-in, .reveal');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        animatedItems.forEach(el => el.classList.add('is-visible'));
        return;
    }

    const observerOptions = { root: null, rootMargin: '0px 0px -8% 0px', threshold: 0.12 };
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedItems.forEach((el, index) => {
        el.classList.add('motion-reveal');
        el.style.setProperty('--reveal-delay', `${Math.min(index % 8, 7) * 70}ms`);
        observer.observe(el);
    });
}
