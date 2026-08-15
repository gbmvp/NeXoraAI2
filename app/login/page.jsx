"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "../../lib/supabase-browser";

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const supabase = supabaseBrowser();

  useEffect(() => {
    if (!supabase) setStatus("Supabase ainda não está configurado. Você pode continuar usando o site como visitante.");
  }, [supabase]);

  async function submit(e) {
    e.preventDefault();
    if (!supabase) return;

    setStatus("Processando...");

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { display_name: name } }
      });

      setStatus(
        error
          ? error.message
          : "Conta criada. Se a confirmação de e-mail estiver ativada no Supabase, confirme seu e-mail e depois entre."
      );
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setStatus(error.message);
    } else {
      window.location.href = "/";
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-glow one" />
      <div className="auth-glow two" />

      <Link href="/" className="back-link">← Voltar</Link>

      <section className="auth-card">
        <div className="brand-lockup">
          <div className="logo-box">N</div>
          <div>
            <strong>NEXORA</strong>
            <span>INTELLIGENCE</span>
          </div>
        </div>

        <div className="auth-copy">
          <div className="mini-kicker">ACESSO SEGURO</div>
          <h1>{mode === "login" ? "Bem-vindo de volta." : "Crie sua conta."}</h1>
          <p>Salve seu plano, acompanhe seus limites e tenha acesso à experiência completa.</p>
        </div>

        <div className="auth-tabs">
          <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Entrar</button>
          <button className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>Cadastrar</button>
        </div>

        <form onSubmit={submit} className="auth-form">
          {mode === "signup" && (
            <label>
              Nome
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Seu nome" />
            </label>
          )}
          <label>
            E-mail
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@email.com" />
          </label>
          <label>
            Senha
            <input type="password" minLength={6} required value={password} onChange={e => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" />
          </label>
          <button className="primary-wide" disabled={!supabase}>
            {mode === "login" ? "Entrar na Nexora" : "Criar conta"}
          </button>
        </form>

        {status && <div className="auth-status">{status}</div>}

        {!supabase && (
          <Link href="/" className="guest-link">Continuar como visitante →</Link>
        )}
      </section>
    </main>
  );
}
