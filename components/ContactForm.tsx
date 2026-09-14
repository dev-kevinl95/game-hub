"use client";

import { useState } from "react";

const WEB3FORMS_URL = "https://api.web3forms.com/submit";
const ACCESS_KEY = "e6793fed-41b5-4582-a7da-45c7093b4472";
const SUBJECT = "Mensaje desde GameHub-KEVL95";

export function ContactForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");

    try {
      const res = await fetch(WEB3FORMS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: SUBJECT,
          email,
          message,
        }),
      });

      if (res.ok) {
        setStatus("ok");
        setEmail("");
        setMessage("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="contact-section">
      <h2 className="contact-title">¿Tienes una pregunta?</h2>
      <div className="contact-card">
        <p className="contact-subtitle">
          Envíame un mensaje y te respondo lo antes posible.
        </p>

        {status === "ok" ? (
          <div className="contact-success">
            <p>Mensaje enviado correctamente. ¡Gracias por escribir!</p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="btn btn-ghost"
            >
              Enviar otro
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="contact-form">
            <div className="form-field">
              <label className="form-label">Correo electrónico</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="text-input"
                placeholder="tu@email.com"
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Mensaje</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="textarea"
                placeholder="Escribe tu mensaje aquí..."
                rows={5}
                required
              />
            </div>
            <div className="form-actions">
              <button
                type="submit"
                disabled={status === "sending"}
                className="btn btn-primary"
              >
                {status === "sending" ? "Enviando..." : "Enviar mensaje"}
              </button>
              {status === "error" && (
                <p className="contact-error">
                  Error al enviar. Intenta de nuevo o escríbeme directamente por
                  redes sociales.
                </p>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
