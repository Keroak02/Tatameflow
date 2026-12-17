/* Painel do Dono da Academia / Mestre (protegido por PIN de Administrador) */
(function (global) {
  'use strict';

  const ownerUI = {
    tab: 'overview', // 'overview' | 'students' | 'modalities' | 'events' | 'settings'
    search: '',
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

  function renderOwnerApp(root, helpers) {
    const Store = global.TatamePro.Store;
    const Catalog = global.TatamePro.Catalog;
    const QR = global.TatamePro.QR;
    const s = Store.getState();

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const sessionsToday = s.sessions.filter((x) => x.start >= todayStart.getTime()).length + s.activeCheckins.length;

    const retentionDays = s.academy.retentionAlertDays || 7;
    const absentStudents = s.students
      .map((st) => ({ student: st, stats: Store.getStudentStats(st.id) }))
      .filter((x) => !x.stats.active && x.stats.daysSinceLast >= retentionDays)
      .sort((a, b) => b.stats.daysSinceLast - a.stats.daysSinceLast);

    const pending = s.pendingRegistrations || [];

    const kpiHtml = `
      <div class="owner-grid-kpi">
        <div class="kpi-box">
          <div class="kpi-val" style="color:#34d399;">${s.activeCheckins.length}</div>
          <div class="kpi-label">No Tatame Agora</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val">${sessionsToday}</div>
          <div class="kpi-label">Treinos Hoje</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val" style="color:${pending.length ? '#fbbf24' : 'inherit'};">${pending.length}</div>
          <div class="kpi-label">Aprovações Pendentes</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val" style="color:${absentStudents.length ? '#fb7185' : '#34d399'};">${absentStudents.length}</div>
          <div class="kpi-label">Alertas (+${retentionDays}d sem ir)</div>
        </div>
      </div>
    `;

    const waitingPayCount = s.students.filter((st) => st.planStatus === 'aguardando' || st.planStatus === 'pendente').length;

    const tabsHtml = `
      <div class="owner-tabs">
        <button class="tab-btn ${ownerUI.tab === 'overview' ? 'active' : ''}" data-owner-tab="overview">📊 Recepção & QR</button>
        <button class="tab-btn ${ownerUI.tab === 'students' ? 'active' : ''}" data-owner-tab="students">🥋 Alunos & Aprovações ${pending.length ? `(${pending.length} 🔔)` : `(${s.students.length})`}</button>
        <button class="tab-btn ${ownerUI.tab === 'billing' ? 'active' : ''}" data-owner-tab="billing">💰 Mensalidades ${waitingPayCount ? `(${waitingPayCount})` : ''}</button>
        <button class="tab-btn ${ownerUI.tab === 'modalities' ? 'active' : ''}" data-owner-tab="modalities">⚙️ Artes Marciais</button>
        <button class="tab-btn ${ownerUI.tab === 'events' ? 'active' : ''}" data-owner-tab="events">📢 Avisos & Exames</button>
        <button class="tab-btn ${ownerUI.tab === 'settings' ? 'active' : ''}" data-owner-tab="settings">🔐 Academia & Admin</button>
      </div>
    `;

    let content = '';
    if (ownerUI.tab === 'overview') {
      content = renderOverviewTab(s, absentStudents, Store, QR);
    } else if (ownerUI.tab === 'students') {
      content = renderStudentsTab(s, Store, Catalog);
    } else if (ownerUI.tab === 'billing') {
      content = renderBillingTab(s, Catalog);
    } else if (ownerUI.tab === 'modalities') {
      content = renderModalitiesTab(s);
    } else if (ownerUI.tab === 'events') {
      content = renderEventsTab(s);
    } else {
      content = renderSettingsTab(s);
    }

    root.innerHTML = `
      <div>
        <div class="between" style="margin-bottom:14px;">
          <div>
            <h1 style="font-size:20px;font-weight:900;">${s.academy.name}</h1>
            <div class="small">Administrador: ${s.academy.ownerName} • ${s.academy.city}</div>
          </div>
          <button id="btn-lock-admin" class="btn btn-secondary btn-sm">🔒 Sair do Admin</button>
        </div>
        ${kpiHtml}
        ${tabsHtml}
        ${content}
      </div>
    `;

    bindOwnerEvents(root, helpers);
  }

  function buildInviteLink(s) {
    const base = window.location.href.split('?')[0].split('#')[0];
    return `${base}?convite=${encodeURIComponent(s.academy.inviteCode || 'DRAGAO2026')}`;
  }

  function renderOverviewTab(s, absentStudents, Store, QR) {
    const Catalog = global.TatamePro.Catalog;
    const qrPayload = Store.getCurrentQrPayload();
    const qrSvg = QR.toSVG(qrPayload, { size: 210 });
    const secLeft = 60 - (Math.floor(Date.now() / 1000) % 60);
    const pending = s.pendingRegistrations || [];
    const inviteUrl = buildInviteLink(s);
    const waInvite = `https://wa.me/?text=${encodeURIComponent(`Fala! Faça seu cadastro na academia ${s.academy.name} pelo nosso link oficial (código ${s.academy.inviteCode}): ${inviteUrl}`)}`;

    const activeList = s.activeCheckins.length
      ? s.activeCheckins
          .map((chk) => {
            const stu = s.students.find((x) => x.id === chk.studentId);
            const mod = s.modalities.find((m) => m.id === chk.modalityId);
            return `
              <div class="list-item">
                <div class="row">
                  ${Catalog.renderAvatar(stu || { name: '?' }, { size: 'sm' })}
                  <div>
                    <div style="font-weight:700;font-size:14px;">${stu ? stu.name : 'Aluno'}</div>
                    <div class="small">${mod ? `${mod.icon} ${mod.shortName}` : ''} • <strong style="color:#34d399;" data-live-timer="${chk.start}">${Store.formatElapsed(chk.start)}</strong></div>
                  </div>
                </div>
                <button class="btn btn-secondary btn-sm" data-force-checkout="${chk.studentId}">Encerrar</button>
              </div>
            `;
          })
          .join('')
      : '<p class="muted">Nenhum aluno no tatame no momento.</p>';

    const retentionHtml = absentStudents.length
      ? absentStudents
          .map(({ student, stats }) => {
            const msg = encodeURIComponent(
              `Fala ${student.nickname || student.name}! Sentimos sua falta no tatame da ${s.academy.name}. Já faz ${stats.daysSinceLast} dias desde seu último treino! Bora voltar essa semana? 🥋🔥`
            );
            const waUrl = `https://wa.me/55${student.phone}?text=${msg}`;
            return `
              <div class="list-item">
                <div>
                  <div style="font-weight:700;font-size:14px;">${student.name}</div>
                  <div class="small" style="color:#fb7185;">Há ${stats.daysSinceLast} dias sem treinar</div>
                </div>
                <a class="btn btn-whatsapp" href="${waUrl}" target="_blank" rel="noopener">💬 Chamar WhatsApp</a>
              </div>
            `;
          })
          .join('')
      : '<p class="muted">Excelente! Todos os alunos treinaram nos últimos dias. 🔥</p>';

    return `
      ${
        pending.length
          ? `<div class="card no-print" style="margin-bottom:16px;border-color:rgba(245,158,11,0.45);background:linear-gradient(90deg,rgba(245,158,11,0.12),var(--bg-card));">
              <div class="between">
                <div>
                  <strong style="font-size:14px;">🔔 ${pending.length} novo(s) aluno(s) aguardando sua aprovação!</strong>
                  <div class="small">Confira os dados, escolha a faixa inicial e libere o acesso ao app.</div>
                </div>
                <button class="btn btn-primary btn-sm" data-owner-tab="students">Revisar e Aprovar</button>
              </div>
            </div>`
          : ''
      }
      <div class="owner-two-col">
        <div class="stack" style="gap:16px;">
          <section class="card print-qr-only" style="text-align:center;">
            <div class="card-header">
              <div class="card-title">📲 QR Code da Recepção</div>
              <span class="badge ${s.academy.qrMode === 'dynamic' ? 'badge-live' : 'badge-warn'}">
                ${s.academy.qrMode === 'dynamic' ? `Dinâmico (${secLeft}s)` : 'Fixo (Imprimir)'}
              </span>
            </div>
            <div class="qr-frame">
              ${qrSvg}
              <div class="qr-code-text">${qrPayload}</div>
            </div>
            <p class="small" style="margin:12px auto 14px;max-width:340px;">
              Deixe na recepção (impresso no modo Fixo ou na TV/tablet no modo Dinâmico). O aluno escaneia ao chegar e ao sair.
            </p>
            <div class="row no-print" style="justify-content:center;">
              <button id="btn-toggle-qr-mode" class="btn btn-secondary btn-sm">
                ${s.academy.qrMode === 'dynamic' ? '📌 Modo Fixo (Imprimir)' : '🔄 Modo Dinâmico'}
              </button>
              <button id="btn-print-qr" class="btn btn-secondary btn-sm">🖨️ Imprimir Placa</button>
              <button id="btn-open-kiosk" class="btn btn-primary btn-sm">🖥️ Modo TV</button>
            </div>
          </section>

          <section class="card no-print">
            <div class="card-header">
              <div class="card-title">🔗 Link de Convite para Alunos</div>
              <span class="badge badge-warn">Código: ${s.academy.inviteCode}</span>
            </div>
            <p class="small" style="margin-bottom:8px;">Mande este link para o aluno preencher o próprio cadastro (com foto ou figurinha). Você aprova antes de liberar!</p>
            <div class="invite-box">${inviteUrl}</div>
            <div class="row" style="margin-top:10px;">
              <button id="btn-copy-invite" class="btn btn-primary btn-sm">📋 Copiar Link</button>
              <a class="btn btn-whatsapp" href="${waInvite}" target="_blank" rel="noopener">💬 Enviar no WhatsApp</a>
              <button id="btn-test-invite" class="btn btn-secondary btn-sm">📝 Testar Tela</button>
            </div>
          </section>
        </div>

        <div class="stack no-print" style="gap:16px;">
          <section class="card">
            <div class="card-header">
              <div class="card-title"><span class="pulse-dot"></span> No Tatame Agora</div>
              <span class="badge badge-live">${s.activeCheckins.length} ativos</span>
            </div>
            <div class="stack">${activeList}</div>
          </section>

          <section class="card">
            <div class="card-header">
              <div class="card-title">📈 Frequência nos Últimos 7 Dias</div>
              <span class="small">Check-ins por dia</span>
            </div>
            ${(() => {
              const days = Store.getWeeklyAttendanceCounts();
              const max = Math.max(1, ...days.map((d) => d.count));
              return `<div class="chart-bars">${days
                .map(
                  (d) => `
                <div class="chart-col">
                  <span class="chart-val">${d.count}</span>
                  <div class="chart-bar ${d.isToday ? 'today' : ''}" style="height:${Math.max(8, Math.round((d.count / max) * 80))}px;"></div>
                  <span class="chart-day">${d.label}</span>
                </div>
              `
                )
                .join('')}</div>`;
            })()}
          </section>

          <section class="card">
            <div class="card-header">
              <div class="card-title">🚨 Alerta de Evasão</div>
              <span class="badge badge-danger">${absentStudents.length} ausentes</span>
            </div>
            <div class="stack">${retentionHtml}</div>
          </section>
        </div>
      </div>
    `;
  }

  function renderStudentsTab(s, Store, Catalog) {
    const enabledMods = s.modalities.filter((m) => m.enabled);
    const pending = s.pendingRegistrations || [];
    const q = ownerUI.search.trim().toLowerCase();
    const list = s.students.filter((st) => !q || st.name.toLowerCase().includes(q) || (st.nickname || '').toLowerCase().includes(q));

    const pendingSection = pending.length
      ? `
        <section class="card" style="margin-bottom:16px;border-color:rgba(245,158,11,0.45);">
          <div class="card-header">
            <div class="card-title">🔔 Cadastros Aguardando Aprovação do Dono</div>
            <span class="badge badge-warn">${pending.length} pendente(s)</span>
          </div>
          <div class="stack">
            ${pending
              .map((reg) => {
                const modPickers = reg.modalityIds
                  .map((mId) => {
                    const mod = s.modalities.find((m) => m.id === mId);
                    if (!mod) return '';
                    return `
                      <div class="field" style="flex:1;min-width:160px;">
                        <label>${mod.icon} ${mod.shortName} — ${mod.gradeLabel} inicial</label>
                        <select name="grade_${mId}">
                          ${mod.grades.map((g, idx) => `<option value="${idx}">${g.name}</option>`).join('')}
                        </select>
                      </div>
                    `;
                  })
                  .join('');
                return `
                  <form class="card form-approve-reg" data-reg-id="${reg.id}" style="padding:14px;background:rgba(245,158,11,0.06);border-color:rgba(245,158,11,0.3);">
                    <div class="between" style="margin-bottom:10px;">
                      <div class="row">
                        ${Catalog.renderAvatar(reg, { size: 'sm' })}
                        <div>
                          <div style="font-weight:800;font-size:15px;">${reg.name} <span class="small">(${reg.nickname})</span></div>
                          <div class="small">WhatsApp: ${reg.phone || 'Não informado'}</div>
                        </div>
                      </div>
                      <button type="button" class="btn btn-secondary btn-sm" data-reject-reg="${reg.id}">✕ Recusar</button>
                    </div>
                    ${reg.experienceNote ? `<p class="small" style="margin-bottom:10px;color:#fde68a;">💬 "${reg.experienceNote}"</p>` : ''}
                    <div class="row" style="margin-bottom:12px;">${modPickers}</div>
                    <button type="submit" class="btn btn-emerald btn-block btn-sm">✅ Aprovar Aluno e Liberar Acesso</button>
                  </form>
                `;
              })
              .join('')}
          </div>
        </section>
      `
      : '';

    return `
      ${pendingSection}
      <div class="owner-two-col">
        <section class="card">
          <div class="card-header">
            <div class="card-title">👥 Alunos Ativos (${s.students.length})</div>
            <input id="owner-stu-search" type="search" placeholder="Buscar aluno..." value="${ownerUI.search}" style="background:var(--bg-elev);border:1px solid var(--border-strong);border-radius:9px;padding:6px 10px;font-size:13px;width:180px;">
          </div>
          <div class="stack">
            ${list
              .map((st) => {
                const stats = Store.getStudentStats(st.id);
                const belts = st.enrollments
                  .map((enr) => {
                    const mod = s.modalities.find((m) => m.id === enr.modalityId);
                    if (!mod) return '';
                    return `
                      <div style="margin-top:6px;">
                        <div class="between small" style="margin-bottom:3px;">
                          <span>${mod.icon} ${mod.shortName}</span>
                          <span>${Store.formatHours(stats.hoursByModality[enr.modalityId] || 0)}</span>
                        </div>
                        ${Catalog.renderBeltGraphic(mod, enr.gradeIndex, enr.stripes, true)}
                      </div>
                    `;
                  })
                  .join('');
                return `
                  <div class="card" style="padding:14px;background:rgba(255,255,255,0.025);">
                    <div class="between">
                      <div class="row">
                        ${Catalog.renderAvatar(st, { size: 'sm', editable: true, studentId: st.id })}
                        <div>
                          <div style="font-weight:800;font-size:14px;">${st.name} ${stats.active ? '<span class="badge badge-live" style="margin-left:4px;">Treinando</span>' : ''}</div>
                          <div class="small">Total: ${Store.formatHours(stats.totalHours)} • ${stats.totalSessions} treinos • ${stats.daysSinceLast === 0 ? 'Treinou hoje' : `Último há ${stats.daysSinceLast}d`}</div>
                        </div>
                      </div>
                      <button class="btn btn-primary btn-sm" data-promote-student="${st.id}">🥋 Graduar</button>
                    </div>
                    ${belts}
                  </div>
                `;
              })
              .join('')}
          </div>
        </section>

        <section class="card" style="align-self:start;">
          <div class="card-header">
            <div class="card-title">➕ Cadastrar Novo Aluno</div>
          </div>
          <form id="form-new-student" class="form-grid">
            <div class="field full">
              <label>Nome completo</label>
              <input name="name" required placeholder="Ex: Marcos Vinícius">
            </div>
            <div class="field">
              <label>Apelido no tatame</label>
              <input name="nickname" placeholder="Ex: Marquinhos">
            </div>
            <div class="field">
              <label>WhatsApp (DDD + número)</label>
              <input name="phone" placeholder="11999998888">
            </div>
            <div class="field">
              <label>Modalidade principal</label>
              <select name="modalityId" id="new-stu-mod">
                ${enabledMods.map((m) => `<option value="${m.id}">${m.icon} ${m.name}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label>Faixa / Nível inicial</label>
              <select name="gradeIndex" id="new-stu-grade">
                ${(enabledMods[0] ? enabledMods[0].grades : []).map((g, i) => `<option value="${i}">${g.name}</option>`).join('')}
              </select>
            </div>
            <div class="field full" style="margin-top:4px;">
              <button type="submit" class="btn btn-emerald btn-block">✅ Salvar Aluno na Academia</button>
            </div>
          </form>
        </section>
      </div>
    `;
  }

  function renderBillingTab(s, Catalog) {
    const paidStudents = s.students.filter((st) => st.planStatus === 'ativo');
    const waitingStudents = s.students.filter((st) => st.planStatus === 'aguardando');
    const pendingStudents = s.students.filter((st) => st.planStatus === 'pendente');

    const totalPaid = paidStudents.reduce((acc, st) => acc + (Number(st.planFee) || s.academy.defaultMonthlyFee || 160), 0);
    const totalOpen = [...waitingStudents, ...pendingStudents].reduce((acc, st) => acc + (Number(st.planFee) || s.academy.defaultMonthlyFee || 160), 0);

    const statusOrder = { aguardando: 0, pendente: 1, ativo: 2 };
    const sorted = [...s.students].sort((a, b) => (statusOrder[a.planStatus] ?? 1) - (statusOrder[b.planStatus] ?? 1));

    return `
      <div class="kpi-row" style="margin-bottom:16px;">
        <div class="kpi-box">
          <div class="kpi-val" style="color:#34d399;">R$ ${totalPaid.toFixed(0)}</div>
          <div class="kpi-label">Recebido no Mês (${paidStudents.length})</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val" style="color:#fbbf24;">${waitingStudents.length}</div>
          <div class="kpi-label">Aguardando Confirmar</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val" style="color:#fb7185;">R$ ${totalOpen.toFixed(0)}</div>
          <div class="kpi-label">Em Aberto (${waitingStudents.length + pendingStudents.length})</div>
        </div>
      </div>

      <div class="owner-two-col">
        <section class="card">
          <div class="card-header">
            <div class="card-title">💰 Controle de Mensalidades</div>
            <span class="small">Confirmação manual pelo dono</span>
          </div>
          <div class="stack">
            ${sorted
              .map((st) => {
                const fee = Number(st.planFee) || s.academy.defaultMonthlyFee || 160;
                const badgeMap = {
                  ativo: '<span class="badge badge-live">✅ Pago</span>',
                  aguardando: '<span class="badge badge-warn">⏳ Aluno avisou Pix</span>',
                  pendente: '<span class="badge badge-danger">⚠️ Pendente</span>',
                };
                const waText = encodeURIComponent(
                  `Olá ${st.nickname || st.name}! Lembrando da mensalidade da ${s.academy.name} (R$ ${fee.toFixed(2).replace('.', ',')}, vencimento ${st.planDue}). Chave Pix: ${s.academy.pixKey}. Assim que pagar, é só clicar em "Já paguei" no app! 🥋`
                );
                return `
                  <div class="list-item" style="flex-direction:column;align-items:stretch;gap:10px;">
                    <div class="between">
                      <div class="row">
                        ${Catalog.renderAvatar(st, { size: 'sm' })}
                        <div>
                          <div style="font-weight:800;font-size:14px;">${st.name}</div>
                          <div class="small">R$ ${fee.toFixed(2).replace('.', ',')} • ${st.planDue}</div>
                        </div>
                      </div>
                      ${badgeMap[st.planStatus] || badgeMap.pendente}
                    </div>
                    <div class="row" style="justify-content:flex-end;">
                      ${
                        st.planStatus !== 'ativo'
                          ? `<button class="btn btn-emerald btn-sm" data-confirm-pay="${st.id}" data-pay-method="Pix">✅ Pago (Pix)</button>
                             <button class="btn btn-secondary btn-sm" data-confirm-pay="${st.id}" data-pay-method="Dinheiro">💵 Dinheiro</button>
                             <button class="btn btn-secondary btn-sm" data-confirm-pay="${st.id}" data-pay-method="Cartão">💳 Cartão</button>
                             <a class="btn btn-whatsapp" href="https://wa.me/55${st.phone}?text=${waText}" target="_blank" rel="noopener">💬 Cobrar</a>`
                          : `<button class="btn btn-secondary btn-sm" data-mark-pending="${st.id}">Marcar Pendente</button>`
                      }
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </section>

        <section class="card" style="align-self:start;">
          <div class="card-header">
            <div class="card-title">🔑 Chave Pix da Academia</div>
          </div>
          <p class="small" style="margin-bottom:12px;">
            Esta chave aparece no app dos alunos para pagamento rápido. Quando o aluno clica em "Já paguei", você confere no seu banco e aprova com 1 clique ao lado.
          </p>
          <form id="form-pix-settings" class="stack">
            <div class="field">
              <label>Chave Pix (CPF, CNPJ, E-mail, Telefone ou Aleatória)</label>
              <input name="pixKey" required value="${s.academy.pixKey || ''}" placeholder="Ex: 11999998888">
            </div>
            <div class="field">
              <label>Valor padrão da mensalidade (R$)</label>
              <input name="defaultMonthlyFee" type="number" min="1" required value="${s.academy.defaultMonthlyFee || 160}">
            </div>
            <button type="submit" class="btn btn-primary btn-block">💾 Salvar Dados de Pagamento</button>
          </form>
        </section>
      </div>
    `;
  }

  function renderModalitiesTab(s) {
    return `
      <div class="owner-two-col">
        <section class="card">
          <div class="card-header">
            <div class="card-title">🥋 Modalidades da Academia</div>
            <span class="small">Ative o que sua academia oferece</span>
          </div>
          <div class="stack">
            ${s.modalities
              .map(
                (m) => `
              <div class="list-item">
                <div>
                  <div style="font-weight:800;font-size:14px;">${m.icon} ${m.name}</div>
                  <div class="small">${m.grades.length} graduações (${m.gradeLabel}) ${m.maxStripes ? `• até ${m.maxStripes} graus` : ''}</div>
                </div>
                <button class="btn btn-sm ${m.enabled ? 'btn-emerald' : 'btn-secondary'}" data-toggle-mod="${m.id}">
                  ${m.enabled ? '✅ Ativa' : 'Ativar'}
                </button>
              </div>
            `
              )
              .join('')}
          </div>
        </section>

        <section class="card" style="align-self:start;">
          <div class="card-header">
            <div class="card-title">✨ Criar Nova Arte Marcial</div>
          </div>
          <form id="form-new-modality" class="form-grid">
            <div class="field full">
              <label>Nome da Arte Marcial</label>
              <input name="name" required placeholder="Ex: Taekwondo, Capoeira, Krav Maga">
            </div>
            <div class="field">
              <label>Ícone (emoji)</label>
              <input name="icon" value="🥋" maxlength="4">
            </div>
            <div class="field">
              <label>Nome da graduação</label>
              <input name="gradeLabel" value="Faixa" placeholder="Faixa, Corda, Prajied...">
            </div>
            <div class="field full">
              <label>Sequência de faixas/cordas (separadas por vírgula)</label>
              <textarea name="gradesText" rows="3" required>Branca, Amarela, Verde, Azul, Vermelha, Preta</textarea>
            </div>
            <div class="field full">
              <button type="submit" class="btn btn-primary btn-block">➕ Adicionar Modalidade</button>
            </div>
          </form>
        </section>
      </div>
    `;
  }

  function renderEventsTab(s) {
    const allPosts = s.posts || [];
    const pendingPosts = allPosts.filter((p) => p.status === 'pending');

    return `
      <section class="card" style="margin-bottom:16px;border-color:rgba(245,158,11,0.45);">
        <div class="card-header">
          <div class="card-title">🛡️ Moderação do Mural da Comunidade</div>
          <button id="btn-toggle-mod-posts" class="btn btn-sm ${s.academy.moderatePosts ? 'btn-emerald' : 'btn-secondary'}">
            ${s.academy.moderatePosts ? '✅ Aprovação do Dono: ATIVA' : '🔓 Publicação Direta'}
          </button>
        </div>
        <p class="small" style="margin-bottom:10px;">Filtro automático anti-ofensas sempre ligado. Com a aprovação ativa, novas fotos dos alunos aparecem aqui primeiro para você liberar ou excluir.</p>
        <div class="stack">
          ${
            pendingPosts.length
              ? pendingPosts
                  .map((p) => {
                    const author = s.students.find((x) => x.id === p.studentId);
                    return `
                      <div class="list-item" style="border-color:rgba(245,158,11,0.4);">
                        <div style="flex:1;">
                          <div style="font-weight:800;font-size:13px;">⏳ ${esc(author ? author.name : 'Aluno')}</div>
                          <div class="small">${esc(p.caption || '(Foto sem legenda)')}</div>
                        </div>
                        <div class="row" style="gap:6px;">
                          <button class="btn btn-emerald btn-sm" data-approve-post="${p.id}">✅ Aprovar</button>
                          <button class="btn btn-secondary btn-sm" data-owner-del-post="${p.id}">🗑️ Recusar</button>
                        </div>
                      </div>
                    `;
                  })
                  .join('')
              : '<p class="small">Nenhuma publicação pendente de aprovação no momento.</p>'
          }
        </div>
      </section>

      <section class="card" style="margin-bottom:16px;border-color:rgba(245,158,11,0.45);">
        <div class="card-header">
          <div class="card-title">🔔 Enviar Comunicado / Notificação Urgente</div>
          <span class="badge badge-warn">Aparece no topo do App de todos os alunos</span>
        </div>
        <p class="small" style="margin-bottom:10px;">Use para avisar rápido se um professor não puder dar aula, mudança de horário ou recado importante do dia.</p>
        <form id="form-urgent-notice" class="stack">
          <textarea name="message" rows="2" required placeholder="Ex: Pessoal, hoje a aula das 19h será com o Prof. Ricardo...">${s.urgentNotice ? esc(s.urgentNotice.message) : ''}</textarea>
          <div class="row">
            <button type="submit" class="btn btn-primary btn-sm">🔔 Disparar Notificação para Todos</button>
            ${s.urgentNotice ? `<button type="button" id="btn-clear-notice" class="btn btn-secondary btn-sm">Limpar Aviso Atual</button>` : ''}
          </div>
        </form>
      </section>
      <div class="owner-two-col">
        <section class="card">
          <div class="card-header"><div class="card-title">📅 Eventos Publicados</div></div>
          <div class="stack">
            ${s.events
              .map(
                (ev) => `
              <div class="list-item" style="flex-direction:column;align-items:flex-start;gap:4px;">
                <div class="between" style="width:100%;">
                  <strong style="font-size:14px;">${ev.title}</strong>
                  <span class="small">${ev.date}</span>
                </div>
                <p class="small">${ev.description}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </section>

        <section class="card" style="align-self:start;">
          <div class="card-header"><div class="card-title">📢 Novo Aviso ou Exame de Faixa</div></div>
          <form id="form-new-event" class="form-grid">
            <div class="field full">
              <label>Título</label>
              <input name="title" required placeholder="Ex: Exame de Faixa de Janeiro">
            </div>
            <div class="field">
              <label>Data e horário</label>
              <input name="date" required placeholder="Sábado, 18/01 • 10h">
            </div>
            <div class="field">
              <label>Tipo</label>
              <select name="type">
                <option value="graduacao">🥋 Exame de Faixa</option>
                <option value="treino">🔥 Treinão</option>
                <option value="seminario">🎓 Seminário</option>
              </select>
            </div>
            <div class="field full">
              <label>Detalhes</label>
              <textarea name="description" rows="3" placeholder="Instruções para os alunos..."></textarea>
            </div>
            <div class="field full">
              <button type="submit" class="btn btn-primary btn-block">📢 Publicar para Todos os Alunos</button>
            </div>
          </form>
        </section>
      </div>
    `;
  }

  function renderSettingsTab(s) {
    const brandColors = [
      { hex: '#e11d48', name: 'Carmesim' },
      { hex: '#2563eb', name: 'Azul Tatame' },
      { hex: '#f59e0b', name: 'Ouro Campeão' },
      { hex: '#10b981', name: 'Esmeralda' },
      { hex: '#7c3aed', name: 'Roxo Fight' },
      { hex: '#ea580c', name: 'Laranja Fogo' },
    ];
    const themes = [
      { id: 'neon-pro', name: '1. Tatame Neon Pro', desc: 'Escuro + Vermelho Esportivo', thumb: 'previews/modelo1.jpg', defaultColor: '#e11d48' },
      { id: 'ouro-imperial', name: '2. Dojo Ouro Imperial', desc: 'Preto Fosco + Ouro UFC', thumb: 'previews/modelo2.jpg', defaultColor: '#d4af37' },
      { id: 'clean-sport', name: '3. Clean Sport Moderno', desc: 'Claro Minimalista Apple/Strava', thumb: 'previews/modelo3.jpg', defaultColor: '#2563eb' },
    ];
    return `
      <section class="card" style="max-width:740px;">
        <div class="card-header">
          <div class="card-title">🎨 Layout e Marca da Academia (White-Label)</div>
          <span class="badge badge-warn">Pronto para revenda</span>
        </div>
        <div class="small" style="font-weight:700;margin-bottom:8px;">Escolha o Tema Visual do Aplicativo:</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px;">
          ${themes
            .map((t) => {
              const active = (s.academy.themeId || 'neon-pro') === t.id;
              return `
                <button type="button" data-pick-theme="${t.id}" data-theme-color="${t.defaultColor}" style="text-align:left;border-radius:12px;overflow:hidden;border:2px solid ${active ? 'var(--crimson)' : 'var(--border-strong)'};background:var(--bg-elev);padding:0;">
                  <img src="${t.thumb}" alt="${t.name}" style="width:100%;height:110px;object-fit:cover;object-position:top;display:block;">
                  <div style="padding:8px;">
                    <div style="font-size:12px;font-weight:800;">${t.name} ${active ? '✅' : ''}</div>
                    <div class="small" style="font-size:10px;">${t.desc}</div>
                  </div>
                </button>
              `;
            })
            .join('')}
        </div>
        <div class="row" style="margin-bottom:16px;gap:14px;">
          <div class="brand-logo" style="width:64px;height:64px;border-radius:16px;overflow:hidden;font-size:28px;">
            ${s.academy.logoUrl ? `<img src="${s.academy.logoUrl}" alt="Logo" class="avatar-img">` : '🥋'}
          </div>
          <div class="stack" style="flex:1;gap:8px;">
            <div class="row">
              <label class="btn btn-primary btn-sm" style="cursor:pointer;">
                🖼️ Enviar Logo da Academia
                <input type="file" id="academy-logo-input" accept="image/*" style="display:none;">
              </label>
              ${s.academy.logoUrl ? `<button type="button" id="btn-remove-logo" class="btn btn-secondary btn-sm">Remover Logo</button>` : ''}
            </div>
            <div class="row" style="gap:6px;">
              <span class="small">Cor principal:</span>
              ${brandColors
                .map(
                  (c) => `<button type="button" data-brand-color="${c.hex}" title="${c.name}" style="width:24px;height:24px;border-radius:50%;background:${c.hex};border:${s.academy.brandColor === c.hex ? '3px solid #fff' : '2px solid rgba(255,255,255,0.2)'};"></button>`
                )
                .join('')}
            </div>
          </div>
        </div>
        <div class="divider"></div>
        <div class="card-header"><div class="card-title">🔐 Configurações da Academia e Administrador</div></div>
        <form id="form-academy-settings" class="form-grid">
          <div class="field full">
            <label>Nome da Academia</label>
            <input name="name" required value="${s.academy.name}">
          </div>
          <div class="field">
            <label>Nome do Dono / Mestre</label>
            <input name="ownerName" required value="${s.academy.ownerName}">
          </div>
          <div class="field">
            <label>Cidade / Estado</label>
            <input name="city" value="${s.academy.city}">
          </div>
          <div class="field">
            <label>Novo PIN do Administrador (deixe vazio para manter o atual)</label>
            <input name="newAdminPin" type="password" inputmode="numeric" minlength="4" maxlength="12" placeholder="•••• (salvo em SHA-256)">
          </div>
          <div class="field">
            <label>Código de Convite dos Alunos</label>
            <input name="inviteCode" required minlength="4" maxlength="16" value="${esc(s.academy.inviteCode || 'DRAGAO2026')}" style="text-transform:uppercase;">
          </div>
          <div class="field">
            <label>Encerramento automático (horas)</label>
            <input name="autoCheckoutHours" type="number" min="1" max="8" value="${s.academy.autoCheckoutHours}">
          </div>
          <div class="field">
            <label>Alerta de evasão (dias sem treinar)</label>
            <input name="retentionAlertDays" type="number" min="3" max="30" value="${s.academy.retentionAlertDays}">
          </div>
          <div class="field full" style="margin-top:6px;">
            <button type="submit" class="btn btn-emerald btn-block">💾 Salvar Configurações</button>
          </div>
        </form>
        <div class="divider"></div>
        <div class="card-header" style="margin-bottom:8px;">
          <div class="card-title">👥 Administradores e Professores da Academia</div>
        </div>
        <p class="small" style="margin-bottom:10px;">O dono pode autorizar gerentes, recepcionistas ou professores para ajudar no painel.</p>
        <div class="stack" style="gap:6px;margin-bottom:10px;">
          <div class="list-item">
            <div>
              <div style="font-weight:800;font-size:13px;">${esc(s.academy.ownerName)}</div>
              <div class="small">Dono Principal (Acesso Total)</div>
            </div>
            <span class="badge badge-warn">Proprietário</span>
          </div>
          ${(s.staff || [])
            .map(
              (m) => `
            <div class="list-item">
              <div>
                <div style="font-weight:700;font-size:13px;">${esc(m.name)}</div>
                <div class="small">${esc(m.role)}</div>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-remove-staff="${m.id}">Remover</button>
            </div>
          `
            )
            .join('')}
        </div>
        <form id="form-add-staff" class="row" style="gap:8px;">
          <input name="name" required placeholder="Nome do admin ou professor" style="flex:1;min-width:160px;background:var(--bg-elev);border:1px solid var(--border-strong);border-radius:10px;padding:8px 10px;font-size:13px;">
          <select name="role" style="background:var(--bg-elev);border:1px solid var(--border-strong);border-radius:10px;padding:8px 10px;font-size:13px;">
            <option value="Administrador">Administrador</option>
            <option value="Professor">Professor</option>
            <option value="Recepção">Recepção</option>
          </select>
          <button type="submit" class="btn btn-primary btn-sm">➕ Adicionar</button>
        </form>
        <div class="divider"></div>
        <div class="card-header" style="margin-bottom:8px;">
          <div class="card-title">🛡️ Segurança e Log de Auditoria</div>
          <span class="badge badge-live">SHA-256 + Anti-Força Bruta</span>
        </div>
        <p class="small" style="margin-bottom:10px;">
          PIN salvo em hash criptográfico (nunca em texto puro), bloqueio automático após 5 erros, QR Code assinado e bloqueio por inatividade após 15 min.
        </p>
        <div class="stack" style="gap:6px;max-height:190px;overflow-y:auto;">
          ${((s.security && s.security.auditLog) || [])
            .slice(0, 12)
            .map(
              (a) => `
            <div class="audit-item ${a.level || 'info'}">
              <span>${esc(a.action)}</span>
              <span class="small" style="white-space:nowrap;">${new Date(a.ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          `
            )
            .join('')}
        </div>
        <div class="divider"></div>
        <div class="between">
          <span class="small">Quer restaurar os dados de demonstração?</span>
          <button id="btn-reset-demo" class="btn btn-secondary btn-sm">♻️ Resetar Demo</button>
        </div>
      </section>
    `;
  }

  function bindOwnerEvents(root, helpers) {
    const Store = global.TatamePro.Store;
    const s = Store.getState();

    root.querySelectorAll('[data-owner-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ownerUI.tab = btn.dataset.ownerTab;
        helpers.rerender();
      });
    });

    const lockBtn = root.querySelector('#btn-lock-admin');
    if (lockBtn) lockBtn.addEventListener('click', () => helpers.lockAdmin());

    const toggleQr = root.querySelector('#btn-toggle-qr-mode');
    if (toggleQr) {
      toggleQr.addEventListener('click', () => {
        const nextMode = s.academy.qrMode === 'dynamic' ? 'fixed' : 'dynamic';
        Store.updateAcademySettings({ qrMode: nextMode });
        helpers.toast(nextMode === 'dynamic' ? 'QR Code Dinâmico ativado (troca a cada 60s).' : 'QR Code Fixo ativado (pronto para imprimir).');
      });
    }

    const kioskBtn = root.querySelector('#btn-open-kiosk');
    if (kioskBtn) kioskBtn.addEventListener('click', () => helpers.setView('kiosk'));

    const printBtn = root.querySelector('#btn-print-qr');
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        if (s.academy.qrMode !== 'fixed') {
          Store.updateAcademySettings({ qrMode: 'fixed' });
        }
        setTimeout(() => window.print(), 150);
      });
    }

    const copyInv = root.querySelector('#btn-copy-invite');
    if (copyInv) {
      copyInv.addEventListener('click', () => {
        const url = buildInviteLink(s);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(() => helpers.toast('Link de convite copiado! Mande para o novo aluno.'));
        } else {
          helpers.toast(`Link: ${url}`);
        }
      });
    }

    const testInv = root.querySelector('#btn-test-invite');
    if (testInv) testInv.addEventListener('click', () => helpers.setView('signup'));

    root.querySelectorAll('[data-edit-avatar]').forEach((el) => {
      el.addEventListener('click', () => helpers.openAvatarPickerModal(el.dataset.editAvatar));
    });

    root.querySelectorAll('.form-approve-reg').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const regId = form.dataset.regId;
        const fd = new FormData(form);
        const selections = {};
        for (const [k, v] of fd.entries()) {
          if (k.startsWith('grade_')) {
            selections[k.slice(6)] = { gradeIndex: Number(v), stripes: 0 };
          }
        }
        const res = Store.approveRegistration(regId, selections);
        if (res.ok) helpers.toast(`🎉 ${res.student.name} aprovado(a) e já ativo(a) na academia!`);
      });
    });

    root.querySelectorAll('[data-reject-reg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.rejectRegistration(btn.dataset.rejectReg);
        helpers.toast('Pedido de cadastro recusado.');
      });
    });

    root.querySelectorAll('[data-confirm-pay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const method = btn.dataset.payMethod || 'Pix';
        Store.confirmPaymentByOwner(btn.dataset.confirmPay, method);
        helpers.toast(`✅ Pagamento em ${method} aprovado e salvo no histórico!`);
      });
    });

    const logoInput = root.querySelector('#academy-logo-input');
    if (logoInput) {
      logoInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const dataUrl = await helpers.resizeImageToDataUrl(file, 220);
          Store.updateAcademySettings({ logoUrl: dataUrl });
          helpers.toast('Logo da academia atualizada em todo o aplicativo!');
        } catch {
          helpers.toast('Não foi possível ler a imagem da logo.', true);
        }
      });
    }

    const remLogo = root.querySelector('#btn-remove-logo');
    if (remLogo) {
      remLogo.addEventListener('click', () => {
        Store.updateAcademySettings({ logoUrl: '' });
        helpers.toast('Logo padrão restaurada.');
      });
    }

    root.querySelectorAll('[data-brand-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.updateAcademySettings({ brandColor: btn.dataset.brandColor });
        helpers.toast('Cor da marca atualizada!');
      });
    });

    root.querySelectorAll('[data-pick-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.updateAcademySettings({
          themeId: btn.dataset.pickTheme,
          brandColor: btn.dataset.themeColor || s.academy.brandColor,
        });
        helpers.toast('Tema visual aplicado em todo o aplicativo!');
      });
    });

    root.querySelectorAll('[data-mark-pending]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.setStudentPaymentPending(btn.dataset.markPending);
        helpers.toast('Mensalidade marcada como pendente.');
      });
    });

    const formPix = root.querySelector('#form-pix-settings');
    if (formPix) {
      formPix.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(formPix);
        Store.updateAcademySettings({
          pixKey: String(fd.get('pixKey')).trim(),
          defaultMonthlyFee: Number(fd.get('defaultMonthlyFee')) || 160,
        });
        helpers.toast('Chave Pix e valor padrão atualizados!');
      });
    }

    root.querySelectorAll('[data-force-checkout]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.checkOut(btn.dataset.forceCheckout);
        helpers.toast('Check-out encerrado pelo administrador.');
      });
    });

    const searchInput = root.querySelector('#owner-stu-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        ownerUI.search = e.target.value;
        helpers.rerender();
        const el = document.querySelector('#owner-stu-search');
        if (el) {
          el.focus();
          el.setSelectionRange(el.value.length, el.value.length);
        }
      });
    }

    root.querySelectorAll('[data-promote-student]').forEach((btn) => {
      btn.addEventListener('click', () => helpers.openPromoteModal(btn.dataset.promoteStudent));
    });

    const newStuMod = root.querySelector('#new-stu-mod');
    const newStuGrade = root.querySelector('#new-stu-grade');
    if (newStuMod && newStuGrade) {
      newStuMod.addEventListener('change', () => {
        const mod = s.modalities.find((m) => m.id === newStuMod.value);
        newStuGrade.innerHTML = (mod ? mod.grades : []).map((g, i) => `<option value="${i}">${g.name}</option>`).join('');
      });
    }

    const formNewStu = root.querySelector('#form-new-student');
    if (formNewStu) {
      formNewStu.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(formNewStu);
        const created = Store.addStudent({
          name: fd.get('name'),
          nickname: fd.get('nickname'),
          phone: fd.get('phone'),
          modalityId: fd.get('modalityId'),
          gradeIndex: fd.get('gradeIndex'),
          stripes: 0,
        });
        helpers.toast(`Aluno ${created.name} cadastrado com sucesso!`);
      });
    }

    root.querySelectorAll('[data-toggle-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.toggleModality(btn.dataset.toggleMod);
        helpers.toast('Catálogo de modalidades atualizado!');
      });
    });

    const formNewMod = root.querySelector('#form-new-modality');
    if (formNewMod) {
      formNewMod.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(formNewMod);
        const created = Store.addCustomModality({
          name: fd.get('name'),
          icon: fd.get('icon'),
          gradeLabel: fd.get('gradeLabel'),
          gradesText: fd.get('gradesText'),
        });
        helpers.toast(`${created.icon} ${created.name} adicionada à academia!`);
      });
    }

    const toggleModPosts = root.querySelector('#btn-toggle-mod-posts');
    if (toggleModPosts) {
      toggleModPosts.addEventListener('click', () => {
        const next = !s.academy.moderatePosts;
        Store.updateAcademySettings({ moderatePosts: next });
        helpers.toast(next ? '🛡️ Aprovação manual ativada para novas publicações!' : '🔓 Publicação direta ativada (filtro anti-ofensas continua ligado).');
      });
    }

    root.querySelectorAll('[data-approve-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.approveCommunityPost(btn.dataset.approvePost);
        helpers.toast('✅ Publicação aprovada e visível no Mural!');
      });
    });

    root.querySelectorAll('[data-owner-del-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.deleteCommunityPost(btn.dataset.ownerDelPost, true);
        helpers.toast('🗑️ Publicação removida.');
      });
    });

    const formUrgent = root.querySelector('#form-urgent-notice');
    if (formUrgent) {
      formUrgent.addEventListener('submit', (e) => {
        e.preventDefault();
        const msg = new FormData(formUrgent).get('message');
        Store.setUrgentNotice(msg);
        helpers.toast('🔔 Comunicado urgente enviado! Já aparece no topo do app dos alunos.');
      });
    }

    const btnClearNotice = root.querySelector('#btn-clear-notice');
    if (btnClearNotice) {
      btnClearNotice.addEventListener('click', () => {
        Store.setUrgentNotice('');
        helpers.toast('Aviso urgente removido.');
      });
    }

    const formNewEvt = root.querySelector('#form-new-event');
    if (formNewEvt) {
      formNewEvt.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(formNewEvt);
        Store.addEvent({
          title: fd.get('title'),
          date: fd.get('date'),
          type: fd.get('type'),
          description: fd.get('description'),
        });
        helpers.toast('Aviso publicado no app dos alunos!');
      });
    }

    const formSettings = root.querySelector('#form-academy-settings');
    if (formSettings) {
      formSettings.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(formSettings);
        const newPin = String(fd.get('newAdminPin') || '').trim();
        if (newPin) {
          const pinRes = await Store.changeAdminPin(newPin);
          if (!pinRes.ok) {
            helpers.toast(pinRes.reason, true);
            return;
          }
        }
        Store.updateAcademySettings({
          name: String(fd.get('name')).trim(),
          ownerName: String(fd.get('ownerName')).trim(),
          city: String(fd.get('city')).trim(),
          inviteCode: String(fd.get('inviteCode') || 'DRAGAO2026').trim().toUpperCase(),
          autoCheckoutHours: Number(fd.get('autoCheckoutHours')) || 3,
          retentionAlertDays: Number(fd.get('retentionAlertDays')) || 7,
        });
        helpers.toast(newPin ? 'Configurações salvas e PIN atualizado com SHA-256!' : 'Configurações da academia salvas!');
      });
    }

    const formStaff = root.querySelector('#form-add-staff');
    if (formStaff) {
      formStaff.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(formStaff);
        Store.addStaffMember({ name: fd.get('name'), role: fd.get('role') });
        helpers.toast('Membro adicionado à equipe da academia!');
      });
    }

    root.querySelectorAll('[data-remove-staff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        Store.removeStaffMember(btn.dataset.removeStaff);
        helpers.toast('Acesso removido da equipe.');
      });
    });

    const resetBtn = root.querySelector('#btn-reset-demo');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        Store.resetDemo();
        helpers.toast('Dados de demonstração restaurados!');
      });
    }
  }

  function renderKioskView(root, helpers) {
    const Store = global.TatamePro.Store;
    const QR = global.TatamePro.QR;
    const s = Store.getState();
    const payload = Store.getCurrentQrPayload();
    const secLeft = 60 - (Math.floor(Date.now() / 1000) % 60);

    root.innerHTML = `
      <div class="kiosk-screen">
        <span class="badge badge-live"><span class="pulse-dot"></span> RECEPÇÃO • CHECK-IN ATIVO</span>
        <h1 style="font-size:32px;font-weight:900;">${s.academy.name}</h1>
        <p class="muted" style="max-width:440px;">Aponte a câmera do app TatameFlow para este QR Code ao chegar e ao sair do treino.</p>
        <div class="qr-frame" style="padding:24px;">
          ${QR.toSVG(payload, { size: 280 })}
          <div class="qr-code-text">${payload}</div>
        </div>
        <div class="small">
          ${s.academy.qrMode === 'dynamic' ? `🔄 Próxima renovação antifraude em ${secLeft}s` : '📌 QR Code fixo da recepção'} •
          <strong>${s.activeCheckins.length}</strong> aluno(s) no tatame agora
        </div>
        <button id="btn-exit-kiosk" class="btn btn-secondary">⬅️ Voltar ao Painel do Dono</button>
      </div>
    `;

    root.querySelector('#btn-exit-kiosk').addEventListener('click', () => helpers.setView('owner'));
  }

  global.TatamePro = global.TatamePro || {};
  global.TatamePro.OwnerUI = { render: renderOwnerApp, renderKiosk: renderKioskView };
})(typeof window !== 'undefined' ? window : globalThis);
