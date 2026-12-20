/**
 * SmartResume — Frontend Interaction Layer
 * Handles navigation, upload drop-zone & validation, animated SVG score rings,
 * progress bars, history search, role comparison, and accessible delete dialog.
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('sr-nav-toggle');
  const navCollapse = document.getElementById('sr-nav-collapse');
  if (navToggle && navCollapse) {
    navToggle.addEventListener('click', () => {
      const isOpen = navCollapse.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  /* ------------------------------------------------------------------------
     2. Dismissible Flash Alerts
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-dismiss-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const alertEl = btn.closest('[data-dismissible]');
      if (alertEl) alertEl.remove();
    });
  });

  /* ------------------------------------------------------------------------
     3. Resume Upload Workspace (Drag & Drop, Validation, Preview)
     ------------------------------------------------------------------------ */
  const input = document.getElementById('resume-input');
  const zone = document.getElementById('drop-zone');
  const promptBlock = document.getElementById('upload-prompt');
  const previewBlock = document.getElementById('upload-preview');
  const previewName = document.getElementById('preview-file-name');
  const previewMeta = document.getElementById('preview-file-meta');
  const removeBtn = document.getElementById('remove-file-btn');
  const browseBtn = document.getElementById('browse-files-btn');
  const validationMsg = document.getElementById('upload-validation-msg');
  const form = document.getElementById('upload-form');
  const analyzeBtn = document.getElementById('btn-analyze');
  const analyzingPanel = document.getElementById('analyzing-status');

  const ALLOWED_EXT = ['pdf', 'txt'];
  const MAX_SIZE_BYTES = 16 * 1024 * 1024;

  const setValidationError = (msg) => {
    if (!validationMsg) return;
    if (!msg) {
      validationMsg.classList.add('d-none');
      validationMsg.textContent = '';
      return;
    }
    validationMsg.textContent = msg;
    validationMsg.classList.remove('d-none');
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const clearSelectedFile = () => {
    if (input) input.value = '';
    if (zone) zone.classList.remove('has-file');
    if (promptBlock) promptBlock.classList.remove('d-none');
    if (previewBlock) previewBlock.classList.add('d-none');
    if (analyzeBtn) analyzeBtn.disabled = true;
    setValidationError('');
  };

  const renderSelectedFile = (file) => {
    if (!file) {
      clearSelectedFile();
      return;
    }

    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      clearSelectedFile();
      setValidationError('Unsupported file format. Please select a .PDF or .TXT resume document.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      clearSelectedFile();
      setValidationError('File exceeds the 16 MB limit. Please upload a smaller document.');
      return;
    }

    setValidationError('');
    if (zone) zone.classList.add('has-file');
    if (promptBlock) promptBlock.classList.add('d-none');
    if (previewBlock) previewBlock.classList.remove('d-none');
    if (previewName) previewName.textContent = file.name;
    if (previewMeta) previewMeta.textContent = `${ext.toUpperCase()} document · ${formatFileSize(file.size)}`;
    if (analyzeBtn) analyzeBtn.disabled = false;
  };

  if (browseBtn && input) {
    browseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      input.click();
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      clearSelectedFile();
    });
  }

  if (input) {
    input.addEventListener('change', () => {
      renderSelectedFile(input.files && input.files[0] ? input.files[0] : null);
    });
  }

  if (zone && input) {
    zone.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      input.click();
    });

    zone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        input.click();
      }
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        zone.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach((evt) => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        zone.classList.remove('dragover');
      });
    });

    zone.addEventListener('drop', (e) => {
      const files = e.dataTransfer ? e.dataTransfer.files : null;
      if (!files || !files.length) return;
      try {
        input.files = files;
      } catch {
        // Ignore browsers that block programmatic FileList assignment
      }
      renderSelectedFile(files[0]);
    });
  }

  if (form && analyzeBtn && input) {
    form.addEventListener('submit', (e) => {
      if (!input.files || !input.files.length) {
        e.preventDefault();
        setValidationError('Please select a resume file before starting analysis.');
        return;
      }
      analyzeBtn.disabled = true;
      analyzeBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Analyzing resume...';
      if (analyzingPanel) analyzingPanel.classList.remove('d-none');
    });
  }

  /* ------------------------------------------------------------------------
     4. Animated SVG Score Rings
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-score-circle]').forEach((circle) => {
    const score = Math.max(0, Math.min(100, Number(circle.dataset.score || 0)));
    const radius = Number(circle.getAttribute('r') || 62);
    const circumference = 2 * Math.PI * radius;
    circle.style.strokeDasharray = `${circumference}`;
    circle.style.strokeDashoffset = `${circumference}`;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const offset = circumference - (score / 100) * circumference;
        circle.style.strokeDashoffset = `${offset}`;
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Animated Horizontal Progress Bars
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-bar-width]').forEach((bar) => {
    const target = Math.max(0, Math.min(100, Number(bar.dataset.barWidth || 0)));
    bar.style.width = '0%';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bar.style.width = `${target}%`;
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Skill Gap — Role Comparison Form
     ------------------------------------------------------------------------ */
  const compareForm = document.getElementById('role-compare-form');
  const compareSelect = document.getElementById('role-compare-select');
  if (compareForm && compareSelect) {
    compareForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (compareSelect.value) {
        window.location.href = compareSelect.value;
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Scan History — Live Search Filter
     ------------------------------------------------------------------------ */
  const historySearch = document.getElementById('history-search');
  const historyRows = document.querySelectorAll('[data-history-row]');
  const historyEmptyFilter = document.getElementById('history-no-results');
  if (historySearch && historyRows.length) {
    historySearch.addEventListener('input', () => {
      const q = historySearch.value.trim().toLowerCase();
      let visibleCount = 0;
      historyRows.forEach((row) => {
        const haystack = (row.dataset.searchText || '').toLowerCase();
        const match = !q || haystack.includes(q);
        row.classList.toggle('d-none', !match);
        if (match) visibleCount += 1;
      });
      if (historyEmptyFilter) {
        historyEmptyFilter.classList.toggle('d-none', visibleCount > 0);
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Accessible Delete Confirmation Modal (<dialog>)
     ------------------------------------------------------------------------ */
  const dialog = document.getElementById('sr-confirm-dialog');
  const dialogConfirm = document.getElementById('sr-dialog-confirm');
  const dialogCancel = document.getElementById('sr-dialog-cancel');
  let pendingDeleteForm = null;

  document.querySelectorAll('[data-confirm-delete]').forEach((formEl) => {
    formEl.addEventListener('submit', (e) => {
      if (dialog && typeof dialog.showModal === 'function') {
        e.preventDefault();
        pendingDeleteForm = formEl;
        dialog.showModal();
      } else if (!confirm('Delete this resume scan from history?')) {
        e.preventDefault();
      }
    });
  });

  if (dialogCancel && dialog) {
    dialogCancel.addEventListener('click', () => {
      pendingDeleteForm = null;
      dialog.close();
    });
  }

  if (dialogConfirm && dialog) {
    dialogConfirm.addEventListener('click', () => {
      const formToSubmit = pendingDeleteForm;
      pendingDeleteForm = null;
      dialog.close();
      if (formToSubmit) formToSubmit.submit();
    });
  }
});
