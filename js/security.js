/* Camada de Segurança do TatamePro: Escape XSS, Hash SHA-256 com Salt, Rate Limit e Assinatura de QR */
(function (global) {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizePhone(value) {
    return String(value || '').replace(/\D/g, '').slice(0, 15);
  }

  function sanitizeColor(hex, fallback) {
    return /^#[0-9a-fA-F]{6}$/.test(String(hex || '')) ? hex : (fallback || '#e11d48');
  }

  function sanitizeImageDataUrl(url) {
    const s = String(url || '');
    if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s)) {
      return s;
    }
    return '';
  }

  // Fallback síncrono determinístico (FNV-1a 64-bit em dois blocos) caso Web Crypto não esteja disponível em HTTP simples
  function fallbackHash(text) {
    let h1 = 0x811c9dc5;
    let h2 = 0x01000193;
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 ^= (c + i * 31) & 0xff;
      h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
    }
    return `fb_${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
  }

  async function sha256Hex(text) {
    if (global.crypto && global.crypto.subtle && typeof TextEncoder !== 'undefined') {
      const buf = await global.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return fallbackHash(text);
  }

  function randomHex(bytesLen) {
    const len = bytesLen || 16;
    if (global.crypto && global.crypto.getRandomValues) {
      const arr = new Uint8Array(len);
      global.crypto.getRandomValues(arr);
      return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
    }
    let out = '';
    for (let i = 0; i < len; i++) out += Math.floor(Math.random() * 256).toString(16).padStart(2, '0');
    return out;
  }

  async function hashPin(pin, salt) {
    const cleanPin = String(pin || '').trim();
    const useSalt = salt || randomHex(12);
    // Iteração simples para dificultar força bruta
    let digest = `${useSalt}:${cleanPin}:tatamepro_v1`;
    for (let i = 0; i < 64; i++) {
      digest = await sha256Hex(`${digest}:${useSalt}`);
    }
    return { salt: useSalt, hash: digest };
  }

  async function verifyPin(pin, salt, expectedHash) {
    if (!salt || !expectedHash) return false;
    const { hash } = await hashPin(pin, salt);
    // Comparação em tempo constante
    if (hash.length !== expectedHash.length) return false;
    let diff = 0;
    for (let i = 0; i < hash.length; i++) {
      diff |= hash.charCodeAt(i) ^ expectedHash.charCodeAt(i);
    }
    return diff === 0;
  }

  // Assinatura determinística rápida para token dinâmico do QR (impossível adivinhar sem a chave secreta)
  function signQrBucket(secret, bucket) {
    const mix = `${secret}|${bucket}|QR_SIGN_V2`;
    let a = 0x9e3779b9;
    let b = 0x85ebca6b;
    for (let i = 0; i < mix.length; i++) {
      const ch = mix.charCodeAt(i);
      a = Math.imul(a ^ ch, 0x01000193) >>> 0;
      b = Math.imul(b ^ ((ch << 3) ^ i), 0xc2b2ae35) >>> 0;
    }
    return ((a >>> 0).toString(36) + (b >>> 0).toString(36)).toUpperCase().slice(0, 10);
  }

  // Filtro automático de linguagem ofensiva / xingamentos para o Mural da Comunidade
  const BLOCKED_TERMS = [
    'porra', 'caralho', 'puta', 'fdp', 'filho da puta', 'arrombado', 'desgraca', 'desgraça',
    'viado', 'otario', 'otário', 'babaca', 'idiota', 'imbecil', 'lixo', 'vai se foder',
    'foder', 'foda-se', 'cuzao', 'cuzão', 'merda', 'bosta', 'vagabundo', 'vagabunda',
  ];

  function checkContentSafety(text) {
    const norm = String(text || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    for (const term of BLOCKED_TERMS) {
      const cleanTerm = term.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const re = new RegExp(`(^|[^a-z0-9])${cleanTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`, 'i');
      if (re.test(norm)) {
        return { safe: false, reason: 'Publicação bloqueada pelo filtro automático de respeito no tatame (linguagem ofensiva detectada).' };
      }
    }
    return { safe: true };
  }

  global.TatamePro = global.TatamePro || {};
  global.TatamePro.Security = {
    escapeHtml,
    sanitizePhone,
    sanitizeColor,
    sanitizeImageDataUrl,
    randomHex,
    hashPin,
    verifyPin,
    signQrBucket,
    checkContentSafety,
  };
})(typeof window !== 'undefined' ? window : globalThis);
