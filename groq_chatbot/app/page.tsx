"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, ArrowDown, ArrowUp, Bot, CircleHelp, MessageSquare, RotateCcw, Sparkles, Zap } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
type Metrics = { prompt: number; completion: number; model: string; seconds: number | null };

const STORAGE_KEY = "groq-chat-session-v1";
const EMPTY_METRICS: Metrics = { prompt: 0, completion: 0, model: "qwen/qwen3.8-27b", seconds: null };
const suggestions = ["Explícame algo complejo de forma sencilla", "Ayúdame a organizar una idea", "Escribe algo creativo conmigo"];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [metrics, setMetrics] = useState<Metrics>(EMPTY_METRICS);
  const [hydrated, setHydrated] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
        if (saved && Array.isArray(saved.messages) && saved.messages.every((message: Message) =>
          message && (message.role === "user" || message.role === "assistant") && typeof message.content === "string"
        )) setMessages(saved.messages);
        if (saved?.metrics && typeof saved.metrics.prompt === "number" && typeof saved.metrics.completion === "number") {
          setMetrics({ ...EMPTY_METRICS, ...saved.metrics });
        }
      } catch {
        setError("No se pudo recuperar la conversación guardada.");
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (messages.length) localStorage.setItem(STORAGE_KEY, JSON.stringify({ messages, metrics }));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      Promise.resolve().then(() => setError("No se pudo guardar la conversación en este navegador."));
    }
  }, [messages, metrics, hydrated]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const content = text.trim();
    if (!content || loading || !hydrated) return;
    const history: Message[] = [...messages, { role: "user", content }];
    setMessages(history);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo obtener una respuesta. Inténtalo de nuevo.");
      const seconds = typeof data.usage.total_time === "number" ? data.usage.total_time : null;
      setMessages((previous) => [...previous, { role: "assistant", content: data.content }]);
      setMetrics((previous) => ({
        prompt: previous.prompt + (Number(data.usage.prompt_tokens) || 0),
        completion: previous.completion + (Number(data.usage.completion_tokens) || 0),
        model: data.model,
        seconds,
      }));
    } catch (caught) {
      setError(caught instanceof Error && !/fetch|json|network/i.test(caught.message)
        ? caught.message : "No se pudo conectar con el servicio. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  function clearConversation() {
    setMessages([]);
    setMetrics(EMPTY_METRICS);
    setInput("");
    setError("");
    try { localStorage.removeItem(STORAGE_KEY); } catch { setError("No se pudo borrar la conversación guardada."); }
  }

  const total = metrics.prompt + metrics.completion;
  const format = (value: number) => new Intl.NumberFormat("es-ES").format(value);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><Sparkles size={19} /></div><div><strong>RACASTORE<span>.</span></strong><small>AI WORKSPACE</small></div></div>
        <div className="topbar-right"><span className="status"><i /> Groq + Qwen</span><span className="topbar-divider" /><span className="workspace-label">Tu espacio de ideas</span><div className="profile">R</div></div>
      </header>

      <div className="workspace">
        <main className="chat-area">
          <div className="chat-header"><div><div className="eyebrow"><span /> TU ASISTENTE PERSONAL</div><h1>Conversación</h1><p>Un espacio para pensar, crear y descubrir.</p></div><button className="clear-button" onClick={clearConversation} disabled={!messages.length || loading} title="Borrar conversación"><RotateCcw size={15} /> <span>Borrar conversación</span></button></div>
          <div className="conversation" aria-label="Historial de conversación">
            {hydrated && messages.length === 0 ? <div className="empty-state"><div className="empty-icon"><Sparkles size={28} /></div><div className="empty-kicker">UN BUEN LUGAR PARA EMPEZAR</div><h2>Hola, ¿qué tienes en mente?</h2><p>Pregúntame lo que quieras, exploremos una idea o creemos algo nuevo juntos.</p><div className="suggestions">{suggestions.map((suggestion) => <button key={suggestion} onClick={() => sendMessage(suggestion)}><span>{suggestion}</span><ArrowUp size={15} /></button>)}</div></div> : <div className="message-list" aria-live="polite">{messages.map((message, index) => <div className={`message ${message.role}`} key={index}><div className="avatar">{message.role === "assistant" ? <Sparkles size={15} /> : "T"}</div><div className="message-body"><div className="message-label">{message.role === "assistant" ? "RACASTORE" : "TÚ"}</div><div className="message-content">{message.content}</div></div></div>)}{loading && <div className="message assistant"><div className="avatar"><Sparkles size={15} /></div><div className="message-body"><div className="message-label">RACASTORE</div><div className="thinking"><span /><span /><span /> Pensando...</div></div></div>}<div ref={bottomRef} /></div>}
          </div>
          <div className="composer-wrap">{error && <div className="error" role="alert">{error}</div>}<form className="composer" onSubmit={(event) => { event.preventDefault(); sendMessage(input); }}><textarea aria-label="Escribe tu mensaje" placeholder="Escribe tu mensaje aquí..." value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); sendMessage(input); } }} rows={2} /><div className="composer-bottom"><span><Sparkles size={13} /> Pregunta lo que quieras</span><button type="submit" disabled={!input.trim() || loading || !hydrated} aria-label="Enviar mensaje" title="Enviar mensaje"><ArrowUp size={19} /></button></div></form><p className="composer-note">Las respuestas de IA pueden contener errores. Verifica la información importante.</p></div>
        </main>

        <aside className="sidebar"><div className="sidebar-heading"><div className="sidebar-icon"><Activity size={17} /></div><div><h2>Uso de la sesión</h2><p>Un vistazo a tu actividad</p></div></div><div className="section-label">CONSUMO DE TOKENS <span>EN VIVO</span></div><div className="total-block"><span>Total de tokens</span><strong>{format(total)}</strong><p>Tokens utilizados en esta sesión</p><div className="token-bar"><span style={{ width: total ? `${metrics.prompt / total * 100}%` : "50%" }} /></div><div className="bar-legend"><span><i className="prompt-dot" /> Entrada</span><span><i className="completion-dot" /> Salida</span></div></div><div className="metric-row"><div className="metric-icon input-icon"><ArrowUp size={16} /></div><div><span>Tokens de entrada</span><small>Prompt enviado</small></div><strong>{format(metrics.prompt)}</strong></div><div className="metric-row"><div className="metric-icon output-icon"><ArrowDown size={16} /></div><div><span>Tokens de salida</span><small>Respuesta recibida</small></div><strong>{format(metrics.completion)}</strong></div><div className="sidebar-separator" /><div className="section-label">DETALLES DEL MODELO</div><div className="detail-row"><div className="detail-icon"><Bot size={16} /></div><div><span>Modelo activo</span><strong>{metrics.model}</strong></div></div><div className="detail-row"><div className="detail-icon"><Zap size={16} /></div><div><span>Última respuesta</span><strong>{metrics.seconds === null ? "—" : `${metrics.seconds.toFixed(2)} s`}</strong></div></div><div className="sidebar-bottom"><CircleHelp size={15} /><span>Impulsado por Groq &amp; Qwen</span><MessageSquare size={15} /></div></aside>
      </div>
    </div>
  );
}