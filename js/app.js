/* 
   CATALYZER+ (SKPD GROUP) - Shared Application JavaScript
*/

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initTeacherPhotoUploaders();
  initModals();
});

/* Mobile Navigation Toggle */
function initNavigation() {
  const toggleBtn = document.querySelector('.mobile-toggle');
  const drawer = document.querySelector('.mobile-nav-drawer');
  const closeBtn = document.querySelector('.mobile-drawer-close');

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', () => {
      drawer.classList.add('open');
    });
  }

  if (closeBtn && drawer) {
    closeBtn.addEventListener('click', () => {
      drawer.classList.remove('open');
    });
  }

  // Highlight Active Link based on pathname
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-links a');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* Teacher Photo Upload Handler for Placeholders */
function initTeacherPhotoUploaders() {
  const frames = document.querySelectorAll('.teacher-photo-frame');

  frames.forEach(frame => {
    const uploadOverlay = frame.querySelector('.photo-upload-overlay');
    const teacherId = frame.dataset.teacherId;

    if (uploadOverlay) {
      // Hidden file input for each frame
      const fileInput = document.createElement('input');
      fileInput.type = 'file';
      fileInput.accept = 'image/*';
      fileInput.style.display = 'none';
      frame.appendChild(fileInput);

      uploadOverlay.addEventListener('click', () => {
        fileInput.click();
      });

      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            // Remove SVG/label placeholder elements if present
            const placeholderSvg = frame.querySelector('.teacher-placeholder-svg');
            const placeholderLabel = frame.querySelector('.teacher-photo-label');
            let img = frame.querySelector('img');

            if (!img) {
              img = document.createElement('img');
              frame.insertBefore(img, uploadOverlay);
            }

            img.src = event.target.result;

            if (placeholderSvg) placeholderSvg.style.display = 'none';
            if (placeholderLabel) placeholderLabel.style.display = 'none';

            showToast(`Photo updated for teacher profile!`);

            // Save to localStorage if teacher ID exists
            if (teacherId) {
              try {
                localStorage.setItem(`teacher_photo_${teacherId}`, event.target.result);
              } catch (err) {
                console.warn('Image size too large for localStorage', err);
              }
            }
          };
          reader.readAsDataURL(file);
        }
      });

      // Check if image is saved in localStorage
      if (teacherId) {
        const savedPhoto = localStorage.getItem(`teacher_photo_${teacherId}`);
        if (savedPhoto) {
          const placeholderSvg = frame.querySelector('.teacher-placeholder-svg');
          const placeholderLabel = frame.querySelector('.teacher-photo-label');
          let img = frame.querySelector('img');

          if (!img) {
            img = document.createElement('img');
            frame.insertBefore(img, uploadOverlay);
          }

          img.src = savedPhoto;
          if (placeholderSvg) placeholderSvg.style.display = 'none';
          if (placeholderLabel) placeholderLabel.style.display = 'none';
        }
      }
    }
  });
}

/* Modal Management */
function initModals() {
  const modalTriggers = document.querySelectorAll('[data-modal-target]');
  const modalCloses = document.querySelectorAll('.modal-close');

  modalTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = trigger.getAttribute('data-modal-target');
      const modal = document.getElementById(targetId);
      if (modal) modal.classList.add('open');
    });
  });

  modalCloses.forEach(closeBtn => {
    closeBtn.addEventListener('click', () => {
      const modal = closeBtn.closest('.modal-backdrop');
      if (modal) modal.classList.remove('open');
    });
  });

  // Light dismiss on backdrop click
  document.querySelectorAll('.modal-backdrop').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('open');
      }
    });
  });
}

/* Toast Notifications */
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
      <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'slideInRight 0.3s reverse forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
