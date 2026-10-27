"use client";

import { useState } from "react";

const WEB3FORMS_URL = "https://api.web3forms.com/submit";
const ACCESS_KEY = "e6793fed-41b5-4582-a7da-45c7093b4472";
const SUBJECT = "Mensaje desde GameHub-KEVL95";

const projectTypes = ["Aplicación web", "Videojuego", "Colaboración", "Otro"];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState(projectTypes[0]);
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
          name,
          email,
          project_type: projectType,
          message,
        }),
      });

      if (res.ok) {
        setStatus("ok");
        setName("");
        setEmail("");
        setProjectType(projectTypes[0]);
        setMessage("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      className="contact-section"
      id="contacto"
      aria-labelledby="contact-title"
    >
      <div className="contact-inner">
        <div className="contact-intro">
          <p className="contact-eyebrow">
            <span className="contact-status" aria-hidden="true" />
            Disponible para nuevos proyectos
          </p>
          <h2 id="contact-title" className="contact-title">
            Trabajemos juntos
          </h2>
          <p className="contact-lead">
            ¿Tienes un proyecto en mente? Desarrollo aplicaciones web y
            videojuegos.
          </p>
          <ul className="contact-points">
            <li>Aplicaciones web y APIs.</li>
            <li>Videojuegos y experiencias interactivas.</li>
            <li>Colaboraciones y mejoras sobre proyectos existentes.</li>
          </ul>
          <p className="contact-note">
            Para una respuesta más precisa, incluye objetivo, funcionalidades
            clave y plazo estimado.
          </p>
        </div>

        <div className="contact-card">
          <h3 className="contact-form-title">Cuéntame tu proyecto</h3>

          {status === "ok" ? (
            <div className="contact-success" role="status" aria-live="polite">
              <p>
                ¡Gracias! Tu propuesta llegó correctamente. Te responderé en
                24–48 h.
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="btn btn-ghost"
              >
                Enviar otra propuesta
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-field">
                <label htmlFor="contact-name" className="form-label">
                  Nombre
                </label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="text-input"
                  placeholder="Tu nombre"
                  autoComplete="name"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-email" className="form-label">
                  Correo electrónico
                </label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="text-input"
                  placeholder="tu@email.com"
                  autoComplete="email"
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-project-type" className="form-label">
                  Tipo de proyecto
                </label>
                <select
                  id="contact-project-type"
                  name="project_type"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="select"
                >
                  {projectTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor="contact-message" className="form-label">
                  Mensaje
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="textarea"
                  placeholder="Objetivo del proyecto, funcionalidades clave y plazo estimado..."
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
                  {status === "sending" ? "Enviando..." : "Enviar propuesta"}
                </button>
                {status === "error" && (
                  <p className="contact-error" role="alert">
                    Error al enviar. Intenta de nuevo o escríbeme directamente
                    por redes sociales.
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
