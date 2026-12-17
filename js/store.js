/* Store persistente em localStorage com dados realistas de academia brasileira */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'tatamepro_v1_state';
  const DAY_MS = 86400000;
  const HOUR_MS = 3600000;

  function uid(prefix) {
    return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
  }

  function daysAgo(days, hour = 19, durationMin = 75) {
    const start = new Date(Date.now() - days * DAY_MS);
    start.setHours(hour, 0, 0, 0);
    const end = new Date(start.getTime() + durationMin * 60000);
    return { start: start.getTime(), end: end.getTime(), durationMin };
  }

  function createSeedState() {
    const modalities = JSON.parse(JSON.stringify(global.TatamePro.Catalog.DEFAULT_MODALITIES));

    const students = [
      {
        id: 'stu_lucas',
        name: 'Lucas Ferreira',
        nickname: 'Lukinha',
        phone: '11988442211',
        avatarColor: '#e11d48',
        planStatus: 'ativo',
        planFee: 160,
        planDue: 'Dia 10',
        payments: [
          { id: uid('pay'), month: 'Nov/2026', amount: 160, paidAt: Date.now() - 35 * DAY_MS, method: 'Pix' },
          { id: uid('pay'), month: 'Dez/2026', amount: 160, paidAt: Date.now() - 6 * DAY_MS, method: 'Pix' },
        ],
        joinedAt: Date.now() - 420 * DAY_MS,
        enrollments: [
          { modalityId: 'bjj', gradeIndex: 1, stripes: 2, baseHours: 132 }, // Azul 2 graus
          { modalityId: 'muaythai', gradeIndex: 2, stripes: 0, baseHours: 88 }, // Prajied Vermelho
        ],
        graduations: [
          { date: Date.now() - 320 * DAY_MS, modalityId: 'muaythai', label: 'Prajied Branco c/ Vermelho' },
          { date: Date.now() - 210 * DAY_MS, modalityId: 'bjj', label: 'Faixa Azul' },
          { date: Date.now() - 90 * DAY_MS, modalityId: 'muaythai', label: 'Prajied Vermelho' },
          { date: Date.now() - 38 * DAY_MS, modalityId: 'bjj', label: 'Faixa Azul • 2º grau' },
        ],
      },
      {
        id: 'stu_camila',
        name: 'Camila Rocha',
        nickname: 'Cami',
        phone: '11977331100',
        avatarColor: '#7c3aed',
        planStatus: 'ativo',
        planFee: 160,
        planDue: 'Dia 05',
        payments: [
          { id: uid('pay'), month: 'Dez/2026', amount: 160, paidAt: Date.now() - 10 * DAY_MS, method: 'Pix' },
        ],
        joinedAt: Date.now() - 290 * DAY_MS,
        enrollments: [
          { modalityId: 'muaythai', gradeIndex: 3, stripes: 0, baseHours: 148 }, // Vermelho c/ Azul Claro
          { modalityId: 'boxe', gradeIndex: 1, stripes: 0, baseHours: 46 },
        ],
        graduations: [
          { date: Date.now() - 180 * DAY_MS, modalityId: 'muaythai', label: 'Prajied Vermelho' },
          { date: Date.now() - 45 * DAY_MS, modalityId: 'muaythai', label: 'Prajied Vermelho c/ Azul Claro' },
        ],
      },
      {
        id: 'stu_rafael',
        name: 'Rafael Mendes',
        nickname: 'Rafa',
        phone: '11966554433',
        avatarColor: '#2563eb',
        planStatus: 'ativo',
        planFee: 180,
        planDue: 'Dia 15',
        payments: [
          { id: uid('pay'), month: 'Dez/2026', amount: 180, paidAt: Date.now() - 2 * DAY_MS, method: 'Cartão' },
        ],
        joinedAt: Date.now() - 620 * DAY_MS,
        enrollments: [
          { modalityId: 'bjj', gradeIndex: 2, stripes: 1, baseHours: 245 }, // Roxa 1 grau
          { modalityId: 'judo', gradeIndex: 2, stripes: 0, baseHours: 96 },
        ],
        graduations: [
          { date: Date.now() - 140 * DAY_MS, modalityId: 'bjj', label: 'Faixa Roxa' },
        ],
      },
      {
        id: 'stu_bruno',
        name: 'Bruno Oliveira',
        nickname: 'Brunão',
        phone: '11991234567',
        avatarColor: '#f59e0b',
        planStatus: 'pendente',
        planFee: 160,
        planDue: 'Venceu há 3 dias',
        payments: [
          { id: uid('pay'), month: 'Nov/2026', amount: 160, paidAt: Date.now() - 38 * DAY_MS, method: 'Pix' },
        ],
        joinedAt: Date.now() - 120 * DAY_MS,
        enrollments: [
          { modalityId: 'bjj', gradeIndex: 0, stripes: 3, baseHours: 58 }, // Branca 3 graus
        ],
        graduations: [
          { date: Date.now() - 60 * DAY_MS, modalityId: 'bjj', label: 'Faixa Branca • 3º grau' },
        ],
      },
      {
        id: 'stu_ana',
        name: 'Ana Paula Costa',
        nickname: 'Aninha',
        phone: '11999887766',
        avatarColor: '#10b981',
        planStatus: 'aguardando',
        planFee: 150,
        planDue: 'Dia 20',
        payments: [
          { id: uid('pay'), month: 'Nov/2026', amount: 150, paidAt: Date.now() - 32 * DAY_MS, method: 'Pix' },
        ],
        joinedAt: Date.now() - 95 * DAY_MS,
        enrollments: [
          { modalityId: 'muaythai', gradeIndex: 1, stripes: 0, baseHours: 42 },
        ],
        graduations: [
          { date: Date.now() - 40 * DAY_MS, modalityId: 'muaythai', label: 'Prajied Branco c/ Vermelho' },
        ],
      },
    ];

    // Histórico de sessões concluídas + 2 alunos treinando agora no tatame
    const sessions = [
      // Lucas - constância forte nas últimas 4 semanas
      { id: uid('ses'), studentId: 'stu_lucas', modalityId: 'bjj', ...daysAgo(1, 19, 90), autoClosed: false },
      { id: uid('ses'), studentId: 'stu_lucas', modalityId: 'muaythai', ...daysAgo(2, 18, 65), autoClosed: false },
      { id: uid('ses'), studentId: 'stu_lucas', modalityId: 'bjj', ...daysAgo(4, 20, 85), autoClosed: false },
      { id: uid('ses'), studentId: 'stu_lucas', modalityId: 'bjj', ...daysAgo(8, 19, 90), autoClosed: false },
      { id: uid('ses'), studentId: 'stu_lucas', modalityId: 'muaythai', ...daysAgo(10, 18, 70), autoClosed: false },
      { id: uid('ses'), studentId: 'stu_lucas', modalityId: 'bjj', ...daysAgo(15, 19, 80), autoClosed: false },
      { id: uid('ses'), studentId: 'stu_lucas', modalityId: 'muaythai', ...daysAgo(22, 18, 60), autoClosed: false },

      // Camila - ativa + treinando agora!
      { id: uid('ses'), studentId: 'stu_camila', modalityId: 'muaythai', ...daysAgo(2, 19, 75), autoClosed: false },
      { id: uid('ses'), studentId: 'stu_camila', modalityId: 'boxe', ...daysAgo(5, 17, 60), autoClosed: false },
      { id: uid('ses'), studentId: 'stu_camila', modalityId: 'muaythai', ...daysAgo(9, 19, 80), autoClosed: false },

      // Rafael - treinando agora!
      { id: uid('ses'), studentId: 'stu_rafael', modalityId: 'bjj', ...daysAgo(1, 20, 95), autoClosed: false },
      { id: uid('ses'), studentId: 'stu_rafael', modalityId: 'judo', ...daysAgo(4, 18, 70), autoClosed: false },

      // Bruno - ausente há 16 dias (alerta de evasão!)
      { id: uid('ses'), studentId: 'stu_bruno', modalityId: 'bjj', ...daysAgo(16, 19, 75), autoClosed: false },
      { id: uid('ses'), studentId: 'stu_bruno', modalityId: 'bjj', ...daysAgo(19, 19, 60), autoClosed: false },

      // Ana Paula - ausente há 11 dias (alerta de evasão!)
      { id: uid('ses'), studentId: 'stu_ana', modalityId: 'muaythai', ...daysAgo(11, 18, 60), autoClosed: false },
    ];

    // Sessões ativas (no tatame agora)
    const activeCheckins = [
      {
        id: uid('chk'),
        studentId: 'stu_camila',
        modalityId: 'muaythai',
        start: Date.now() - 42 * 60000, // há 42 minutos
      },
      {
        id: uid('chk'),
        studentId: 'stu_rafael',
        modalityId: 'bjj',
        start: Date.now() - 27 * 60000, // há 27 minutos
      },
    ];

    const events = [
      {
        id: uid('evt'),
        title: 'Exame de Graduação — Jiu-Jitsu e Muay Thai',
        date: 'Sábado, 28/12 • 10h00',
        type: 'graduacao',
        description: 'Cerimônia oficial de troca de faixas e prajieds. Confirme presença com o Mestre.',
      },
      {
        id: uid('evt'),
        title: 'Treinão Aberto de Sparring (Todas as Turmas)',
        date: 'Sexta, 20/12 • 19h30',
        type: 'treino',
        description: 'Traga protetor bucal e caneleira. 1h30 de rola e sparring técnico.',
      },
      {
        id: uid('evt'),
        title: 'Seminário de Quedas com Mestre Hiroshi',
        date: 'Domingo, 05/01 • 09h30',
        type: 'seminario',
        description: 'Ajustes de quedas do Judô aplicadas ao Jiu-Jitsu com e sem kimono.',
      },
    ];

    return {
      academy: {
        name: 'CT Dragão Branco',
        ownerName: 'Mestre Carlos Henrique',
        superAdminEmail: 'keroak0211@gmail.com',
        city: 'São Paulo • SP',
        logoUrl: '',
        brandColor: '#1d63dc',
        themeId: 'clean-sport', // Modelo 3 — Clean Sport Moderno (padrão)
        themeVersion: 3,
        adminPinHash: '',
        adminPinSalt: '',
        pinIsDefault: true,
        inviteCode: 'DRAGAO2026',
        pixKey: 'financeiro@ctdragaobranco.com.br',
        defaultMonthlyFee: 160,
        moderatePosts: true, // dono aprova posts antes de aparecerem no mural
        qrMode: 'dynamic', // 'dynamic' | 'fixed'
        fixedSecret: 'DRAGAO-BRANCO-2026',
        qrSigningSecret: (global.TatamePro.Security && global.TatamePro.Security.randomHex(16)) || 'SEC-DRAGAO-9812AB',
        autoCheckoutHours: 3,
        retentionAlertDays: 7,
      },
      security: {
        failedPinAttempts: 0,
        lockUntil: 0,
        auditLog: [
          { id: uid('aud'), ts: Date.now() - 2 * HOUR_MS, level: 'info', action: 'Sistema de segurança inicializado (SHA-256 + QR Assinado)' },
        ],
      },
      staff: [
        { id: 'stf_1', name: 'Prof. Ricardo Lima', role: 'Professor (Muay Thai)', active: true },
      ],
      schedule: [
        { id: 'cls_1', day: 'Hoje', time: '18:00', modalityId: 'muaythai', instructor: 'Prof. Ricardo', title: 'Muay Thai — Técnico e Sparring', rsvps: ['stu_camila', 'stu_lucas'] },
        { id: 'cls_2', day: 'Hoje', time: '19:30', modalityId: 'bjj', instructor: 'Mestre Carlos', title: 'Jiu-Jitsu — Todos os Níveis', rsvps: ['stu_lucas', 'stu_rafael'] },
        { id: 'cls_3', day: 'Amanhã', time: '07:00', modalityId: 'boxe', instructor: 'Prof. André', title: 'Boxe — Condicionamento Matinal', rsvps: ['stu_camila'] },
        { id: 'cls_4', day: 'Amanhã', time: '19:00', modalityId: 'judo', instructor: 'Sensei Hiroshi', title: 'Judô — Quedas e Projeções', rsvps: ['stu_rafael'] },
      ],
      posts: [
        {
          id: uid('post'),
          studentId: 'stu_lucas',
          modalityId: 'bjj',
          caption: 'Rola pesado hoje à noite! 1h30 de tatame pago com a galera. Oss! 🥋🔥',
          photoUrl: '',
          bannerPreset: 'bjj',
          createdAt: Date.now() - 4 * HOUR_MS,
          likes: ['stu_camila', 'stu_rafael'],
        },
        {
          id: uid('post'),
          studentId: 'stu_camila',
          modalityId: 'muaythai',
          caption: 'Sequência de cotovelo e joelho afiada pro exame de Prajied! Bora time! 🥊💥',
          photoUrl: '',
          bannerPreset: 'muaythai',
          createdAt: Date.now() - 22 * HOUR_MS,
          likes: ['stu_lucas', 'stu_ana'],
        },
      ],
      modalities,
      students,
      pendingRegistrations: [
        {
          id: uid('reg'),
          name: 'Diego Santos',
          nickname: 'Diegão',
          phone: '11985551234',
          modalityIds: ['bjj', 'muaythai'],
          experienceNote: 'Iniciante no Jiu-Jitsu, já treinei 4 meses de Muay Thai.',
          createdAt: Date.now() - 3 * HOUR_MS,
        },
      ],
      sessions,
      activeCheckins,
      events: [
        {
          id: uid('evt'),
          title: 'Exame de Graduação — Jiu-Jitsu e Muay Thai',
          date: 'Sábado, 28/12 • 10h00',
          type: 'graduacao',
          description: 'Cerimônia oficial de troca de faixas e prajieds. Confirme presença com o Mestre.',
        },
        {
          id: uid('evt'),
          title: 'Treinão Aberto de Sparring (Todas as Turmas)',
          date: 'Sexta, 20/12 • 19h30',
          type: 'treino',
          description: 'Traga protetor bucal e caneleira. 1h30 de rola e sparring técnico.',
        },
        {
          id: uid('evt'),
          title: 'Seminário de Quedas com Mestre Hiroshi',
          date: 'Domingo, 05/01 • 09h30',
          type: 'seminario',
          description: 'Ajustes de quedas do Judô aplicadas ao Jiu-Jitsu com e sem kimono.',
        },
      ],
      urgentNotice: {
        id: 'ntc_init',
        message: 'Atenção turma: hoje o treino de Muay Thai das 18h será puxado pelo Prof. Ricardo. Tragam caneleira! 🥊',
        createdAt: Date.now() - 45 * 60000,
        dismissedBy: [],
      },
      selectedStudentId: 'stu_lucas',
    };
  }

  let state = null;
  const listeners = new Set();

  function load() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        state = JSON.parse(raw);
        if (!state.academy.inviteCode) state.academy.inviteCode = 'DRAGAO2026';
        if (!state.academy.pixKey) state.academy.pixKey = 'financeiro@ctdragaobranco.com.br';
        if (!state.academy.defaultMonthlyFee) state.academy.defaultMonthlyFee = 160;
        if (!state.academy.superAdminEmail) state.academy.superAdminEmail = 'keroak0211@gmail.com';
        if (state.academy.brandColor === undefined) state.academy.brandColor = '#1d63dc';
        if (state.academy.moderatePosts === undefined) state.academy.moderatePosts = true;
        if (!state.academy.themeId || state.academy.themeVersion !== 3) {
          state.academy.themeId = 'clean-sport';
          state.academy.brandColor = '#1d63dc';
          state.academy.themeVersion = 3;
          save(false);
        }
        if (state.academy.logoUrl === undefined) state.academy.logoUrl = '';
        if (!state.academy.qrSigningSecret) {
          state.academy.qrSigningSecret = (global.TatamePro.Security && global.TatamePro.Security.randomHex(16)) || 'SEC-DRAGAO-9812AB';
        }
        if (!state.security) {
          state.security = { failedPinAttempts: 0, lockUntil: 0, auditLog: [] };
        }
        if (!Array.isArray(state.schedule)) {
          state.schedule = createSeedState().schedule;
        }
        if (!Array.isArray(state.staff)) {
          state.staff = createSeedState().staff;
        }
        if (!Array.isArray(state.posts)) {
          state.posts = createSeedState().posts;
        }
        if (!Array.isArray(state.pendingRegistrations)) state.pendingRegistrations = [];
        for (const st of state.students || []) {
          if (!st.planFee) st.planFee = state.academy.defaultMonthlyFee;
          if (!Array.isArray(st.payments)) st.payments = [];
        }
      } else {
        state = createSeedState();
        save(false);
      }
    } catch {
      state = createSeedState();
    }
    ensurePinHashed();
    runAutoCheckout();
    return state;
  }

  let pinInitPromise = null;
  async function ensurePinHashed() {
    if (!state) load();
    if (!state || !global.TatamePro.Security) return;
    if (state.academy.adminPinHash && state.academy.adminPinSalt && !state.academy.adminPin) {
      return;
    }
    if (!pinInitPromise) {
      const plain = state.academy.adminPin || '1234';
      const isDefault = plain === '1234';
      pinInitPromise = global.TatamePro.Security.hashPin(plain).then(({ salt, hash }) => {
        state.academy.adminPinSalt = salt;
        state.academy.adminPinHash = hash;
        state.academy.pinIsDefault = isDefault;
        delete state.academy.adminPin;
        if (state.security) {
          state.security.failedPinAttempts = 0;
          state.security.lockUntil = 0;
        }
        pinInitPromise = null;
        save(false);
      });
    }
    await pinInitPromise;
  }

  function logAudit(action, level) {
    const s = getState();
    s.security = s.security || { failedPinAttempts: 0, lockUntil: 0, auditLog: [] };
    s.security.auditLog.unshift({
      id: uid('aud'),
      ts: Date.now(),
      level: level || 'info',
      action: String(action || ''),
    });
    if (s.security.auditLog.length > 40) s.security.auditLog.length = 40;
  }

  async function verifyAdminPin(pinInput) {
    await ensurePinHashed();
    const s = getState();
    s.security = s.security || { failedPinAttempts: 0, lockUntil: 0, auditLog: [] };
    const now = Date.now();

    if (s.security.lockUntil && now < s.security.lockUntil) {
      const waitSec = Math.ceil((s.security.lockUntil - now) / 1000);
      return { ok: false, locked: true, waitSec, reason: `Muitas tentativas incorretas. Aguarde ${waitSec}s.` };
    }

    const ok = await global.TatamePro.Security.verifyPin(pinInput, s.academy.adminPinSalt, s.academy.adminPinHash);
    if (ok) {
      s.security.failedPinAttempts = 0;
      s.security.lockUntil = 0;
      logAudit('Acesso autorizado ao Painel do Administrador', 'ok');
      save();
      return { ok: true };
    }

    s.security.failedPinAttempts = (s.security.failedPinAttempts || 0) + 1;
    const left = Math.max(0, 5 - s.security.failedPinAttempts);
    if (s.security.failedPinAttempts >= 5) {
      s.security.lockUntil = now + 60000;
      s.security.failedPinAttempts = 0;
      logAudit('Bloqueio automático (60s) após 5 tentativas de PIN inválidas', 'warn');
      save();
      return { ok: false, locked: true, waitSec: 60, reason: 'Bloqueado por 60s após 5 tentativas erradas.' };
    }

    logAudit(`Tentativa de PIN inválido (${left} tentativa(s) restante(s))`, 'warn');
    save();
    return { ok: false, locked: false, left, reason: `PIN incorreto. Restam ${left} tentativa(s).` };
  }

  async function changeAdminPin(newPin) {
    const clean = String(newPin || '').trim();
    if (clean.length < 4) return { ok: false, reason: 'O PIN precisa ter pelo menos 4 caracteres.' };
    const { salt, hash } = await global.TatamePro.Security.hashPin(clean);
    const s = getState();
    s.academy.adminPinSalt = salt;
    s.academy.adminPinHash = hash;
    s.academy.pinIsDefault = clean === '1234';
    delete s.academy.adminPin;
    logAudit('PIN do Administrador atualizado (SHA-256)', 'ok');
    save();
    return { ok: true };
  }

  function addStaffMember({ name, role }) {
    const s = getState();
    const cleanName = String(name || '').trim();
    if (!cleanName) return;
    s.staff = s.staff || [];
    s.staff.unshift({ id: uid('stf'), name: cleanName, role: String(role || 'Administrador').trim(), active: true });
    logAudit(`Novo membro adicionado à equipe: ${cleanName} (${role})`, 'ok');
    save();
  }

  function removeStaffMember(staffId) {
    const s = getState();
    s.staff = (s.staff || []).filter((x) => x.id !== staffId);
    logAudit('Membro removido da equipe administrativa', 'info');
    save();
  }

  function toggleClassRsvp(classId, studentId) {
    const s = getState();
    const cls = (s.schedule || []).find((c) => c.id === classId);
    if (!cls) return;
    cls.rsvps = cls.rsvps || [];
    const idx = cls.rsvps.indexOf(studentId);
    if (idx === -1) cls.rsvps.push(studentId);
    else cls.rsvps.splice(idx, 1);
    save();
  }

  function addCommunityPost({ studentId, modalityId, caption, photoUrl }) {
    const s = getState();
    const Sec = global.TatamePro.Security;
    const cleanPhoto = Sec ? Sec.sanitizeImageDataUrl(photoUrl) : photoUrl || '';
    const cleanCaption = String(caption || '').trim().slice(0, 280);
    if (!cleanCaption && !cleanPhoto) {
      return { ok: false, reason: 'Adicione uma foto ou escreva uma legenda para publicar.' };
    }
    if (Sec && Sec.checkContentSafety) {
      const check = Sec.checkContentSafety(cleanCaption);
      if (!check.safe) {
        logAudit('Postagem ofensiva bloqueada automaticamente no Mural', 'warn');
        save();
        return { ok: false, reason: check.reason };
      }
    }
    const needsApproval = Boolean(s.academy.moderatePosts);
    const post = {
      id: uid('post'),
      studentId,
      modalityId: modalityId || 'bjj',
      caption: cleanCaption,
      photoUrl: cleanPhoto,
      bannerPreset: modalityId || 'bjj',
      createdAt: Date.now(),
      status: needsApproval ? 'pending' : 'approved',
      likes: [],
    };
    s.posts = s.posts || [];
    s.posts.unshift(post);
    save();
    return { ok: true, post, pendingApproval: needsApproval };
  }

  function approveCommunityPost(postId) {
    const s = getState();
    const post = (s.posts || []).find((p) => p.id === postId);
    if (!post) return;
    post.status = 'approved';
    logAudit('Publicação aprovada no Mural da Comunidade', 'ok');
    save();
  }

  function togglePostLike(postId, studentId) {
    const s = getState();
    const post = (s.posts || []).find((p) => p.id === postId);
    if (!post) return;
    post.likes = post.likes || [];
    const idx = post.likes.indexOf(studentId);
    if (idx === -1) post.likes.push(studentId);
    else post.likes.splice(idx, 1);
    save();
  }

  function deleteCommunityPost(postId, byOwner) {
    const s = getState();
    s.posts = (s.posts || []).filter((p) => p.id !== postId);
    if (byOwner) logAudit('Publicação removida da comunidade pelo administrador', 'info');
    save();
  }

  function getWeeklyAttendanceCounts() {
    const s = getState();
    const labels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const buckets = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const start = d.getTime();
      const end = start + DAY_MS;
      const count =
        s.sessions.filter((x) => x.start >= start && x.start < end).length +
        s.activeCheckins.filter((x) => x.start >= start && x.start < end).length;
      buckets.push({ label: labels[d.getDay()], count, isToday: i === 0 });
    }
    return buckets;
  }

  function save(notify = true) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch (e) {
      console.warn('Falha ao salvar localStorage:', e);
    }
    if (notify) {
      listeners.forEach((fn) => fn(state));
    }
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    if (!state) load();
    return state;
  }

  function resetDemo() {
    state = createSeedState();
    save();
  }

  // Gera o payload oficial assinado do QR Code da recepção (dinâmico muda a cada 60s)
  function getCurrentQrPayload() {
    const s = getState();
    const Sec = global.TatamePro.Security;
    const bucket = Math.floor(Date.now() / 60000);
    if (s.academy.qrMode === 'fixed') {
      const sig = Sec ? Sec.signQrBucket(s.academy.qrSigningSecret, 'FIXED') : 'FIX';
      return `TATAMEPRO|${s.academy.fixedSecret}|FIXED-${sig}`;
    }
    const token = Sec
      ? Sec.signQrBucket(s.academy.qrSigningSecret, bucket)
      : ((bucket * 2654435761) >>> 0).toString(36).toUpperCase().slice(0, 6);
    return `TATAMEPRO|${s.academy.fixedSecret}|T${bucket}-${token}`;
  }

  function validateQrPayload(rawText) {
    if (!rawText) return { ok: false, reason: 'QR Code vazio.' };
    const text = String(rawText).trim();
    const s = getState();
    const Sec = global.TatamePro.Security;
    const parts = text.split('|');
    if (parts[0] !== 'TATAMEPRO' || parts[1] !== s.academy.fixedSecret) {
      return { ok: false, reason: 'QR Code não pertence a esta academia.' };
    }
    if ((s.academy.qrMode === 'fixed' || (parts[2] || '').startsWith('FIXED')) && parts[2]) {
      const expectedFixed = Sec ? `FIXED-${Sec.signQrBucket(s.academy.qrSigningSecret, 'FIXED')}` : 'FIXED';
      if (parts[2] === expectedFixed || parts[2] === 'FIXED') return { ok: true };
      return { ok: false, reason: 'Assinatura do QR fixo inválida.' };
    }
    const nowBucket = Math.floor(Date.now() / 60000);
    const match = /^T(\d+)-([A-Z0-9]+)$/.exec(parts[2] || '');
    if (!match) return { ok: false, reason: 'Formato do QR dinâmico inválido.' };
    const scannedBucket = Number(match[1]);
    const sig = match[2];
    if (Math.abs(nowBucket - scannedBucket) > 2) {
      return { ok: false, reason: 'QR Code expirado! Escaneie o código atual na recepção.' };
    }
    if (Sec) {
      const expectedSig = Sec.signQrBucket(s.academy.qrSigningSecret, scannedBucket);
      if (sig !== expectedSig) {
        logAudit('Tentativa de leitura de QR Code falsificado bloqueada', 'warn');
        save();
        return { ok: false, reason: 'Assinatura antifraude inválida! Use o QR oficial da recepção.' };
      }
    }
    return { ok: true };
  }

  function runAutoCheckout() {
    if (!state) return;
    const limitMs = (state.academy.autoCheckoutHours || 3) * HOUR_MS;
    const now = Date.now();
    let changed = false;
    const remaining = [];
    for (const chk of state.activeCheckins) {
      if (now - chk.start >= limitMs) {
        const end = chk.start + limitMs;
        state.sessions.unshift({
          id: uid('ses'),
          studentId: chk.studentId,
          modalityId: chk.modalityId,
          start: chk.start,
          end,
          durationMin: Math.round(limitMs / 60000),
          autoClosed: true,
        });
        changed = true;
      } else {
        remaining.push(chk);
      }
    }
    if (changed) {
      state.activeCheckins = remaining;
      save(false);
    }
  }

  function checkIn(studentId, modalityId) {
    const s = getState();
    const existing = s.activeCheckins.find((c) => c.studentId === studentId);
    if (existing) {
      return { ok: false, reason: 'Aluno já está com treino em andamento.' };
    }
    // Se o aluno ainda não tem matrícula nessa modalidade, cria automaticamente no 1º nível
    const stu = s.students.find((x) => x.id === studentId);
    if (stu && !stu.enrollments.some((e) => e.modalityId === modalityId)) {
      stu.enrollments.push({ modalityId, gradeIndex: 0, stripes: 0, baseHours: 0 });
    }
    const checkin = {
      id: uid('chk'),
      studentId,
      modalityId,
      start: Date.now(),
    };
    s.activeCheckins.unshift(checkin);
    save();
    return { ok: true, checkin };
  }

  function checkOut(studentId, opts) {
    const s = getState();
    const idx = s.activeCheckins.findIndex((c) => c.studentId === studentId);
    if (idx === -1) return { ok: false, reason: 'Nenhum treino em andamento.' };

    const chk = s.activeCheckins[idx];
    const now = Date.now();
    // Se foi um teste muito rápido (< 1 min), permite registrar ao menos 1 min (ou simulado)
    let durationMin = Math.max(1, Math.round((now - chk.start) / 60000));
    if (opts && opts.simulateMinutes) {
      durationMin = opts.simulateMinutes;
    }

    s.activeCheckins.splice(idx, 1);
    const session = {
      id: uid('ses'),
      studentId: chk.studentId,
      modalityId: chk.modalityId,
      start: chk.start,
      end: now,
      durationMin,
      autoClosed: false,
    };
    s.sessions.unshift(session);
    save();
    return { ok: true, session };
  }

  // Estatísticas completas de um aluno
  function getStudentStats(studentId) {
    const s = getState();
    const stu = s.students.find((x) => x.id === studentId);
    if (!stu) return null;

    const stuSessions = s.sessions.filter((x) => x.studentId === studentId);
    const active = s.activeCheckins.find((x) => x.studentId === studentId) || null;

    const hoursByModality = {};
    const sessionsByModality = {};
    for (const enr of stu.enrollments) {
      hoursByModality[enr.modalityId] = enr.baseHours || 0;
      sessionsByModality[enr.modalityId] = Math.round((enr.baseHours || 0) / 1.25);
    }

    for (const ses of stuSessions) {
      hoursByModality[ses.modalityId] = (hoursByModality[ses.modalityId] || 0) + ses.durationMin / 60;
      sessionsByModality[ses.modalityId] = (sessionsByModality[ses.modalityId] || 0) + 1;
    }

    const totalHours = Object.values(hoursByModality).reduce((a, b) => a + b, 0);
    const totalSessions = Object.values(sessionsByModality).reduce((a, b) => a + b, 0);

    // Último treino
    let lastTrainingTs = active ? active.start : 0;
    for (const ses of stuSessions) {
      if (ses.end > lastTrainingTs) lastTrainingTs = ses.end;
    }
    const daysSinceLast = lastTrainingTs ? Math.floor((Date.now() - lastTrainingTs) / DAY_MS) : 999;

    // Ofensiva (semanas seguidas com pelo menos 1 treino)
    const weekSet = new Set();
    const weekOf = (ts) => Math.floor((ts + 3 * DAY_MS) / (7 * DAY_MS));
    if (active) weekSet.add(weekOf(active.start));
    for (const ses of stuSessions) weekSet.add(weekOf(ses.start));
    let currentWeek = weekOf(Date.now());
    let streakWeeks = 0;
    if (!weekSet.has(currentWeek) && weekSet.has(currentWeek - 1)) {
      currentWeek -= 1;
    }
    while (weekSet.has(currentWeek)) {
      streakWeeks++;
      currentWeek--;
    }

    // Conquistas desbloqueadas
    const badges = [
      { id: 'first', icon: '🥋', title: 'Primeiro Tatame', unlocked: totalSessions >= 1 },
      { id: 'h50', icon: '🔥', title: '50h de Treino', unlocked: totalHours >= 50 },
      { id: 'h100', icon: '⚡', title: 'Centurião 100h', unlocked: totalHours >= 100 },
      { id: 'h250', icon: '👑', title: 'Mestre da Constância 250h', unlocked: totalHours >= 250 },
      { id: 'streak3', icon: '📅', title: '3+ Semanas Seguidas', unlocked: streakWeeks >= 3 },
      { id: 'multi', icon: '⚔️', title: 'Multidisciplinar', unlocked: stu.enrollments.length >= 2 },
    ];

    return {
      student: stu,
      active,
      sessions: stuSessions,
      hoursByModality,
      sessionsByModality,
      totalHours,
      totalSessions,
      lastTrainingTs,
      daysSinceLast,
      streakWeeks,
      badges,
    };
  }

  // Operações do Dono da Academia
  function addStudent({ name, nickname, phone, modalityId, gradeIndex, stripes }) {
    const s = getState();
    const colors = ['#e11d48', '#2563eb', '#7c3aed', '#10b981', '#f59e0b', '#0ea5e9'];
    const mod = s.modalities.find((m) => m.id === modalityId);
    const grade = mod && mod.grades[gradeIndex] ? mod.grades[gradeIndex] : { minHours: 0, name: 'Inicial' };

    const newStu = {
      id: uid('stu'),
      name: name.trim(),
      nickname: (nickname || name.split(' ')[0]).trim(),
      phone: (phone || '').replace(/\D/g, ''),
      avatarColor: colors[s.students.length % colors.length],
      planStatus: 'ativo',
      planDue: 'Dia 10',
      joinedAt: Date.now(),
      enrollments: [
        {
          modalityId,
          gradeIndex: Number(gradeIndex) || 0,
          stripes: Number(stripes) || 0,
          baseHours: grade.minHours || 0,
        },
      ],
      graduations: [
        {
          date: Date.now(),
          modalityId,
          label: `${mod ? mod.gradeLabel : 'Faixa'} ${grade.name}`,
        },
      ],
    };
    s.students.unshift(newStu);
    save();
    return newStu;
  }

  function updateStudentEnrollment(studentId, modalityId, gradeIndex, stripes) {
    const s = getState();
    const stu = s.students.find((x) => x.id === studentId);
    const mod = s.modalities.find((m) => m.id === modalityId);
    if (!stu || !mod) return;

    const gIdx = Math.max(0, Math.min(Number(gradeIndex), mod.grades.length - 1));
    const str = Math.max(0, Math.min(Number(stripes) || 0, mod.maxStripes || 0));
    let enr = stu.enrollments.find((e) => e.modalityId === modalityId);
    if (!enr) {
      enr = { modalityId, gradeIndex: gIdx, stripes: str, baseHours: mod.grades[gIdx].minHours || 0 };
      stu.enrollments.push(enr);
    } else {
      enr.gradeIndex = gIdx;
      enr.stripes = str;
    }

    const grade = mod.grades[gIdx];
    const label = `${mod.gradeLabel} ${grade.name}${str > 0 ? ` • ${str}º grau` : ''}`;
    stu.graduations.unshift({ date: Date.now(), modalityId, label });
    logAudit(`Graduação atualizada: ${stu.name} → ${mod.shortName} (${label})`, 'ok');
    save();
  }

  function toggleModality(modalityId) {
    const s = getState();
    const mod = s.modalities.find((m) => m.id === modalityId);
    if (!mod) return;
    // Garante pelo menos 1 modalidade ativa
    const enabledCount = s.modalities.filter((m) => m.enabled).length;
    if (mod.enabled && enabledCount <= 1) return;
    mod.enabled = !mod.enabled;
    save();
  }

  function addCustomModality({ name, icon, gradeLabel, accent, gradesText }) {
    const s = getState();
    const names = gradesText
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
    const palette = ['#f8fafc', '#facc15', '#f97316', '#16a34a', '#2563eb', '#7c3aed', '#78350f', '#18181b'];
    const grades = (names.length ? names : ['Branca', 'Azul', 'Preta']).map((gName, idx) => {
      const color = palette[idx % palette.length];
      return {
        name: gName,
        primary: color,
        secondary: color,
        tip: '#111827',
        textDark: color === '#f8fafc' || color === '#facc15',
        minHours: idx * 50,
        targetHours: (idx + 1) * 50,
      };
    });

    const newMod = {
      id: uid('mod'),
      name: name.trim(),
      shortName: name.trim(),
      icon: icon || '🥋',
      accent: accent || '#e11d48',
      gradeType: 'belt',
      gradeLabel: gradeLabel || 'Faixa',
      maxStripes: 4,
      enabled: true,
      grades,
    };
    s.modalities.push(newMod);
    save();
    return newMod;
  }

  function addEvent({ title, date, type, description }) {
    const s = getState();
    s.events.unshift({
      id: uid('evt'),
      title: title.trim(),
      date: date.trim(),
      type: type || 'treino',
      description: (description || '').trim(),
    });
    save();
  }

  function setUrgentNotice(message) {
    const s = getState();
    const clean = String(message || '').trim();
    if (!clean) {
      s.urgentNotice = null;
    } else {
      s.urgentNotice = {
        id: uid('ntc'),
        message: clean,
        createdAt: Date.now(),
        dismissedBy: [],
      };
      logAudit(`Comunicado urgente enviado aos alunos: "${clean.slice(0, 50)}"`, 'info');
    }
    save();
  }

  function dismissUrgentNotice(studentId) {
    const s = getState();
    if (!s.urgentNotice) return;
    s.urgentNotice.dismissedBy = s.urgentNotice.dismissedBy || [];
    if (!s.urgentNotice.dismissedBy.includes(studentId)) {
      s.urgentNotice.dismissedBy.push(studentId);
      save();
    }
  }

  function updateAcademySettings(patch) {
    const s = getState();
    Object.assign(s.academy, patch);
    save();
  }

  function selectStudent(studentId) {
    const s = getState();
    s.selectedStudentId = studentId;
    save();
  }

  function submitRegistration({ inviteCode, name, nickname, phone, modalityIds, experienceNote, avatarPhoto, avatarSticker }) {
    const s = getState();
    const expected = (s.academy.inviteCode || 'DRAGAO2026').trim().toUpperCase();
    const provided = String(inviteCode || '').trim().toUpperCase();
    if (provided !== expected) {
      return { ok: false, reason: `Código de convite inválido. Peça o código correto na recepção da ${s.academy.name}.` };
    }
    const mods = Array.isArray(modalityIds) && modalityIds.length ? modalityIds : [s.modalities.find((m) => m.enabled)?.id || 'bjj'];
    const reg = {
      id: uid('reg'),
      name: String(name || '').trim(),
      nickname: String(nickname || '').trim() || String(name || '').trim().split(' ')[0],
      phone: String(phone || '').replace(/\D/g, ''),
      modalityIds: mods,
      experienceNote: String(experienceNote || '').trim(),
      avatarPhoto: avatarPhoto || '',
      avatarSticker: avatarSticker || '',
      createdAt: Date.now(),
    };
    if (!reg.name) return { ok: false, reason: 'Informe seu nome completo.' };
    s.pendingRegistrations = s.pendingRegistrations || [];
    s.pendingRegistrations.unshift(reg);
    save();
    return { ok: true, registration: reg };
  }

  function approveRegistration(regId, gradeSelections) {
    const s = getState();
    const list = s.pendingRegistrations || [];
    const idx = list.findIndex((r) => r.id === regId);
    if (idx === -1) return { ok: false, reason: 'Cadastro não encontrado.' };

    const reg = list[idx];
    const colors = ['#e11d48', '#2563eb', '#7c3aed', '#10b981', '#f59e0b', '#0ea5e9'];
    const enrollments = [];
    const graduations = [];

    for (const modId of reg.modalityIds) {
      const mod = s.modalities.find((m) => m.id === modId);
      if (!mod) continue;
      const sel = (gradeSelections && gradeSelections[modId]) || {};
      const gIdx = Math.max(0, Math.min(Number(sel.gradeIndex) || 0, mod.grades.length - 1));
      const stripes = Math.max(0, Math.min(Number(sel.stripes) || 0, mod.maxStripes || 0));
      const grade = mod.grades[gIdx] || mod.grades[0];
      enrollments.push({
        modalityId: modId,
        gradeIndex: gIdx,
        stripes,
        baseHours: grade.minHours || 0,
      });
      graduations.push({
        date: Date.now(),
        modalityId: modId,
        label: `${mod.gradeLabel} ${grade.name}${stripes > 0 ? ` • ${stripes}º grau` : ''}`,
      });
    }

    const newStu = {
      id: uid('stu'),
      name: reg.name,
      nickname: reg.nickname,
      phone: reg.phone,
      avatarColor: colors[s.students.length % colors.length],
      avatarPhoto: reg.avatarPhoto || '',
      avatarSticker: reg.avatarSticker || '',
      planStatus: 'ativo',
      planDue: 'Dia 10',
      joinedAt: Date.now(),
      enrollments,
      graduations,
    };

    list.splice(idx, 1);
    s.students.unshift(newStu);
    s.selectedStudentId = newStu.id;
    logAudit(`Cadastro aprovado pelo dono: ${newStu.name}`, 'ok');
    save();
    return { ok: true, student: newStu };
  }

  function rejectRegistration(regId) {
    const s = getState();
    s.pendingRegistrations = (s.pendingRegistrations || []).filter((r) => r.id !== regId);
    save();
  }

  function updateStudentAvatar(studentId, { avatarPhoto, avatarSticker }) {
    const s = getState();
    const stu = s.students.find((x) => x.id === studentId);
    if (!stu) return;
    stu.avatarPhoto = avatarPhoto || '';
    stu.avatarSticker = avatarSticker || '';
    save();
  }

  function currentMonthLabel() {
    const raw = new Date().toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
    return raw.replace('.', '').replace(' de ', '/').replace(/^./, (c) => c.toUpperCase());
  }

  function reportPaymentByStudent(studentId) {
    const s = getState();
    const stu = s.students.find((x) => x.id === studentId);
    if (!stu) return;
    stu.planStatus = 'aguardando';
    save();
  }

  function confirmPaymentByOwner(studentId, method) {
    const s = getState();
    const stu = s.students.find((x) => x.id === studentId);
    if (!stu) return;
    stu.planStatus = 'ativo';
    stu.payments = stu.payments || [];
    stu.payments.unshift({
      id: uid('pay'),
      month: currentMonthLabel(),
      amount: Number(stu.planFee) || s.academy.defaultMonthlyFee || 160,
      paidAt: Date.now(),
      method: method || 'Pix',
    });
    logAudit(`Pagamento confirmado (${method || 'Pix'}): ${stu.name}`, 'ok');
    save();
  }

  function setStudentPaymentPending(studentId) {
    const s = getState();
    const stu = s.students.find((x) => x.id === studentId);
    if (!stu) return;
    stu.planStatus = 'pendente';
    save();
  }

  function updateStudentFee(studentId, planFee, planDue) {
    const s = getState();
    const stu = s.students.find((x) => x.id === studentId);
    if (!stu) return;
    if (planFee !== undefined && planFee !== '') stu.planFee = Number(planFee) || 160;
    if (planDue !== undefined) stu.planDue = String(planDue).trim() || 'Dia 10';
    save();
  }

  function formatHours(h) {
    const totalMin = Math.round(h * 60);
    const hrs = Math.floor(totalMin / 60);
    const mins = totalMin % 60;
    if (hrs === 0) return `${mins}min`;
    if (mins === 0) return `${hrs}h`;
    return `${hrs}h ${mins}m`;
  }

  function formatElapsed(startTs) {
    const sec = Math.max(0, Math.floor((Date.now() - startTs) / 1000));
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  function formatDateBR(ts) {
    return new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  }

  global.TatamePro = global.TatamePro || {};
  global.TatamePro.Store = {
    getState,
    subscribe,
    resetDemo,
    getCurrentQrPayload,
    validateQrPayload,
    checkIn,
    checkOut,
    getStudentStats,
    addStudent,
    updateStudentEnrollment,
    toggleModality,
    addCustomModality,
    addEvent,
    setUrgentNotice,
    dismissUrgentNotice,
    updateAcademySettings,
    selectStudent,
    submitRegistration,
    approveRegistration,
    rejectRegistration,
    updateStudentAvatar,
    reportPaymentByStudent,
    confirmPaymentByOwner,
    setStudentPaymentPending,
    updateStudentFee,
    verifyAdminPin,
    changeAdminPin,
    addStaffMember,
    removeStaffMember,
    toggleClassRsvp,
    addCommunityPost,
    approveCommunityPost,
    togglePostLike,
    deleteCommunityPost,
    getWeeklyAttendanceCounts,
    formatHours,
    formatElapsed,
    formatDateBR,
  };
})(typeof window !== 'undefined' ? window : globalThis);
