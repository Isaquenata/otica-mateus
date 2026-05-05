/**
 * main.js — Ótica Mateus
 * Cursor, scroll effects, form validation, modal
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ===== CURSOR CUSTOMIZADO ===== */
  const cursor   = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  // Follower com lag suave
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Expande cursor em elementos interativos
  document.querySelectorAll('a, button, .servico-card, .sobre__card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform   = 'translate(-50%, -50%) scale(2.5)';
      follower.style.transform = 'translate(-50%, -50%) scale(1.5)';
      follower.style.borderColor = 'rgba(212,175,55,0.8)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform   = 'translate(-50%, -50%) scale(1)';
      follower.style.transform = 'translate(-50%, -50%) scale(1)';
      follower.style.borderColor = 'rgba(212,175,55,0.5)';
    });
  });

  /* ===== HEADER SCROLL ===== */
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  /* ===== MENU MOBILE ===== */
  const burger = document.getElementById('burgerBtn');
  const nav    = document.getElementById('headerNav');
  burger?.addEventListener('click', () => {
    nav.classList.toggle('is-open');
  });
  nav?.querySelectorAll('.header__link').forEach(link => {
    link.addEventListener('click', () => nav.classList.remove('is-open'));
  });

  /* ===== REVEAL ON SCROLL ===== */
  const revealEls = document.querySelectorAll(
    '.sobre__card, .servico-card, .contato__item, .agendamento__horario, .sobre__text, .servicos__header'
  );
  revealEls.forEach((el, i) => {
    el.classList.add('reveal');
    if (i % 3 === 1) el.classList.add('reveal--delay-1');
    if (i % 3 === 2) el.classList.add('reveal--delay-2');
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => observer.observe(el));

  /* ===== MÁSCARA TELEFONE ===== */
  const telInput = document.getElementById('ag-tel');
  telInput?.addEventListener('input', () => {
    let v = telInput.value.replace(/\D/g, '').slice(0, 11);
    if (v.length > 7)      v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
    else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
    telInput.value = v;
  });

  /* ===== VALIDAÇÃO ===== */
  function validar(id, errId, fn) {
    const el  = document.getElementById(id);
    const err = document.getElementById(errId);
    const msg = fn(el?.value || '');
    if (msg) {
      el?.classList.add('is-invalid');
      el?.classList.remove('is-valid');
      if (err) err.textContent = msg;
    } else {
      el?.classList.remove('is-invalid');
      el?.classList.add('is-valid');
      if (err) err.textContent = '';
    }
    return !msg;
  }

  const regras = {
    'ag-nome':    (v) => !v.trim() ? 'Informe seu nome.' : v.trim().length < 3 ? 'Nome muito curto.' : null,
    'ag-tel':     (v) => v.replace(/\D/g,'').length < 10 ? 'Telefone inválido.' : null,
    'ag-servico': (v) => !v ? 'Selecione um serviço.' : null,
    'ag-data':    (v) => !v ? 'Escolha uma data.' : null,
  };

  // Blur validation
  Object.entries(regras).forEach(([id, fn]) => {
    const errId = 'err-' + id.replace('ag-', '');
    document.getElementById(id)?.addEventListener('blur', () => validar(id, errId, fn));
  });

  /* ===== SUBMIT FORMULÁRIO ===== */
  const form      = document.getElementById('agendamentoForm');
  const submitBtn = document.getElementById('submitBtn');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();

    const validos = [
      validar('ag-nome',    'err-nome',    regras['ag-nome']),
      validar('ag-tel',     'err-tel',     regras['ag-tel']),
      validar('ag-servico', 'err-servico', regras['ag-servico']),
      validar('ag-data',    'err-data',    regras['ag-data']),
    ];

    if (validos.includes(false)) return;

    // Feedback no botão
    submitBtn.textContent = 'Enviando...';
    submitBtn.disabled    = true;

    const nome    = document.getElementById('ag-nome').value.trim();
    const tel     = document.getElementById('ag-tel').value.trim();
    const servico = document.getElementById('ag-servico').value;
    const data    = document.getElementById('ag-data').value;
    const obs     = document.getElementById('ag-obs').value.trim();

    // Monta mensagem WhatsApp
    const servicoLabel = {
      exame: 'Exame de Vista', armacao: 'Armações & Lentes',
      sol: 'Óculos de Sol', contato: 'Lentes de Contato',
      manutencao: 'Manutenção', outro: 'Outro',
    }[servico] || servico;

    const dataFormatada = new Date(data + 'T12:00:00').toLocaleDateString('pt-BR', {
      weekday: 'long', day: '2-digit', month: 'long'
    });

    const mensagemWA = encodeURIComponent(
      `Olá! Gostaria de agendar uma consulta.\n\n` +
      `👤 Nome: ${nome}\n` +
      `📱 Telefone: ${tel}\n` +
      `🔬 Serviço: ${servicoLabel}\n` +
      `📅 Data preferida: ${dataFormatada}` +
      (obs ? `\n📝 Obs: ${obs}` : '')
    );

    setTimeout(() => {
      // Abre WhatsApp
      window.open(`https://wa.me/5500000000000?text=${mensagemWA}`, '_blank');

      // Mostra modal de confirmação
      document.getElementById('modalMsg').textContent =
        `Obrigado, ${nome}! Você será redirecionado ao WhatsApp para confirmar seu agendamento para ${dataFormatada}.`;
      document.getElementById('modalConfirm').classList.add('is-open');

      // Reseta form
      form.reset();
      form.querySelectorAll('input, select, textarea').forEach(el => {
        el.classList.remove('is-valid', 'is-invalid');
      });
      submitBtn.textContent = 'Confirmar Agendamento';
      submitBtn.disabled    = false;
    }, 700);
  });

  /* ===== FECHAR MODAL ===== */
  window.fecharModal = () => {
    document.getElementById('modalConfirm').classList.remove('is-open');
  };
  document.getElementById('modalConfirm')?.addEventListener('click', (e) => {
    if (e.target === document.getElementById('modalConfirm')) fecharModal();
  });

  /* ===== DATA MÍNIMA = AMANHÃ ===== */
  const dataInput = document.getElementById('ag-data');
  if (dataInput) {
    const amanha = new Date();
    amanha.setDate(amanha.getDate() + 1);
    dataInput.min = amanha.toISOString().split('T')[0];
  }

});
