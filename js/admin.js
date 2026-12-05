(function () {
  'use strict';

  const API = (window.JEDISLU && window.JEDISLU.api) || 'http://127.0.0.1:3000';
  const TOKEN_KEY = 'jedislu_admin_token';
  const $ = s => document.querySelector(s);
  const loginView = $('#loginView');
  const appView = $('#appView');
  let token = sessionStorage.getItem(TOKEN_KEY) || '';
  let portfolio = [];
  let materials = [];

  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);

  function message(element, text, type) {
    element.textContent = text || '';
    element.className = 'admin-message' + (type ? ' ' + type : '');
  }

  async function request(path, options) {
    const opts = options || {};
    const headers = Object.assign({}, opts.headers || {});
    if (token) headers.Authorization = 'Bearer ' + token;
    if (opts.body) headers['Content-Type'] = 'application/json';

    const response = await fetch(API + path, Object.assign({}, opts, { headers }));
    let data = {};
    try { data = await response.json(); } catch (_) {}

    if (!response.ok) {
      const wrongCurrentPassword =
        path === '/api/auth/change-password' &&
        /palavra-passe actual está incorrecta/i.test(data.message || '');

      if (response.status === 401 && !wrongCurrentPassword) {
        logout('A sessão terminou. Inicia sessão novamente.');
      }
      const detail = data.message || data.error || data.mensagem ||
        (data.campos ? Object.values(data.campos).join(' ') : '');
      throw new Error(detail || ('Erro na API: ' + response.status));
    }
    return data;
  }

  function showLogin(text) {
    loginView.hidden = false;
    appView.hidden = true;
    if (text) message($('#loginMessage'), text, 'error');
  }

  function showApp(username) {
    loginView.hidden = true;
    appView.hidden = false;
    $('#welcomeText').textContent = username ? 'Sessão iniciada: ' + username : 'Gestão do site';
    loadBudgets();
  }

  function logout(text) {
    token = '';
    sessionStorage.removeItem(TOKEN_KEY);
    showLogin(text || '');
  }

  $('#loginForm').addEventListener('submit', async event => {
    event.preventDefault();
    const loginForm = event.currentTarget;
    const button = event.currentTarget.querySelector('button[type="submit"]');
    const form = new FormData(event.currentTarget);
    button.disabled = true;
    message($('#loginMessage'), 'A verificar os dados...', '');

    try {
      const result = await request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          utilizador: form.get('utilizador'),
          palavraPasse: form.get('palavraPasse')
        })
      });
      if (!result.token) throw new Error('A API não devolveu um token de sessão.');
      token = result.token;
      sessionStorage.setItem(TOKEN_KEY, token);
      loginForm.reset();
      const me = await request('/api/auth/me');
      showApp(me.utilizador);
    } catch (error) {
      logout(error.message);
    } finally {
      button.disabled = false;
    }
  });

  $('#logoutButton').addEventListener('click', () => logout());

  async function verifySession() {
    if (!token) return showLogin();
    try {
      const me = await request('/api/auth/me');
      showApp(me.utilizador);
    } catch (error) {
      logout('Sessão inválida. Inicia sessão novamente.');
    }
  }

  function activateTab(tab) {
    document.querySelectorAll('.tab-button').forEach(button => {
      button.classList.toggle('active', button.dataset.tab === tab);
    });
    ['orcamentos', 'portfolio', 'materiais'].forEach(name => {
      $('#' + name + 'Section').hidden = name !== tab;
    });

    if (tab === 'orcamentos') loadBudgets();
    if (tab === 'portfolio') loadPortfolio();
    if (tab === 'materiais') loadMaterials();
  }

  document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', () => activateTab(button.dataset.tab));
  });

  async function loadBudgets() {
    const list = $('#budgetsList');
    list.innerHTML = '<p class="muted">A carregar pedidos...</p>';
    const state = $('#budgetFilter').value;
    const query = new URLSearchParams({ page: '1', limit: '100' });
    if (state) query.set('estado', state);

    try {
      const result = await request('/api/orcamentos?' + query.toString());
      const items = Array.isArray(result) ? result : (result.items || []);
      if (!items.length) {
        list.innerHTML = '<p class="muted">Não existem pedidos neste filtro.</p>';
        return;
      }

      list.innerHTML = items.map(item => `
        <article class="admin-item">
          <div class="admin-item-head">
            <div>
              <h3>${esc(item.nome)}</h3>
              <span class="admin-meta">${esc(item.criadoEm || '')}</span>
            </div>
            <span class="admin-meta">${esc(item.estado || 'novo')}</span>
          </div>
          <p><strong>Telefone:</strong> ${esc(item.telefone)}</p>
          <p><strong>E-mail:</strong> ${esc(item.email || 'Não indicado')}</p>
          <p><strong>Serviço:</strong> ${esc(item.servico)}</p>
          <p><strong>Localização:</strong> ${esc(item.localizacao || 'Não indicada')}</p>
          <p><strong>Descrição:</strong><br>${esc(item.descricao)}</p>
          <label>Estado
            <select class="status-select" data-budget-state="${esc(item.id)}">
              ${['novo','contactado','em-negociacao','concluido','arquivado'].map(s =>
                `<option value="${s}" ${item.estado === s ? 'selected' : ''}>${s.replace('-', ' ')}</option>`
              ).join('')}
            </select>
          </label>
          <label>Nota interna
            <textarea rows="2" maxlength="1000" data-budget-note="${esc(item.id)}" placeholder="Nota interna sobre este pedido...">${esc(item.nota || '')}</textarea>
          </label>
          <div class="admin-actions">
            <button class="admin-button primary" type="button" data-save-budget="${esc(item.id)}">Guardar alterações</button>
          </div>
        </article>
      `).join('');
    } catch (error) {
      list.innerHTML = '<p class="admin-message error">' + esc(error.message) + '</p>';
    }
  }

  $('#refreshBudgets').addEventListener('click', loadBudgets);
  $('#budgetFilter').addEventListener('change', loadBudgets);

  $('#budgetsList').addEventListener('click', async event => {
    const button = event.target.closest('[data-save-budget]');
    if (!button) return;

    const id = button.dataset.saveBudget;
    const state = document.querySelector(`[data-budget-state="${CSS.escape(id)}"]`).value;
    const note = document.querySelector(`[data-budget-note="${CSS.escape(id)}"]`).value;
    button.disabled = true;

    try {
      await request('/api/orcamentos/' + encodeURIComponent(id), {
        method: 'PATCH',
        body: JSON.stringify({ estado: state, nota: note })
      });
      message($('#globalMessage'), 'Pedido actualizado com sucesso.', 'success');
      loadBudgets();
    } catch (error) {
      message($('#globalMessage'), error.message, 'error');
      button.disabled = false;
    }
  });

  function resetForm(form, box, title) {
    form.reset();
    form.elements.id.value = '';
    box.textContent = title;
    form.hidden = true;
  }

  function openForm(form, box, title, item) {
    form.reset();
    form.elements.id.value = item ? item.id : '';
    box.textContent = item ? 'Editar registo' : title;
    if (item) {
      Object.keys(item).forEach(key => {
        if (form.elements[key]) form.elements[key].value = item[key] == null ? '' : item[key];
      });
    }
    form.hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderPortfolio() {
    const list = $('#portfolioList');
    if (!portfolio.length) {
      list.innerHTML = '<p class="muted">Ainda não existem projectos registados.</p>';
      return;
    }
    list.innerHTML = portfolio.map(item => `
      <article class="admin-item">
        <h3>${esc(item.titulo)}</h3>
        <p>${esc(item.cat)} · ${esc(item.material || 'Material não indicado')} · ${esc(item.local || 'Local não indicado')}</p>
        <p class="admin-meta">${esc(item.img || 'Sem imagem associada')}</p>
        <div class="admin-actions">
          <button class="admin-button outline" data-edit-portfolio="${esc(item.id)}" type="button">Editar</button>
          <button class="admin-button outline" data-delete-portfolio="${esc(item.id)}" type="button">Eliminar</button>
        </div>
      </article>
    `).join('');
  }

  async function loadPortfolio() {
    $('#portfolioList').innerHTML = '<p class="muted">A carregar projectos...</p>';
    try {
      portfolio = await request('/api/portfolio');
      renderPortfolio();
    } catch (error) {
      $('#portfolioList').innerHTML = '<p class="admin-message error">' + esc(error.message) + '</p>';
    }
  }

  const portfolioForm = $('#portfolioForm');
  $('#newPortfolio').addEventListener('click', () => openForm(portfolioForm, $('#portfolioFormTitle'), 'Novo projecto'));
  $('#cancelPortfolio').addEventListener('click', () => resetForm(portfolioForm, $('#portfolioFormTitle'), 'Novo projecto'));

  portfolioForm.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const id = values.id;
    delete values.id;
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;

    try {
      await request(id ? '/api/portfolio/' + encodeURIComponent(id) : '/api/portfolio', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(values)
      });
      resetForm(form, $('#portfolioFormTitle'), 'Novo projecto');
      message($('#globalMessage'), 'Projecto guardado com sucesso.', 'success');
      await loadPortfolio();
    } catch (error) {
      $('#portfolioMessage').textContent = error.message;
      $('#portfolioMessage').className = 'form-message error';
    } finally {
      button.disabled = false;
    }
  });

  $('#portfolioList').addEventListener('click', async event => {
    const edit = event.target.closest('[data-edit-portfolio]');
    const del = event.target.closest('[data-delete-portfolio]');

    if (edit) {
      const item = portfolio.find(p => p.id === edit.dataset.editPortfolio);
      if (item) openForm(portfolioForm, $('#portfolioFormTitle'), 'Novo projecto', item);
    }
    if (del) {
      const item = portfolio.find(p => p.id === del.dataset.deletePortfolio);
      if (!item || !confirm('Tens a certeza de que pretendes eliminar "' + item.titulo + '"?')) return;
      try {
        await request('/api/portfolio/' + encodeURIComponent(item.id), { method: 'DELETE' });
        message($('#globalMessage'), 'Projecto eliminado.', 'success');
        await loadPortfolio();
      } catch (error) {
        message($('#globalMessage'), error.message, 'error');
      }
    }
  });

  function renderMaterials() {
    const list = $('#materialsList');
    if (!materials.length) {
      list.innerHTML = '<p class="muted">Ainda não existem materiais registados.</p>';
      return;
    }
    list.innerHTML = materials.map(item => `
      <article class="admin-item">
        <h3>${esc(item.nome)}</h3>
        <p><strong>Tipo:</strong> ${esc(item.tipo)}</p>
        <p>${esc(item.desc || '')}</p>
        <p><strong>Aplicações:</strong> ${esc(item.uso || 'Não indicadas')}</p>
        <p class="admin-meta">${esc(item.img || 'Sem imagem associada')}</p>
        <div class="admin-actions">
          <button class="admin-button outline" data-edit-material="${esc(item.id)}" type="button">Editar</button>
          <button class="admin-button outline" data-delete-material="${esc(item.id)}" type="button">Eliminar</button>
        </div>
      </article>
    `).join('');
  }

  async function loadMaterials() {
    $('#materialsList').innerHTML = '<p class="muted">A carregar materiais...</p>';
    try {
      materials = await request('/api/materiais');
      renderMaterials();
    } catch (error) {
      $('#materialsList').innerHTML = '<p class="admin-message error">' + esc(error.message) + '</p>';
    }
  }

  const materialForm = $('#materialForm');
  $('#newMaterial').addEventListener('click', () => openForm(materialForm, $('#materialFormTitle'), 'Novo material'));
  $('#cancelMaterial').addEventListener('click', () => resetForm(materialForm, $('#materialFormTitle'), 'Novo material'));

  materialForm.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const id = values.id;
    delete values.id;
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;

    try {
      await request(id ? '/api/materiais/' + encodeURIComponent(id) : '/api/materiais', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(values)
      });
      resetForm(form, $('#materialFormTitle'), 'Novo material');
      message($('#globalMessage'), 'Material guardado com sucesso.', 'success');
      await loadMaterials();
    } catch (error) {
      $('#materialMessage').textContent = error.message;
      $('#materialMessage').className = 'form-message error';
    } finally {
      button.disabled = false;
    }
  });

  $('#materialsList').addEventListener('click', async event => {
    const edit = event.target.closest('[data-edit-material]');
    const del = event.target.closest('[data-delete-material]');

    if (edit) {
      const item = materials.find(m => m.id === edit.dataset.editMaterial);
      if (item) openForm(materialForm, $('#materialFormTitle'), 'Novo material', item);
    }
    if (del) {
      const item = materials.find(m => m.id === del.dataset.deleteMaterial);
      if (!item || !confirm('Tens a certeza de que pretendes eliminar "' + item.nome + '"?')) return;
      try {
        await request('/api/materiais/' + encodeURIComponent(item.id), { method: 'DELETE' });
        message($('#globalMessage'), 'Material eliminado.', 'success');
        await loadMaterials();
      } catch (error) {
        message($('#globalMessage'), error.message, 'error');
      }
    }
  });


  // Recuperação de palavra-passe
  const forgotForm = $('#forgotPasswordForm');
  const forgotLink = $('#showForgotPassword');

  forgotLink.addEventListener('click', event => {
    event.preventDefault();
    forgotForm.hidden = false;
    $('#forgotUsername').value = $('#username').value.trim();
    $('#forgotMessage').textContent = '';
    $('#forgotUsername').focus();
  });

  $('#cancelForgotPassword').addEventListener('click', () => {
    forgotForm.hidden = true;
    message($('#forgotMessage'), '', '');
  });

  forgotForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = forgotForm.querySelector('[type="submit"]');
    const username = $('#forgotUsername').value.trim();

    button.disabled = true;
    message($('#forgotMessage'), 'A processar o pedido...', '');

    try {
      const result = await request('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ utilizador: username })
      });
      message(
        $('#forgotMessage'),
        result.mensagem || 'Se os dados corresponderem a uma conta, receberá instruções no endereço configurado.',
        'success'
      );
    } catch (error) {
      message($('#forgotMessage'), error.message, 'error');
    } finally {
      button.disabled = false;
    }
  });

  // Alteração da palavra-passe dentro do painel
  $('#changePasswordForm').addEventListener('submit', async event => {
    event.preventDefault();

    const form = event.currentTarget;
    const current = $('#currentPassword').value;
    const next = $('#newPassword').value;
    const confirmNext = $('#confirmNewPassword').value;
    const button = form.querySelector('[type="submit"]');

    if (next !== confirmNext) {
      message($('#changePasswordMessage'), 'A confirmação não corresponde à nova palavra-passe.', 'error');
      return;
    }

    const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/]
      .filter(regex => regex.test(next)).length;

    if (next.length < 12 || next.length > 128 || classes < 3) {
      message($('#changePasswordMessage'), 'Usa pelo menos 12 caracteres e combina 3 tipos de caracteres.', 'error');
      return;
    }

    button.disabled = true;
    message($('#changePasswordMessage'), 'A alterar a palavra-passe...', '');

    try {
      const result = await request('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          palavraPasseAtual: current,
          novaPalavraPasse: next
        })
      });

      alert(result.mensagem || 'Palavra-passe alterada. Inicia sessão novamente.');
      form.reset();
      logout('Palavra-passe alterada. Inicia sessão com a nova palavra-passe.');
    } catch (error) {
      message($('#changePasswordMessage'), error.message, 'error');
    } finally {
      button.disabled = false;
    }
  });
  verifySession();
})();
