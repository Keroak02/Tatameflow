/* Interface do Aluno — Mobile-first (Android / iOS PWA) */
(function (global) {
  'use strict';

  const stateUI = {
    tab: 'home', // 'home' | 'community' | 'grades' | 'ranking' | 'card' | 'events'
    selectedModalityId: null,
    rankingMode: 'hours', // 'hours' | 'grade'
    rankingModalityId: 'all',
  };

  function initials(name) {
    return (name || '?')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }

  function esc(v) {
    return global.TatamePro.Security ? global.TatamePro.Security.escapeHtml(v) : String(v == null ? '' : v);
  }

  function renderStudentApp(root, helpers) {
    const Store = global.TatamePro.Store;
    const Catalog = global.TatamePro.Catalog;
    const s = Store.getState();
    const enabledMods = s.modalities.filter((m) => m.enabled);

    const stu = s.students.find((x) => x.id === s.selectedStudentId) || s.students[0];
    if (!stu) {
      root.innerHTML = `<div class="student-shell"><div class="card">Nenhum aluno cadastrado ainda. Peça ao dono da academia para cadastrar você!</div></div>`;
      return;
    }

    const stats = Store.getStudentStats(stu.id);
    if (!stateUI.selectedModalityId || !enabledMods.some((m) => m.id === stateUI.selectedModalityId)) {
      stateUI.selectedModalityId = (stu.enrollments[0] && stu.enrollments[0].modalityId) || (enabledMods[0] && enabledMods[0].id);
    }

    const studentSwitcher = `
      <div class="student-bar">
        <div class="row" style="gap:10px;">
          ${Catalog.renderAvatar(stu, { size: 'sm', editable: true, studentId: stu.id })}
          <div>
            <div style="font-size:13px;font-weight:700;">${stu.name}</div>
            <div class="small">${s.academy.name} • <span style="color:#fb7185;cursor:pointer;" data-edit-avatar="${stu.id}">Trocar foto/figurinha</span></div>
          </div>
        </div>
        <div class="row" style="gap:6px;">
          <select id="stu-switcher" aria-label="Trocar aluno de teste">
            ${s.students.map((st) => `<option value="${st.id}" ${st.id === stu.id ? 'selected' : ''}>${st.name}</option>`).join('')}
          </select>
          <button id="btn-open-signup" class="btn btn-secondary btn-sm" title="Simular novo aluno entrando pelo link de convite">➕ Sou Novo</button>
        </div>
      </div>
    `;

    let bodyHtml = '';

    if (stateUI.tab === 'home') {
      bodyHtml = renderHomeTab(s, stu, stats, enabledMods, Catalog, Store);
    } else if (stateUI.tab === 'grades') {
      bodyHtml = renderGradesTab(s, stu, stats, enabledMods, Catalog, Store);
    } else if (stateUI.tab === 'community') {
      bodyHtml = renderCommunityTab(s, stu, enabledMods, Catalog, Store);
    } else if (stateUI.tab === 'ranking') {
      bodyHtml = renderRankingTab(s, stu, Catalog, Store);
    } else if (stateUI.tab === 'card') {
      bodyHtml = renderFighterCardTab(s, stu, stats, Catalog, Store);
    } else {
      bodyHtml = renderEventsTab(s, stats, Store);
    }

    const urgent = s.urgentNotice && !(s.urgentNotice.dismissedBy || []).includes(stu.id) ? s.urgentNotice : null;
    const urgentBanner = urgent
      ? `
        <div class="card" style="padding:13px 15px;border-color:rgba(245,158,11,0.55);background:linear-gradient(135deg,rgba(245,158,11,0.18),var(--bg-card));">
          <div class="between" style="margin-bottom:4px;">
            <span class="badge badge-warn">🔔 COMUNICADO DO MESTRE</span>
            <button id="btn-dismiss-notice" class="btn-ghost small" style="padding:2px 6px;">OK, entendi ✓</button>
          </div>
          <p style="font-size:13px;font-weight:600;line-height:1.45;">${esc(urgent.message)}</p>
        </div>
      `
      : '';

    const I = Catalog.ICONS;

    root.innerHTML = `
      <div class="student-shell">
        ${studentSwitcher}
        ${urgentBanner}
        ${bodyHtml}
      </div>
      <nav class="bottom-nav" aria-label="Navegação do aluno">
        <button class="bottom-nav-btn ${stateUI.tab === 'home' ? 'active' : ''}" data-stu-tab="home">
          ${I.home}<span>Início</span>
        </button>
        <button class="bottom-nav-btn ${stateUI.tab === 'community' ? 'active' : ''}" data-stu-tab="community">
          ${I.mural}<span>Mural</span>
        </button>
        <button class="bottom-nav-btn" id="nav-quick-qr">
          ${I.qr}<span>Check-in</span>
        </button>
        <button class="bottom-nav-btn ${stateUI.tab === 'ranking' ? 'active' : ''}" data-stu-tab="ranking">
          ${I.trophy}<span>Ranking</span>
        </button>
        <button class="bottom-nav-btn ${stateUI.tab === 'card' || stateUI.tab === 'grades' || stateUI.tab === 'events' ? 'active' : ''}" data-stu-tab="card">
          ${I.user}<span>Perfil</span>
        </button>
      </nav>
    `;

    // Bindings
    const btnDismissNotice = root.querySelector('#btn-dismiss-notice');
    if (btnDismissNotice) {
      btnDismissNotice.addEventListener('click', () => {
        Store.dismissUrgentNotice(stu.id);
      });
    }

    const sw = root.querySelector('#stu-switcher');
    if (sw) {
      sw.addEventListener('change', (e) => {
        Store.selectStudent(e.target.value);
      });
    }

    const btnSignup = root.querySelector('#btn-open-signup');
    if (btnSignup) {
      btnSignup.addEventListener('click', () => helpers.setView('signup'));
    }

    root.querySelectorAll('[data-edit-avatar]').forEach((el) => {
      el.addEventListener('click', () => helpers.openAvatarPickerModal(el.dataset.editAvatar));
    });

    root.querySelectorAll('[data-stu-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stateUI.tab = btn.dataset.stuTab;
        helpers.rerender();
      });
    });

    root.querySelectorAll('[data-pick-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stateUI.selectedModalityId = btn.dataset.pickMod;
        helpers.rerender();
      });
    });

    const btnOpenScan = root.querySelector('#btn-open-qr-scan');
    if (btnOpenScan) {
      btnOpenScan.addEventListener('click', () => {
        helpers.openQrScannerModal(stu.id, stateUI.selectedModalityId, Boolean(stats.active));
      });
    }

    const navQuickQr = root.querySelector('#nav-quick-qr');
    if (navQuickQr) {
      navQuickQr.addEventListener('click', () => {
        helpers.openQrScannerModal(stu.id, stats.active ? stats.active.modalityId : stateUI.selectedModalityId, Boolean(stats.active));
      });
    }

    root.querySelectorAll('[data-rank-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stateUI.rankingMode = btn.dataset.rankMode;
        helpers.rerender();
      });
    });

    const rankModSel = root.querySelector('#rank-mod-filter');
    if (rankModSel) {
      rankModSel.addEventListener('change', (e) => {
        stateUI.rankingModalityId = e.target.value;
        helpers.rerender();
      });
    }

    const btnCheckoutNow = root.querySelector('#btn-checkout-now');
    if (btnCheckoutNow) {
      btnCheckoutNow.addEventListener('click', () => {
        helpers.openQrScannerModal(stu.id, stats.active.modalityId, true);
      });
    }

    const btnQuickCheckout60 = root.querySelector('#btn-checkout-sim60');
    if (btnQuickCheckout60) {
      btnQuickCheckout60.addEventListener('click', () => {
        const res = Store.checkOut(stu.id, { simulateMinutes: 75 });
        if (res.ok) helpers.toast('Check-out concluído! +1h 15m somados ao seu treino.');
      });
    }

    const btnShareCard = root.querySelector('#btn-share-card');
    if (btnShareCard) {
      btnShareCard.addEventListener('click', () => {
        const lines = stu.enrollments.map((enr) => {
          const m = s.modalities.find((x) => x.id === enr.modalityId);
          const g = m && m.grades[enr.gradeIndex];
          return m ? `${m.icon} ${m.shortName}: ${m.gradeLabel} ${g ? g.name : ''}${enr.stripes ? ` (${enr.stripes}º grau)` : ''}` : '';
        });
        const summary = `🥋 Carteirinha ${s.academy.name}\nLutador: ${stu.name}\n${lines.join('\n')}\n⏱️ Total de tatame: ${Store.formatHours(stats.totalHours)}\n🔥 Ofensiva: ${stats.streakWeeks} semana(s)`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(summary).then(() => helpers.toast('Resumo da carteirinha copiado! Cole no WhatsApp ou Stories.'));
        } else {
          helpers.toast('Carteirinha pronta para compartilhar!');
        }
      });
    }

    const btnCopyPix = root.querySelector('#btn-copy-pix');
    if (btnCopyPix) {
      btnCopyPix.addEventListener('click', () => {
        const pix = s.academy.pixKey || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(pix).then(() => helpers.toast('Chave Pix copiada! Cole no app do seu banco.'));
        } else {
          helpers.toast(`Chave Pix: ${pix}`);
        }
      });
    }

    const btnNotifyPaid = root.querySelector('#btn-notify-paid');
    if (btnNotifyPaid) {
      btnNotifyPaid.addEventListener('click', () => {
        Store.reportPaymentByStudent(stu.id);
        helpers.toast('Aviso enviado! O dono da academia vai confirmar seu pagamento.');
      });
    }

    root.querySelectorAll('[data-rsvp-class]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.toggleClassRsvp(btn.dataset.rsvpClass, stu.id);
        helpers.toast('Presença na aula atualizada!');
      });
    });

    root.querySelectorAll('[data-like-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.togglePostLike(btn.dataset.likePost, stu.id);
      });
    });

    root.querySelectorAll('[data-delete-my-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.deleteCommunityPost(btn.dataset.deleteMyPost, false);
        helpers.toast('Foto removida do mural.');
      });
    });

    const postPhotoInput = root.querySelector('#community-photo-input');
    if (postPhotoInput) {
      postPhotoInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          helpers.communityDraft.photoUrl = await helpers.resizeWideImageToDataUrl(file, 720);
          helpers.rerender();
        } catch {
          helpers.toast('Não foi possível ler essa foto.', true);
        }
      });
    }

    const formPost = root.querySelector('#form-new-post');
    if (formPost) {
      formPost.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(formPost);
        const res = Store.addCommunityPost({
          studentId: stu.id,
          modalityId: fd.get('modalityId'),
          caption: fd.get('caption'),
          photoUrl: helpers.communityDraft.photoUrl,
        });
        if (!res.ok) {
          helpers.toast(res.reason, true);
          return;
        }
        helpers.communityDraft.photoUrl = '';
        helpers.toast(
          res.pendingApproval
            ? '⏳ Publicação enviada! Aguardando aprovação do dono para aparecer no mural.'
            : '📸 Foto publicada na Comunidade do Tatame! Oss!'
        );
      });
    }
  }

  function renderHomeTab(s, stu, stats, enabledMods, Catalog, Store) {
    const theme = s.academy.themeId || 'neon-pro';
    const active = stats.active;
    const focusedMod = enabledMods.find((m) => m.id === stateUI.selectedModalityId) || enabledMods[0];
    const enr = focusedMod && stu.enrollments.find((e) => e.modalityId === focusedMod.id);
    const grade = focusedMod ? focusedMod.grades[enr ? enr.gradeIndex : 0] : { name: 'Branca', minHours: 0, targetHours: 80 };
    const nextGrade = focusedMod && enr ? focusedMod.grades[enr.gradeIndex + 1] : null;
    const modHours = focusedMod ? stats.hoursByModality[focusedMod.id] || 0 : stats.totalHours;
    const modSessions = focusedMod ? stats.sessionsByModality[focusedMod.id] || 0 : stats.totalSessions;
    const span = Math.max(1, (grade.targetHours || 100) - (grade.minHours || 0));
    const pct = enr ? Math.max(5, Math.min(100, Math.round(((modHours - (grade.minHours || 0)) / span) * 100))) : 0;
    const gradeSubtitle = focusedMod
      ? `${focusedMod.gradeLabel} ${grade.name}${enr && enr.stripes ? ` • ${enr.stripes} Grau${enr.stripes > 1 ? 's' : ''}` : ''}`
      : '';

    const latestPost = (s.posts && s.posts[0]) || null;
    const ranked = s.students
      .map((st) => ({ student: st, stats: Store.getStudentStats(st.id) }))
      .sort((a, b) => b.stats.totalHours - a.stats.totalHours);
    const myPos = ranked.findIndex((r) => r.student.id === stu.id) + 1;

    // Sessão ativa ao vivo (se já fez check-in)
    const liveTrainingCard = active
      ? (() => {
          const mod = s.modalities.find((m) => m.id === active.modalityId);
          return `
            <section class="card hero-checkin training-now">
              <div class="between">
                <span class="badge badge-live"><span class="pulse-dot"></span> TREINANDO AGORA</span>
                <span class="small">${mod ? `${mod.icon} ${esc(mod.shortName)}` : ''}</span>
              </div>
              <div class="timer-display" data-live-timer="${active.start}">${Store.formatElapsed(active.start)}</div>
              <p class="small" style="margin-bottom:12px;">Check-in às ${new Date(active.start).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.</p>
              <div class="stack">
                <button id="btn-checkout-now" class="btn btn-primary btn-block">📷 Escanear QR de Saída (Check-out)</button>
                <button id="btn-checkout-sim60" class="btn btn-secondary btn-block btn-sm">⚡ Finalizar simulando 1h15</button>
              </div>
            </section>
          `;
        })()
      : '';

    const scheduleHtml = (s.schedule || [])
      .slice(0, 3)
      .map((cls) => {
        const mod = s.modalities.find((m) => m.id === cls.modalityId);
        const going = (cls.rsvps || []).includes(stu.id);
        return `
          <div class="list-item">
            <div>
              <div style="font-size:13px;font-weight:700;">${mod ? mod.icon : '🥋'} ${esc(cls.day)} ${esc(cls.time)} — ${esc(cls.title)}</div>
              <div class="small">${esc(cls.instructor)} • ${(cls.rsvps || []).length} confirmado(s)</div>
            </div>
            <button class="btn btn-sm ${going ? 'btn-emerald' : 'btn-secondary'}" data-rsvp-class="${cls.id}">
              ${going ? '✅ Vou!' : '✋ Ir'}
            </button>
          </div>
        `;
      })
      .join('');

    // ====== MODELO 3: CLEAN SPORT MODERNO (FIEL À FOTO 3 BRANCA) ======
    if (theme === 'clean-sport') {
      const miniQr = global.TatamePro.QR.toSVG(Store.getCurrentQrPayload(), { size: 38, margin: 1, dark: '#0f172a', light: '#ffffff' });
      const pillClass = (id) => (['bjj', 'muaythai', 'judo', 'boxe'].includes(id) ? `mod-${id}` : 'mod-default');

      return `
        ${
          active
            ? liveTrainingCard
            : `
          <section class="clean-checkin-card">
            <div class="between">
              <div class="row" style="gap:12px;">
                <div class="clean-qr-icon-box">${Catalog.ICONS.qr}</div>
                <div>
                  <div style="font-size:18px;font-weight:800;letter-spacing:-0.02em;">Check-in QR Code</div>
                  <div class="small">${focusedMod ? `${focusedMod.icon} ${esc(focusedMod.shortName)}` : ''}</div>
                </div>
              </div>
              <div class="clean-mini-qr">${miniQr}</div>
            </div>
            <button id="btn-open-qr-scan" class="clean-enter-btn">Entrar no Treino</button>
          </section>
        `
        }

        <div class="clean-mod-pills">
          ${enabledMods
            .map(
              (m) => `
            <button class="clean-pill ${pillClass(m.id)} ${stateUI.selectedModalityId === m.id ? 'selected' : ''}" data-pick-mod="${m.id}">
              <span>${m.icon}</span><span>${esc(m.shortName)}</span>
            </button>
          `
            )
            .join('')}
        </div>

        <section class="card">
          <div class="between" style="margin-bottom:8px;">
            <div style="font-size:16px;font-weight:800;">Meu Progresso</div>
            <button class="btn-ghost small" data-stu-tab="grades" style="color:#1d63dc;font-weight:700;">Ver todas ›</button>
          </div>
          ${focusedMod ? Catalog.renderKnottedBeltSVG(focusedMod, enr ? enr.gradeIndex : 0, enr ? enr.stripes : 0) : ''}
          <div style="text-align:center;font-size:13px;font-weight:600;color:var(--text-muted);margin-top:4px;">${esc(gradeSubtitle)}</div>
          <div class="divider"></div>
          <div class="between">
            <div>
              <div class="small">Tempo de Treino</div>
              <div class="big-hours" style="margin:2px 0;">${Math.round(modHours)}h</div>
              <div class="small">Aulas registradas: <strong>${modSessions}</strong></div>
            </div>
            <div class="row" style="gap:10px;">
              ${Catalog.renderProgressRingSVG(pct, '#1d63dc', '#e2e8f0', 54)}
              <div style="max-width:110px;font-size:12px;line-height:1.3;">
                <strong>${pct}%</strong> para ${nextGrade ? esc(nextGrade.name) : 'o próximo grau'}
              </div>
            </div>
          </div>
        </section>

        <section class="card" style="cursor:pointer;" data-stu-tab="community">
          <div class="between" style="margin-bottom:10px;">
            <div style="font-size:16px;font-weight:800;">Mural da Comunidade</div>
            <span class="small" style="color:#1d63dc;font-weight:700;">Abrir ›</span>
          </div>
          ${
            latestPost && latestPost.photoUrl
              ? `<img src="${latestPost.photoUrl}" alt="Treino" style="width:100%;height:130px;object-fit:cover;border-radius:14px;margin-bottom:8px;">`
              : `<div class="post-banner ${latestPost ? latestPost.bannerPreset : 'bjj'}" style="border-radius:14px;padding:18px;margin-bottom:8px;color:#fff;">
                   <span style="font-size:28px;">🥋🥊</span>
                   <span style="font-size:12px;font-weight:700;">Galera no tatame • ${esc(s.academy.name)}</span>
                 </div>`
          }
          <div class="between">
            <span style="font-size:13px;font-weight:600;">${latestPost ? esc(latestPost.caption.slice(0, 44)) : 'Poste a foto do treino de hoje!'}</span>
            <span class="small">❤️ ${latestPost ? (latestPost.likes || []).length : 0}</span>
          </div>
        </section>

        <section class="card" style="cursor:pointer;" data-stu-tab="ranking">
          <div class="between" style="margin-bottom:6px;">
            <div style="font-size:16px;font-weight:800;">Ranking da Academia</div>
            <span class="small" style="color:#1d63dc;font-weight:700;">Ver faixas & horas ›</span>
          </div>
          <div class="between" style="font-size:13px;">
            <span>${ranked.slice(0, 3).map((r, i) => `${i + 1}º ${esc(r.student.nickname || r.student.name.split(' ')[0])}`).join(' &nbsp;•&nbsp; ')}</span>
            <strong>${Math.round(stats.totalHours)}h</strong>
          </div>
        </section>

        <section class="card">
          <div class="between" style="margin-bottom:10px;">
            <div style="font-size:15px;font-weight:800;">Próximas Aulas</div>
            <button class="btn-ghost small" data-stu-tab="events" style="color:#1d63dc;font-weight:700;">💳 Mensalidade ›</button>
          </div>
          <div class="stack">${scheduleHtml}</div>
        </section>
      `;
    }

    // ====== MODELO 2: DOJO OURO IMPERIAL (FIEL À FOTO 2 PRETO & OURO) ======
    if (theme === 'ouro-imperial') {
      return `
        <section class="gold-belt-card">
          <div class="between" style="align-items:flex-start;gap:10px;">
            <div>
              <div class="small" style="color:#d6c79c;">${focusedMod ? esc(focusedMod.name) : ''}</div>
              <div class="gold-title" style="margin-top:4px;">${focusedMod ? `${esc(focusedMod.gradeLabel)}<br>${esc(grade.name)}` : ''}</div>
              ${enr && enr.stripes ? `<div class="small" style="color:#fde68a;margin-top:4px;">${enr.stripes}º Grau</div>` : ''}
            </div>
            <div style="width:170px;">
              ${focusedMod ? Catalog.renderKnottedBeltSVG(focusedMod, enr ? enr.gradeIndex : 0, enr ? enr.stripes : 0) : ''}
            </div>
          </div>
          <div class="divider" style="background:rgba(212,175,55,0.2);"></div>
          <div class="between">
            <div>
              <div class="small">Tempo de Treino</div>
              <div class="big-hours" style="color:#fef08a;">${Math.round(modHours)}h</div>
            </div>
            <div class="row" style="gap:10px;">
              <div style="text-align:right;" class="small"><strong>${pct}%</strong><br>próx. nível</div>
              ${Catalog.renderProgressRingSVG(pct, '#eab308', 'rgba(212,175,55,0.2)', 50)}
            </div>
          </div>
        </section>

        ${
          active
            ? liveTrainingCard
            : `
          <button id="btn-open-qr-scan" class="gold-scanner-card">
            <div class="gold-scanner-badge">
              ${Catalog.ICONS.qr}
              <span>QR Code</span>
            </div>
            <div style="flex:1;">
              <div style="font-size:17px;font-weight:800;">Scanner de Presença</div>
              <div class="small" style="color:#d6c79c;">Toque para abrir • ${focusedMod ? esc(focusedMod.shortName) : ''}</div>
            </div>
            <span style="font-size:20px;color:#eab308;">›</span>
          </button>
        `
        }

        <div class="row" style="gap:8px;">
          ${enabledMods
            .map(
              (m) => `
            <button class="gold-pill ${stateUI.selectedModalityId === m.id ? 'selected' : ''}" data-pick-mod="${m.id}">
              <span>${m.icon}</span><span>${esc(m.shortName)}</span>
            </button>
          `
            )
            .join('')}
        </div>

        <div class="bento-two">
          <button class="bento-card" data-stu-tab="community">
            <div class="between" style="width:100%;">
              <strong style="font-size:14px;">Mural da<br>Comunidade</strong>
              <span style="color:#eab308;">›</span>
            </div>
            <div class="small">${latestPost ? esc(latestPost.caption.slice(0, 42)) + '...' : 'Poste sua foto!'}</div>
            <span class="small" style="color:#34d399;">✓ ${(s.posts || []).length} foto(s)</span>
          </button>
          <button class="bento-card" data-stu-tab="ranking">
            <div class="between" style="width:100%;">
              <strong style="font-size:14px;">Ranking</strong>
              <span style="color:#eab308;">›</span>
            </div>
            <div>
              <div style="font-size:16px;font-weight:900;color:#fef08a;">#${myPos} ${esc(stu.nickname || stu.name.split(' ')[0])}</div>
              <div class="small">${Math.round(stats.totalHours)}h • ${esc(grade.name)}</div>
            </div>
            <span class="small">Horas & Faixas</span>
          </button>
        </div>

        <section class="card">
          <div class="between" style="margin-bottom:10px;">
            <div style="font-size:15px;font-weight:800;">Próximas Aulas</div>
            <button class="btn-ghost small" data-stu-tab="events" style="color:#eab308;">💳 Plano ›</button>
          </div>
          <div class="stack">${scheduleHtml}</div>
        </section>
      `;
    }

    // ====== MODELO 1: TATAME NEON PRO (FIEL À FOTO 1 ESCURO & NEON VERMELHO) ======
    return `
      <div class="student-greet">
        <div>
          <h1>Olá, ${esc(stu.name)}</h1>
          <div class="small">${esc(gradeSubtitle)} • ${esc(s.academy.name)}</div>
        </div>
        <button class="btn-ghost" data-stu-tab="events" title="Mensalidade e Avisos">${Catalog.ICONS.bell}</button>
      </div>

      ${
        active
          ? liveTrainingCard
          : `
        <section class="neon-checkin-card">
          <div style="font-size:14px;font-weight:700;">Treino de Hoje • ${focusedMod ? esc(focusedMod.name) : 'Tatame Principal'}</div>
          <button id="btn-open-qr-scan" class="neon-qr-btn">
            ${Catalog.ICONS.qr}<span>Check-in QR Code</span>
          </button>
          <div style="text-align:center;">
            <span class="neon-confirm-pill">✓ Pronto para registrar • ${focusedMod ? esc(focusedMod.shortName) : ''}</span>
          </div>
        </section>
      `
      }

      <section class="card">
        <div class="between" style="margin-bottom:6px;">
          <div>
            <div style="font-size:16px;font-weight:800;">${esc(gradeSubtitle)}</div>
            <div class="small">Próximo Grau • ${pct}%</div>
          </div>
          <button class="btn-ghost small" data-stu-tab="grades">Trilha ›</button>
        </div>
        ${focusedMod ? Catalog.renderBeltGraphic(focusedMod, enr ? enr.gradeIndex : 0, enr ? enr.stripes : 0, false) : ''}
        <div style="margin-top:14px;">
          <div class="small">Tempo de Treino</div>
          <div class="big-hours" style="margin:2px 0;">${Math.round(modHours)}h</div>
          <div class="small">Ofensiva: 🔥 ${stats.streakWeeks} semana(s) seguida(s)</div>
        </div>
      </section>

      <div class="mod-grid-2">
        ${enabledMods
          .map(
            (m) => `
          <button class="neon-mod-tile ${stateUI.selectedModalityId === m.id ? 'selected' : ''}" data-pick-mod="${m.id}">
            <span class="row" style="gap:8px;"><span>${m.icon}</span><span>${esc(m.shortName)}</span></span>
            <span class="neon-dot"></span>
          </button>
        `
          )
          .join('')}
      </div>

      <div class="bento-two">
        <button class="bento-card" data-stu-tab="community">
          <strong style="font-size:14px;">Mural da Comunidade</strong>
          <div style="background:rgba(255,255,255,0.05);border-radius:10px;padding:8px;font-size:12px;">
            ${latestPost ? esc(latestPost.caption.slice(0, 44)) : 'Poste a foto do treino!'}
          </div>
          <div class="between small" style="width:100%;">
            <span>📸 Ver mural</span>
            <span>❤️ ${latestPost ? (latestPost.likes || []).length : 0}</span>
          </div>
        </button>

        <button class="bento-card" data-stu-tab="ranking">
          <strong style="font-size:14px;">Ranking</strong>
          <div class="stack" style="gap:3px;font-size:12px;color:var(--text-muted);">
            ${ranked
              .slice(0, 2)
              .map((r, i) => `<div>${i + 1}º ${esc(r.student.nickname || r.student.name.split(' ')[0])} — ${Math.round(r.stats.totalHours)}h</div>`)
              .join('')}
          </div>
          <div class="small" style="color:#fff;font-weight:700;">Você • ${myPos}º lugar</div>
        </button>
      </div>

      <section class="card">
        <div class="between" style="margin-bottom:10px;">
          <div style="font-size:14px;font-weight:800;">📅 Próximas Aulas</div>
          <button class="btn-ghost small" data-stu-tab="events">💳 Plano ›</button>
        </div>
        <div class="stack">${scheduleHtml}</div>
      </section>
    `;
  }

  function renderGradesTab(s, stu, stats, enabledMods, Catalog, Store) {
    const cards = enabledMods
      .map((mod) => {
        const enr = stu.enrollments.find((e) => e.modalityId === mod.id);
        const currentIdx = enr ? enr.gradeIndex : -1;
        const hrs = stats.hoursByModality[mod.id] || 0;

        return `
          <section class="card">
            <div class="between" style="margin-bottom:10px;">
              <div class="card-title">${mod.icon} ${mod.name}</div>
              <span class="badge ${enr ? 'badge-live' : 'badge-neutral'}">${enr ? Store.formatHours(hrs) : 'Não iniciado'}</span>
            </div>
            ${enr ? Catalog.renderBeltGraphic(mod, enr.gradeIndex, enr.stripes, false) : '<p class="small">Escaneie o QR Code escolhendo esta modalidade para iniciar sua jornada!</p>'}
            <div class="divider"></div>
            <div class="small" style="margin-bottom:8px;font-weight:700;">Trilha de ${mod.gradeLabel}s da Academia:</div>
            <div class="stack" style="gap:6px;">
              ${mod.grades
                .map((g, idx) => {
                  const isCurrent = idx === currentIdx;
                  const passed = idx < currentIdx;
                  return `
                    <div class="between" style="padding:7px 10px;border-radius:9px;background:${isCurrent ? 'rgba(225,29,72,0.14)' : 'rgba(255,255,255,0.02)'};border:1px solid ${isCurrent ? 'var(--crimson)' : 'var(--border)'};">
                      <div class="row" style="gap:8px;">
                        <span style="width:14px;height:14px;border-radius:4px;background:${g.primary};border:1px solid rgba(255,255,255,0.25);display:inline-block;"></span>
                        <span style="font-size:13px;font-weight:${isCurrent ? '800' : '500'};">${g.name}</span>
                      </div>
                      <span class="small">${passed ? '✅ Conquistada' : isCurrent ? '⭐ Atual' : `${g.minHours}h+`}</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </section>
        `;
      })
      .join('');

    return cards;
  }

  function renderCommunityTab(s, currentStu, enabledMods, Catalog, Store) {
    const allPosts = s.posts || [];
    const posts = allPosts.filter((p) => p.status !== 'pending' || p.studentId === currentStu.id);
    const draftPhoto = (global.TatamePro._communityDraft && global.TatamePro._communityDraft.photoUrl) || '';

    const feedHtml = posts
      .map((post) => {
        const author = s.students.find((x) => x.id === post.studentId) || { name: 'Lutador', avatarColor: '#475569' };
        const mod = s.modalities.find((m) => m.id === post.modalityId);
        const liked = (post.likes || []).includes(currentStu.id);
        const isMine = post.studentId === currentStu.id;
        const isPending = post.status === 'pending';
        return `
          <article class="post-card" style="${isPending ? 'border-color:rgba(245,158,11,0.55);' : ''}">
            <div class="post-header">
              <div class="row">
                ${Catalog.renderAvatar(author, { size: 'sm' })}
                <div>
                  <div style="font-weight:800;font-size:14px;">${esc(author.name)} ${isPending ? '<span class="badge badge-warn" style="margin-left:4px;">⏳ Aguardando Dono</span>' : ''}</div>
                  <div class="small">${mod ? `${mod.icon} ${esc(mod.shortName)}` : ''} • ${Store.formatDateBR(post.createdAt)}</div>
                </div>
              </div>
              ${isMine ? `<button class="btn-ghost small" data-delete-my-post="${post.id}" title="Excluir publicação">🗑️</button>` : ''}
            </div>
            ${
              post.photoUrl
                ? `<img src="${post.photoUrl}" alt="Foto do treino" class="post-media">`
                : `<div class="post-banner ${post.bannerPreset || 'bjj'}">
                     <span style="font-size:40px;">${mod ? mod.icon : '🥋'}</span>
                     <span class="badge badge-neutral">Treino Concluído • ${esc(s.academy.name)}</span>
                   </div>`
            }
            <div class="post-body">
              ${post.caption ? `<p class="post-caption">${esc(post.caption)}</p>` : ''}
              <div class="between">
                <button class="like-btn ${liked ? 'liked' : ''}" data-like-post="${post.id}">
                  🔥 Oss! (${(post.likes || []).length})
                </button>
                <span class="small">Comunidade ${esc(s.academy.name)}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    return `
      <section class="card">
        <div class="card-header">
          <div class="card-title">📸 Postar Foto do Treino</div>
          <span class="badge badge-live">Comunidade</span>
        </div>
        <form id="form-new-post" class="stack">
          ${draftPhoto ? `<img src="${draftPhoto}" alt="Prévia da foto" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;">` : ''}
          <div class="row">
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              🖼️ ${draftPhoto ? 'Trocar Foto' : 'Escolher Foto do Treino'}
              <input type="file" id="community-photo-input" accept="image/*" style="display:none;">
            </label>
            <select name="modalityId" style="background:var(--bg-elev);border:1px solid var(--border-strong);border-radius:9px;padding:7px 10px;font-size:12px;flex:1;">
              ${enabledMods.map((m) => `<option value="${m.id}">${m.icon} ${esc(m.shortName)}</option>`).join('')}
            </select>
          </div>
          <textarea name="caption" rows="2" maxlength="280" placeholder="Escreva uma legendinha do treino de hoje... Ex: Treino pago! Oss! 🥋🔥" style="background:var(--bg-elev);border:1px solid var(--border-strong);border-radius:10px;padding:10px;font-size:13px;"></textarea>
          <button type="submit" class="btn btn-primary btn-block btn-sm">🚀 Publicar no Mural da Academia</button>
        </form>
      </section>
      <div class="stack" style="gap:14px;">${feedHtml || '<div class="card muted">Seja o primeiro a postar uma foto do treino de hoje!</div>'}</div>
    `;
  }

  function renderRankingTab(s, currentStu, Catalog, Store) {
    const enabledMods = s.modalities.filter((m) => m.enabled);
    const medals = ['🥇', '🥈', '🥉'];

    const getBestEnrollment = (st) => {
      const pool =
        stateUI.rankingModalityId === 'all'
          ? st.enrollments
          : st.enrollments.filter((e) => e.modalityId === stateUI.rankingModalityId);
      let best = null;
      let bestScore = -1;
      for (const enr of pool) {
        const mod = s.modalities.find((m) => m.id === enr.modalityId);
        if (!mod) continue;
        // Normaliza pontuação de graduação (0..1000) + graus para comparar faixas/prajieds
        const ratio = mod.grades.length > 1 ? enr.gradeIndex / (mod.grades.length - 1) : 0;
        const score = ratio * 1000 + (enr.stripes || 0) * 20;
        if (score > bestScore) {
          bestScore = score;
          best = { enr, mod, grade: mod.grades[enr.gradeIndex] || mod.grades[0], score };
        }
      }
      return best;
    };

    const items = s.students
      .map((st) => ({
        student: st,
        stats: Store.getStudentStats(st.id),
        bestGrade: getBestEnrollment(st),
      }))
      .filter((x) => stateUI.rankingMode === 'hours' || stateUI.rankingModalityId === 'all' || x.bestGrade);

    if (stateUI.rankingMode === 'grade') {
      items.sort((a, b) => ((b.bestGrade && b.bestGrade.score) || 0) - ((a.bestGrade && a.bestGrade.score) || 0) || b.stats.totalHours - a.stats.totalHours);
    } else {
      items.sort((a, b) => b.stats.totalHours - a.stats.totalHours);
    }

    const myPos = items.findIndex((r) => r.student.id === currentStu.id) + 1;

    return `
      <section class="card">
        <div class="between" style="margin-bottom:12px;">
          <div>
            <div class="small">Ranking da ${esc(s.academy.name)}</div>
            <div style="font-size:20px;font-weight:900;">${myPos ? `${myPos}º lugar 🏆` : 'Ranking Geral 🏆'}</div>
          </div>
          <span class="badge badge-warn">${items.length} lutadores</span>
        </div>
        <div class="row" style="gap:8px;">
          <button class="btn btn-sm ${stateUI.rankingMode === 'hours' ? 'btn-primary' : 'btn-secondary'}" style="flex:1;" data-rank-mode="hours">⏱️ Quem Mais Treina</button>
          <button class="btn btn-sm ${stateUI.rankingMode === 'grade' ? 'btn-primary' : 'btn-secondary'}" style="flex:1;" data-rank-mode="grade">🥋 Maiores Faixas</button>
        </div>
        ${
          stateUI.rankingMode === 'grade'
            ? `<div style="margin-top:10px;">
                 <select id="rank-mod-filter" style="width:100%;background:var(--bg-elev);border:1px solid var(--border-strong);border-radius:10px;padding:8px 10px;font-size:13px;">
                   <option value="all" ${stateUI.rankingModalityId === 'all' ? 'selected' : ''}>Todas as Artes Marciais</option>
                   ${enabledMods.map((m) => `<option value="${m.id}" ${stateUI.rankingModalityId === m.id ? 'selected' : ''}>${m.icon} ${esc(m.name)}</option>`).join('')}
                 </select>
               </div>`
            : ''
        }
      </section>

      <section class="card">
        <div class="card-header">
          <div class="card-title">${stateUI.rankingMode === 'grade' ? '🥋 Ranking de Maiores Graduações' : '🔥 Top Assiduidade (Horas)'}</div>
        </div>
        <div class="stack">
          ${items
            .map((item, idx) => {
              const isMe = item.student.id === currentStu.id;
              const posLabel = medals[idx] || `#${idx + 1}`;
              const bg = item.bestGrade;
              return `
                <div class="list-item" style="${isMe ? 'border-color:var(--crimson);' : ''}flex-direction:column;align-items:stretch;gap:8px;">
                  <div class="between">
                    <div class="row">
                      <span style="font-size:18px;font-weight:900;width:28px;text-align:center;">${posLabel}</span>
                      ${Catalog.renderAvatar(item.student, { size: 'sm' })}
                      <div>
                        <div style="font-weight:800;font-size:14px;">${esc(item.student.name)} ${isMe ? '<span class="badge badge-danger" style="margin-left:4px;">Você</span>' : ''}</div>
                        <div class="small">${
                          stateUI.rankingMode === 'grade' && bg
                            ? `${bg.mod.icon} ${esc(bg.mod.shortName)} • ${esc(bg.mod.gradeLabel)} ${esc(bg.grade.name)}${bg.enr.stripes ? ` (${bg.enr.stripes}º grau)` : ''}`
                            : `🔥 ${item.stats.streakWeeks} sem. • ${item.stats.totalSessions} treinos`
                        }</div>
                      </div>
                    </div>
                    <span class="badge badge-live">${Store.formatHours(item.stats.totalHours)}</span>
                  </div>
                  ${stateUI.rankingMode === 'grade' && bg ? Catalog.renderBeltGraphic(bg.mod, bg.enr.gradeIndex, bg.enr.stripes, true) : ''}
                </div>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  function renderFighterCardTab(s, stu, stats, Catalog, Store) {
    return `
      <div class="row" style="gap:8px;">
        <button class="btn btn-sm btn-primary" style="flex:1;" data-stu-tab="card">🪪 Carteirinha</button>
        <button class="btn btn-sm btn-secondary" style="flex:1;" data-stu-tab="grades">🥋 Minhas Faixas</button>
        <button class="btn btn-sm btn-secondary" style="flex:1;" data-stu-tab="events">💳 Plano & Avisos</button>
      </div>
      <section class="fighter-card">
        <div class="between" style="margin-bottom:12px;">
          <span class="badge badge-warn">🪪 CARTEIRINHA OFICIAL</span>
          <span class="small">${s.academy.name}</span>
        </div>
        <div class="fighter-top">
          ${Catalog.renderAvatar(stu, { size: 'md', editable: true, studentId: stu.id })}
          <div>
            <h2 style="font-size:20px;font-weight:900;">${stu.name}</h2>
            <div class="small">Apelido: ${stu.nickname} • Plano ${stu.planStatus === 'ativo' ? '✅ Em dia' : '⚠️ Pendente'}</div>
            <button class="btn-ghost small" style="padding:2px 0;color:#fbbf24;" data-edit-avatar="${stu.id}">📷 Alterar foto ou figurinha</button>
          </div>
        </div>
        <div class="stack" style="margin-bottom:14px;">
          ${stu.enrollments
            .map((enr) => {
              const mod = s.modalities.find((m) => m.id === enr.modalityId);
              if (!mod) return '';
              return `
                <div>
                  <div class="between small" style="margin-bottom:4px;">
                    <span>${mod.icon} ${mod.shortName}</span>
                    <span>${Store.formatHours(stats.hoursByModality[enr.modalityId] || 0)}</span>
                  </div>
                  ${Catalog.renderBeltGraphic(mod, enr.gradeIndex, enr.stripes, true)}
                </div>
              `;
            })
            .join('')}
        </div>
        <div class="kpi-row" style="margin-bottom:14px;">
          <div class="kpi-box" style="background:rgba(0,0,0,0.28);">
            <div class="kpi-val">${Store.formatHours(stats.totalHours)}</div>
            <div class="kpi-label">Horas Totais</div>
          </div>
          <div class="kpi-box" style="background:rgba(0,0,0,0.28);">
            <div class="kpi-val">${stats.totalSessions}</div>
            <div class="kpi-label">Aulas</div>
          </div>
          <div class="kpi-box" style="background:rgba(0,0,0,0.28);">
            <div class="kpi-val">🔥 ${stats.streakWeeks}</div>
            <div class="kpi-label">Semanas</div>
          </div>
        </div>
        <button id="btn-share-card" class="btn btn-primary btn-block">📤 Compartilhar Carteirinha</button>
      </section>

      <section class="card">
        <div class="card-header">
          <div class="card-title">🏅 Conquistas do Lutador</div>
          <span class="small">${stats.badges.filter((b) => b.unlocked).length}/${stats.badges.length}</span>
        </div>
        <div class="badges-grid">
          ${stats.badges
            .map(
              (b) => `
            <div class="achievement ${b.unlocked ? '' : 'locked'}">
              <span class="ico">${b.icon}</span>
              <div>${b.title}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </section>

      <section class="card">
        <div class="card-header"><div class="card-title">📜 Histórico de Graduações</div></div>
        <div class="stack">
          ${stu.graduations
            .map((gr) => {
              const mod = s.modalities.find((m) => m.id === gr.modalityId);
              return `
                <div class="list-item">
                  <div>
                    <div style="font-size:13px;font-weight:700;">${mod ? mod.icon : '🥋'} ${gr.label}</div>
                    <div class="small">${mod ? mod.name : ''}</div>
                  </div>
                  <span class="small">${Store.formatDateBR(gr.date)}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  function renderEventsTab(s, stats, Store) {
    const stu = stats.student;
    const fee = Number(stu.planFee) || s.academy.defaultMonthlyFee || 160;
    const statusMap = {
      ativo: { badge: 'badge-live', label: '✅ Em dia', title: 'Mensalidade paga — tudo certo!' },
      aguardando: { badge: 'badge-warn', label: '⏳ Aguardando Dono', title: 'Aviso enviado — aguardando confirmação do dono' },
      pendente: { badge: 'badge-danger', label: '⚠️ Pendente', title: 'Mensalidade em aberto' },
    };
    const stInfo = statusMap[stu.planStatus] || statusMap.pendente;
    const payments = stu.payments || [];

    const typeBadges = {
      graduacao: ['badge-warn', '🥋 Exame'],
      treino: ['badge-live', '🔥 Treinão'],
      seminario: ['badge-neutral', '🎓 Seminário'],
    };
    return `
      <section class="card">
        <div class="between" style="margin-bottom:10px;">
          <div>
            <div class="small">Mensalidade • Vencimento: ${stu.planDue}</div>
            <div style="font-size:17px;font-weight:900;margin-top:2px;">R$ ${fee.toFixed(2).replace('.', ',')} / mês</div>
            <div class="small" style="margin-top:2px;">${stInfo.title}</div>
          </div>
          <span class="badge ${stInfo.badge}">${stInfo.label}</span>
        </div>

        <div class="invite-box" style="margin-bottom:10px;">
          <div class="small" style="color:#cbd5e1;margin-bottom:2px;">Chave Pix da Academia:</div>
          <strong>${s.academy.pixKey || 'Chave não cadastrada'}</strong>
        </div>

        <div class="row">
          <button id="btn-copy-pix" class="btn btn-secondary btn-sm" style="flex:1;">📋 Copiar Chave Pix</button>
          ${
            stu.planStatus !== 'ativo'
              ? `<button id="btn-notify-paid" class="btn btn-emerald btn-sm" style="flex:1;">💸 Já paguei — Avisar Dono</button>`
              : ''
          }
        </div>

        ${
          payments.length
            ? `<div class="divider"></div>
               <div class="small" style="font-weight:700;margin-bottom:6px;">Últimos pagamentos confirmados:</div>
               <div class="stack" style="gap:6px;">
                 ${payments
                   .slice(0, 3)
                   .map(
                     (p) => `
                   <div class="between small" style="padding:6px 10px;border-radius:8px;background:rgba(255,255,255,0.03);">
                     <span>✅ ${p.month} (${p.method})</span>
                     <strong>R$ ${Number(p.amount).toFixed(2).replace('.', ',')}</strong>
                   </div>
                 `
                   )
                   .join('')}
               </div>`
            : ''
        }
      </section>

      <section class="card">
        <div class="card-header">
          <div class="card-title">📢 Avisos e Eventos da Academia</div>
        </div>
        <div class="stack">
          ${s.events
            .map((ev) => {
              const [cls, lbl] = typeBadges[ev.type] || ['badge-neutral', '📌 Aviso'];
              return `
                <div class="list-item" style="flex-direction:column;align-items:flex-start;gap:6px;">
                  <div class="between" style="width:100%;">
                    <span class="badge ${cls}">${lbl}</span>
                    <span class="small">${ev.date}</span>
                  </div>
                  <div style="font-weight:700;font-size:14px;">${ev.title}</div>
                  <p class="small">${ev.description}</p>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  function renderInviteSignup(root, helpers, prefillCode) {
    const Store = global.TatamePro.Store;
    const Catalog = global.TatamePro.Catalog;
    const s = Store.getState();
    const enabledMods = s.modalities.filter((m) => m.enabled);

    const draft = helpers.signupDraft;
    const codeValue = prefillCode || draft.inviteCode || s.academy.inviteCode || 'DRAGAO2026';

    root.innerHTML = `
      <div class="student-shell">
        <div class="between">
          <button id="btn-back-student" class="btn btn-secondary btn-sm">⬅️ Voltar ao App</button>
          <span class="badge badge-warn">🔗 Convite da Academia</span>
        </div>

        <section class="card">
          <div style="text-align:center;margin-bottom:16px;">
            <div style="display:flex;justify-content:center;margin-bottom:10px;">
              ${Catalog.renderAvatar({ name: draft.name || 'Novo Aluno', avatarColor: '#e11d48', avatarPhoto: draft.avatarPhoto, avatarSticker: draft.avatarSticker }, { size: 'lg', editable: true, studentId: '__signup__' })}
            </div>
            <button type="button" id="btn-signup-avatar" class="btn btn-secondary btn-sm">📷 Escolher Foto ou Figurinha</button>
            <h2 style="font-size:20px;font-weight:900;margin-top:12px;">Cadastro em ${s.academy.name}</h2>
            <p class="small" style="margin-top:4px;">Preencha seus dados abaixo. O dono da academia aprovará sua matrícula e definirá sua faixa oficial.</p>
          </div>

          <form id="form-self-signup" class="stack">
            <div class="field">
              <label>Código de Convite da Academia</label>
              <input name="inviteCode" required value="${codeValue}" style="text-transform:uppercase;font-weight:700;">
            </div>
            <div class="field">
              <label>Seu nome completo</label>
              <input name="name" required placeholder="Ex: Gabriel Almeida" value="${draft.name || ''}">
            </div>
            <div class="form-grid">
              <div class="field">
                <label>Apelido no tatame</label>
                <input name="nickname" placeholder="Ex: Biel" value="${draft.nickname || ''}">
              </div>
              <div class="field">
                <label>WhatsApp (DDD + número)</label>
                <input name="phone" required placeholder="11988887777" value="${draft.phone || ''}">
              </div>
            </div>
            <div class="field">
              <label>Quais artes marciais você quer treinar?</label>
              <div class="row" style="gap:8px;margin-top:4px;">
                ${enabledMods
                  .map(
                    (m, idx) => `
                  <label class="mod-check-chip">
                    <input type="checkbox" name="modalityIds" value="${m.id}" ${idx === 0 ? 'checked' : ''}>
                    <span>${m.icon} ${m.shortName}</span>
                  </label>
                `
                  )
                  .join('')}
              </div>
            </div>
            <div class="field">
              <label>Já treinou antes? (opcional — ajuda o mestre na faixa)</label>
              <textarea name="experienceNote" rows="2" placeholder="Ex: Sou iniciante, ou já sou faixa azul de Jiu-Jitsu...">${draft.experienceNote || ''}</textarea>
            </div>
            <button type="submit" class="btn btn-emerald btn-block">✅ Enviar Cadastro para Aprovação do Dono</button>
          </form>
        </section>
      </div>
    `;

    root.querySelector('#btn-back-student').addEventListener('click', () => helpers.setView('login'));
    const pickAvatar = () => {
      const form = root.querySelector('#form-self-signup');
      if (form) {
        const fd = new FormData(form);
        draft.inviteCode = fd.get('inviteCode') || '';
        draft.name = fd.get('name') || '';
        draft.nickname = fd.get('nickname') || '';
        draft.phone = fd.get('phone') || '';
        draft.experienceNote = fd.get('experienceNote') || '';
      }
      helpers.openAvatarPickerModal('__signup__', (picked) => {
        draft.avatarPhoto = picked.avatarPhoto;
        draft.avatarSticker = picked.avatarSticker;
        helpers.rerender();
      });
    };
    root.querySelector('#btn-signup-avatar').addEventListener('click', pickAvatar);
    const avEl = root.querySelector('[data-edit-avatar="__signup__"]');
    if (avEl) avEl.addEventListener('click', pickAvatar);

    root.querySelector('#form-self-signup').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const modalityIds = fd.getAll('modalityIds');
      if (!modalityIds.length) {
        helpers.toast('Escolha pelo menos uma arte marcial!', true);
        return;
      }
      const res = Store.submitRegistration({
        inviteCode: fd.get('inviteCode'),
        name: fd.get('name'),
        nickname: fd.get('nickname'),
        phone: fd.get('phone'),
        modalityIds,
        experienceNote: fd.get('experienceNote'),
        avatarPhoto: draft.avatarPhoto,
        avatarSticker: draft.avatarSticker,
      });
      if (!res.ok) {
        helpers.toast(res.reason, true);
        return;
      }
      helpers.resetSignupDraft();
      root.innerHTML = `
        <div class="student-shell">
          <section class="card" style="text-align:center;padding:28px 20px;">
            <div style="font-size:48px;margin-bottom:8px;">⏳</div>
            <h2 style="font-size:20px;font-weight:900;">Cadastro Enviado!</h2>
            <p class="muted" style="margin:10px 0 18px;">
              Recebemos seus dados, <strong>${res.registration.name}</strong>! Agora é só aguardar o dono da academia (${s.academy.ownerName}) aprovar e liberar sua faixa.
            </p>
            <div class="stack">
              <button id="btn-go-owner-approve" class="btn btn-primary btn-block">🔐 Ir ao Painel do Dono para Aprovar Agora</button>
              <button id="btn-back-home" class="btn btn-secondary btn-block">📱 Voltar para o App do Aluno</button>
            </div>
          </section>
        </div>
      `;
      root.querySelector('#btn-go-owner-approve').addEventListener('click', () => helpers.setView('owner'));
      root.querySelector('#btn-back-home').addEventListener('click', () => helpers.setView('student'));
    });
  }

  global.TatamePro = global.TatamePro || {};
  global.TatamePro.StudentUI = { render: renderStudentApp, renderInviteSignup };
})(typeof window !== 'undefined' ? window : globalThis);
