let currentUser = null;

function getUsers() {
  const users = localStorage.getItem('bookshare_users');
  return users ? JSON.parse(users) : [];
}

function saveUser(user) {
  const users = getUsers();
  users.push(user);
  localStorage.setItem('bookshare_users', JSON.stringify(users));
  sessionStorage.setItem('bookshare_current_user', JSON.stringify(user));
}

function getExchanges() {
  const exchanges = localStorage.getItem('bookshare_exchanges');
  return exchanges ? JSON.parse(exchanges) : [];
}

function saveExchange(bookTitle) {
  const exchanges = getExchanges();
  exchanges.unshift({ id: Date.now(), userId: currentUser.id, bookTitle });
  localStorage.setItem('bookshare_exchanges', JSON.stringify(exchanges));
}

function showModal(title, message, isSuccess = false, redirectUrl = null) {
  const existingModal = document.querySelector('.modal-overlay');
  if (existingModal) existingModal.remove();

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content">
      <h3>${title}</h3>
      <p>${message}</p>
      <button class="modal-btn" id="modalCloseBtn">Закрыть</button>
    </div>
  `;

  document.body.appendChild(modal);
  document.getElementById('modalCloseBtn').onclick = () => {
    modal.remove();
    if (redirectUrl) window.location.href = redirectUrl;
  };
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const terms = document.getElementById('termsCheckbox').checked;

    if (!name || !email || !password) return showModal('Ошибка', 'Заполните все поля!');
    if (password.length < 4) return showModal('Ошибка', 'Пароль должен быть не менее 4 символов!');
    if (!email.includes('@')) return showModal('Ошибка', 'Введите корректный email!');
    if (!terms) return showModal('Ошибка', 'Подтвердите условия!');
    if (getUsers().find((u) => u.email === email)) return showModal('Ошибка', 'Пользователь уже существует!');

    saveUser({ name, email, password, id: Date.now() });
    window.location.href = 'profile.html';
  });
}

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const user = getUsers().find((u) => u.email === email && u.password === password);

    if (user) {
      sessionStorage.setItem('bookshare_current_user', JSON.stringify(user));
      window.location.href = 'profile.html';
    } else {
      showModal('Ошибка', 'Неверный email или пароль!');
    }
  });
}

function updateUI() {
  const loginBtn = document.getElementById('loginBtn');
  if (!loginBtn) return;

  const saved = sessionStorage.getItem('bookshare_current_user');
  if (saved) {
    currentUser = JSON.parse(saved);
    loginBtn.textContent = currentUser.name;
    loginBtn.classList.add('user-logged');
    loginBtn.href = 'profile.html';
  } else {
    currentUser = null;
    loginBtn.textContent = 'Войти';
    loginBtn.classList.remove('user-logged');
    loginBtn.href = 'register.html';
  }
}

if (document.querySelector('.profile')) {
  const saved = sessionStorage.getItem('bookshare_current_user');
  if (!saved) {
    window.location.href = 'login.html';
  } else {
    currentUser = JSON.parse(saved);
    document.getElementById('profileName').innerText = currentUser.name;
    document.getElementById('profileEmail').innerText = currentUser.email;

    const history = getExchanges().filter((ex) => ex.userId === currentUser.id);
    const container = document.getElementById('exchangeHistory');
    if (container) {
      container.innerHTML = history.length ? history.map((ex) => `<div class="exchange-item"><span>${ex.bookTitle}</span></div>`).join('') : '<p>У вас пока нет обменов</p>';
    }

    document.getElementById('logoutBtn')?.addEventListener('click', () => {
      sessionStorage.removeItem('bookshare_current_user');
      currentUser = null;
      window.location.href = 'index.html';
    });
  }
}

function handleExchange(bookTitle) {
  const saved = sessionStorage.getItem('bookshare_current_user');
  if (!saved) {
    showModal('Требуется вход', 'Зарегистрируйтесь или войдите, чтобы обмениваться книгами!');
    return;
  }
  currentUser = JSON.parse(saved);
  saveExchange(bookTitle);
  showModal('Заявка отправлена!', `${currentUser.name}, ваш запрос на "${bookTitle}" отправлен!`, true);
}

if (document.querySelector('.books') || document.querySelector('.new-books')) {
  updateUI();

  document.querySelectorAll('.btn-exchange, .new-btn-exchange').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const card = this.closest('.books__card, .new-books__card');
      const title = this.dataset.title || card?.querySelector('h3')?.innerText || 'эту книгу';
      handleExchange(title);
    });
  });

  document.getElementById('startExchangeBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    const saved = sessionStorage.getItem('bookshare_current_user');
    saved ? showModal('Добро пожаловать!', `${JSON.parse(saved).name}, выбирайте книги для обмена!`, true) : (window.location.href = 'register.html');
  });
}

updateUI();
