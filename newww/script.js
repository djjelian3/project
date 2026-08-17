/* =====================================================================
   iPrime Vision Optical Clinic — script.js
   All interactions are plain vanilla JS (ES6), organized by feature so
   each block can be explained on its own during a walkthrough.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initHamburgerMenu();
  initActiveNavOnScroll();
  initEyewearDetails();
  initServiceLearnMore();
  initAppointmentForm();
  setMinDateToday();
  initAuth();
});

/* ---------------------------------------------------------------------
   Authentication: Login / Logout (front-end demo only)
   Stores a simple `iprime_isLoggedIn` flag in localStorage.
   --------------------------------------------------------------------- */
function initAuth(){
  const navAuth = document.getElementById('navAuth');
  const loginOverlay = document.getElementById('loginOverlay');
  const navLoginBtn = document.getElementById('navLoginBtn');
  const loginClose = document.getElementById('loginClose');

  // Panels and forms
  const panelSignIn = document.getElementById('panelSignIn');
  const panelRegister = document.getElementById('panelRegister');
  const panelReset = document.getElementById('panelReset');

  const loginForm = document.getElementById('loginForm');
  const loginUser = document.getElementById('loginUser');
  const loginPass = document.getElementById('loginPass');
  const loginUserError = document.getElementById('loginUserError');
  const loginPassError = document.getElementById('loginPassError');
  const loginStatus = document.getElementById('loginStatus');

  const registerForm = document.getElementById('registerForm');
  const regFullName = document.getElementById('regFullName');
  const regEmail = document.getElementById('regEmail');
  const regPhone = document.getElementById('regPhone');
  const regDob = document.getElementById('regDob');
  const regAddress = document.getElementById('regAddress');
  const regPass = document.getElementById('regPass');
  const regPassConfirm = document.getElementById('regPassConfirm');
  const regTerms = document.getElementById('regTerms');
  const regStatus = document.getElementById('regStatus');

  const resetForm = document.getElementById('resetForm');
  const resetEmail = document.getElementById('resetEmail');
  const resetStatus = document.getElementById('resetStatus');

  const switchToRegister = document.getElementById('switchToRegister');
  const switchToSignIn = document.getElementById('switchToSignIn');
  const switchToReset = document.getElementById('switchToReset');
  const resetToSignIn = document.getElementById('resetToSignIn');

  // utility validators
  function isValidEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function isValidPhone(v){ return /^[\d\s\-()+]{7,}$/.test(v); }

  // password strength (very simple heuristic)
  function passwordStrength(p){
    if (!p) return '—';
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (score <= 1) return 'Weak';
    if (score === 2) return 'Medium';
    return 'Strong';
  }

  // show overlay
  function openLogin(){ if(loginOverlay){ loginOverlay.classList.add('open'); document.body.style.overflow='hidden'; panelSignIn.querySelector('input, button, a').focus(); } }
  function closeLogin(){ if(loginOverlay){ loginOverlay.classList.remove('open'); document.body.style.overflow=''; clearAllErrors(); } }

  function clearAllErrors(){
    [loginUserError, loginPassError].forEach(el=>{ if(el) el.textContent=''; });
    [document.getElementById('regFullNameError'), document.getElementById('regEmailError'), document.getElementById('regPhoneError'), document.getElementById('regDobError'), document.getElementById('regAddressError'), document.getElementById('regPassError'), document.getElementById('regPassConfirmError'), document.getElementById('regTermsError')].forEach(el=>{ if(el) el.textContent=''; });
    [document.getElementById('resetEmailError')].forEach(el=>{ if(el) el.textContent=''; });
    if(loginStatus) loginStatus.innerHTML=''; if(regStatus) regStatus.innerHTML=''; if(resetStatus) resetStatus.innerHTML='';
  }

  function renderNav(){
    if(!navAuth) return;
    const stored = JSON.parse(localStorage.getItem('iprime_user') || 'null');
    if(stored && stored.loggedIn){
      const role = stored.role || 'patient';
      const dash = role === 'admin' ? '/iPrime-Vision/admin/dashboard.php' : (role==='staff' ? '/iPrime-Vision/staff/dashboard.php' : '/iPrime-Vision/patient/dashboard.php');
      navAuth.innerHTML = `<a href="${dash}" class="nav-link">Dashboard</a><a href="#" class="nav-link" id="navLogout">Logout</a>`;
      const logout = document.getElementById('navLogout'); if(logout) logout.addEventListener('click', doLogout);
    } else {
      navAuth.innerHTML = `<a href="#" class="nav-link" id="navLoginBtn">Sign In</a>`;
      const login = document.getElementById('navLoginBtn'); if(login) login.addEventListener('click',(e)=>{ e.preventDefault(); openLogin(); });
    }
  }

  function doLogout(e){ if(e) e.preventDefault(); localStorage.removeItem('iprime_isLoggedIn'); localStorage.removeItem('iprime_user'); renderNav(); const hdr=document.querySelector('.header-inner'); if(hdr){ const m=document.createElement('div'); m.className='form-status show success'; m.style.marginLeft='12px'; m.innerHTML='<strong>You have been signed out successfully.</strong>'; hdr.appendChild(m); setTimeout(()=>m.remove(),3000); } closeLogin(); }

  // Switch panels
  function showPanel(name){
    panelSignIn.hidden = name !== 'signin';
    panelRegister.hidden = name !== 'register';
    panelReset.hidden = name !== 'reset';
    clearAllErrors();
  }

  // Password toggles
  document.querySelectorAll('.pwd-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      if(!target) return;
      const is = target.type === 'password';
      target.type = is ? 'text' : 'password';
      btn.textContent = is ? 'Hide' : 'Show';
    });
  });

  // Hook up nav/login open
  if(navLoginBtn) navLoginBtn.addEventListener('click',(e)=>{ e.preventDefault(); openLogin(); showPanel('signin'); });
  if(loginClose) loginClose.addEventListener('click', closeLogin);

  // panel links
  if(switchToRegister) switchToRegister.addEventListener('click', (e)=>{ e.preventDefault(); showPanel('register'); });
  if(switchToSignIn) switchToSignIn.addEventListener('click', (e)=>{ e.preventDefault(); showPanel('signin'); });
  if(switchToReset) switchToReset.addEventListener('click', (e)=>{ e.preventDefault(); showPanel('reset'); });
  if(resetToSignIn) resetToSignIn.addEventListener('click', (e)=>{ e.preventDefault(); showPanel('signin'); });

  // Login submit (front-end and localStorage demo)
  if(loginForm) loginForm.addEventListener('submit', async (e)=>{
    e.preventDefault(); clearAllErrors(); let ok=true; const u = loginUser.value.trim(); const p = loginPass.value.trim();
    if(!u){ loginUserError.textContent='Please enter your email.'; ok=false; }
    else if(!isValidEmail(u)){ loginUserError.textContent='Please enter a valid email address.'; ok=false; }
    if(!p){ loginPassError.textContent='Please enter your password.'; ok=false; }
    if(!ok) return;

    // Try server login first (if available)
    try{
      const fd = new FormData(); fd.append('email', u); fd.append('password', p);
      const res = await fetch('/iPrime-Vision/auth/login.php', { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } });
      const json = await res.json();
      if(json.success){
        // server will set session; but for front-end demo set localStorage flag
        localStorage.setItem('iprime_isLoggedIn','true');
        localStorage.setItem('iprime_user', JSON.stringify({ loggedIn:true, email:u, full_name: json.data && json.data.full_name ? json.data.full_name : u, role: json.data && json.data.role ? json.data.role : 'patient' }));
        loginStatus.className='form-status show success'; loginStatus.innerHTML=`<strong>Welcome back, ${u}!</strong>`;
        renderNav(); setTimeout(()=>closeLogin(),900); return;
      } else {
        // If server said auth failed, fall back to local demo check
        // continue below
      }
    } catch(err){ /* network or server error, fallback to demo */ }

    // localStorage demo users
    const users = JSON.parse(localStorage.getItem('iprime_demo_users') || '[]');
    const hash = await sha256(p);
    const user = users.find(x=>x.email === u && x.password_hash === hash);
    if(user){
      localStorage.setItem('iprime_isLoggedIn','true');
      localStorage.setItem('iprime_user', JSON.stringify({ loggedIn:true, email:u, full_name: user.full_name, role: 'patient' }));
      loginStatus.className='form-status show success'; loginStatus.innerHTML=`<strong>Welcome back, ${user.full_name}!</strong>`;
      renderNav(); setTimeout(()=>closeLogin(),900);
    } else {
      loginStatus.className='form-status show error'; loginStatus.innerHTML='Invalid email or password. Please try again.';
    }
  });

  // Register submit
  if(registerForm) registerForm.addEventListener('submit', async (e)=>{
    e.preventDefault(); clearAllErrors(); let ok=true;
    const name = regFullName.value.trim(); const email = regEmail.value.trim(); const phone = regPhone.value.trim(); const dob = regDob.value; const addr = regAddress.value.trim(); const pw = regPass.value; const pwc = regPassConfirm.value; const terms = regTerms.checked;
    if(!name){ document.getElementById('regFullNameError').textContent='Please enter your full name.'; ok=false; }
    if(!email || !isValidEmail(email)){ document.getElementById('regEmailError').textContent='Please enter a valid email address.'; ok=false; }
    if(!phone || !isValidPhone(phone)){ document.getElementById('regPhoneError').textContent='Please enter a valid phone number.'; ok=false; }
    if(!dob){ document.getElementById('regDobError').textContent='Please select date of birth.'; ok=false; }
    if(!addr){ document.getElementById('regAddressError').textContent='Please enter your address.'; ok=false; }
    if(!pw || pw.length < 8){ document.getElementById('regPassError').textContent='Password must contain at least 8 characters.'; ok=false; }
    if(pw !== pwc){ document.getElementById('regPassConfirmError').textContent='Passwords do not match.'; ok=false; }
    if(!terms){ document.getElementById('regTermsError').textContent='Please accept the Terms of Service and Privacy Policy.'; ok=false; }
    if(!ok) return;

    // Hash password (client-side demo) and store in localStorage; do not store plaintext
    const pwHash = await sha256(pw);
    const users = JSON.parse(localStorage.getItem('iprime_demo_users') || '[]');
    if(users.find(u=>u.email === email)){
      regStatus.className='form-status show error'; regStatus.innerHTML='Email already registered.'; return;
    }
    const newUser = { id: Date.now(), full_name: name, email, phone, dob, address: addr, password_hash: pwHash, role: 'patient' };
    users.push(newUser); localStorage.setItem('iprime_demo_users', JSON.stringify(users));

    // Show success and switch to sign in
    regStatus.className='form-status show success'; regStatus.innerHTML=`<strong>Account Created Successfully!</strong><div>Welcome to iPrime Vision, ${name}. Your account has been created successfully.</div>`;
    setTimeout(()=>{ showPanel('signin'); loginUser.value = email; document.getElementById('loginStatus').innerHTML = '<strong>Account created. Please sign in.</strong>'; }, 1000);
  });

  // Reset submit
  if(resetForm) resetForm.addEventListener('submit', (e)=>{
    e.preventDefault(); clearAllErrors(); const email = resetEmail.value.trim();
    if(!email || !isValidEmail(email)){ document.getElementById('resetEmailError').textContent='Please enter a valid email address.'; return; }
    // Demo: do not send email, just show message
    resetStatus.className='form-status show success'; resetStatus.innerHTML='If an account exists with this email, password reset instructions would be sent.';
    setTimeout(()=>{ showPanel('signin'); }, 1600);
  });

  // update password strength live
  const regPassStrength = document.getElementById('regPassStrength');
  if(regPass){ regPass.addEventListener('input', ()=>{ if(regPassStrength) regPassStrength.querySelector('span').textContent = passwordStrength(regPass.value); }); }

  renderNav();
}

// Simple SHA-256 helper returning hex string (for demo-only password hashing)
async function sha256(message){ const msgUint8 = new TextEncoder().encode(message); const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8); const hashArray = Array.from(new Uint8Array(hashBuffer)); const hashHex = hashArray.map(b=>b.toString(16).padStart(2,'0')).join(''); return hashHex; }

/* ---------------------------------------------------------------------
   1. Hamburger menu (mobile navigation)
   --------------------------------------------------------------------- */
function initHamburgerMenu() {
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const mainNav = document.getElementById('mainNav');
  const navLinks = document.querySelectorAll('.nav-link');

  function closeMenu() {
    mainNav.classList.remove('open');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    hamburgerBtn.setAttribute('aria-label', 'Open navigation menu');
  }

  function toggleMenu() {
    const isOpen = mainNav.classList.toggle('open');
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    hamburgerBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  }

  hamburgerBtn.addEventListener('click', toggleMenu);

  // Close the mobile menu once a link is chosen (user control & freedom)
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (mainNav.classList.contains('open')) closeMenu();
    });
  });

  // Close menu with Escape key for keyboard users
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mainNav.classList.contains('open')) {
      closeMenu();
      hamburgerBtn.focus();
    }
  });
}

/* ---------------------------------------------------------------------
   2. Highlight the active nav link based on scroll position
   (Visibility of system status)
   --------------------------------------------------------------------- */
function initActiveNavOnScroll() {
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active', isMatch);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------------------------------------------------------------------
   3. Eyewear "View Details" modal
   --------------------------------------------------------------------- */
const EYEWEAR_DETAILS = {
  classic: {
    title: 'Classic Frames',
    image: 'images/frame-classic.svg',
    alt: 'Illustration of classic round eyeglass frames',
    description: 'Timeless round and oval shapes that suit a wide range of face shapes. A dependable choice for patients who prefer a traditional, professional look.'
  },
  modern: {
    title: 'Modern Frames',
    image: 'images/frame-modern.svg',
    alt: 'Illustration of modern angular eyeglass frames',
    description: 'Bold, angular silhouettes designed for patients who want their eyewear to stand out while remaining comfortable for daily wear.'
  },
  lightweight: {
    title: 'Lightweight Frames',
    image: 'images/frame-lightweight.svg',
    alt: 'Illustration of lightweight rimless eyeglass frames',
    description: 'Minimal, rimless construction built to feel almost weightless — a good fit for patients who wear their glasses for long hours.'
  },
  everyday: {
    title: 'Everyday Eyewear',
    image: 'images/frame-everyday.svg',
    alt: 'Illustration of everyday rectangular eyeglass frames',
    description: 'Practical, versatile rectangular frames suited for school, work, and daily activities. Durable and easy to pair with any outfit.'
  }
};

function initEyewearDetails() {
  const overlay = document.getElementById('modalOverlay');
  const closeBtn = document.getElementById('modalCloseBtn');
  const modalImage = document.getElementById('modalImage');
  const modalTitle = document.getElementById('modalTitle');
  const modalDescription = document.getElementById('modalDescription');
  const detailButtons = document.querySelectorAll('.eyewear-details-btn');

  let lastFocusedElement = null;

  function openModal(key) {
    const data = EYEWEAR_DETAILS[key];
    if (!data) return;

    modalImage.src = data.image;
    modalImage.alt = data.alt;
    modalTitle.textContent = data.title;
    modalDescription.textContent = data.description;

    lastFocusedElement = document.activeElement;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocusedElement) lastFocusedElement.focus();
  }

  detailButtons.forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.eyewear));
  });

  closeBtn.addEventListener('click', closeModal);

  // Close when clicking the dark overlay outside the modal box
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  // Close with Escape key (user control & freedom)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });
}

/* ---------------------------------------------------------------------
   4. "Learn More" on service cards — jumps to the appointment form and
   pre-selects the matching service (match between system & real world)
   --------------------------------------------------------------------- */
function initServiceLearnMore() {
  const learnMoreButtons = document.querySelectorAll('.service-learn-more');
  const serviceSelect = document.getElementById('service');

  learnMoreButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const serviceName = btn.closest('.service-card').querySelector('h3').textContent.trim();

      const matchingOption = Array.from(serviceSelect.options).find(
        (opt) => opt.value === serviceName
      );
      if (matchingOption) {
        serviceSelect.value = serviceName;
      }

      document.getElementById('appointment').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* ---------------------------------------------------------------------
   5. Appointment form validation + submission
   --------------------------------------------------------------------- */
function setMinDateToday() {
  const dateInput = document.getElementById('prefDate');
  if (!dateInput) return;
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);
}

function initAppointmentForm() {
  const form = document.getElementById('appointmentForm');
  const statusBox = document.getElementById('formStatus');

  const fields = {
    fullName: { el: document.getElementById('fullName'), label: 'Full Name' },
    email: { el: document.getElementById('email'), label: 'Email Address' },
    phone: { el: document.getElementById('phone'), label: 'Phone Number' },
    service: { el: document.getElementById('service'), label: 'Service' },
    prefDate: { el: document.getElementById('prefDate'), label: 'Preferred Date' },
    prefTime: { el: document.getElementById('prefTime'), label: 'Preferred Time' }
  };

  function showFieldError(key, message) {
    const { el } = fields[key];
    el.classList.add('invalid');
    const errorEl = document.getElementById(`error-${key}`);
    if (errorEl) errorEl.textContent = message;
  }

  function clearFieldError(key) {
    const { el } = fields[key];
    el.classList.remove('invalid');
    const errorEl = document.getElementById(`error-${key}`);
    if (errorEl) errorEl.textContent = '';
  }

  function isValidEmail(value) {
    // Simple, readable pattern — good enough for front-end validation demo
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isValidPhone(value) {
    // Accepts digits, spaces, dashes, parentheses, optional leading +
    return /^[\d\s\-()+]{7,}$/.test(value);
  }

  function validateForm() {
    let isValid = true;

    Object.keys(fields).forEach((key) => clearFieldError(key));

    if (fields.fullName.el.value.trim().length < 2) {
      showFieldError('fullName', 'Please enter your full name.');
      isValid = false;
    }

    if (!fields.email.el.value.trim()) {
      showFieldError('email', 'Email address is required.');
      isValid = false;
    } else if (!isValidEmail(fields.email.el.value.trim())) {
      showFieldError('email', 'Please enter a valid email address.');
      isValid = false;
    }

    if (!fields.phone.el.value.trim()) {
      showFieldError('phone', 'Phone number is required.');
      isValid = false;
    } else if (!isValidPhone(fields.phone.el.value.trim())) {
      showFieldError('phone', 'Please enter a valid phone number.');
      isValid = false;
    }

    if (!fields.service.el.value) {
      showFieldError('service', 'Please select a service.');
      isValid = false;
    }

    if (!fields.prefDate.el.value) {
      showFieldError('prefDate', 'Please choose a preferred date.');
      isValid = false;
    }

    if (!fields.prefTime.el.value) {
      showFieldError('prefTime', 'Please choose a preferred time.');
      isValid = false;
    }

    return isValid;
  }

  function showStatus(type, title, message) {
    statusBox.className = `form-status show ${type}`;
    statusBox.innerHTML = `<strong>${title}</strong>${message}`;
    statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault(); // 1. Prevent the page from refreshing

    const isValid = validateForm(); // 2. Validate the information

    if (!isValid) {
      showStatus(
        'error',
        'Some information is missing or incorrect.',
        ' Please check the highlighted fields above and try again.'
      );
      return;
    }

    const patientName = fields.fullName.el.value.trim();

    // 3 & 4. Display a clear success message that includes the patient's name.
    // NOTE: This is a front-end-only demo. No data is sent to a server or database.
    showStatus(
      'success',
      'Appointment Request Submitted!',
      ` Thank you, ${patientName}. Your appointment request has been received. Our clinic team will contact you for confirmation.`
    );

    form.reset(); // 5. Clear the form after successful submission
    Object.keys(fields).forEach((key) => clearFieldError(key));
    setMinDateToday();
  });

  // Clear a field's error the moment the user starts fixing it
  Object.keys(fields).forEach((key) => {
    fields[key].el.addEventListener('input', () => clearFieldError(key));
    fields[key].el.addEventListener('change', () => clearFieldError(key));
  });
}
