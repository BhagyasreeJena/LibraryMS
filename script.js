/* ── DATA STORE ── */
let books = JSON.parse(localStorage.getItem('lms_books') || '[]');
let members = JSON.parse(localStorage.getItem('lms_members') || '[]');
let transactions = JSON.parse(localStorage.getItem('lms_transactions') || '[]');

let nextBookId = parseInt(localStorage.getItem('lms_nextBookId') || '1');
let nextMemId  = parseInt(localStorage.getItem('lms_nextMemId')  || '1');
let nextTxnId  = parseInt(localStorage.getItem('lms_nextTxnId')  || '1');

/* ── SEED DATA ── */
function seedData() {
  if (books.length > 0) return;

  const sampleBooks = [
    { title:'The Great Gatsby', author:'F. Scott Fitzgerald', isbn:'978-0-7432-7356-5', genre:'Fiction', publisher:'Scribner', year:1925, copies:4, shelf:'A-01' },
    { title:'To Kill a Mockingbird', author:'Harper Lee', isbn:'978-0-06-112008-4', genre:'Fiction', publisher:'HarperCollins', year:1960, copies:3, shelf:'A-02' },
    { title:'1984', author:'George Orwell', isbn:'978-0-452-28423-4', genre:'Dystopia', publisher:'Signet Classic', year:1949, copies:5, shelf:'A-03' },
    { title:'Clean Code', author:'Robert C. Martin', isbn:'978-0-13-235088-4', genre:'Technology', publisher:'Prentice Hall', year:2008, copies:2, shelf:'B-01' },
    { title:'Brief History of Time', author:'Stephen Hawking', isbn:'978-0-553-38016-3', genre:'Science', publisher:'Bantam', year:1988, copies:3, shelf:'C-01' },
    { title:'Sapiens', author:'Yuval Noah Harari', isbn:'978-0-06-231609-7', genre:'History', publisher:'Harper', year:2011, copies:4, shelf:'C-02' },
    { title:'Atomic Habits', author:'James Clear', isbn:'978-0-7352-1129-2', genre:'Self-Help', publisher:'Avery', year:2018, copies:6, shelf:'D-01' },
    { title:'The Alchemist', author:'Paulo Coelho', isbn:'978-0-06-112241-5', genre:'Fiction', publisher:'HarperOne', year:1988, copies:3, shelf:'A-04' },
  ];
  sampleBooks.forEach(b => {
    books.push({ id: nextBookId++, ...b, available: b.copies, borrowCount: 0 });
  });

  const sampleMembers = [
    { name:'Arjun Sharma', email:'arjun@example.com', phone:'9876543210', type:'Student', address:'Bhubaneswar', borrowedCount:0 },
    { name:'Priya Patel', email:'priya@example.com', phone:'9876543211', type:'Student', address:'Cuttack', borrowedCount:0 },
    { name:'Dr. Sanjay Rao', email:'srao@example.com', phone:'9876543212', type:'Faculty', address:'Puri', borrowedCount:0 },
    { name:'Meera Das', email:'meera@example.com', phone:'9876543213', type:'Staff', address:'Bhubaneswar', borrowedCount:0 },
  ];
  sampleMembers.forEach(m => {
    members.push({ id: nextMemId++, ...m, active: true });
  });

  save();
}

function save() {
  localStorage.setItem('lms_books', JSON.stringify(books));
  localStorage.setItem('lms_members', JSON.stringify(members));
  localStorage.setItem('lms_transactions', JSON.stringify(transactions));
  localStorage.setItem('lms_nextBookId', nextBookId);
  localStorage.setItem('lms_nextMemId', nextMemId);
  localStorage.setItem('lms_nextTxnId', nextTxnId);
}

/* ── NAVIGATION ── */
const pageMeta = {
  dashboard: { title:'Dashboard', sub:'Welcome back, Librarian!' },
  books: { title:'Book Catalog', sub:'Manage your library collection' },
  members: { title:'Members', sub:'Manage library members' },
  issue: { title:'Issue Book', sub:'Issue books to members' },
  return: { title:'Return Book', sub:'Process book returns' },
  overdue: { title:'Overdue Books', sub:'Books past their due date' },
  reports: { title:'Reports & Analytics', sub:'Insights about your library' }
};

function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.getAttribute('onclick')?.includes(page)) n.classList.add('active');
  });
  const meta = pageMeta[page] || {};
  document.getElementById('page-title').textContent = meta.title || page;
  document.getElementById('page-subtitle').textContent = meta.sub || '';
  renderPage(page);
}

function renderPage(page) {
  if (page === 'dashboard') renderDashboard();
  if (page === 'books') renderBooks();
  if (page === 'members') renderMembers();
  if (page === 'issue') renderIssue();
  if (page === 'return') renderReturn();
  if (page === 'overdue') renderOverdue();
  if (page === 'reports') renderReports();
}

/* ── MODAL ── */
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) m.classList.remove('open'); });
});

/* ── TOAST ── */
function toast(msg, type = 'success') {
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : '⚠️';
  t.className = `toast ${type === 'error' ? 'error' : type === 'warning' ? 'warning' : ''}`;
  t.innerHTML = `<span>${icon}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

/* ── BOOKS ── */
function addBook() {
  const title = document.getElementById('book-title').value.trim();
  const author = document.getElementById('book-author').value.trim();
  const isbn = document.getElementById('book-isbn').value.trim();
  const copies = parseInt(document.getElementById('book-copies').value) || 0;
  if (!title || !author || !isbn || copies < 1) { toast('Please fill all required fields', 'error'); return; }
  const book = {
    id: nextBookId++,
    title, author, isbn,
    genre: document.getElementById('book-genre').value.trim() || 'General',
    publisher: document.getElementById('book-publisher').value.trim(),
    year: document.getElementById('book-year').value,
    copies, available: copies,
    shelf: document.getElementById('book-shelf').value.trim(),
    borrowCount: 0
  };
  books.push(book);
  save();
  closeModal('modal-add-book');
  document.querySelectorAll('#modal-add-book input').forEach(i => i.value = '');
  renderBooks();
  updateGenreFilter();
  toast(`"${title}" added successfully!`);
}

function editBook(id) {
  const b = books.find(x => x.id === id);
  if (!b) return;
  document.getElementById('edit-book-id').value = b.id;
  document.getElementById('edit-book-title').value = b.title;
  document.getElementById('edit-book-author').value = b.author;
  document.getElementById('edit-book-isbn').value = b.isbn;
  document.getElementById('edit-book-genre').value = b.genre;
  document.getElementById('edit-book-publisher').value = b.publisher;
  document.getElementById('edit-book-year').value = b.year;
  document.getElementById('edit-book-copies').value = b.copies;
  document.getElementById('edit-book-shelf').value = b.shelf;
  openModal('modal-edit-book');
}

function saveEditBook() {
  const id = parseInt(document.getElementById('edit-book-id').value);
  const b = books.find(x => x.id === id);
  if (!b) return;
  const newCopies = parseInt(document.getElementById('edit-book-copies').value);
  const diff = newCopies - b.copies;
  b.title = document.getElementById('edit-book-title').value.trim();
  b.author = document.getElementById('edit-book-author').value.trim();
  b.isbn = document.getElementById('edit-book-isbn').value.trim();
  b.genre = document.getElementById('edit-book-genre').value.trim();
  b.publisher = document.getElementById('edit-book-publisher').value.trim();
  b.year = document.getElementById('edit-book-year').value;
  b.copies = newCopies;
  b.available = Math.max(0, b.available + diff);
  b.shelf = document.getElementById('edit-book-shelf').value.trim();
  save();
  closeModal('modal-edit-book');
  renderBooks();
  toast('Book updated!');
}

function deleteBook(id) {
  if (!confirm('Delete this book? This cannot be undone.')) return;
  books = books.filter(b => b.id !== id);
  save();
  renderBooks();
  toast('Book deleted', 'warning');
}

let booksFilter = '', booksGenre = '';

function filterBooks(v) { booksFilter = v.toLowerCase(); renderBooks(); }
function filterBooksByGenre(v) { booksGenre = v; renderBooks(); }

function updateGenreFilter() {
  const genres = [...new Set(books.map(b => b.genre))].sort();
  const sel = document.getElementById('genre-filter');
  const cur = sel.value;
  sel.innerHTML = '<option value="">All Genres</option>';
  genres.forEach(g => { const o = document.createElement('option'); o.value = g; o.textContent = g; sel.appendChild(o); });
  sel.value = cur;
}

function renderBooks() {
  updateGenreFilter();
  const filtered = books.filter(b => {
    const match = !booksFilter || b.title.toLowerCase().includes(booksFilter) ||
      b.author.toLowerCase().includes(booksFilter) || b.isbn.includes(booksFilter);
    const genre = !booksGenre || b.genre === booksGenre;
    return match && genre;
  });
  const tbody = document.getElementById('books-tbody');
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9"><div class="empty-state"><div class="icon">📚</div><h3>No books found</h3></div></td></tr>`;
    return;
  }
  tbody.innerHTML = filtered.map((b, i) => `
    <tr>
      <td>${i + 1}</td>
      <td><strong>${b.title}</strong><br><small style="color:var(--text-muted)">${b.publisher} ${b.year ? '· ' + b.year : ''}</small></td>
      <td>${b.author}</td>
      <td><code style="font-size:12px;background:#f3f4f6;padding:2px 6px;border-radius:4px">${b.isbn}</code></td>
      <td><span class="badge badge-info">${b.genre}</span></td>
      <td>${b.copies}</td>
      <td>${b.available}</td>
      <td>${b.available > 0 ? '<span class="badge badge-success">Available</span>' : '<span class="badge badge-danger">Checked Out</span>'}</td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="editBook(${b.id})">✏️</button>
        <button class="btn btn-sm btn-danger" onclick="deleteBook(${b.id})" style="margin-left:4px">🗑️</button>
      </td>
    </tr>`).join('');
}

/* ── MEMBERS ── */
let membersView = 'list';

function toggleMembersView() {
  if (membersView === 'list') {
    membersView = 'grid';
    document.getElementById('members-list-view').style.display = 'none';
    document.getElementById('members-grid-view').style.display = 'block';
    document.getElementById('view-toggle-btn').textContent = '📋 List View';
  } else {
    membersView = 'list';
    document.getElementById('members-list-view').style.display = 'block';
    document.getElementById('members-grid-view').style.display = 'none';
    document.getElementById('view-toggle-btn').textContent = '🔲 Grid View';
  }
  renderMembers();
}

function addMember() {
  const name = document.getElementById('mem-name').value.trim();
  const email = document.getElementById('mem-email').value.trim();
  if (!name || !email) { toast('Name and email are required', 'error'); return; }
  const mem = {
    id: nextMemId++,
    name, email,
    phone: document.getElementById('mem-phone').value.trim(),
    type: document.getElementById('mem-type').value,
    address: document.getElementById('mem-address').value.trim(),
    borrowedCount: 0,
    active: true
  };
  members.push(mem);
  save();
  closeModal('modal-add-member');
  ['mem-name','mem-email','mem-phone','mem-address'].forEach(id => document.getElementById(id).value = '');
  renderMembers();
  toast(`${name} added as member!`);
}

function deleteMember(id) {
  if (!confirm('Remove this member?')) return;
  members = members.filter(m => m.id !== id);
  save();
  renderMembers();
  toast('Member removed', 'warning');
}

function filterMembers(v) {
  const f = v.toLowerCase();
  renderMembers(f);
}

function renderMembers(filter = '') {
  const filtered = members.filter(m =>
    !filter || m.name.toLowerCase().includes(filter) || m.email.toLowerCase().includes(filter)
  );

  if (membersView === 'list') {
    const tbody = document.getElementById('members-tbody');
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state"><div class="icon">👥</div><h3>No members found</h3></div></td></tr>`;
      return;
    }
    tbody.innerHTML = filtered.map((m, i) => `
      <tr>
        <td>${i + 1}</td>
        <td><strong>${m.name}</strong><br><small style="color:var(--text-muted)">${m.type}</small></td>
        <td>${m.email}</td>
        <td>${m.phone || '—'}</td>
        <td>${m.borrowedCount}</td>
        <td><span class="badge ${m.active ? 'badge-success' : 'badge-danger'}">${m.active ? 'Active' : 'Inactive'}</span></td>
        <td>
          <button class="btn btn-sm btn-danger" onclick="deleteMember(${m.id})">🗑️</button>
        </td>
      </tr>`).join('');
  } else {
    const grid = document.getElementById('members-cards');
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state"><div class="icon">👥</div><h3>No members</h3></div>`;
      return;
    }
    grid.innerHTML = filtered.map(m => `
      <div class="member-card">
        <div class="member-avatar">${m.name[0]}</div>
        <h4>${m.name}</h4>
        <p>${m.email}</p>
        <p>${m.phone || ''}</p>
        <span class="badge badge-info">${m.type}</span>
        <div style="margin-top:8px;font-size:12px;color:var(--text-muted)">📚 ${m.borrowedCount} borrowed</div>
        <div class="card-actions">
          <button class="btn btn-sm btn-danger" onclick="deleteMember(${m.id})">🗑️ Remove</button>
        </div>
      </div>`).join('');
  }
}

/* ── ISSUE ── */
function renderIssue() {
  const memSel = document.getElementById('issue-member');
  const bookSel = document.getElementById('issue-book');
  memSel.innerHTML = '<option value="">-- Choose Member --</option>';
  members.forEach(m => {
    const o = document.createElement('option');
    o.value = m.id; o.textContent = `${m.name} (${m.type})`;
    memSel.appendChild(o);
  });
  bookSel.innerHTML = '<option value="">-- Choose Book --</option>';
  books.filter(b => b.available > 0).forEach(b => {
    const o = document.createElement('option');
    o.value = b.id; o.textContent = `${b.title} — ${b.author} (${b.available} left)`;
    bookSel.appendChild(o);
  });
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('issue-date').value = today;
  const due = new Date(); due.setDate(due.getDate() + 14);
  document.getElementById('issue-due').value = due.toISOString().split('T')[0];

  const issuedList = document.getElementById('issued-list');
  const active = transactions.filter(t => t.status === 'issued');
  if (active.length === 0) {
    issuedList.innerHTML = `<div class="empty-state"><div class="icon">📤</div><h3>No active issues</h3></div>`;
    return;
  }
  issuedList.innerHTML = active.map(t => {
    const b = books.find(x => x.id === t.bookId);
    const m = members.find(x => x.id === t.memberId);
    return `<div class="recent-item">
      <div class="recent-icon">📖</div>
      <div class="recent-info">
        <h4>${b ? b.title : 'Unknown'}</h4>
        <p>${m ? m.name : 'Unknown'} · Due: ${t.dueDate}</p>
      </div>
    </div>`;
  }).join('');
}

function issueBook() {
  const mId = parseInt(document.getElementById('issue-member').value);
  const bId = parseInt(document.getElementById('issue-book').value);
  const iDate = document.getElementById('issue-date').value;
  const dDate = document.getElementById('issue-due').value;
  if (!mId || !bId || !iDate || !dDate) { toast('Please fill all fields', 'error'); return; }
  const book = books.find(b => b.id === bId);
  const member = members.find(m => m.id === mId);
  if (!book || book.available < 1) { toast('Book not available', 'error'); return; }

  book.available--;
  book.borrowCount++;
  member.borrowedCount++;

  transactions.push({
    id: nextTxnId++,
    bookId: bId, memberId: mId,
    issueDate: iDate, dueDate: dDate,
    returnDate: null, status: 'issued',
    fine: 0
  });
  save();
  renderIssue();
  renderDashboard();
  toast(`"${book.title}" issued to ${member.name}!`);
}

/* ── RETURN ── */
function renderReturn() {
  const sel = document.getElementById('return-select');
  sel.innerHTML = '<option value="">-- Select Issued Book --</option>';
  transactions.filter(t => t.status === 'issued').forEach(t => {
    const b = books.find(x => x.id === t.bookId);
    const m = members.find(x => x.id === t.memberId);
    const o = document.createElement('option');
    o.value = t.id;
    o.textContent = `${b ? b.title : '?'} → ${m ? m.name : '?'} (Due: ${t.dueDate})`;
    sel.appendChild(o);
  });

  sel.onchange = function() {
    const txn = transactions.find(t => t.id === parseInt(this.value));
    const preview = document.getElementById('return-preview');
    if (!txn) { preview.style.display = 'none'; return; }
    const b = books.find(x => x.id === txn.bookId);
    const m = members.find(x => x.id === txn.memberId);
    const today = new Date();
    const due = new Date(txn.dueDate);
    const overDays = Math.max(0, Math.floor((today - due) / 86400000));
    const fine = overDays * 2;
    document.getElementById('return-info').innerHTML = `
      <div class="info-row"><span>Book</span><span>${b ? b.title : '?'}</span></div>
      <div class="info-row"><span>Member</span><span>${m ? m.name : '?'}</span></div>
      <div class="info-row"><span>Issue Date</span><span>${txn.issueDate}</span></div>
      <div class="info-row"><span>Due Date</span><span>${txn.dueDate}</span></div>
      <div class="info-row"><span>Overdue Days</span><span style="color:${overDays > 0 ? 'var(--danger)' : 'var(--success)'}">${overDays}</span></div>
      <div class="info-row"><span>Fine (₹2/day)</span><span style="font-size:16px;font-weight:700;color:${fine > 0 ? 'var(--danger)' : 'var(--success)'}">₹${fine}</span></div>`;
    preview.style.display = 'block';
  };

  const history = document.getElementById('return-history-list');
  const returned = transactions.filter(t => t.status === 'returned').slice(-5).reverse();
  if (returned.length === 0) {
    history.innerHTML = `<div class="empty-state"><div class="icon">✅</div><h3>No returns yet</h3></div>`;
    return;
  }
  history.innerHTML = returned.map(t => {
    const b = books.find(x => x.id === t.bookId);
    const m = members.find(x => x.id === t.memberId);
    return `<div class="recent-item">
      <div class="recent-icon" style="background:#dcfce7">✅</div>
      <div class="recent-info">
        <h4>${b ? b.title : '?'}</h4>
        <p>${m ? m.name : '?'} · Returned ${t.returnDate} ${t.fine > 0 ? '· Fine: ₹'+t.fine : ''}</p>
      </div>
    </div>`;
  }).join('');
}

function returnBook() {
  const sel = document.getElementById('return-select');
  const id = parseInt(sel.value);
  if (!id) { toast('Please select a transaction', 'error'); return; }
  const txn = transactions.find(t => t.id === id);
  if (!txn) return;

  const book = books.find(b => b.id === txn.bookId);
  const member = members.find(m => m.id === txn.memberId);
  const today = new Date();
  const due = new Date(txn.dueDate);
  const overDays = Math.max(0, Math.floor((today - due) / 86400000));

  txn.status = 'returned';
  txn.returnDate = today.toISOString().split('T')[0];
  txn.fine = overDays * 2;
  book.available++;
  member.borrowedCount = Math.max(0, member.borrowedCount - 1);

  save();
  renderReturn();
  renderDashboard();
  const fineMsg = txn.fine > 0 ? ` Fine collected: ₹${txn.fine}` : '';
  toast(`"${book.title}" returned by ${member.name}.${fineMsg}`);
}

/* ── OVERDUE ── */
function renderOverdue() {
  const today = new Date();
  const overdue = transactions.filter(t => {
    if (t.status !== 'issued') return false;
    return new Date(t.dueDate) < today;
  });
  document.getElementById('overdue-count-badge').textContent = `${overdue.length} overdue`;
  const tbody = document.getElementById('overdue-tbody');
  if (overdue.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="icon">🎉</div><h3>No overdue books! Great job!</h3></div></td></tr>`;
    return;
  }
  tbody.innerHTML = overdue.map(t => {
    const b = books.find(x => x.id === t.bookId);
    const m = members.find(x => x.id === t.memberId);
    const days = Math.floor((today - new Date(t.dueDate)) / 86400000);
    return `<tr>
      <td><strong>${m ? m.name : '?'}</strong></td>
      <td>${b ? b.title : '?'}</td>
      <td>${t.issueDate}</td>
      <td>${t.dueDate}</td>
      <td><span class="badge badge-danger">${days} days</span></td>
      <td style="font-weight:700;color:var(--danger)">₹${days * 2}</td>
    </tr>`;
  }).join('');
}

/* ── DASHBOARD ── */
function renderDashboard() {
  const today = new Date();
  const active = transactions.filter(t => t.status === 'issued');
  const overdue = active.filter(t => new Date(t.dueDate) < today);
  document.getElementById('stat-total-books').textContent = books.length;
  document.getElementById('stat-total-members').textContent = members.length;
  document.getElementById('stat-issued').textContent = active.length;
  document.getElementById('stat-overdue').textContent = overdue.length;

  // Recent transactions
  const recDiv = document.getElementById('recent-transactions');
  const recent = [...transactions].reverse().slice(0, 6);
  if (recent.length === 0) {
    recDiv.innerHTML = `<div class="empty-state"><div class="icon">📭</div><h3>No transactions yet</h3></div>`;
  } else {
    recDiv.innerHTML = recent.map(t => {
      const b = books.find(x => x.id === t.bookId);
      const m = members.find(x => x.id === t.memberId);
      return `<div class="recent-item">
        <div class="recent-icon" style="${t.status==='issued' ? 'background:#dbeafe' : 'background:#dcfce7'}">${t.status === 'issued' ? '📤' : '📥'}</div>
        <div class="recent-info">
          <h4>${b ? b.title : '?'}</h4>
          <p>${m ? m.name : '?'}</p>
        </div>
        <span class="recent-time"><span class="badge ${t.status === 'issued' ? 'badge-info' : 'badge-success'}">${t.status}</span></span>
      </div>`;
    }).join('');
  }

  // Popular books
  const popDiv = document.getElementById('popular-books');
  const topBooks = [...books].sort((a, b) => b.borrowCount - a.borrowCount).slice(0, 5).filter(b => b.borrowCount > 0);
  if (topBooks.length === 0) {
    popDiv.innerHTML = `<div class="empty-state"><div class="icon">📚</div><h3>No data yet</h3></div>`;
  } else {
    const max = topBooks[0].borrowCount;
    popDiv.innerHTML = topBooks.map(b => `
      <div style="margin-bottom:14px">
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px">
          <span><strong>${b.title}</strong></span>
          <span>${b.borrowCount}x</span>
        </div>
        <div class="progress-wrap"><div class="progress-bar" style="width:${max > 0 ? (b.borrowCount/max*100) : 0}%"></div></div>
      </div>`).join('');
  }
}

/* ── REPORTS ── */
function renderReports() {
  document.getElementById('rep-total-books').textContent = books.length;
  document.getElementById('rep-members').textContent = members.length;
  document.getElementById('rep-transactions').textContent = transactions.length;

  const total = books.reduce((s, b) => s + b.copies, 0);
  const avail = books.reduce((s, b) => s + b.available, 0);
  const pct = total > 0 ? Math.round(avail / total * 100) : 0;
  document.getElementById('rep-avail-bar').style.width = pct + '%';
  document.getElementById('rep-avail-text').textContent = `${avail} of ${total} copies available (${pct}%)`;

  // Mock monthly bar chart
  const months = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push({ label: d.toLocaleString('default', { month: 'short' }), count: Math.floor(Math.random() * 15) + 2 });
  }
  const maxC = Math.max(...months.map(m => m.count));
  document.getElementById('chart-bars').innerHTML = months.map(m =>
    `<div class="chart-bar" style="height:${m.count/maxC*100}%" title="${m.count} borrowings in ${m.label}"></div>`
  ).join('');
  document.getElementById('chart-labels').innerHTML = `
    <span>${months[0].label}</span><span>${months[months.length-1].label}</span>`;

  // Genre dist
  const genreMap = {};
  books.forEach(b => { genreMap[b.genre] = (genreMap[b.genre] || 0) + b.copies; });
  const total2 = Object.values(genreMap).reduce((s, v) => s + v, 0);
  const genres = Object.entries(genreMap).sort((a, b) => b[1] - a[1]);
  const colors = ['#2c3e6b','#e8a020','#16a34a','#0284c7','#dc2626','#7c3aed','#db2777','#0891b2'];
  document.getElementById('genre-report').innerHTML = genres.map(([g, c], i) => `
    <div style="margin-bottom:14px">
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px">
        <span><strong>${g}</strong></span>
        <span>${c} copies (${Math.round(c/total2*100)}%)</span>
      </div>
      <div class="progress-wrap"><div class="progress-bar" style="width:${total2>0?c/total2*100:0}%;background:${colors[i%colors.length]}"></div></div>
    </div>`).join('');
}

/* ── GLOBAL SEARCH ── */
function globalSearch(v) {
  if (!v) return;
  const q = v.toLowerCase();
  const bookHit = books.find(b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
  const memHit = members.find(m => m.name.toLowerCase().includes(q));
  if (bookHit) { navigate('books'); document.getElementById('book-search').value = v; filterBooks(v); }
  else if (memHit) { navigate('members'); filterMembers(v); }
}

/* ── INIT ── */
seedData();
navigate('dashboard');