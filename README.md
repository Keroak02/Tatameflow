# TatameFlow — Gestão de Academias de Artes Marciais

Aplicativo multi-academias (Web / PWA, Android APK e iOS) com check-in por QR Code, graduações por arte marcial, mensalidades, mural moderado da comunidade, ranking duplo e segurança em camadas.

## 1. Testar agora no computador ou celular (Wi-Fi)
```powershell
node server.js
```
- **Computador:** `http://localhost:4173`
- **Acesso Dono / Admin (demo):** e-mail `dono@tatameflow.com` • PIN **`1234`** (salvo em SHA-256)
- **Acesso Aluno (demo):** botão **Continuar com Google**, **Facebook** ou **Entrar como Aluno**

## 2. Gerar o arquivo Android `.apk` de graça na nuvem (GitHub privado)
1. Crie uma conta gratuita em `https://github.com` usando seu e-mail principal.
2. Crie um repositório **Privado** (`Private`) chamado `tatameflow` (assim ninguém vê o seu código!).
3. Envie os arquivos desta pasta para o branch `main`.
4. No GitHub, abra a aba **Actions → Build Android APK (TatameFlow)** e baixe o arquivo **`TatameFlow-Android-APK`** (`app-debug.apk`) pronto para instalar no Android e mostrar ao seu cliente!

## 3. Ligar o Banco na Nuvem (Supabase — Plano Gratuito)
1. Crie um projeto gratuito em `https://supabase.com`.
2. No menu **SQL Editor**, cole e execute o arquivo `supabase/schema.sql` (já cria todas as tabelas multi-academias e ativa **Row-Level Security / RLS**).
3. Em **Authentication → Providers**, ative **Google (Gmail)** e **Facebook**.
4. Cole sua `supabaseUrl` e `supabaseAnonKey` em `js/cloud-config.js` e inclua o script do Supabase JS no `index.html`.
