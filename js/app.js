/**
 * JTBF Website Interactive Scripts
 * Handles font size switching, modal dialogs, category filtering, message composer,
 * and seamless navigation between Public Homepage, Member Forum, Help Guide, and Bylaws.
 * Specially designed for smooth, calm, senior-friendly UX (Japanese elderly audience).
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. FONT SIZE SWITCHER (標準 / 大 / 特大) - Works across all pages
  const htmlEl = document.documentElement;
  const btnStandard = document.getElementById('btn-size-standard');
  const btnLarge = document.getElementById('btn-size-large');
  const btnXlarge = document.getElementById('btn-size-xlarge');

  const sizeButtons = [
    { btn: btnStandard, sizeClass: 'text-size-standard' },
    { btn: btnLarge, sizeClass: 'text-size-large' },
    { btn: btnXlarge, sizeClass: 'text-size-xlarge' }
  ];

  function setActiveFontSize(chosenClass) {
    htmlEl.classList.remove('text-size-standard', 'text-size-large', 'text-size-xlarge');
    htmlEl.classList.add(chosenClass);

    sizeButtons.forEach(({ btn, sizeClass }) => {
      if (!btn) return;
      if (sizeClass === chosenClass) {
        btn.className = 'font-bold text-[13px] sm:text-[14px] h-[34px] sm:h-[38px] px-3 rounded bg-white text-jtbf-navy border-2 border-white transition-all shadow-sm';
      } else {
        btn.className = 'font-bold text-[13px] sm:text-[14px] h-[34px] sm:h-[38px] px-3 rounded text-white border-2 border-white hover:bg-white/15 transition-all';
      }
    });

    localStorage.setItem('jtbf-font-size', chosenClass);
  }

  sizeButtons.forEach(({ btn, sizeClass }) => {
    btn?.addEventListener('click', () => setActiveFontSize(sizeClass));
  });

  const savedFontSize = localStorage.getItem('jtbf-font-size') || 'text-size-standard';
  setActiveFontSize(savedFontSize);

  // 2. MODAL HELPER FUNCTIONS (Smooth, calm animations)
  function openModal(modal, box) {
    if (!modal) return;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (box) {
      requestAnimationFrame(() => {
        box.classList.remove('scale-95', 'opacity-0');
        box.classList.add('scale-100', 'opacity-100');
      });
    }
  }

  function closeModal(modal, box) {
    if (!modal) return;
    if (box) {
      box.classList.remove('scale-100', 'opacity-100');
      box.classList.add('scale-95', 'opacity-0');
    }
    setTimeout(() => {
      modal.classList.add('hidden');
      document.body.style.overflow = '';
    }, 200);
  }

  // 3. PUBLIC HOMEPAGE SPECIFIC (index.html)
  // Mobile Navigation Drawer
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  mobileMenuBtn?.addEventListener('click', () => {
    mobileMenu?.classList.toggle('hidden');
  });

  // Login Modal on Public Homepage
  const loginModal = document.getElementById('login-modal');
  const loginModalBox = document.getElementById('login-modal-box');
  const openLoginBtns = [
    document.getElementById('open-login-btn-header'),
    document.getElementById('open-login-btn-hero'),
    document.getElementById('open-login-btn-mobile')
  ];
  const closeLoginBtn = document.getElementById('close-login-btn');
  const loginForm = document.getElementById('login-form');

  openLoginBtns.forEach(btn => {
    btn?.addEventListener('click', () => openModal(loginModal, loginModalBox));
  });

  closeLoginBtn?.addEventListener('click', () => closeModal(loginModal, loginModalBox));

  loginModal?.addEventListener('click', (e) => {
    if (e.target === loginModal) closeModal(loginModal, loginModalBox);
  });

  let currentLoginTab = 'member';

  window.switchLoginTab = function(type) {
    currentLoginTab = type;
    const tabMember = document.getElementById('tab-member');
    const tabAdmin = document.getElementById('tab-admin');
    const hintTitle = document.getElementById('hint-title');
    const hintDesc = document.getElementById('hint-desc');
    const emailInput = document.getElementById('login-email');
    const passInput = document.getElementById('login-password');
    const idLabel = document.getElementById('login-id-label');
    const btnText = document.getElementById('login-btn-text');

    if (type === 'admin') {
      tabAdmin?.classList.add('bg-white', 'text-jtbf-navy', 'shadow-xs');
      tabAdmin?.classList.remove('text-slate-500');
      tabMember?.classList.remove('bg-white', 'text-jtbf-navy', 'shadow-xs');
      tabMember?.classList.add('text-slate-500');

      if (idLabel) idLabel.textContent = '管理者ID';
      if (emailInput) {
        emailInput.value = 'admin';
        emailInput.placeholder = 'admin';
      }
      if (passInput) {
        passInput.value = 'admin2026';
      }
      if (btnText) btnText.textContent = '管理者としてログイン（事務局管理へ）';
    } else {
      tabMember?.classList.add('bg-white', 'text-jtbf-navy', 'shadow-xs');
      tabMember?.classList.remove('text-slate-500');
      tabAdmin?.classList.remove('bg-white', 'text-jtbf-navy', 'shadow-xs');
      tabAdmin?.classList.add('text-slate-500');

      if (idLabel) idLabel.textContent = '会員ID / メールアドレス';
      if (emailInput) {
        emailInput.value = 'nozawa@jtbf.info';
        emailInput.placeholder = 'example@jtbf.info';
      }
      if (passInput) {
        passInput.value = 'jtbf2026demo';
      }
      if (btnText) btnText.textContent = 'ログイン（会員ページへ）';
    }
  };

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const idVal = document.getElementById('login-email')?.value.trim();
    const passVal = document.getElementById('login-password')?.value.trim();

    if (currentLoginTab === 'admin' || idVal === 'admin') {
      if (idVal === 'admin' && passVal === 'admin2026') {
        sessionStorage.setItem('jtbf-admin-logged-in', 'true');
        sessionStorage.setItem('jtbf-logged-in', 'true');
        sessionStorage.setItem('jtbf-user', '野澤 俊夫');
        window.location.href = '/admin/admin.html';
      } else {
        alert('管理者IDまたはパスワードが正しくありません。\n管理者ID: admin\nパスワード: admin2026');
      }
      return;
    }

    // Member login
    sessionStorage.setItem('jtbf-user', idVal || '野澤 俊夫');
    sessionStorage.setItem('jtbf-logged-in', 'true');
    window.location.href = '/member/member.html';
  });

  // Essay Modal on Public Homepage
  const essayModal = document.getElementById('essay-modal');
  const essayModalBox = document.getElementById('essay-modal-box');
  const readEssayBtn = document.getElementById('read-essay-btn');
  const closeEssayBtn = document.getElementById('close-essay-btn');
  const closeEssayBottomBtn = document.getElementById('close-essay-bottom-btn');

  readEssayBtn?.addEventListener('click', () => openModal(essayModal, essayModalBox));
  closeEssayBtn?.addEventListener('click', () => closeModal(essayModal, essayModalBox));
  closeEssayBottomBtn?.addEventListener('click', () => closeModal(essayModal, essayModalBox));
  essayModal?.addEventListener('click', (e) => {
    if (e.target === essayModal) closeModal(essayModal, essayModalBox);
  });

  // Sketch Lightbox Modal on Public Homepage
  const sketchModal = document.getElementById('sketch-modal');
  const sketchModalBox = document.getElementById('sketch-modal-box');
  const openSketchBtn = document.getElementById('open-sketch-modal-btn');
  const closeSketchBtn = document.getElementById('close-sketch-btn');
  const closeSketchBottomBtn = document.getElementById('close-sketch-bottom-btn');

  openSketchBtn?.addEventListener('click', () => openModal(sketchModal, sketchModalBox));
  closeSketchBtn?.addEventListener('click', () => closeModal(sketchModal, sketchModalBox));
  closeSketchBottomBtn?.addEventListener('click', () => closeModal(sketchModal, sketchModalBox));
  sketchModal?.addEventListener('click', (e) => {
    if (e.target === sketchModal) closeModal(sketchModal, sketchModalBox);
  });

  // 4. MEMBER FORUM SPECIFIC (member.html)
  // Logout handling
  const logoutBtns = document.querySelectorAll('#logout-btn');
  logoutBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (confirm('ログアウトしてトップページに戻りますか？')) {
        sessionStorage.removeItem('jtbf-user');
        window.location.href = '/index.html';
      }
    });
  });

  // Category Filtering
  const catButtons = document.querySelectorAll('.cat-filter-btn');
  const postItems = document.querySelectorAll('.post-item');

  catButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const selectedCat = btn.getAttribute('data-category');

      // Update button styling
      catButtons.forEach(b => {
        b.className = 'cat-filter-btn w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-left transition-colors font-medium text-[#262626] hover:bg-slate-100';
      });
      btn.className = 'cat-filter-btn active w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-left transition-colors font-bold bg-[#e8e9f7] text-[#2f3270]';

      // Filter posts
      postItems.forEach(post => {
        const postCat = post.getAttribute('data-category');
        if (selectedCat === 'all' || postCat === selectedCat) {
          post.style.display = '';
        } else {
          post.style.display = 'none';
        }
      });
    });
  });

  // Message Composer Modal
  const messageModal = document.getElementById('message-modal');
  const sendMsgBtn = document.getElementById('send-msg-btn');
  const openNewPostBtn = document.getElementById('open-new-post-btn');
  const closeMessageBtn = document.getElementById('close-message-btn');
  const cancelMessageBtn = document.getElementById('cancel-message-btn');
  const messageForm = document.getElementById('message-form');

  [sendMsgBtn, openNewPostBtn].forEach(btn => {
    btn?.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(messageModal);
    });
  });

  closeMessageBtn?.addEventListener('click', () => closeModal(messageModal));
  cancelMessageBtn?.addEventListener('click', () => closeModal(messageModal));
  messageModal?.addEventListener('click', (e) => {
    if (e.target === messageModal) closeModal(messageModal);
  });

  messageForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('msg-title')?.value;
    alert(`「${title}」を正常に送信・投稿しました。全会員に通知メールが送信されます。`);
    closeModal(messageModal);
    messageForm.reset();
  });

  // Post detail navigation
  function navigateToPostDetail(article) {
    if (!article) return;
    const category = article.getAttribute('data-category') || '';
    const title = article.querySelector('h3')?.textContent?.trim() || '';
    const body = article.querySelector('p')?.textContent?.trim() || '';
    const date = article.querySelector('time')?.textContent?.trim() || '';
    const author = article.querySelector('.font-bold.text-\\[\\#444\\]')?.textContent?.trim() || '';
    sessionStorage.setItem('jtbf_selected_post', JSON.stringify({ category, title, body, date, author }));
    window.location.href = '/post/post-detail.html';
  }

  document.querySelectorAll('.view-post-btn, .post-item h3').forEach(el => {
    el.addEventListener('click', (e) => {
      navigateToPostDetail(e.target.closest('article'));
    });
  });

  // 5. MESSAGE COMPOSE PAGE SPECIFIC (message-compose.html)
  const composeForm = document.getElementById('compose-form');
  const inputTitle = document.getElementById('input-title');
  const titleCounter = document.getElementById('title-counter');
  const inputComment = document.getElementById('input-comment');
  const commentCounter = document.getElementById('comment-counter');
  const inputCategory = document.getElementById('input-category');
  const committeeWrap = document.getElementById('committee-wrap');
  const selectFileBtn = document.getElementById('select-file-btn');
  const fileInput = document.getElementById('file-input');
  const fileRow = document.getElementById('file-row');
  const removeFileBtn = document.getElementById('remove-file-btn');

  // Title character counter
  inputTitle?.addEventListener('input', () => {
    const len = inputTitle.value.length;
    if (titleCounter) titleCounter.textContent = `${len} / 100`;
  });

  // Comment character counter
  inputComment?.addEventListener('input', () => {
    const len = inputComment.value.length;
    if (commentCounter) commentCounter.textContent = `${len} / 4000`;
  });

  // Category toggle for committee wrap
  inputCategory?.addEventListener('change', () => {
    if (committeeWrap) {
      if (inputCategory.value === '委員会報告') {
        committeeWrap.style.display = '';
      } else {
        committeeWrap.style.display = 'none';
      }
    }
  });

  // File attach & remove
  selectFileBtn?.addEventListener('click', () => {
    fileInput?.click();
  });

  fileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file && fileRow) {
      fileRow.style.display = 'flex';
      const nameEl = fileRow.querySelector('.font-medium');
      const sizeEl = fileRow.querySelector('.text-xs');
      if (nameEl) nameEl.textContent = file.name;
      if (sizeEl) sizeEl.textContent = `${(file.size / 1024).toFixed(0)} KB`;
    }
  });

  removeFileBtn?.addEventListener('click', () => {
    if (fileRow) fileRow.style.display = 'none';
    if (fileInput) fileInput.value = '';
  });

  // Form check submission -> Save draft and navigate to Step 2 (message-confirm.html)
  composeForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const draftData = {
      name: document.getElementById('input-name')?.value || '野澤 俊夫',
      email: document.getElementById('input-email')?.value || 'nozawa@jtbf.info',
      category: inputCategory?.value || '委員会報告',
      committee: document.getElementById('input-committee')?.value || 'バンコク支部',
      title: inputTitle?.value || '10月度運営委員会のご案内',
      comment: inputComment?.value || '',
      filename: fileRow && fileRow.style.display !== 'none' ? fileRow.querySelector('.font-medium')?.textContent?.trim() : '',
      filesize: fileRow && fileRow.style.display !== 'none' ? fileRow.querySelector('.text-xs')?.textContent?.trim() : ''
    };
    sessionStorage.setItem('jtbf-msg-draft', JSON.stringify(draftData));
    window.location.href = '/message/message-confirm.html';
  });

  // 6. FLOATING BACK TO TOP BUTTON (All pages)
  const backToTopBtn = document.getElementById('back-to-top');
  function handleScroll() {
    if (window.scrollY > 300) {
      backToTopBtn?.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
      backToTopBtn?.classList.add('opacity-100', 'translate-y-0', 'pointer-events-auto');
    } else {
      backToTopBtn?.classList.remove('opacity-100', 'translate-y-0', 'pointer-events-auto');
      backToTopBtn?.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 6. GLOBAL ESCAPE KEY TO CLOSE ANY ACTIVE MODAL
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      [loginModal, essayModal, sketchModal, messageModal].forEach(modal => {
        if (modal && !modal.classList.contains('hidden')) {
          closeModal(modal);
        }
      });
    }
  });
});
