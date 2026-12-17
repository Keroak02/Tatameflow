/* Catálogo padrão de Artes Marciais e sistemas autênticos de graduação */
(function (global) {
  'use strict';

  const DEFAULT_MODALITIES = [
    {
      id: 'bjj',
      name: 'Jiu-Jitsu Brasileiro',
      shortName: 'Jiu-Jitsu',
      icon: '🥋',
      accent: '#2563eb',
      gradeType: 'belt', // faixa com ponteira e graus
      gradeLabel: 'Faixa',
      maxStripes: 4,
      enabled: true,
      grades: [
        { name: 'Branca', primary: '#f8fafc', secondary: '#e2e8f0', tip: '#111827', textDark: true, minHours: 0, targetHours: 80 },
        { name: 'Azul', primary: '#2563eb', secondary: '#1d4ed8', tip: '#111827', textDark: false, minHours: 80, targetHours: 180 },
        { name: 'Roxa', primary: '#7c3aed', secondary: '#6d28d9', tip: '#111827', textDark: false, minHours: 180, targetHours: 320 },
        { name: 'Marrom', primary: '#78350f', secondary: '#451a03', tip: '#111827', textDark: false, minHours: 320, targetHours: 480 },
        { name: 'Preta', primary: '#18181b', secondary: '#09090b', tip: '#dc2626', textDark: false, minHours: 480, targetHours: 900 },
      ],
    },
    {
      id: 'muaythai',
      name: 'Muay Thai',
      shortName: 'Muay Thai',
      icon: '🥊',
      accent: '#e11d48',
      gradeType: 'prajied', // prajied trançado no braço
      gradeLabel: 'Prajied',
      maxStripes: 0,
      enabled: true,
      grades: [
        { name: 'Branco', primary: '#f8fafc', secondary: '#cbd5e1', tip: '#f8fafc', textDark: true, minHours: 0, targetHours: 35 },
        { name: 'Branco c/ Vermelho', primary: '#f8fafc', secondary: '#dc2626', tip: '#dc2626', textDark: true, minHours: 35, targetHours: 75 },
        { name: 'Vermelho', primary: '#dc2626', secondary: '#991b1b', tip: '#dc2626', textDark: false, minHours: 75, targetHours: 120 },
        { name: 'Vermelho c/ Azul Claro', primary: '#dc2626', secondary: '#38bdf8', tip: '#38bdf8', textDark: false, minHours: 120, targetHours: 175 },
        { name: 'Azul Claro', primary: '#38bdf8', secondary: '#0284c7', tip: '#0284c7', textDark: true, minHours: 175, targetHours: 240 },
        { name: 'Azul Escuro', primary: '#1e3a8a', secondary: '#172554', tip: '#1e3a8a', textDark: false, minHours: 240, targetHours: 320 },
        { name: 'Preto (Kruang)', primary: '#18181b', secondary: '#eab308', tip: '#eab308', textDark: false, minHours: 320, targetHours: 500 },
      ],
    },
    {
      id: 'judo',
      name: 'Judô',
      shortName: 'Judô',
      icon: '⛩️',
      accent: '#f59e0b',
      gradeType: 'belt',
      gradeLabel: 'Faixa',
      maxStripes: 0,
      enabled: true,
      grades: [
        { name: 'Branca (6º Kyu)', primary: '#f8fafc', secondary: '#e2e8f0', tip: '#cbd5e1', textDark: true, minHours: 0, targetHours: 40 },
        { name: 'Cinza (5º Kyu)', primary: '#9ca3af', secondary: '#6b7280', tip: '#4b5563', textDark: true, minHours: 40, targetHours: 85 },
        { name: 'Azul (4º Kyu)', primary: '#2563eb', secondary: '#1d4ed8', tip: '#1e40af', textDark: false, minHours: 85, targetHours: 140 },
        { name: 'Amarela (3º Kyu)', primary: '#facc15', secondary: '#eab308', tip: '#ca8a04', textDark: true, minHours: 140, targetHours: 200 },
        { name: 'Laranja (2º Kyu)', primary: '#f97316', secondary: '#ea580c', tip: '#c2410c', textDark: false, minHours: 200, targetHours: 270 },
        { name: 'Verde (1º Kyu)', primary: '#16a34a', secondary: '#15803d', tip: '#166534', textDark: false, minHours: 270, targetHours: 360 },
        { name: 'Roxa', primary: '#7c3aed', secondary: '#6d28d9', tip: '#5b21b6', textDark: false, minHours: 360, targetHours: 460 },
        { name: 'Marrom', primary: '#78350f', secondary: '#451a03', tip: '#451a03', textDark: false, minHours: 460, targetHours: 600 },
        { name: 'Preta (Shodan)', primary: '#18181b', secondary: '#09090b', tip: '#eab308', textDark: false, minHours: 600, targetHours: 900 },
      ],
    },
    {
      id: 'karate',
      name: 'Karatê',
      shortName: 'Karatê',
      icon: '🔥',
      accent: '#10b981',
      gradeType: 'belt',
      gradeLabel: 'Faixa',
      maxStripes: 0,
      enabled: false,
      grades: [
        { name: 'Branca', primary: '#f8fafc', secondary: '#e2e8f0', tip: '#cbd5e1', textDark: true, minHours: 0, targetHours: 35 },
        { name: 'Amarela', primary: '#facc15', secondary: '#eab308', tip: '#ca8a04', textDark: true, minHours: 35, targetHours: 80 },
        { name: 'Vermelha', primary: '#dc2626', secondary: '#b91c1c', tip: '#991b1b', textDark: false, minHours: 80, targetHours: 130 },
        { name: 'Laranja', primary: '#f97316', secondary: '#ea580c', tip: '#c2410c', textDark: false, minHours: 130, targetHours: 190 },
        { name: 'Verde', primary: '#16a34a', secondary: '#15803d', tip: '#166534', textDark: false, minHours: 190, targetHours: 260 },
        { name: 'Roxa', primary: '#7c3aed', secondary: '#6d28d9', tip: '#5b21b6', textDark: false, minHours: 260, targetHours: 340 },
        { name: 'Marrom', primary: '#78350f', secondary: '#451a03', tip: '#451a03', textDark: false, minHours: 340, targetHours: 450 },
        { name: 'Preta', primary: '#18181b', secondary: '#09090b', tip: '#eab308', textDark: false, minHours: 450, targetHours: 800 },
      ],
    },
    {
      id: 'boxe',
      name: 'Boxe',
      shortName: 'Boxe',
      icon: '⚡',
      accent: '#eab308',
      gradeType: 'level',
      gradeLabel: 'Nível',
      maxStripes: 0,
      enabled: true,
      grades: [
        { name: 'Iniciante (Fundamentos)', primary: '#64748b', secondary: '#475569', tip: '#94a3b8', textDark: false, minHours: 0, targetHours: 30 },
        { name: 'Intermediário (Sparring Leve)', primary: '#0ea5e9', secondary: '#0284c7', tip: '#38bdf8', textDark: false, minHours: 30, targetHours: 90 },
        { name: 'Avançado (Combate)', primary: '#f59e0b', secondary: '#d97706', tip: '#fbbf24', textDark: true, minHours: 90, targetHours: 180 },
        { name: 'Competidor (Atleta)', primary: '#dc2626', secondary: '#991b1b', tip: '#eab308', textDark: false, minHours: 180, targetHours: 350 },
      ],
    },
    {
      id: 'mma',
      name: 'MMA',
      shortName: 'MMA',
      icon: '🏆',
      accent: '#a855f7',
      gradeType: 'level',
      gradeLabel: 'Nível',
      maxStripes: 0,
      enabled: false,
      grades: [
        { name: 'Base (Iniciante)', primary: '#475569', secondary: '#334155', tip: '#94a3b8', textDark: false, minHours: 0, targetHours: 40 },
        { name: 'Transição (Intermediário)', primary: '#7c3aed', secondary: '#5b21b6', tip: '#a78bfa', textDark: false, minHours: 40, targetHours: 120 },
        { name: 'Amador (Sparring Full)', primary: '#e11d48', secondary: '#9f1239', tip: '#fb7185', textDark: false, minHours: 120, targetHours: 250 },
        { name: 'Pro Team', primary: '#18181b', secondary: '#eab308', tip: '#eab308', textDark: false, minHours: 250, targetHours: 500 },
      ],
    },
  ];

  function renderBeltGraphic(modality, gradeIndex, stripes, compact) {
    const grade = modality.grades[Math.min(gradeIndex, modality.grades.length - 1)] || modality.grades[0];
    const sizeClass = compact ? 'belt-visual compact' : 'belt-visual';

    if (modality.gradeType === 'prajied') {
      // Trançado bicolor autêntico de Muay Thai
      return `
        <div class="${sizeClass} prajied" title="${modality.shortName} — ${modality.gradeLabel} ${grade.name}">
          <div class="prajied-cord" style="background: repeating-linear-gradient(125deg, ${grade.primary} 0 10px, ${grade.secondary} 10px 20px);"></div>
          <span class="belt-tag ${grade.textDark ? 'dark-text' : ''}" style="background:${grade.primary}; border-color:${grade.secondary};">
            ${grade.name}
          </span>
        </div>
      `;
    }

    if (modality.gradeType === 'level') {
      return `
        <div class="${sizeClass} level-badge" style="background: linear-gradient(90deg, ${grade.primary}, ${grade.secondary});">
          <span class="level-icon">${modality.icon}</span>
          <span class="level-text ${grade.textDark ? 'dark-text' : ''}">${grade.name}</span>
        </div>
      `;
    }

    // Faixa clássica com ponteira e graus
    const maxS = modality.maxStripes || 0;
    let stripesHtml = '';
    if (maxS > 0) {
      const bars = [];
      for (let i = 0; i < maxS; i++) {
        bars.push(`<span class="belt-stripe ${i < (stripes || 0) ? 'filled' : ''}"></span>`);
      }
      stripesHtml = `<div class="belt-tip" style="background:${grade.tip};">${bars.join('')}</div>`;
    }

    return `
      <div class="${sizeClass} classic-belt" style="background: linear-gradient(180deg, ${grade.primary} 0%, ${grade.secondary} 100%);" title="${modality.shortName} — Faixa ${grade.name}">
        <span class="belt-stitching"></span>
        <span class="belt-name-inline ${grade.textDark ? 'dark-text' : ''}">Faixa ${grade.name}${maxS > 0 && stripes ? ` • ${stripes}º grau` : ''}</span>
        ${stripesHtml}
      </div>
    `;
  }

  const AVATAR_STICKERS = [
    { id: 'kimono', emoji: '🥋', label: 'Kimono', bg: 'linear-gradient(135deg,#2563eb,#1e3a8a)' },
    { id: 'muay', emoji: '🥊', label: 'Nak Muay', bg: 'linear-gradient(135deg,#e11d48,#881337)' },
    { id: 'dragon', emoji: '🐉', label: 'Dragão', bg: 'linear-gradient(135deg,#dc2626,#f59e0b)' },
    { id: 'shark', emoji: '🦈', label: 'Tubarão', bg: 'linear-gradient(135deg,#0284c7,#0f172a)' },
    { id: 'lion', emoji: '🦁', label: 'Leão', bg: 'linear-gradient(135deg,#d97706,#78350f)' },
    { id: 'tiger', emoji: '🐯', label: 'Tigre', bg: 'linear-gradient(135deg,#f97316,#9a3412)' },
    { id: 'wolf', emoji: '🐺', label: 'Lobo', bg: 'linear-gradient(135deg,#475569,#1e293b)' },
    { id: 'gorilla', emoji: '🦍', label: 'Gorila', bg: 'linear-gradient(135deg,#6d28d9,#312e81)' },
    { id: 'eagle', emoji: '🦅', label: 'Águia', bg: 'linear-gradient(135deg,#0f766e,#134e4a)' },
    { id: 'fire', emoji: '🔥', label: 'Fênix', bg: 'linear-gradient(135deg,#ea580c,#be123c)' },
    { id: 'bolt', emoji: '⚡', label: 'Raio', bg: 'linear-gradient(135deg,#eab308,#b45309)' },
    { id: 'crown', emoji: '👑', label: 'Campeão', bg: 'linear-gradient(135deg,#ca8a04,#18181b)' },
  ];

  function getInitials(name) {
    return (name || '?')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }

  function renderAvatar(person, opts) {
    const o = Object.assign({ size: 'md', editable: false, studentId: '' }, opts);
    const sizeCls = o.size === 'sm' ? 'avatar avatar-sm' : o.size === 'lg' ? 'avatar avatar-lg' : 'avatar';
    const editAttr = o.editable ? `data-edit-avatar="${o.studentId || person.id || ''}" title="Trocar foto ou figurinha"` : '';
    const editCls = o.editable ? ' avatar-editable' : '';
    const camBadge = o.editable ? '<span class="avatar-edit-dot">📷</span>' : '';

    if (person && person.avatarPhoto) {
      return `<div class="${sizeCls}${editCls}" ${editAttr} style="background:#0f172a;"><img src="${person.avatarPhoto}" alt="${person.name || 'Foto'}" class="avatar-img">${camBadge}</div>`;
    }

    if (person && person.avatarSticker) {
      const st = AVATAR_STICKERS.find((x) => x.id === person.avatarSticker);
      if (st) {
        return `<div class="${sizeCls}${editCls} avatar-sticker" ${editAttr} style="background:${st.bg};"><span class="sticker-emoji">${st.emoji}</span>${camBadge}</div>`;
      }
    }

    return `<div class="${sizeCls}${editCls}" ${editAttr} style="background:${(person && person.avatarColor) || '#e11d48'};">${getInitials(person && person.name)}${camBadge}</div>`;
  }

  const ICONS = {
    home: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/></svg>`,
    mural: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m21 15-4.5-4.5L9 18"/></svg>`,
    qr: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3h-1M14 20h6v-1"/></svg>`,
    trophy: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4a2 2 0 0 1-2-2V5h4"/><path d="M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 4h12v6a6 6 0 0 1-12 0V4Z"/><path d="M12 16v4"/><path d="M8 20h8"/></svg>`,
    user: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"/></svg>`,
    bell: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
    plan: `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>`,
  };

  function renderKnottedBeltSVG(modality, gradeIndex, stripes) {
    const grade = modality.grades[Math.min(gradeIndex, modality.grades.length - 1)] || modality.grades[0];
    const p = grade.primary || '#2563eb';
    const s = grade.secondary || '#1d4ed8';
    const tip = grade.tip || '#111827';
    const uid = `b_${modality.id}_${gradeIndex}_${stripes || 0}`;

    if (modality.gradeType === 'prajied') {
      // Prajied trançado estilo Muay Thai super nítido em SVG
      return `
        <svg viewBox="0 0 360 72" width="100%" style="display:block;max-height:72px;" role="img" aria-label="Prajied ${grade.name}">
          <defs>
            <pattern id="${uid}_braid" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
              <rect width="18" height="18" fill="${p}"/>
              <rect width="9" height="18" fill="${s}"/>
            </pattern>
            <filter id="${uid}_sh" x="-5%" y="-10%" width="110%" height="130%">
              <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-opacity="0.28"/>
            </filter>
          </defs>
          <g filter="url(#${uid}_sh)">
            <rect x="14" y="22" width="332" height="24" rx="12" fill="url(#${uid}_braid)" stroke="rgba(0,0,0,0.22)" stroke-width="1.5"/>
            <path d="M150 20 L210 20 L204 48 L156 48 Z" fill="${p}" stroke="${s}" stroke-width="2.5"/>
            <path d="M168 48 L146 68 L162 68 L178 48 Z" fill="url(#${uid}_braid)"/>
            <path d="M192 48 L214 68 L198 68 L182 48 Z" fill="url(#${uid}_braid)"/>
          </g>
        </svg>
      `;
    }

    // Faixa realista com nó central, costura de kimono, ponteira preta e graus brancos
    const maxS = modality.maxStripes || 0;
    let stripeRects = '';
    for (let i = 0; i < (stripes || 0) && i < maxS; i++) {
      const x = 236 + i * 9;
      stripeRects += `<rect x="${x}" y="38" width="5" height="17" rx="1" fill="#ffffff" transform="rotate(24 ${x} 46)"/>`;
    }

    return `
      <svg viewBox="0 0 360 80" width="100%" style="display:block;max-height:80px;" role="img" aria-label="Faixa ${grade.name}">
        <defs>
          <linearGradient id="${uid}_g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p}"/>
            <stop offset="100%" stop-color="${s}"/>
          </linearGradient>
          <filter id="${uid}_sh" x="-5%" y="-10%" width="110%" height="135%">
            <feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity="0.25"/>
          </filter>
        </defs>
        <g filter="url(#${uid}_sh)">
          <!-- Faixa horizontal principal -->
          <rect x="6" y="16" width="348" height="22" rx="4" fill="url(#${uid}_g)" stroke="rgba(0,0,0,0.25)" stroke-width="1.2"/>
          <line x1="8" y1="21" x2="352" y2="21" stroke="rgba(255,255,255,0.22)" stroke-dasharray="4 3" stroke-width="1"/>
          <line x1="8" y1="33" x2="352" y2="33" stroke="rgba(0,0,0,0.22)" stroke-dasharray="4 3" stroke-width="1"/>
          <!-- Pontas caídas do nó -->
          <path d="M168 32 L106 62 L116 74 L178 44 Z" fill="url(#${uid}_g)" stroke="rgba(0,0,0,0.28)" stroke-width="1.2"/>
          <path d="M192 32 L256 62 L246 74 L182 44 Z" fill="url(#${uid}_g)" stroke="rgba(0,0,0,0.28)" stroke-width="1.2"/>
          <!-- Ponteira preta/vermelha na ponta direita -->
          ${maxS > 0 ? `<path d="M214 42 L252 60 L244 72 L206 54 Z" fill="${tip}"/>${stripeRects}` : ''}
          <!-- Nó central -->
          <rect x="163" y="12" width="34" height="32" rx="7" fill="url(#${uid}_g)" stroke="rgba(0,0,0,0.32)" stroke-width="1.5"/>
          <path d="M166 19 C174 26, 186 26, 194 19" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.4"/>
          <path d="M166 36 C174 29, 186 29, 194 36" fill="none" stroke="rgba(0,0,0,0.3)" stroke-width="1.4"/>
        </g>
      </svg>
    `;
  }

  function renderProgressRingSVG(percent, strokeColor, trackColor, size) {
    const s = size || 54;
    const r = (s - 10) / 2;
    const c = 2 * Math.PI * r;
    const clamped = Math.max(2, Math.min(100, Number(percent) || 0));
    const offset = c - (clamped / 100) * c;
    return `
      <svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" style="display:block;flex-shrink:0;">
        <circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="${trackColor || 'rgba(148,163,184,0.22)'}" stroke-width="6"/>
        <circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="${strokeColor || '#2563eb'}" stroke-width="6" stroke-linecap="round"
          stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 ${s / 2} ${s / 2})"/>
      </svg>
    `;
  }

  global.TatamePro = global.TatamePro || {};
  global.TatamePro.Catalog = {
    DEFAULT_MODALITIES,
    AVATAR_STICKERS,
    ICONS,
    renderBeltGraphic,
    renderKnottedBeltSVG,
    renderProgressRingSVG,
    renderAvatar,
  };
})(typeof window !== 'undefined' ? window : globalThis);
