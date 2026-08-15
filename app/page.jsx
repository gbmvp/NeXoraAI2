"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabaseBrowser } from "../lib/supabase-browser";

const MODES = [
  ["geral", "✦", "Nexora"],
  ["criativo", "◇", "Criativo"],
  ["codigo", "⌘", "Código"],
  ["estudo", "◎", "Estudo"],
  ["analise", "◫", "Análise"]
];

const PROMPTS = [
  ["✦", "Criar", "Crie uma ideia de negócio digital inovadora"],
  ["⌘", "Programar", "Me ajude a criar uma landing page premium"],
  ["◫", "Analisar", "Analise os pontos fortes e fracos de uma ideia"],
  ["◎", "Aprender", "Explique inteligência artificial de forma simples"]
];

function id() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function newChat() {
  return { id: id(), title: "Nova conversa", messages: [], createdAt: Date.now() };
}

function escapeHtml(s = "") {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function inline(s) {
  return escapeHtml(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

function markdown(text = "") {
  const chunks = text.split("```");
  return chunks.map((chunk, i) => {
    if (i % 2) {
      const lines = chunk.split("\n");
      const lang = (lines.shift() || "código").trim();
      return `<div class="code-card"><div>${escapeHtml(lang)}</div><pre><code>${escapeHtml(lines.join("\n"))}</code></pre></div>`;
    }
    return chunk.split("\n").map(line => {
      const t = line.trim();
      if (t.startsWith("### ")) return `<h3>${inline(t.slice(4))}</h3>`;
      if (t.startsWith("## ")) return `<h2>${inline(t.slice(3))}</h2>`;
      if (t.startsWith("# ")) return `<h1>${inline(t.slice(2))}</h1>`;
      if (/^[-*]\s/.test(t)) return `<div class="md-bullet"><span>•</span><div>${inline(t.replace(/^[-*]\s/, ""))}</div></div>`;
      if (!t) return `<div class="md-space"></div>`;
      return `<p>${inline(line)}</p>`;
    }).join("");
  }).join("");
}

function useAuth() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const supabase = supabaseBrowser();

  useEffect(() => {
    if (!supabase) {
      setReady(true);
      return;
    }

    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user || null);
      setReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => listener?.subscription?.unsubscribe();
  }, [supabase]);

  async function token() {
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token || null;
  }

  async function logout() {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
  }

  return { user, ready, token, logout, enabled: Boolean(supabase) };
}

function Sidebar({ chats, activeId, select, create, remove, open, close, section, setSection, user, logout }) {
  return (
    <>
      <div className={`scrim ${open ? "show" : ""}`} onClick={close} />
      <aside className={`side ${open ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">N</div>
          <div><strong>NEXORA</strong><span>INTELLIGENCE</span></div>
        </div>

        <button className="new-button" onClick={() => { create(); close(); }}>
          <span>＋</span><b>Nova conversa</b><small>⌘ K</small>
        </button>

        <nav className="main-nav">
          <button className={section === "chat" ? "active" : ""} onClick={() => { setSection("chat"); close(); }}>
            <span>✦</span> Conversar
          </button>
          <button className={section === "images" ? "active" : ""} onClick={() => { setSection("images"); close(); }}>
            <span>◇</span> Criar imagem
          </button>
          <button className={section === "plans" ? "active" : ""} onClick={() => { setSection("plans"); close(); }}>
            <span>♢</span> Planos
          </button>
        </nav>

        <div className="nav-label">CONVERSAS</div>
        <div className="chat-history">
          {chats.map(chat => (
            <div className={`chat-row ${activeId === chat.id ? "active" : ""}`} key={chat.id}>
              <button onClick={() => { select(chat.id); setSection("chat"); close(); }}>
                <span className="tiny-dot" />
                <span>{chat.title}</span>
              </button>
              {chats.length > 1 && <i onClick={() => remove(chat.id)}>×</i>}
            </div>
          ))}
        </div>

        <div className="side-footer">
          <div className="secure-chip"><span className="green-dot" /> API protegida no servidor</div>
          {user ? (
            <div className="account-card">
              <div className="avatar">{(user.email || "U")[0].toUpperCase()}</div>
              <div><b>{user.user_metadata?.display_name || "Usuário"}</b><span>{user.email}</span></div>
              <button onClick={logout}>Sair</button>
            </div>
          ) : (
            <Link href="/login" className="login-side">Entrar / Criar conta →</Link>
          )}
        </div>
      </aside>
    </>
  );
}

function Header({ title, toggle, mode, setMode, newConversation, user }) {
  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-button" onClick={toggle}>☰</button>
        <div className="mini-logo">N</div>
        <div className="head-title"><b>{title}</b><span>Experiência privada e inteligente</span></div>
      </div>

      <div className="header-right">
        <div className="mode-select">
          <span>{MODES.find(x => x[0] === mode)?.[1]}</span>
          <select value={mode} onChange={e => setMode(e.target.value)}>
            {MODES.map(x => <option key={x[0]} value={x[0]}>{x[2]}</option>)}
          </select>
        </div>
        {user && <span className="plan-pill">FREE</span>}
        <button className="square" onClick={newConversation}>＋</button>
      </div>
    </header>
  );
}

function Welcome({ send, mode, setMode }) {
  return (
    <section className="welcome">
      <div className="hero-orb"><div>N</div></div>
      <div className="kicker"><i /> INTELIGÊNCIA AO SEU LADO <i /></div>
      <h1>Transforme ideias em <span>possibilidades.</span></h1>
      <p>Converse, crie, programe, estude e analise arquivos em uma experiência feita para parecer simples.</p>

      <div className="welcome-modes">
        {MODES.map(x => (
          <button className={mode === x[0] ? "active" : ""} key={x[0]} onClick={() => setMode(x[0])}>
            {x[1]} <span>{x[2]}</span>
          </button>
        ))}
      </div>

      <div className="prompt-grid">
        {PROMPTS.map(x => (
          <button key={x[1]} onClick={() => send(x[2])}>
            <em>{x[0]}</em>
            <div><b>{x[1]}</b><span>{x[2]}</span></div>
            <i>↗</i>
          </button>
        ))}
      </div>
    </section>
  );
}

function ChatMessage({ message, speak }) {
  const mine = message.role === "user";
  return (
    <div className={`msg ${mine ? "mine" : "ai"}`}>
      <div className={`msg-icon ${mine ? "person" : "nexora"}`}>{mine ? "U" : "N"}</div>
      <div className="msg-body">
        <div className="msg-name">
          <b>{mine ? "Você" : "Nexora"}</b>
          {message.demo && <span>DEMO</span>}
        </div>

        {message.attachment && (
          <div className="attachment-chip">◫ {message.attachment.name}</div>
        )}

        {mine ? (
          <div className="mine-bubble">{message.content}</div>
        ) : (
          <div className="ai-copy" dangerouslySetInnerHTML={{ __html: markdown(message.content) }} />
        )}

        {!mine && message.content && (
          <div className="msg-actions">
            <button onClick={() => navigator.clipboard.writeText(message.content)}>□ Copiar</button>
            <button onClick={() => speak(message.content)}>◖ Ouvir</button>
          </div>
        )}
      </div>
    </div>
  );
}

function Thinking() {
  return (
    <div className="msg ai">
      <div className="msg-icon nexora">N</div>
      <div className="msg-body">
        <div className="msg-name"><b>Nexora</b></div>
        <div className="thinking"><i /><i /><i /></div>
      </div>
    </div>
  );
}

function Composer({ input, setInput, send, loading, file, pickFile, clearFile, listen, listening, mode }) {
  return (
    <div className="composer-zone">
      <div className="composer">
        {file && (
          <div className="file-preview">
            <span>◫</span>
            <div><b>{file.name}</b><small>{(file.size / 1024 / 1024).toFixed(2)} MB</small></div>
            <button onClick={clearFile}>×</button>
          </div>
        )}

        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={file ? "O que você quer saber sobre este arquivo?" : "Converse com a Nexora..."}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />

        <div className="composer-bottom">
          <div>
            <label className="tool-button" title="Anexar PDF ou imagem">
              ＋
              <input
                type="file"
                hidden
                accept="application/pdf,image/png,image/jpeg,image/webp"
                onChange={e => pickFile(e.target.files?.[0] || null)}
              />
            </label>
            <button className={`tool-button ${listening ? "listening" : ""}`} onClick={listen} title="Falar">◉</button>
            <span className="mode-label"><i /> {MODES.find(x => x[0] === mode)?.[2]}</span>
          </div>

          <button className="send" onClick={() => send()} disabled={loading || (!input.trim() && !file)}>
            {loading ? <span className="loader" /> : "↑"}
          </button>
        </div>
      </div>
      <small className="fineprint">Nexora pode cometer erros. Verifique informações importantes.</small>
    </div>
  );
}

function ImageStudio({ getToken }) {
  const [prompt, setPrompt] = useState("");
  const [aspect, setAspect] = useState("1:1");
  const [size, setSize] = useState("1K");
  const [image, setImage] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function generate() {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setImage("");
    setStatus("");

    try {
      const token = await getToken();
      const res = await fetch("/api/image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ prompt, aspectRatio: aspect, size })
      });

      const body = await res.json();

      if (body.demo) {
        setStatus(body.message);
      } else if (!res.ok) {
        setStatus(`${body.error || "Erro ao gerar."}${body.billingHint ? " " + body.billingHint : ""}`);
      } else {
        setImage(body.image);
      }
    } catch {
      setStatus("Não foi possível acessar o gerador agora.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="studio">
      <div className="studio-intro">
        <div className="studio-icon">◇</div>
        <span>ESTÚDIO VISUAL</span>
        <h1>Crie imagens com palavras.</h1>
        <p>Descreva a cena, escolha o formato e deixe a IA construir o visual.</p>
      </div>

      <div className="studio-grid">
        <article className="studio-panel">
          <label>DESCRIÇÃO</label>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Ex.: um carro esportivo futurista em uma avenida neon à noite, fotografia publicitária premium..."
          />
          <div className="studio-options">
            <label>FORMATO
              <select value={aspect} onChange={e => setAspect(e.target.value)}>
                <option>1:1</option><option>16:9</option><option>9:16</option><option>4:5</option><option>3:2</option>
              </select>
            </label>
            <label>QUALIDADE
              <select value={size} onChange={e => setSize(e.target.value)}>
                <option>1K</option><option>2K</option>
              </select>
            </label>
          </div>
          <button className="generate" onClick={generate} disabled={loading || !prompt.trim()}>
            {loading ? "Criando..." : "✦ Gerar imagem"}
          </button>
          <small>Geração de imagens pode exigir faturamento ativo no Gemini.</small>
        </article>

        <article className="image-result">
          {image ? (
            <>
              <img src={image} alt="Imagem gerada pela IA" />
              <a href={image} download="nexora-image.png">Salvar imagem</a>
            </>
          ) : (
            <div className="image-placeholder">
              <span>◇</span>
              <b>Sua criação aparecerá aqui</b>
              <p>Use uma descrição detalhada para melhores resultados.</p>
            </div>
          )}
          {status && <div className="studio-status">{status}</div>}
        </article>
      </div>
    </section>
  );
}

function Plans({ user, getToken }) {
  const [status, setStatus] = useState("");

  async function checkout() {
    setStatus("Abrindo pagamento...");
    const token = await getToken();

    if (!token) {
      window.location.href = "/login";
      return;
    }

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    });
    const body = await res.json();

    if (!res.ok) setStatus(body.error || "Pagamento indisponível.");
    else window.location.href = body.url;
  }

  return (
    <section className="plans">
      <div className="plan-intro">
        <span>PLANOS</span>
        <h1>Comece grátis. Cresça quando quiser.</h1>
        <p>Os limites abaixo são controlados pelo seu próprio banco quando o Supabase estiver ativo.</p>
      </div>

      <div className="pricing">
        <article>
          <div className="price-label">FREE</div>
          <h2>R$ 0</h2>
          <p>Para experimentar e usar no dia a dia.</p>
          <ul>
            <li>✓ 20 mensagens por dia</li>
            <li>✓ Análise de PDF e imagens</li>
            <li>✓ Voz pelo navegador</li>
            <li>✓ Histórico local</li>
            <li>✓ 2 criações visuais/dia*</li>
          </ul>
          <Link href={user ? "/" : "/login"}>{user ? "Plano atual" : "Criar conta grátis"}</Link>
        </article>

        <article className="featured">
          <div className="recommended">RECOMENDADO</div>
          <div className="price-label">PRO</div>
          <h2>Seu preço</h2>
          <p>Você define o valor no Stripe sem alterar o código.</p>
          <ul>
            <li>✓ 300 mensagens por dia</li>
            <li>✓ 30 criações visuais/dia*</li>
            <li>✓ Conta e histórico preparados</li>
            <li>✓ Prioridade para recursos futuros</li>
            <li>✓ Gestão automática via webhook</li>
          </ul>
          <button onClick={checkout}>Assinar PRO →</button>
        </article>
      </div>

      {status && <div className="plan-status">{status}</div>}
      <small className="plan-foot">* A geração visual depende da disponibilidade/faturamento do provedor da IA.</small>
    </section>
  );
}

export default function Home() {
  const [chats, setChats] = useState([newChat()]);
  const [activeId, setActiveId] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [section, setSection] = useState("chat");
  const [mode, setMode] = useState("geral");
  const [input, setInput] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef(null);
  const auth = useAuth();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("nexora-v2-chats") || "null");
      if (Array.isArray(saved) && saved.length) {
        setChats(saved);
        setActiveId(saved[0].id);
      } else {
        setChats(current => {
          setActiveId(current[0].id);
          return current;
        });
      }
    } catch {
      setChats(current => {
        setActiveId(current[0].id);
        return current;
      });
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem("nexora-v2-chats", JSON.stringify(chats.slice(0, 40)));
  }, [chats, hydrated]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [loading, chats]);

  useEffect(() => {
    const key = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        createChat();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  const active = useMemo(() => chats.find(c => c.id === activeId) || chats[0], [chats, activeId]);

  function createChat() {
    const c = newChat();
    setChats(prev => [c, ...prev]);
    setActiveId(c.id);
    setSection("chat");
    setInput("");
    setFile(null);
  }

  function removeChat(chatId) {
    setChats(prev => {
      const next = prev.filter(c => c.id !== chatId);
      if (!next.length) {
        const c = newChat();
        setActiveId(c.id);
        return [c];
      }
      if (chatId === activeId) setActiveId(next[0].id);
      return next;
    });
  }

  function updateChat(chatId, fn) {
    setChats(prev => prev.map(c => c.id === chatId ? fn(c) : c));
  }

  function fileToData(fileObj) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || "");
        resolve(result.includes(",") ? result.split(",")[1] : result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(fileObj);
    });
  }

  function chooseFile(f) {
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) {
      alert("Use arquivos de até 8 MB nesta versão.");
      return;
    }
    setFile(f);
    setMode("analise");
  }

  async function send(forced) {
    const text = String(typeof forced === "string" ? forced : input).trim() || (file ? "Analise este arquivo e destaque as informações mais importantes." : "");
    if (!text || loading || !active) return;

    const chatId = active.id;
    const attachmentMeta = file ? { name: file.name, type: file.type } : null;
    const userMessage = { id: id(), role: "user", content: text, attachment: attachmentMeta };
    const messages = [...active.messages, userMessage];

    updateChat(chatId, c => ({
      ...c,
      title: c.messages.length ? c.title : text.slice(0, 36) + (text.length > 36 ? "…" : ""),
      messages
    }));

    setInput("");
    setLoading(true);

    try {
      const token = await auth.token();
      let attachment = null;

      if (file) {
        attachment = {
          name: file.name,
          mimeType: file.type,
          data: await fileToData(file)
        };
      }

      setFile(null);

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          messages: messages.map(m => ({ role: m.role, content: m.content })),
          mode,
          attachment
        })
      });

      const body = await res.json();

      const reply = res.ok
        ? body.reply
        : `Não consegui concluir esta solicitação.\n\n**Detalhe:** ${body.error || "Erro desconhecido."}`;

      updateChat(chatId, c => ({
        ...c,
        messages: [...c.messages, { id: id(), role: "assistant", content: reply, demo: Boolean(body.demo) }]
      }));
    } catch (error) {
      updateChat(chatId, c => ({
        ...c,
        messages: [...c.messages, { id: id(), role: "assistant", content: "Não foi possível conectar ao servidor agora." }]
      }));
    } finally {
      setLoading(false);
    }
  }

  function listen() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("O reconhecimento de voz não está disponível neste navegador. Tente Chrome ou Edge.");
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = "pt-BR";
    rec.interimResults = false;
    rec.continuous = false;

    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    rec.onresult = e => {
      const said = e.results?.[0]?.[0]?.transcript || "";
      setInput(prev => (prev ? prev + " " : "") + said);
    };

    rec.start();
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/[*#`]/g, ""));
    utterance.lang = "pt-BR";
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  }

  const title =
    section === "images" ? "Estúdio de imagens" :
    section === "plans" ? "Planos Nexora" :
    active?.title || "Nova conversa";

  return (
    <main className="app">
      <div className="ambient a1" /><div className="ambient a2" />

      <Sidebar
        chats={chats}
        activeId={active?.id}
        select={setActiveId}
        create={createChat}
        remove={removeChat}
        open={sideOpen}
        close={() => setSideOpen(false)}
        section={section}
        setSection={setSection}
        user={auth.user}
        logout={auth.logout}
      />

      <section className="workspace">
        <Header
          title={title}
          toggle={() => setSideOpen(true)}
          mode={mode}
          setMode={setMode}
          newConversation={createChat}
          user={auth.user}
        />

        {section === "chat" && (
          <>
            <div className={`chat-area ${active?.messages?.length ? "filled" : ""}`}>
              {!active?.messages?.length ? (
                <Welcome send={send} mode={mode} setMode={setMode} />
              ) : (
                <div className="messages">
                  {active.messages.map(m => <ChatMessage key={m.id} message={m} speak={speak} />)}
                  {loading && <Thinking />}
                  <div ref={bottomRef} />
                </div>
              )}
            </div>
            <Composer
              input={input}
              setInput={setInput}
              send={send}
              loading={loading}
              file={file}
              pickFile={chooseFile}
              clearFile={() => setFile(null)}
              listen={listen}
              listening={listening}
              mode={mode}
            />
          </>
        )}

        {section === "images" && <ImageStudio getToken={auth.token} />}
        {section === "plans" && <Plans user={auth.user} getToken={auth.token} />}
      </section>
    </main>
  );
}
