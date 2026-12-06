/* API guide: lists every endpoint with its full URL and a working "Try it" button */
const API_ORIGIN = (typeof window.HOSTEL_API_BASE === 'string')
  ? window.HOSTEL_API_BASE
  : ((location.protocol.startsWith('http') && location.port === '8080') ? location.origin : 'http://localhost:8080');
const BASE_PATH = '/api/v1/hostel-students';
const FULL_BASE = API_ORIGIN + BASE_PATH;

const SAMPLE_BODY = {
  studentName: 'Ravi Kumar',
  roomNumber: '101',
  admissionDate: '2026-06-15',
  totalFees: 80000,
  feesPaid: 60000
};

// param: which input the row needs (null = none); body: sends the request body
const ENDPOINTS = [
  { m: 'POST',   color: 'success',        path: '',            param: null,   body: true,  label: 'Add a student' },
  { m: 'GET',    color: 'primary',        path: '',            param: null,   body: false, label: 'List all students' },
  { m: 'GET',    color: 'primary',        path: '/{id}',       param: 'id',   body: false, label: 'Get one student' },
  { m: 'PUT',    color: 'warning',        path: '/{id}',       param: 'id',   body: true,  label: 'Update a student' },
  { m: 'DELETE', color: 'danger',         path: '/{id}',       param: 'id',   body: false, label: 'Delete a student' },
  { m: 'GET',    color: 'primary',        path: '/search?name={name}', param: 'name', body: false, label: 'Search by name' },
  { m: 'GET',    color: 'primary',        path: '/room/{room}', param: 'room', body: false, label: 'Students in a room' },
  { m: 'GET',    color: 'primary',        path: '/summary',    param: null,   body: false, label: 'Dashboard totals' }
];
const DEFAULTS = { id: '1', name: 'ravi', room: '101' };

function buildUrl(ep, value) {
  const v = encodeURIComponent((value || '').trim());
  return FULL_BASE + ep.path.replace('{id}', v).replace('{name}', v).replace('{room}', v);
}

const $ = id => document.getElementById(id);

function showResponse(status, url, text, ok) {
  const badge = $('respStatus');
  badge.textContent = status;
  badge.className = 'badge ' + (ok ? 'bg-success' : 'bg-danger');
  $('respUrl').textContent = url;
  $('respBody').textContent = text;
}

async function tryIt(ep, value) {
  const url = buildUrl(ep, value);
  const opts = { method: ep.m };
  if (ep.body) {
    const raw = $('bodyInput').value;
    try { JSON.parse(raw); } catch (e) {
      showResponse('Invalid JSON', ep.m + ' ' + url, 'The request body is not valid JSON: ' + e.message, false);
      return;
    }
    opts.headers = { 'Content-Type': 'application/json' };
    opts.body = raw;
  }
  document.querySelectorAll('#endpointRows tr').forEach(r => r.classList.remove('active-row'));
  if (ep.row) ep.row.classList.add('active-row');
  showResponse('Loading...', ep.m + ' ' + url, '', true);
  try {
    const res = await fetch(url, opts);
    const text = await res.text();
    let pretty = text;
    try { pretty = JSON.stringify(JSON.parse(text), null, 2); } catch (e) { /* not JSON */ }
    showResponse(res.status + ' ' + (res.statusText || ''), ep.m + ' ' + url, pretty || '(empty response)', res.ok);
  } catch (e) {
    showResponse('Network error', ep.m + ' ' + url,
      'Cannot reach the backend at ' + API_ORIGIN + '. Start the Spring Boot app (and MySQL) first.', false);
  }
}

function render() {
  $('baseUrl').textContent = FULL_BASE;
  $('bodyInput').value = JSON.stringify(SAMPLE_BODY, null, 2);
  const tbody = $('endpointRows');
  ENDPOINTS.forEach((ep, i) => {
    const tr = document.createElement('tr');
    const input = ep.param
      ? '<input type="text" class="form-control form-control-sm" id="param' + i + '" value="' + DEFAULTS[ep.param] + '" placeholder="' + ep.param + '">'
      : '<span class="text-secondary small">&mdash;</span>';
    tr.innerHTML =
      '<td>' + (i + 1) + '</td>' +
      '<td><span class="badge bg-' + ep.color + (ep.color === 'warning' ? ' text-dark' : '') + '">' + ep.m + '</span></td>' +
      '<td><code class="text-break">' + FULL_BASE + ep.path + '</code></td>' +
      '<td>' + ep.label + '</td>' +
      '<td>' + input + '</td>' +
      '<td class="text-end"><button type="button" class="btn btn-sm btn-primary" id="try' + i + '"><i class="bi bi-play-fill"></i> Try it</button></td>';
    tbody.appendChild(tr);
    ep.row = tr;
    $('try' + i).addEventListener('click', () => tryIt(ep, ep.param ? $('param' + i).value : ''));
  });
}

async function checkBackend() {
  const el = $('backendStatus');
  try {
    const res = await fetch(FULL_BASE + '/summary');
    if (res.ok) {
      el.className = 'badge bg-success';
      el.textContent = 'Backend connected';
    } else {
      el.className = 'badge bg-warning text-dark';
      el.textContent = 'Backend reachable but returned HTTP ' + res.status + ' (check the Spring Boot console / MySQL)';
    }
  } catch (e) {
    el.className = 'badge bg-danger';
    el.textContent = 'Backend NOT reachable at ' + API_ORIGIN + ' - start the Spring Boot app';
  }
}

render();
checkBackend();
