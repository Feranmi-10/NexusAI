/* ===================================================
   NEXUSAI — COMPLETE JAVASCRIPT
   =================================================== */

'use strict';

// ===== UTILITIES =====
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function showToast(msg, type = 'default', duration = 3000) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = `toast show ${type}`;
  setTimeout(() => toast.className = 'toast', duration);
}

// ===== THEME =====
function initTheme() {
  const saved = localStorage.getItem('nexusai-theme') || 'dark';
  document.body.classList.toggle('dark-mode', saved === 'dark');
  updateThemeIcons();
}

function toggleTheme() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('nexusai-theme', isDark ? 'dark' : 'light');
  updateThemeIcons();
}

function updateThemeIcons() {
  const isDark = document.body.classList.contains('dark-mode');
  $$('.fa-moon, .fa-sun').forEach(el => {
    el.className = isDark ? 'fas fa-moon' : 'fas fa-sun';
  });
  const dashIcon = $('#dashThemeIcon');
  if (dashIcon) dashIcon.className = isDark ? 'fas fa-moon' : 'fas fa-sun';
}

// ===== PARTICLE CANVAS =====
function initParticles() {
  const canvas = $('#particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.5 + 0.1,
      color: Math.random() > 0.5 ? '#6366f1' : '#06b6d4',
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 80 }, createParticle);
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(99,102,241,${0.08 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawConnections();
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity;
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    animId = requestAnimationFrame(animate);
  }

  init();
  animate();
  window.addEventListener('resize', () => { cancelAnimationFrame(animId); init(); animate(); });
}

// ===== NAVBAR =====
function initNavbar() {
  const navbar = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks = $('#navLinks');
  const backToTop = $('#backToTop');
  const themeToggle = $('#themeToggle');

  if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const spans = $$('span', hamburger);
      if (navLinks.classList.contains('open')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });
  }

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY > 50;
    if (navbar) navbar.classList.toggle('scrolled', scrolled);
    if (backToTop) backToTop.classList.toggle('visible', scrolled);
  });

  if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ===== TYPEWRITER =====
function initTypewriter() {
  const el = $('#typewriter');
  if (!el) return;
  const words = ['Like a Human', 'Beyond Limits', 'Faster Than Ever', 'For You'];
  let wordIdx = 0;
  let charIdx = 0;
  let deleting = false;

  function type() {
    const word = words[wordIdx];
    if (!deleting) {
      el.textContent = word.slice(0, ++charIdx);
      if (charIdx === word.length) { deleting = true; setTimeout(type, 1800); return; }
    } else {
      el.textContent = word.slice(0, --charIdx);
      if (charIdx === 0) { deleting = false; wordIdx = (wordIdx + 1) % words.length; }
    }
    setTimeout(type, deleting ? 60 : 100);
  }
  type();
}

// ===== COUNTER ANIMATION =====
function initCounters() {
  const counters = $$('[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      const duration = 2000;
      const start = Date.now();

      function update() {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(target * eased);
        el.textContent = value >= 1000000
          ? (value / 1000000).toFixed(1) + 'M'
          : value.toLocaleString();
        if (progress < 1) requestAnimationFrame(update);
      }
      update();
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

// ===== SCROLL REVEAL =====
function initScrollReveal() {
  const revealEls = $$('.features-grid > *, .step-item, .pricing-card, .testimonial-card, .faq-item');
  revealEls.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('revealed'), i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  $$('.reveal').forEach(el => observer.observe(el));
}

// ===== CARD 3D TILT =====
function initTiltEffect() {
  $$('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rotY = ((e.clientX - cx) / (rect.width / 2)) * 8;
      const rotX = -((e.clientY - cy) / (rect.height / 2)) * 8;
      card.style.transform = `translateY(-8px) perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ===== PRICING TOGGLE =====
function initPricingToggle() {
  const toggle = $('#billingToggle');
  const monthlyLabel = $('#monthlyLabel');
  const annualLabel = $('#annualLabel');
  if (!toggle) return;

  toggle.addEventListener('change', () => {
    const isAnnual = toggle.checked;
    monthlyLabel?.classList.toggle('active-label', !isAnnual);
    annualLabel?.classList.toggle('active-label', isAnnual);
    $$('[data-monthly]').forEach(el => {
      el.textContent = isAnnual ? el.dataset.annual : el.dataset.monthly;
    });
  });
}

// ===== TESTIMONIALS SLIDER =====
function initTestimonialsSlider() {
  const track = $('#testimonialsTrack');
  const dotsContainer = $('#sliderDots');
  if (!track) return;

  const cards = $$('.testimonial-card', track);
  let current = 0;
  let autoPlay;

  const isMobile = () => window.innerWidth < 768;
  const visibleCount = () => isMobile() ? 1 : window.innerWidth < 1024 ? 2 : 3;

  function getOffset() {
    const card = cards[0];
    if (!card) return 0;
    const cardW = card.offsetWidth;
    const gap = 24;
    return current * (cardW + gap);
  }

  function goTo(idx) {
    const max = cards.length - visibleCount();
    current = Math.max(0, Math.min(idx, max));
    track.style.transform = `translateX(-${getOffset()}px)`;
    $$('.dot', dotsContainer).forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function buildDots() {
    dotsContainer.innerHTML = '';
    const max = cards.length - visibleCount() + 1;
    for (let i = 0; i < max; i++) {
      const dot = document.createElement('div');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  }

  function startAuto() {
    clearInterval(autoPlay);
    autoPlay = setInterval(() => {
      const next = current + 1 > cards.length - visibleCount() ? 0 : current + 1;
      goTo(next);
    }, 4000);
  }

  buildDots();
  startAuto();
  window.addEventListener('resize', () => { buildDots(); goTo(0); });

  // Touch support
  let touchX = 0;
  track.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; });
  track.addEventListener('touchend', e => {
    const diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
    startAuto();
  });

  track.addEventListener('mouseenter', () => clearInterval(autoPlay));
  track.addEventListener('mouseleave', startAuto);
}

// ===== FAQ =====
function initFAQ() {
  $$('.faq-item').forEach(item => {
    const btn = $('.faq-question', item);
    btn?.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      $$('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

// ===== SMOOTH ANCHOR SCROLL =====
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = $(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ===================================================
// AUTH PAGE
// ===================================================
let currentTab = 'login';

function switchTab(tab) {
  currentTab = tab;
  const loginForm = $('#loginForm');
  const signupForm = $('#signupForm');
  const forgotForm = $('#forgotForm');
  const loginTab = $('#loginTab');
  const signupTab = $('#signupTab');
  const indicator = $('#tabIndicator');

  [loginForm, signupForm, forgotForm].forEach(f => f?.classList.add('hidden'));
  [loginTab, signupTab].forEach(t => t?.classList.remove('active'));

  if (tab === 'login') {
    loginForm?.classList.remove('hidden');
    loginTab?.classList.add('active');
    if (indicator) indicator.className = 'tab-indicator';
  } else if (tab === 'signup') {
    signupForm?.classList.remove('hidden');
    signupTab?.classList.add('active');
    if (indicator) indicator.className = 'tab-indicator right';
  } else if (tab === 'forgot') {
    forgotForm?.classList.remove('hidden');
    if (indicator) indicator.className = 'tab-indicator';
  }
}

function showForgotPassword() {
  switchTab('forgot');
}

function togglePassword(id, btn) {
  const input = document.getElementById(id);
  if (!input) return;
  const isText = input.type === 'text';
  input.type = isText ? 'password' : 'text';
  const icon = btn.querySelector('i');
  if (icon) icon.className = isText ? 'fas fa-eye' : 'fas fa-eye-slash';
}

function checkPasswordStrength(pw) {
  const fill = $('#strengthFill');
  const label = $('#strengthLabel');
  if (!fill || !label) return;

  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  const levels = [
    { label: '', color: 'transparent', width: '0%' },
    { label: 'Weak', color: '#ef4444', width: '25%' },
    { label: 'Fair', color: '#f59e0b', width: '50%' },
    { label: 'Good', color: '#06b6d4', width: '75%' },
    { label: 'Strong', color: '#10b981', width: '100%' },
  ];

  const lvl = pw.length === 0 ? levels[0] : levels[score] || levels[1];
  fill.style.width = lvl.width;
  fill.style.background = lvl.color;
  label.textContent = lvl.label;
  label.style.color = lvl.color;
}

function showError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
}
function clearError(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('show');
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const text = btn.querySelector('.btn-text');
  const loader = btn.querySelector('.btn-loader');
  btn.disabled = loading;
  if (text) text.style.display = loading ? 'none' : 'inline';
  if (loader) loader.style.display = loading ? 'block' : 'none';
}

function socialLogin(provider) {
  showToast(`Connecting to ${provider}... (Demo mode)`, 'default');
  setTimeout(() => {
    const user = { name: 'Demo User', email: 'demo@nexusai.com' };
    localStorage.setItem('nexusai-user', JSON.stringify(user));
    window.location.href = 'dashboard.html';
  }, 1500);
}

function initAuthForms() {
  // Check URL params
  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') === 'signup') switchTab('signup');

  // LOGIN
  const loginForm = $('#loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async e => {
      e.preventDefault();
      clearError('loginEmailError');
      clearError('loginPasswordError');

      const email = $('#loginEmail')?.value.trim();
      const password = $('#loginPassword')?.value;
      let valid = true;

      if (!validateEmail(email)) {
        showError('loginEmailError', 'Please enter a valid email.');
        valid = false;
      }
      if (!password || password.length < 6) {
        showError('loginPasswordError', 'Password must be at least 6 characters.');
        valid = false;
      }
      if (!valid) return;

      setLoading('loginBtn', true);
      await delay(1500);

      // Check stored users
      const users = JSON.parse(localStorage.getItem('nexusai-users') || '[]');
      const user = users.find(u => u.email === email && u.password === password);

      if (user) {
        localStorage.setItem('nexusai-user', JSON.stringify(user));
        showToast('Login successful! Welcome back 👋', 'success');
        setTimeout(() => window.location.href = 'dashboard.html', 800);
      } else {
        setLoading('loginBtn', false);
        showError('loginPasswordError', 'Invalid email or password. Try demo@nexusai.com / password123');
        // Demo login fallback
        if (email === 'demo@nexusai.com' && password === 'password123') {
          const demoUser = { name: 'Demo User', email, firstName: 'Demo' };
          localStorage.setItem('nexusai-user', JSON.stringify(demoUser));
          setTimeout(() => window.location.href = 'dashboard.html', 500);
        }
      }
    });
  }

  // SIGNUP
  const signupForm = $('#signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', async e => {
      e.preventDefault();
      let valid = true;

      const first = $('#signupFirst')?.value.trim();
      const last = $('#signupLast')?.value.trim();
      const email = $('#signupEmail')?.value.trim();
      const password = $('#signupPassword')?.value;
      const confirm = $('#signupConfirm')?.value;
      const terms = $('#termsCheck')?.checked;

      clearError('signupFirstError');
      clearError('signupEmailError');
      clearError('signupPasswordError');
      clearError('signupConfirmError');
      clearError('termsError');

      if (!first) { showError('signupFirstError', 'First name is required.'); valid = false; }
      if (!validateEmail(email)) { showError('signupEmailError', 'Enter a valid email.'); valid = false; }
      if (password.length < 8) { showError('signupPasswordError', 'Password must be 8+ characters.'); valid = false; }
      if (password !== confirm) { showError('signupConfirmError', 'Passwords do not match.'); valid = false; }
      if (!terms) { showError('termsError', 'You must agree to the terms.'); valid = false; }
      if (!valid) return;

      setLoading('signupBtn', true);
      await delay(1500);

      const users = JSON.parse(localStorage.getItem('nexusai-users') || '[]');
      if (users.find(u => u.email === email)) {
        showError('signupEmailError', 'An account with this email already exists.');
        setLoading('signupBtn', false);
        return;
      }

      const newUser = { firstName: first, lastName: last, name: `${first} ${last}`, email, password };
      users.push(newUser);
      localStorage.setItem('nexusai-users', JSON.stringify(users));
      localStorage.setItem('nexusai-user', JSON.stringify(newUser));

      showToast('Account created! Welcome to NexusAI 🚀', 'success');
      setTimeout(() => window.location.href = 'dashboard.html', 800);
    });
  }

  // FORGOT
  const forgotForm = $('#forgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', async e => {
      e.preventDefault();
      await delay(1000);
      showToast('Reset link sent to your email! (Demo)', 'success');
      setTimeout(() => switchTab('login'), 1500);
    });
  }
}

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

// ===================================================
// DASHBOARD
// ===================================================
let currentMode = 'general';
let chatSessions = [];
let currentSessionId = null;
let isTyping = false;
let recognition = null;

const AI_PERSONAS = {
  general: { name: 'NexusAI', icon: 'fas fa-brain', label: 'General AI' },
  code: { name: 'CodeBot', icon: 'fas fa-code', label: 'Code Assistant' },
  creative: { name: 'CreativeAI', icon: 'fas fa-paint-brush', label: 'Creative AI' },
  analyst: { name: 'AnalystAI', icon: 'fas fa-chart-bar', label: 'Data Analyst' },
};

const AI_RESPONSES = {
  general: [
    "That's a fascinating topic! Let me break it down for you clearly and concisely...",
    "Great question! Here's what I know about that:\n\nThis involves multiple perspectives worth considering.",
    "I'd be happy to help with that! Here's a comprehensive overview...",
    "Excellent point! Let me provide you with a detailed explanation...",
    "Based on my analysis, here are the key insights:\n\n• **First**, consider the fundamental principles involved.\n• **Second**, examine the practical applications.\n• **Third**, evaluate the potential outcomes.",
  ],
  code: [
    "Here's a clean implementation for that:\n\n```javascript\nfunction solution(input) {\n  // Process the input\n  const result = input.map(item => item * 2);\n  return result.filter(x => x > 0);\n}\n\nconsole.log(solution([1, -2, 3, -4]));\n// Output: [2, 6]\n```\n\nThis uses functional programming patterns for clarity.",
    "Let me debug that for you! The issue is likely here:\n\n```python\n# Bug fixed version\ndef calculate(n):\n    if n <= 0:\n        return 0  # Handle edge case\n    return n * (n + 1) // 2\n```\n\nThe original missed the edge case for non-positive numbers.",
    "Here's an optimized version using modern ES6+ syntax:\n\n```javascript\nconst fetchData = async (url) => {\n  try {\n    const res = await fetch(url);\n    const data = await res.json();\n    return { success: true, data };\n  } catch (error) {\n    return { success: false, error: error.message };\n  }\n};\n```",
  ],
  creative: [
    "✨ Here's a creative take on that concept...\n\n*In the quiet hum of digital thought, where silicon dreams meet human wonder, a story begins to unfold...*\n\nThe narrative could explore themes of connection, transformation, and the nature of intelligence itself.",
    "🎨 Let me craft something unique for you:\n\n**Title: The Bridge Between Worlds**\n\nImagine a world where technology and nature coexist in perfect harmony, where every algorithm tells a story and every line of code breathes life into something new...",
    "💡 Here's a fresh creative angle:\n\nConsider flipping the conventional approach — instead of starting with the problem, begin with the emotion you want your audience to feel. Build backwards from that feeling.",
  ],
  analyst: [
    "📊 Based on the data patterns, here's my analysis:\n\n**Key Findings:**\n1. **Trend**: Upward trajectory of 23% YoY\n2. **Outliers**: 3 data points require attention\n3. **Correlation**: Strong positive correlation (r=0.87)\n\n**Recommendation**: Focus resources on the Q3 opportunities identified.",
    "📈 The numbers tell an interesting story:\n\n• Market share increased by 15%\n• Customer acquisition cost dropped by $12\n• LTV/CAC ratio improved to 4.2x\n• Churn rate stabilized at 2.1%\n\nOverall trajectory is positive. Recommend scaling the top-performing channels.",
    "🔍 Deep analysis reveals:\n\n**Strengths**: Core metrics are performing above industry benchmarks\n**Weaknesses**: Conversion funnel has a 34% drop-off at step 3\n**Opportunities**: Untapped segments in the 25-34 demographic\n**Threats**: Competitive pressure increasing in Q4",
  ],
};

function getAIResponse(userMsg) {
  const responses = AI_RESPONSES[currentMode] || AI_RESPONSES.general;
  const lower = userMsg.toLowerCase();

  // Smart responses
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return `Hello! 👋 I'm ${AI_PERSONAS[currentMode].name}, your ${AI_PERSONAS[currentMode].label}. How can I assist you today?`;
  }
  if (lower.includes('who are you') || lower.includes('what are you')) {
    return `I'm **${AI_PERSONAS[currentMode].name}**, an AI assistant powered by NexusAI. I specialize in ${AI_PERSONAS[currentMode].label} tasks. I can help you with questions, analysis, creative work, coding, and much more! What would you like to explore?`;
  }
  if (lower.includes('help')) {
    return "I'm here to help! Here's what I can do for you:\n\n• 💬 **Answer questions** on any topic\n• 🔧 **Write & debug code** in any language\n• 📊 **Analyze data** and provide insights\n• ✍️ **Create content** — blogs, emails, stories\n• 🌐 **Translate** text to 95+ languages\n• 🧠 **Solve problems** with step-by-step reasoning\n\nJust type what you need!";
  }
  if (lower.includes('thank')) {
    return "You're very welcome! 😊 It's my pleasure to help. Feel free to ask me anything else!";
  }
  if (lower.includes('joke')) {
    const jokes = [
      "Why do programmers prefer dark mode? Because light attracts bugs! 🐛",
      "Why was the AI bad at poker? It kept showing its hand to the nearest neural network! 🃏",
      "What do you call an AI that sings? Algo-rhythm! 🎵",
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }

  return responses[Math.floor(Math.random() * responses.length)];
}

function generateSessionId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function initDashboard() {
  // Auth guard
  const user = JSON.parse(localStorage.getItem('nexusai-user') || 'null');
  if (!user) {
    window.location.href = 'auth.html';
    return;
  }

  // Load user info
  const userNameEl = $('#userName');
  const userAvatarEl = $('#userAvatar');
  if (userNameEl) userNameEl.textContent = user.firstName || user.name || 'User';
  if (userAvatarEl) userAvatarEl.textContent = (user.firstName || user.name || 'U')[0].toUpperCase();

  // Load sessions
  chatSessions = JSON.parse(localStorage.getItem('nexusai-sessions') || '[]');
  renderChatHistory();

  // Sidebar toggle
  const sidebarToggleBtn = $('#sidebarToggleBtn');
  const sidebar = $('#sidebar');
  const chatMain = $('#chatMain');
  if (sidebarToggleBtn && sidebar) {
    sidebarToggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
    });
  }

  // Mobile sidebar
  const mobileSidebarBtn = $('#mobileSidebarBtn');
  if (mobileSidebarBtn && sidebar) {
    mobileSidebarBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
    // Close on outside click
    document.addEventListener('click', e => {
      if (sidebar.classList.contains('open') &&
          !sidebar.contains(e.target) &&
          e.target !== mobileSidebarBtn) {
        sidebar.classList.remove('open');
      }
    });
  }

  // Input auto-resize
  const chatInput = $('#chatInput');
  if (chatInput) {
    chatInput.addEventListener('input', function() { autoResize(this); });
  }
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 180) + 'px';
}

function handleKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function setMode(btn, mode) {
  $$('.mode-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentMode = mode;

  const persona = AI_PERSONAS[mode];
  const modeIndicator = $('#modeIndicator');
  if (modeIndicator) {
    modeIndicator.innerHTML = `<i class="${persona.icon}"></i> ${persona.label}`;
  }
  showToast(`Switched to ${persona.label} mode`, 'default', 2000);
}

function startNewChat() {
  const msgs = $('#messagesContainer');
  const welcome = $('#welcomeScreen');
  if (msgs) { msgs.innerHTML = ''; msgs.classList.remove('active'); }
  if (welcome) welcome.style.display = 'flex';
  currentSessionId = null;
  $$('.history-item').forEach(i => i.classList.remove('active'));
  const sidebar = $('#sidebar');
  if (sidebar?.classList.contains('open')) sidebar.classList.remove('open');
}

function usePrompt(btn) {
  const text = btn.textContent.replace(/^[^\s]+ /, '');
  const input = $('#chatInput');
  if (input) {
    input.value = text;
    autoResize(input);
    input.focus();
  }
}

async function sendMessage() {
  const input = $('#chatInput');
  const msg = input?.value.trim();
  if (!msg || isTyping) return;

  input.value = '';
  autoResize(input);

  // Hide welcome, show messages
  const welcome = $('#welcomeScreen');
  const msgContainer = $('#messagesContainer');
  if (welcome) welcome.style.display = 'none';
  if (msgContainer) msgContainer.classList.add('active');

  // Create session if needed
  if (!currentSessionId) {
    currentSessionId = generateSessionId();
    const title = msg.length > 30 ? msg.slice(0, 30) + '...' : msg;
    const session = { id: currentSessionId, title, messages: [], mode: currentMode, date: new Date().toISOString() };
    chatSessions.unshift(session);
    renderChatHistory();
  }

  // Add user message
  addMessage('user', msg);

  // Save to session
  const session = chatSessions.find(s => s.id === currentSessionId);
  if (session) session.messages.push({ role: 'user', content: msg });

  // Show typing
  isTyping = true;
  const typingEl = showTypingIndicator();

  // Simulate AI delay
  await delay(800 + Math.random() * 1200);

  // Get response
  const response = getAIResponse(msg);

  // Remove typing, add AI response
  typingEl?.remove();
  isTyping = false;
  addMessage('ai', response);

  if (session) {
    session.messages.push({ role: 'ai', content: response });
    localStorage.setItem('nexusai-sessions', JSON.stringify(chatSessions));
  }
}

function addMessage(role, content) {
  const container = $('#messagesContainer');
  if (!container) return;

  const persona = AI_PERSONAS[currentMode];
  const user = JSON.parse(localStorage.getItem('nexusai-user') || '{}');
  const userName = user.firstName || user.name || 'You';

  const msgEl = document.createElement('div');
  msgEl.className = `message ${role}`;

  const avatarText = role === 'ai' ? '🤖' : (userName[0] || 'U').toUpperCase();
  const displayName = role === 'ai' ? persona.name : userName;

  // Format content — handle code blocks and bold
  let formattedContent = content
    .replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');

  msgEl.innerHTML = `
    <div class="msg-avatar">${avatarText}</div>
    <div class="msg-content">
      <div class="msg-name">${displayName}</div>
      <div class="msg-bubble">${formattedContent}</div>
      <div class="msg-actions">
        ${role === 'ai' ? `
          <button class="msg-action-btn" onclick="copyMessage(this)"><i class="fas fa-copy"></i> Copy</button>
          <button class="msg-action-btn" onclick="regenerate()"><i class="fas fa-redo"></i> Regenerate</button>
          <button class="msg-action-btn" onclick="speakMessage(this)"><i class="fas fa-volume-up"></i> Speak</button>
        ` : `
          <button class="msg-action-btn" onclick="copyMessage(this)"><i class="fas fa-copy"></i> Copy</button>
        `}
      </div>
    </div>
  `;

  container.appendChild(msgEl);
  container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
}

function showTypingIndicator() {
  const container = $('#messagesContainer');
  if (!container) return null;
  const persona = AI_PERSONAS[currentMode];

  const el = document.createElement('div');
  el.className = 'typing-indicator';
  el.innerHTML = `
    <div class="msg-avatar">🤖</div>
    <div>
      <div class="msg-name">${persona.name}</div>
      <div class="typing-dots">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  container.appendChild(el);
  container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  return el;
}

function copyMessage(btn) {
  const bubble = btn.closest('.msg-content').querySelector('.msg-bubble');
  const text = bubble?.innerText || '';
  navigator.clipboard.writeText(text).then(() => {
    btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
    setTimeout(() => btn.innerHTML = '<i class="fas fa-copy"></i> Copy', 2000);
    showToast('Copied to clipboard!', 'success', 2000);
  });
}

async function regenerate() {
  const msgs = $$('.message.ai');
  const lastAI = msgs[msgs.length - 1];
  if (!lastAI || isTyping) return;

  const bubble = lastAI.querySelector('.msg-bubble');
  lastAI.style.opacity = '0.5';
  isTyping = true;

  await delay(800 + Math.random() * 800);

  const lastUser = $$('.message.user').pop();
  const userText = lastUser?.querySelector('.msg-bubble')?.innerText || '';
  const response = getAIResponse(userText);

  if (bubble) bubble.innerHTML = response
    .replace(/```(\w*)\n?([\s\S]*?)```/g, '<pre><code>$2</code></pre>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');

  lastAI.style.opacity = '1';
  isTyping = false;
  showToast('Response regenerated!', 'success', 2000);
}

function speakMessage(btn) {
  const bubble = btn.closest('.msg-content').querySelector('.msg-bubble');
  const text = bubble?.innerText || '';
  if (!window.speechSynthesis) { showToast('TTS not supported in your browser.', 'error'); return; }

  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.9;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
  showToast('Speaking...', 'default', 2000);
}

function clearChat() {
  if (!confirm('Clear this conversation?')) return;
  const container = $('#messagesContainer');
  const welcome = $('#welcomeScreen');
  if (container) { container.innerHTML = ''; container.classList.remove('active'); }
  if (welcome) welcome.style.display = 'flex';
  currentSessionId = null;
  showToast('Chat cleared.', 'default', 2000);
}

function exportChat() {
  const container = $('#messagesContainer');
  if (!container || !container.children.length) {
    showToast('No chat to export.', 'error'); return;
  }

  let exportText = '=== NexusAI Chat Export ===\n';
  exportText += `Date: ${new Date().toLocaleString()}\n`;
  exportText += `Mode: ${AI_PERSONAS[currentMode].label}\n\n`;

  $$('.message', container).forEach(msg => {
    const name = msg.querySelector('.msg-name')?.textContent || '';
    const text = msg.querySelector('.msg-bubble')?.innerText || '';
    exportText += `[${name}]:\n${text}\n\n`;
  });

  const blob = new Blob([exportText], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nexusai-chat-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Chat exported!', 'success', 2000);
}

function renderChatHistory() {
  const container = $('#chatHistory');
  if (!container) return;
  container.innerHTML = '';

  if (!chatSessions.length) {
    container.innerHTML = '<p style="padding:0 16px;color:var(--text-muted);font-size:0.82rem;">No chats yet. Start a new conversation!</p>';
    return;
  }

  chatSessions.slice(0, 20).forEach(session => {
    const item = document.createElement('div');
    item.className = 'history-item' + (session.id === currentSessionId ? ' active' : '');
    item.innerHTML = `
      <i class="fas fa-comment-dots"></i>
      <span class="hi-text">${escapeHtml(session.title)}</span>
      <button class="hi-del" onclick="deleteSession('${session.id}', event)" title="Delete">
        <i class="fas fa-times"></i>
      </button>
    `;
    item.addEventListener('click', () => loadSession(session.id));
    container.appendChild(item);
  });
}

function loadSession(id) {
  const session = chatSessions.find(s => s.id === id);
  if (!session) return;
  currentSessionId = id;
  currentMode = session.mode || 'general';

  $$('.history-item').forEach(i => i.classList.remove('active'));
  const activeItem = $$('.history-item').find(i => i.querySelector('.hi-text')?.textContent === session.title);
  activeItem?.classList.add('active');

  const container = $('#messagesContainer');
  const welcome = $('#welcomeScreen');
  if (container) { container.innerHTML = ''; container.classList.add('active'); }
  if (welcome) welcome.style.display = 'none';

  session.messages.forEach(msg => addMessage(msg.role, msg.content));

  // Update mode UI
  $$('.mode-btn').forEach(b => {
    if (b.dataset.mode === currentMode) {
      b.classList.add('active');
      setMode(b, currentMode);
    } else {
      b.classList.remove('active');
    }
  });

  const sidebar = $('#sidebar');
  if (sidebar?.classList.contains('open')) sidebar.classList.remove('open');
}

function deleteSession(id, e) {
  e.stopPropagation();
  chatSessions = chatSessions.filter(s => s.id !== id);
  localStorage.setItem('nexusai-sessions', JSON.stringify(chatSessions));
  if (id === currentSessionId) startNewChat();
  renderChatHistory();
  showToast('Chat deleted.', 'default', 2000);
}

// Voice Input
function toggleVoice() {
  const overlay = $('#voiceOverlay');
  if (!overlay) return;

  if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
    showToast('Voice input not supported in this browser.', 'error');
    return;
  }

  overlay.classList.remove('hidden');
  const voiceBtn = $('#voiceBtn');
  if (voiceBtn) voiceBtn.classList.add('recording');

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = 'en-US';

  recognition.onresult = e => {
    const transcript = e.results[0][0].transcript;
    const input = $('#chatInput');
    if (input) { input.value = transcript; autoResize(input); }
    stopVoice();
  };

  recognition.onerror = () => stopVoice();
  recognition.onend = () => stopVoice();
  recognition.start();
}

function stopVoice() {
  const overlay = $('#voiceOverlay');
  const voiceBtn = $('#voiceBtn');
  if (overlay) overlay.classList.add('hidden');
  if (voiceBtn) voiceBtn.classList.remove('recording');
  if (recognition) { recognition.stop(); recognition = null; }
}

function toggleUserMenu() {
  const menu = $('#userDropdown');
  if (menu) menu.classList.toggle('hidden');
}

function logout() {
  localStorage.removeItem('nexusai-user');
  window.location.href = 'index.html';
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ===================================================
// INIT
// ===================================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initParticles();

  const page = document.body;

  if (page.classList.contains('dashboard-page')) {
    initDashboard();
  } else if (page.classList.contains('auth-page')) {
    initAuthForms();
  } else {
    // Landing page
    initNavbar();
    initTypewriter();
    initCounters();
    initScrollReveal();
    initTiltEffect();
    initPricingToggle();
    initTestimonialsSlider();
    initFAQ();
    initSmoothScroll();
  }
});