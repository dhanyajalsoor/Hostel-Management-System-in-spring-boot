/* Hostel Management dashboard - vanilla JS + Fetch API */
// Works when opened at http://localhost:8080/ (same server) AND when opened from
// a file or another port (Live Server etc.) - it then calls the backend on 8080.
const API_BASE = (typeof window !== 'undefined' && typeof window.HOSTEL_API_BASE === 'string')
  ? window.HOSTEL_API_BASE
  : ((typeof location !== 'undefined' && location.protocol.startsWith('http') && location.port === '8080')
      ? '' : 'http://localhost:8080');
const API = API_BASE + '/api/v1/hostel-students';

/* ---------- pure helpers (also unit-tested in Node) ---------- */
function toNumber(v) {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
}
function calcPending(total, paid) {
  return Math.round((toNumber(total) - toNumber(paid)) * 100) / 100;
}
function formatINR(v) {
  return '₹' + toNumber(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function validateStudent(s) {
  if (!s.studentName.trim()) return 'Student name is required';
  if (!/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(s.studentName.trim()))
    return 'Student name must contain English letters only, with single spaces between names';
  if (!s.roomNumber.trim()) return 'Please select a room number';
  if (!s.admissionDate) return 'Admission date is required';
  if (s.totalFeesRaw === '' || toNumber(s.totalFeesRaw) < 0) return 'Enter valid total fees';
  if (s.feesPaidRaw === '' || toNumber(s.feesPaidRaw) < 0) return 'Enter valid fees paid';
  if (toNumber(s.feesPaidRaw) > toNumber(s.totalFeesRaw)) return 'Fees paid cannot be greater than total fees';
  return null;
}
function buildPayload(s) {
  return {
    studentName: s.studentName.trim(),
    roomNumber: s.roomNumber.trim(),
    admissionDate: s.admissionDate,
    totalFees: toNumber(s.totalFeesRaw),
    feesPaid: toNumber(s.feesPaidRaw)
  };
}
function escapeHtml(t) {
  return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- UI ---------- */
if (typeof document !== 'undefined' && document.getElementById('studentForm')) {
  const $ = id => document.getElementById(id);
  let cache = [];

  function showAlert(msg, type) {
    $('alertBox').innerHTML =
      '<div class="alert alert-' + type + ' alert-dismissible fade show" role="alert">' + escapeHtml(msg) +
      '<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>';
    clearTimeout(showAlert.t);
    showAlert.t = setTimeout(() => { $('alertBox').innerHTML = ''; }, 5000);
  }

  async function request(url, options) {
    let res;
    try {
      res = await fetch(url, options);
    } catch (e) {
      throw new Error('Cannot reach the backend at ' + (API_BASE || location.origin) +
        '. Start the Spring Boot app (and MySQL) first.');
    }
    let data = null;
    const text = await res.text();
    if (text) { try { data = JSON.parse(text); } catch (e) { data = null; } }
    if (!res.ok) {
      throw new Error((data && data.message) || ('Request failed (' + res.status + ')'));
    }
    return data;
  }

  function readForm() {
    return {
      studentName: $('studentName').value,
      roomNumber: $('roomNumber').value,
      admissionDate: $('admissionDate').value,
      totalFeesRaw: $('totalFeesInput').value,
      feesPaidRaw: $('feesPaidInput').value
    };
  }

  function updateCalc() {
    $('calcPending').textContent = formatINR(calcPending($('totalFeesInput').value, $('feesPaidInput').value));
  }

  function resetForm() {
    $('studentForm').reset();
    $('studentId').value = '';
    $('formTitle').textContent = 'Student Registration';
    $('addBtnText').textContent = 'Add Student';
    updateCalc();
  }

  async function loadSummary() {
    const s = await request(API + '/summary');
    $('totalStudents').textContent = s.totalStudents;
    $('totalFees').textContent = formatINR(s.totalHostelFees);
    $('feesCollected').textContent = formatINR(s.feesCollected);
    $('pendingFees').textContent = formatINR(s.pendingFees);
  }

  function renderTable(list) {
    const body = $('studentTableBody');
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="8" class="text-center text-secondary">No students found</td></tr>';
      return;
    }
    body.innerHTML = list.map(s =>
      '<tr>' +
      '<td>' + s.id + '</td>' +
      '<td>' + escapeHtml(s.studentName) + '</td>' +
      '<td>' + escapeHtml(s.roomNumber) + '</td>' +
      '<td>' + escapeHtml(s.admissionDate) + '</td>' +
      '<td class="text-end">' + formatINR(s.totalFees) + '</td>' +
      '<td class="text-end">' + formatINR(s.feesPaid) + '</td>' +
      '<td class="text-end ' + (s.pendingFees > 0 ? 'text-danger' : 'text-success') + '">' + formatINR(s.pendingFees) + '</td>' +
      '<td class="text-end">' +
        '<button type="button" class="btn btn-sm btn-outline-primary me-1" data-action="edit" data-id="' + s.id + '"><i class="bi bi-pencil"></i></button>' +
        '<button type="button" class="btn btn-sm btn-outline-danger" data-action="delete" data-id="' + s.id + '"><i class="bi bi-trash"></i></button>' +
      '</td></tr>').join('');
  }

  async function loadStudents(query) {
    const url = query ? API + '/search?name=' + encodeURIComponent(query) : API;
    cache = await request(url);
    renderTable(cache);
  }

  async function refreshAll() {
    try {
      await Promise.all([loadSummary(), loadStudents($('searchInput').value.trim())]);
    } catch (e) {
      showAlert(e.message, 'danger');
      $('studentTableBody').innerHTML = '<tr><td colspan="8" class="text-center text-danger">Could not load data</td></tr>';
    }
  }

  async function onSubmit(ev) {
    ev.preventDefault();
    const form = readForm();
    const err = validateStudent(form);
    if (err) { showAlert(err, 'warning'); return; }

    const id = $('studentId').value;
    const btn = $('addBtn');
    btn.disabled = true;
    try {
      await request(id ? API + '/' + id : API, {
        method: id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload(form))
      });
      showAlert(id ? 'Student updated successfully' : 'Student added successfully', 'success');
      resetForm();
      await refreshAll();
    } catch (e) {
      showAlert(e.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  function startEdit(id) {
    const s = cache.find(x => String(x.id) === String(id));
    if (!s) return;
    $('studentId').value = s.id;
    $('studentName').value = s.studentName;
    // Keep older room values editable even if they are not in the current dropdown list.
    if (![...$('roomNumber').options].some(option => option.value === String(s.roomNumber))) {
      const oldRoom = document.createElement('option');
      oldRoom.value = s.roomNumber;
      oldRoom.textContent = s.roomNumber + ' (existing)';
      $('roomNumber').appendChild(oldRoom);
    }
    $('roomNumber').value = s.roomNumber;
    $('admissionDate').value = s.admissionDate;
    $('totalFeesInput').value = s.totalFees;
    $('feesPaidInput').value = s.feesPaid;
    $('formTitle').textContent = 'Edit Student';
    $('addBtnText').textContent = 'Update Student';
    updateCalc();
    window.scrollTo({ top: $('studentForm').offsetTop - 80, behavior: 'smooth' });
  }

  let pendingDeleteId = null;

  function openDeleteModal(id) {
    const s = cache.find(x => String(x.id) === String(id));
    if (!s) return;
    pendingDeleteId = s.id;
    $('delId').textContent = s.id;
    $('delName').textContent = s.studentName;
    $('delRoom').textContent = s.roomNumber;
    $('delDate').textContent = s.admissionDate;
    $('delTotal').textContent = formatINR(s.totalFees);
    $('delPaid').textContent = formatINR(s.feesPaid);
    $('delPending').textContent = formatINR(s.pendingFees);
    const modal = $('deleteModal');
    modal.style.display = 'block';
    modal.classList.add('show');
    document.body.classList.add('modal-open');
    if (!$('deleteBackdrop')) {
      const bd = document.createElement('div');
      bd.id = 'deleteBackdrop';
      bd.className = 'modal-backdrop show';
      document.body.appendChild(bd);
    }
  }

  function closeDeleteModal() {
    pendingDeleteId = null;
    const modal = $('deleteModal');
    modal.classList.remove('show');
    modal.style.display = 'none';
    document.body.classList.remove('modal-open');
    const bd = $('deleteBackdrop');
    if (bd) bd.remove();
  }

  async function confirmDelete() {
    const id = pendingDeleteId;
    if (id === null) return;
    const btn = $('deleteConfirmBtn');
    btn.disabled = true;
    try {
      await request(API + '/' + id, { method: 'DELETE' });
      closeDeleteModal();
      showAlert('Student deleted successfully', 'success');
      await refreshAll();
    } catch (e) {
      closeDeleteModal();
      showAlert(e.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  // Block numbers and special characters immediately (not only on form submit).
  const nameInput = $('studentName');
  nameInput.addEventListener('keydown', event => {
    const allowedControlKeys = [
      'Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight',
      'Home', 'End'
    ];
    if (event.ctrlKey || event.metaKey || allowedControlKeys.includes(event.key)) return;
    if (event.key === ' ') {
      // A single space is allowed only between name parts.
      const pos = nameInput.selectionStart;
      if (pos === 0 || nameInput.value[pos - 1] === ' ') {
        event.preventDefault();
      }
      return;
    }
    if (!/^[A-Za-z]$/.test(event.key)) event.preventDefault();
  });
  // Also sanitize paste, drag/drop and mobile keyboard input.
  nameInput.addEventListener('input', () => {
    const start = nameInput.selectionStart;
    const original = nameInput.value;
    let cleaned = original.replace(/[^A-Za-z ]/g, '').replace(/ {2,}/g, ' ');
    cleaned = cleaned.replace(/^ +/, '');
    if (cleaned !== original) {
      nameInput.value = cleaned;
      const nextPosition = Math.min(cleaned.length, Math.max(0, start - (original.length - cleaned.length)));
      nameInput.setSelectionRange(nextPosition, nextPosition);
    }
    nameInput.setCustomValidity(
      cleaned && !/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(cleaned)
        ? 'Use letters only, with spaces only between names.' : ''
    );
  });

  $('studentForm').addEventListener('submit', onSubmit);
  $('resetBtn').addEventListener('click', resetForm);
  $('refreshBtn').addEventListener('click', refreshAll);
  $('totalFeesInput').addEventListener('input', updateCalc);
  $('feesPaidInput').addEventListener('input', updateCalc);
  $('searchBtn').addEventListener('click', refreshAll);
  $('clearSearchBtn').addEventListener('click', () => { $('searchInput').value = ''; refreshAll(); });
  $('searchInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); refreshAll(); } });
  $('studentTableBody').addEventListener('click', ev => {
    const b = ev.target.closest('button[data-action]');
    if (!b) return;
    if (b.dataset.action === 'edit') startEdit(b.dataset.id);
    if (b.dataset.action === 'delete') openDeleteModal(b.dataset.id);
  });

  $('deleteConfirmBtn').addEventListener('click', confirmDelete);
  $('deleteCancelBtn').addEventListener('click', closeDeleteModal);
  $('deleteCloseX').addEventListener('click', closeDeleteModal);
  $('deleteModal').addEventListener('click', ev => { if (ev.target === $('deleteModal')) closeDeleteModal(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closeDeleteModal(); });
  $('alertBox').addEventListener('click', ev => {
    if (ev.target.closest('.btn-close')) $('alertBox').innerHTML = '';
  });

  updateCalc();
  refreshAll();
}

if (typeof module !== 'undefined') {
  module.exports = { toNumber, calcPending, formatINR, validateStudent, buildPayload };
}
