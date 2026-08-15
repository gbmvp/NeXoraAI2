"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "../../lib/supabase-browser";

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const supabase = supabaseBrowser();
    if (!supabase) {
      setError("Supabase não configurado.");
      return;
    }

    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;

    if (!token) {
      setError("Entre na sua conta administrativa primeiro.");
      return;
    }

    const res = await fetch("/api/admin/stats", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const body = await res.json();
    if (!res.ok) setError(body.error || "Acesso negado.");
    else setStats(body);
  }

  return (
    <main className="admin-page">
      <header className="admin-head">
        <Link href="/" className="back-link static">← Nexora</Link>
        <div>
          <span>PAINEL</span>
          <h1>Administração</h1>
        </div>
      </header>

      {error && <div className="admin-error">{error}</div>}

      {stats && (
        <div className="stat-grid">
          <article><span>USUÁRIOS</span><strong>{stats.users}</strong></article>
          <article><span>PLANO PRO</span><strong>{stats.proUsers}</strong></article>
          <article><span>PLANO FREE</span><strong>{stats.freeUsers}</strong></article>
          <article><span>CHATS RECENTES</span><strong>{stats.recentChatUsage}</strong></article>
          <article><span>IMAGENS RECENTES</span><strong>{stats.recentImageUsage}</strong></article>
        </div>
      )}

      <section className="admin-note">
        <h2>Como o acesso funciona</h2>
        <p>O painel só abre para o e-mail definido em <code>ADMIN_EMAIL</code> na Vercel.</p>
      </section>
    </main>
  );
}
