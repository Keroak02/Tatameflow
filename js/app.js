/* Controlador Principal — Roteamento, PIN de Admin, Câmera QR e Timers */
(function (global) {
  'use strict';

  const AppState = {
    view: 'login', // 'login' | 'student' | 'owner' | 'kiosk' | 'signup'
    authRole: null, // null | 'student' | 'owner'
    adminUnlocked: false,
    adminLastActivity: 0,
    cameraStream: null,
    scanLoopId: null,
    prefillInviteCode: '',
    signupDraft: { inviteCode: '', name: '', nickname: '', phone: '', experienceNote: '', avatarPhoto: '', avatarSticker: '' },
    communityDraft: { photoUrl: '' },
  };

  function saveSession(role) {
    try {
      if (role) sessionStorage.setItem('tatameflow_role', role);
      else sessionStorage.removeItem('tatameflow_role');
    } catch {}
  }

  function loadSession() {
    try {
      return sessionStorage.getItem('tatameflow_role');
    } catch {
      return null;
    }
  }

  function renderLoginScreen(root) {
    const Store = global.TatamePro.Store;
    const s = Store.getState();
    const esc = global.TatamePro.Security ? global.TatamePro.Security.escapeHtml : (v) => String(v || '');
    const cloudOn = global.TatamePro.Cloud && global.TatamePro.Cloud.isCloudConfigured();

    const googleIcon = `<svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.2c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l4-3.1z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l4 3.1c1-2.9 3.6-5 6.8-5z"/></svg>`;
    const fbIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="#ffffff"><path d="M24 12.1C24 5.4 18.6 0 12 0S0 5.4 0 12.1c0 6 4.4 11 10.1 11.9v-8.4H7.1v-3.5h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9v2.2h3.3l-.5 3.5h-2.8V24C19.6 23.1 24 18.1 24 12.1z"/></svg>`;

    root.innerHTML = `
      <div class="login-shell">
        <div class="login-hero">
          <div class="login-logo-big">
            ${s.academy.logoUrl ? `<img src="${s.academy.logoUrl}" alt="${esc(s.academy.name)}" class="avatar-img">` : '🥋'}
          </div>
          <h1 style="font-size:26px;font-weight:900;letter-spacing:-0.03em;">TatameFlow</h1>
          <p class="small" style="margin-top:4px;">${esc(s.academy.name)} • Acesso unificado para Alunos, Professores e Dono</p>
        </div>

        <section class="card">
          <div class="stack" style="gap:10px;">
            <button type="button" id="btn-oauth-google" class="btn btn-google btn-block">
              ${googleIcon}<span>Continuar com Google (Gmail)</span>
            </button>
            <button type="button" id="btn-oauth-facebook" class="btn btn-facebook btn-block">
              ${fbIcon}<span>Continuar com Facebook</span>
            </button>
          </div>

          <div class="or-divider">ou entre com e-mail e senha</div>

          <form id="form-unified-login" class="stack">
            <div class="field">
              <label>E-mail</label>
              <input name="email" type="email" required placeholder="seuemail@gmail.com">
            </div>
            <div class="field">
              <label>Senha ou PIN de Administrador</label>
              <input name="password" type="password" required placeholder="••••••••">
            </div>
            <button type="submit" class="btn btn-primary btn-block">🔓 Entrar no TatameFlow</button>
          </form>

          <div class="divider"></div>
          <button type="button" id="btn-login-signup" class="btn btn-secondary btn-block btn-sm">
            📝 Sou aluno novo — Cadastrar com código da academia
          </button>
        </section>

        <section class="card" style="padding:14px;">
          <div class="between" style="margin-bottom:8px;">
            <span class="small" style="font-weight:700;">⚡ Teste rápido (Demonstração)</span>
            <span class="badge badge-live">${cloudOn ? 'Nuvem Ativa' : 'Modo Local'}</span>
          </div>
          <div class="row" style="gap:8px;">
            <button type="button" id="btn-demo-student" class="btn btn-secondary btn-sm" style="flex:1;">📱 Entrar como Aluno</button>
            <button type="button" id="btn-demo-owner" class="btn btn-primary btn-sm" style="flex:1;">🔐 Entrar como Dono</button>
          </div>
          <p class="small" style="margin-top:8px;">Acesso de Super Admin / Dono: <strong>${esc(s.academy.superAdminEmail || 'keroak0211@gmail.com')}</strong> e PIN <strong>1234</strong>.</p>
        </section>
      </div>
    `;

    root.querySelector('#btn-oauth-google').addEventListener('click', async () => {
      const res = await global.TatamePro.Cloud.signInWithOAuth('google');
      if (res.mode === 'local_demo') {
        enterAsStudent();
        toast('Conectado via Google (modo demo)! Na nuvem Supabase puxa nome e foto automaticamente.');
      } else if (!res.ok) {
        toast(res.reason || 'Falha no login Google.', true);
      }
    });

    root.querySelector('#btn-oauth-facebook').addEventListener('click', async () => {
      const res = await global.TatamePro.Cloud.signInWithOAuth('facebook');
      if (res.mode === 'local_demo') {
        enterAsStudent();
        toast('Conectado via Facebook (modo demo)! Pronto para OAuth real no Supabase.');
      } else if (!res.ok) {
        toast(res.reason || 'Falha no login Facebook.', true);
      }
    });

    root.querySelector('#form-unified-login').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const email = String(fd.get('email') || '').trim().toLowerCase();
      const pass = String(fd.get('password') || '').trim();

      if (global.TatamePro.Cloud && global.TatamePro.Cloud.isCloudConfigured()) {
        const res = await global.TatamePro.Cloud.signInWithEmail(email, pass);
        if (!res.ok) {
          toast(res.reason || 'E-mail ou senha inválidos.', true);
          return;
        }
      }

      const superEmail = (s.academy.superAdminEmail || 'keroak0211@gmail.com').trim().toLowerCase();
      if (email === superEmail || email.includes('dono') || email.includes('admin') || email.includes('mestre')) {
        const check = await Store.verifyAdminPin(pass);
        if (check.ok) {
          enterAsOwner(email === superEmail ? 'super_admin' : 'owner');
          toast(email === superEmail ? '👑 Bem-vindo, Super Admin! Controle total liberado.' : 'Bem-vindo ao Painel do Dono / Administrador!');
        } else {
          toast(check.reason || 'PIN de administrador incorreto.', true);
        }
      } else {
        enterAsStudent();
        toast('Login realizado! Bom treino no tatame! 🥋');
      }
    });

    root.querySelector('#btn-login-signup').addEventListener('click', () => {
      AppState.view = 'signup';
      render();
    });

    root.querySelector('#btn-demo-student').addEventListener('click', () => {
      enterAsStudent();
      toast('Entrou na visão do Aluno (Lucas Ferreira).');
    });

    root.querySelector('#btn-demo-owner').addEventListener('click', () => {
      openAdminPinModal('owner');
    });
  }

  function enterAsStudent() {
    AppState.authRole = 'student';
    AppState.adminUnlocked = false;
    AppState.view = 'student';
    saveSession('student');
    render();
  }

  function enterAsOwner(roleOverride) {
    AppState.authRole = roleOverride || 'owner';
    AppState.adminUnlocked = true;
    AppState.adminLastActivity = Date.now();
    AppState.view = 'owner';
    saveSession(AppState.authRole);
    render();
  }

  function logout() {
    AppState.authRole = null;
    AppState.adminUnlocked = false;
    AppState.view = 'login';
    saveSession(null);
    render();
    toast('Você saiu da sua conta com segurança.');
  }

  global.TatamePro = global.TatamePro || {};
  global.TatamePro._communityDraft = AppState.communityDraft;

  function resizeWideImageToDataUrl(file, maxW) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const limit = maxW || 720;
          const scale = Math.min(1, limit / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function resetSignupDraft() {
    AppState.signupDraft = { inviteCode: '', name: '', nickname: '', phone: '', experienceNote: '', avatarPhoto: '', avatarSticker: '' };
  }

  function resizeImageToDataUrl(file, maxSize) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const side = maxSize || 220;
          const canvas = document.createElement('canvas');
          canvas.width = side;
          canvas.height = side;
          const ctx = canvas.getContext('2d');
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, side, side);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function openAvatarPickerModal(studentId, onPickOverride) {
    const Store = global.TatamePro.Store;
    const Catalog = global.TatamePro.Catalog;
    const s = Store.getState();
    const stu = studentId === '__signup__' ? AppState.signupDraft : s.students.find((x) => x.id === studentId);
    if (!stu) return;

    const current = {
      avatarPhoto: stu.avatarPhoto || '',
      avatarSticker: stu.avatarSticker || '',
    };

    const container = document.getElementById('app-modal');
    const drawModal = () => {
      container.innerHTML = `
        <div class="modal-backdrop" id="avatar-backdrop">
          <div class="modal-card" style="max-width:460px;">
            <div class="between" style="margin-bottom:10px;">
              <div class="card-title">📷 Foto ou Figurinha do Lutador</div>
              <button class="btn-ghost" id="btn-close-avatar">✕</button>
            </div>
            <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
              ${Catalog.renderAvatar({ name: stu.name || 'Lutador', avatarColor: stu.avatarColor || '#e11d48', avatarPhoto: current.avatarPhoto, avatarSticker: current.avatarSticker }, { size: 'lg' })}
              <div class="stack" style="flex:1;gap:6px;">
                <label class="btn btn-primary btn-sm" style="cursor:pointer;">
                  🖼️ Escolher Foto do Dispositivo
                  <input type="file" id="avatar-file-input" accept="image/*" style="display:none;">
                </label>
                <button type="button" id="btn-clear-avatar" class="btn btn-secondary btn-sm">Usar apenas iniciais</button>
              </div>
            </div>
            <div class="small" style="font-weight:700;">Ou escolha uma figurinha pronta:</div>
            <div class="stickers-grid">
              ${Catalog.AVATAR_STICKERS.map(
                (st) => `
                <button type="button" class="sticker-opt ${!current.avatarPhoto && current.avatarSticker === st.id ? 'selected' : ''}" data-pick-sticker="${st.id}">
                  <div class="sticker-preview-tile" style="background:${st.bg};">${st.emoji}</div>
                  <span class="lbl">${st.label}</span>
                </button>
              `
              ).join('')}
            </div>
            <button type="button" id="btn-save-avatar" class="btn btn-emerald btn-block" style="margin-top:8px;">✅ Salvar Foto / Figurinha</button>
          </div>
        </div>
      `;

      container.querySelector('#btn-close-avatar').addEventListener('click', closeModal);
      container.querySelector('#avatar-backdrop').addEventListener('click', (e) => {
        if (e.target.id === 'avatar-backdrop') closeModal();
      });

      container.querySelector('#avatar-file-input').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          current.avatarPhoto = await resizeImageToDataUrl(file, 220);
          current.avatarSticker = '';
          drawModal();
        } catch {
          toast('Não foi possível ler esta imagem.', true);
        }
      });

      container.querySelector('#btn-clear-avatar').addEventListener('click', () => {
        current.avatarPhoto = '';
        current.avatarSticker = '';
        drawModal();
      });

      container.querySelectorAll('[data-pick-sticker]').forEach((btn) => {
        btn.addEventListener('click', () => {
          current.avatarPhoto = '';
          current.avatarSticker = btn.dataset.pickSticker;
          drawModal();
        });
      });

      container.querySelector('#btn-save-avatar').addEventListener('click', () => {
        if (onPickOverride) {
          onPickOverride(current);
        } else {
          Store.updateStudentAvatar(studentId, current);
        }
        closeModal();
        toast('Foto / figurinha atualizada com sucesso!');
      });
    };

    drawModal();
  }

  let toastTimer = null;

  function toast(msg, isError) {
    let el = document.getElementById('app-toast');
    if (el) el.remove();
    el = document.createElement('div');
    el.id = 'app-toast';
    el.className = `toast ${isError ? 'error' : ''}`;
    el.textContent = msg;
    document.body.appendChild(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.remove(), 3400);
  }

  function closeModal() {
    stopCamera();
    const m = document.getElementById('app-modal');
    if (m) m.innerHTML = '';
  }

  function stopCamera() {
    if (AppState.scanLoopId) {
      cancelAnimationFrame(AppState.scanLoopId);
      AppState.scanLoopId = null;
    }
    if (AppState.cameraStream) {
      AppState.cameraStream.getTracks().forEach((t) => t.stop());
      AppState.cameraStream = null;
    }
  }

  function openAdminPinModal(targetView) {
    const s = global.TatamePro.Store.getState();
    const container = document.getElementById('app-modal');
    container.innerHTML = `
      <div class="modal-backdrop" id="pin-backdrop">
        <div class="modal-card">
          <div class="between" style="margin-bottom:10px;">
            <div class="card-title">🔐 Acesso do Administrador</div>
            <button class="btn-ghost" id="btn-close-pin">✕</button>
          </div>
          <p class="muted" style="margin-bottom:14px;">
            Área exclusiva do dono da academia (<strong>${s.academy.ownerName}</strong>). Digite o PIN de administrador para gerenciar alunos, faixas e o QR Code.
          </p>
          <form id="form-admin-pin" class="stack">
            <div class="field">
              <label>PIN do Administrador (protegido por SHA-256)</label>
              <input name="pin" id="admin-pin-input" type="password" inputmode="numeric" placeholder="Digite o PIN" required autofocus>
            </div>
            <div class="small">${s.academy.pinIsDefault !== false ? '💡 PIN inicial de demonstração: <strong>1234</strong> (altere dentro do painel).' : '🛡️ PIN personalizado ativo (bloqueio automático após 5 erros).'}</div>
            <button type="submit" class="btn btn-primary btn-block">🔓 Entrar no Painel do Dono</button>
          </form>
        </div>
      </div>
    `;

    container.querySelector('#btn-close-pin').addEventListener('click', closeModal);
    container.querySelector('#pin-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'pin-backdrop') closeModal();
    });
    container.querySelector('#form-admin-pin').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pin = container.querySelector('#admin-pin-input').value.trim();
      const res = await global.TatamePro.Store.verifyAdminPin(pin);
      if (res.ok) {
        closeModal();
        enterAsOwner();
        toast('Bem-vindo ao Painel do Administrador!');
      } else {
        toast(res.reason || 'PIN incorreto.', true);
      }
    });
  }

  function openQrScannerModal(studentId, modalityId, isCheckout) {
    const Store = global.TatamePro.Store;
    const s = Store.getState();
    const mod = s.modalities.find((m) => m.id === modalityId);
    const container = document.getElementById('app-modal');

    container.innerHTML = `
      <div class="modal-backdrop" id="qr-backdrop">
        <div class="modal-card">
          <div class="between">
            <div class="card-title">📷 ${isCheckout ? 'Check-out por QR Code' : 'Check-in por QR Code'}</div>
            <button class="btn-ghost" id="btn-close-qr">✕</button>
          </div>
          <p class="small" style="margin-top:4px;">
            Modalidade: <strong>${mod ? `${mod.icon} ${mod.name}` : modalityId}</strong>
          </p>
          <div class="scanner-box" id="scanner-box">
            <video id="qr-video" playsinline muted style="display:none;"></video>
            <div id="scanner-placeholder" style="text-align:center;padding:18px;">
              <div style="font-size:34px;margin-bottom:6px;">📲</div>
              <div style="font-weight:700;font-size:14px;">Câmera pronta para ler o QR da Recepção</div>
              <div class="small" style="margin-top:4px;">Toque abaixo para abrir a câmera ou simular leitura instantânea.</div>
            </div>
            <div class="scan-laser"></div>
          </div>
          <div class="stack">
            <button id="btn-simulate-qr" class="btn btn-emerald btn-block">
              ⚡ ${isCheckout ? 'Simular Leitura do QR de Saída' : 'Simular Leitura do QR da Recepção'}
            </button>
            <button id="btn-start-camera" class="btn btn-secondary btn-block">🎥 Abrir Câmera Real do Celular / PC</button>
            <form id="form-manual-qr" class="row" style="gap:6px;">
              <input name="code" placeholder="Ou cole o código do QR..." style="flex:1;background:var(--bg-elev);border:1px solid var(--border-strong);border-radius:10px;padding:8px 10px;font-size:12px;">
              <button type="submit" class="btn btn-secondary btn-sm">Validar</button>
            </form>
          </div>
        </div>
      </div>
    `;

    const handleScannedCode = (code) => {
      const check = Store.validateQrPayload(code);
      if (!check.ok) {
        toast(check.reason, true);
        return;
      }
      if (isCheckout) {
        const res = Store.checkOut(studentId);
        if (res.ok) {
          closeModal();
          toast(`✅ Check-out registrado! Treino salvo (${Store.formatHours(res.session.durationMin / 60)}).`);
        }
      } else {
        const res = Store.checkIn(studentId, modalityId);
        if (res.ok) {
          closeModal();
          toast(`🥋 Check-in confirmado em ${mod ? mod.shortName : ''}! Bom treino!`);
        } else {
          toast(res.reason, true);
        }
      }
    };

    container.querySelector('#btn-close-qr').addEventListener('click', closeModal);
    container.querySelector('#qr-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'qr-backdrop') closeModal();
    });

    container.querySelector('#btn-simulate-qr').addEventListener('click', () => {
      handleScannedCode(Store.getCurrentQrPayload());
    });

    container.querySelector('#form-manual-qr').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = new FormData(e.target).get('code');
      handleScannedCode(val);
    });

    container.querySelector('#btn-start-camera').addEventListener('click', async () => {
      const video = container.querySelector('#qr-video');
      const ph = container.querySelector('#scanner-placeholder');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast('Câmera não disponível neste navegador. Use a simulação ou código manual.', true);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        AppState.cameraStream = stream;
        video.srcObject = stream;
        video.style.display = 'block';
        ph.style.display = 'none';
        await video.play();

        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          const tick = async () => {
            if (!AppState.cameraStream) return;
            try {
              const codes = await detector.detect(video);
              if (codes && codes.length > 0) {
                handleScannedCode(codes[0].rawValue);
                return;
              }
            } catch {}
            AppState.scanLoopId = requestAnimationFrame(tick);
          };
          tick();
        } else {
          toast('Câmera aberta! Para leitura automática no iPhone/Safari use Chrome ou o botão de simulação.');
        }
      } catch {
        toast('Permissão de câmera negada ou indisponível. Use o botão de simulação!', true);
      }
    });
  }

  function openPromoteModal(studentId) {
    const Store = global.TatamePro.Store;
    const s = Store.getState();
    const stu = s.students.find((x) => x.id === studentId);
    if (!stu) return;
    const enabledMods = s.modalities.filter((m) => m.enabled);
    const defaultModId = (stu.enrollments[0] && stu.enrollments[0].modalityId) || enabledMods[0].id;

    const container = document.getElementById('app-modal');
    const buildGradeOptions = (modId) => {
      const mod = s.modalities.find((m) => m.id === modId) || enabledMods[0];
      const enr = stu.enrollments.find((e) => e.modalityId === mod.id);
      const curIdx = enr ? enr.gradeIndex : 0;
      return {
        mod,
        curStripes: enr ? enr.stripes : 0,
        options: mod.grades.map((g, idx) => `<option value="${idx}" ${idx === curIdx ? 'selected' : ''}>${mod.gradeLabel} ${g.name}</option>`).join(''),
      };
    };

    const init = buildGradeOptions(defaultModId);

    container.innerHTML = `
      <div class="modal-backdrop" id="promo-backdrop">
        <div class="modal-card">
          <div class="between" style="margin-bottom:10px;">
            <div class="card-title">🥋 Graduar ${stu.name}</div>
            <button class="btn-ghost" id="btn-close-promo">✕</button>
          </div>
          <form id="form-promote" class="stack">
            <div class="field">
              <label>Arte Marcial</label>
              <select name="modalityId" id="promo-mod">
                ${enabledMods.map((m) => `<option value="${m.id}" ${m.id === defaultModId ? 'selected' : ''}>${m.icon} ${m.name}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label>Nova Faixa / Prajied / Nível</label>
              <select name="gradeIndex" id="promo-grade">${init.options}</select>
            </div>
            <div class="field" id="promo-stripes-wrap" style="display:${init.mod.maxStripes ? 'flex' : 'none'};">
              <label>Graus na faixa (0 a ${init.mod.maxStripes})</label>
              <input name="stripes" id="promo-stripes" type="number" min="0" max="${init.mod.maxStripes}" value="${init.curStripes}">
            </div>
            <button type="submit" class="btn btn-emerald btn-block">🏆 Confirmar Graduação</button>
          </form>
        </div>
      </div>
    `;

    container.querySelector('#btn-close-promo').addEventListener('click', closeModal);
    container.querySelector('#promo-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'promo-backdrop') closeModal();
    });

    const modSel = container.querySelector('#promo-mod');
    modSel.addEventListener('change', () => {
      const next = buildGradeOptions(modSel.value);
      container.querySelector('#promo-grade').innerHTML = next.options;
      const wrap = container.querySelector('#promo-stripes-wrap');
      const inp = container.querySelector('#promo-stripes');
      wrap.style.display = next.mod.maxStripes ? 'flex' : 'none';
      inp.max = next.mod.maxStripes;
      inp.value = next.curStripes;
    });

    container.querySelector('#form-promote').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Store.updateStudentEnrollment(studentId, fd.get('modalityId'), fd.get('gradeIndex'), fd.get('stripes'));
      closeModal();
      toast(`🎉 Graduação de ${stu.name} atualizada e registrada no histórico!`);
    });
  }

  function setView(view) {
    if ((view === 'owner' || view === 'kiosk') && !AppState.adminUnlocked) {
      openAdminPinModal(view);
      return;
    }
    AppState.view = view;
    render();
  }

  function lockAdmin() {
    logout();
  }

  const MODE_KEY = 'tatamepro_color_mode';

  function getColorMode() {
    try {
      return localStorage.getItem(MODE_KEY) || 'light';
    } catch {
      return 'light';
    }
  }

  function applyColorMode(mode) {
    const m = mode === 'dark' ? 'dark' : 'light';
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {}
    document.body.dataset.mode = m;
    const btn = document.getElementById('btn-toggle-darkmode');
    if (btn) {
      btn.textContent = m === 'dark' ? '☀️' : '🌙';
      btn.title = m === 'dark' ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro';
    }
  }

  function render() {
    const s = global.TatamePro.Store.getState();
    const root = document.getElementById('app-root');
    const brandName = document.getElementById('topbar-academy-name');
    if (brandName) brandName.textContent = s.academy.name;
    const brandLogo = document.querySelector('.brand-logo');
    if (brandLogo) {
      brandLogo.innerHTML = s.academy.logoUrl
        ? `<img src="${s.academy.logoUrl}" alt="${s.academy.name}" class="avatar-img" style="border-radius:11px;">`
        : '🥋';
    }
    document.body.dataset.theme = s.academy.themeId || 'clean-sport';
    applyColorMode(getColorMode());
    if (s.academy.brandColor) {
      document.documentElement.style.setProperty('--crimson', s.academy.brandColor);
    }

    const logoutBtn = document.getElementById('btn-topbar-logout');
    const roleBadge = document.getElementById('topbar-role-badge');
    const loggedIn = AppState.view === 'student' || AppState.view === 'owner' || AppState.view === 'kiosk';
    if (logoutBtn) logoutBtn.style.display = loggedIn ? 'inline-flex' : 'none';
    if (roleBadge) {
      roleBadge.style.display = loggedIn ? 'inline-flex' : 'none';
      roleBadge.textContent =
        AppState.authRole === 'super_admin'
          ? '👑 Super Admin'
          : AppState.authRole === 'owner'
            ? '🔐 Dono / Admin'
            : '🥋 Aluno';
    }

    const helpers = {
      rerender: render,
      toast,
      setView,
      lockAdmin,
      openQrScannerModal,
      openPromoteModal,
      openAvatarPickerModal,
      resizeImageToDataUrl,
      resizeWideImageToDataUrl,
      signupDraft: AppState.signupDraft,
      communityDraft: AppState.communityDraft,
      resetSignupDraft,
    };

    if (AppState.view === 'login') {
      renderLoginScreen(root);
    } else if (AppState.view === 'student') {
      global.TatamePro.StudentUI.render(root, helpers);
    } else if (AppState.view === 'signup') {
      global.TatamePro.StudentUI.renderInviteSignup(root, helpers, AppState.prefillInviteCode);
    } else if (AppState.view === 'kiosk') {
      global.TatamePro.OwnerUI.renderKiosk(root, helpers);
    } else {
      global.TatamePro.OwnerUI.render(root, helpers);
    }
  }

  // Loop leve de 1 segundo para atualizar cronômetros ativos e renovação do QR dinâmico
  let lastMinuteBucket = Math.floor(Date.now() / 60000);
  setInterval(() => {
    const Store = global.TatamePro.Store;
    document.querySelectorAll('[data-live-timer]').forEach((el) => {
      const startTs = Number(el.dataset.liveTimer);
      if (startTs) el.textContent = Store.formatElapsed(startTs);
    });

    const nowBucket = Math.floor(Date.now() / 60000);
    if (nowBucket !== lastMinuteBucket) {
      lastMinuteBucket = nowBucket;
      if (AppState.view === 'owner' || AppState.view === 'kiosk') {
        render();
      }
    }

    // Bloqueio automático de segurança após 15 min de inatividade no Painel do Dono
    if (AppState.adminUnlocked && AppState.view === 'owner' && AppState.adminLastActivity && Date.now() - AppState.adminLastActivity > 15 * 60000) {
      lockAdmin();
      toast('Painel trancado automaticamente por inatividade (segurança).');
    }
  }, 1000);

  ['click', 'keydown'].forEach((evt) => {
    document.addEventListener(evt, () => {
      if (AppState.adminUnlocked) AppState.adminLastActivity = Date.now();
    });
  });

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const inv = params.get('convite');
    const savedRole = loadSession();
    if (inv) {
      AppState.prefillInviteCode = inv.trim().toUpperCase();
      AppState.view = 'signup';
    } else if (savedRole === 'student') {
      AppState.authRole = 'student';
      AppState.view = 'student';
    } else if (savedRole === 'owner' || savedRole === 'super_admin') {
      AppState.authRole = savedRole;
      AppState.adminUnlocked = true;
      AppState.adminLastActivity = Date.now();
      AppState.view = 'owner';
    } else {
      AppState.view = 'login';
    }
    global.TatamePro.Store.subscribe(() => render());
    const logoutBtn = document.getElementById('btn-topbar-logout');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);
    const modeBtn = document.getElementById('btn-toggle-darkmode');
    if (modeBtn) {
      modeBtn.addEventListener('click', () => {
        const next = getColorMode() === 'dark' ? 'light' : 'dark';
        applyColorMode(next);
        toast(next === 'dark' ? '🌙 Tema Escuro ativado!' : '☀️ Tema Claro ativado!');
      });
    }
    render();
  });
})(typeof window !== 'undefined' ? window : globalThis);
