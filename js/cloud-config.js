/* Conector Cloud TatameFlow — Pronto para Supabase (Login Google/Gmail, Facebook, E-mail + RLS Multi-Academias) */
(function (global) {
  'use strict';

  // Quando criar seu projeto gratuito no Supabase, preencha estas 2 chaves:
  const CLOUD_CONFIG = {
    supabaseUrl: '', // Ex: 'https://SEU-PROJETO.supabase.co'
    supabaseAnonKey: '', // Chave pública anon do Supabase (segura com RLS ativo!)
    appName: 'TatameFlow',
  };

  function isCloudConfigured() {
    return Boolean(CLOUD_CONFIG.supabaseUrl && CLOUD_CONFIG.supabaseAnonKey && global.supabase);
  }

  function getClient() {
    if (!isCloudConfigured()) return null;
    return global.supabase.createClient(CLOUD_CONFIG.supabaseUrl, CLOUD_CONFIG.supabaseAnonKey);
  }

  async function signInWithOAuth(provider) {
    const client = getClient();
    if (!client) {
      return { mode: 'local_demo', provider };
    }
    const { data, error } = await client.auth.signInWithOAuth({
      provider, // 'google' | 'facebook'
      options: { redirectTo: window.location.origin },
    });
    if (error) return { ok: false, reason: error.message };
    return { ok: true, mode: 'cloud', data };
  }

  async function signInWithEmail(email, password) {
    const client = getClient();
    if (!client) {
      return { mode: 'local_demo' };
    }
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, reason: error.message };
    return { ok: true, mode: 'cloud', data };
  }

  global.TatamePro = global.TatamePro || {};
  global.TatamePro.Cloud = {
    CLOUD_CONFIG,
    isCloudConfigured,
    signInWithOAuth,
    signInWithEmail,
  };
})(typeof window !== 'undefined' ? window : globalThis);
