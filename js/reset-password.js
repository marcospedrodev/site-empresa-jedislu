(function () {
  'use strict';

  const API = (window.JEDISLU && window.JEDISLU.api) || 'http://127.0.0.1:3000';
  const form = document.getElementById('resetPasswordForm');
  const message = document.getElementById('resetMessage');
  const button = document.getElementById('resetSubmit');

  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = params.get('token') || '';

  function showMessage(text, type) {
    message.textContent = text;
    message.className = 'admin-message' + (type ? ' ' + type : '');
  }

  if (!token || token.length < 20 || token.length > 200) {
    form.hidden = true;
    showMessage('O link de recuperação é inválido ou está incompleto. Solicita um novo link.', 'error');
    return;
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();

    const password = document.getElementById('resetPassword').value;
    const confirmation = document.getElementById('resetPasswordConfirm').value;
    const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/]
      .filter(regex => regex.test(password)).length;

    if (password !== confirmation) {
      showMessage('As palavras-passe não correspondem.', 'error');
      return;
    }

    if (password.length < 12 || password.length > 128 || classes < 3) {
      showMessage('Usa pelo menos 12 caracteres e combina 3 tipos de caracteres.', 'error');
      return;
    }

    button.disabled = true;
    showMessage('A guardar a nova palavra-passe...', '');

    try {
      const response = await fetch(API + '/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: token,
          novaPalavraPasse: password
        })
      });

      let data = {};
      try { data = await response.json(); } catch (_) {}

      if (!response.ok) {
        throw new Error(data.message || 'Não foi possível repor a palavra-passe.');
      }

      form.reset();
      form.hidden = true;
      window.history.replaceState(null, '', window.location.pathname);
      showMessage('Palavra-passe alterada com sucesso. Já podes iniciar sessão.', 'success');
    } catch (error) {
      showMessage(error.message, 'error');
    } finally {
      button.disabled = false;
    }
  });
})();