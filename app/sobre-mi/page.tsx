import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sobre mí",
  description:
    "Conoce a Kevin Larico, desarrollador web y de videojuegos HTML5. Experiencia con Next.js, TypeScript, Supabase y publicación de juegos en itch.io y CrazyGames.",
};

const stack = [
  "Next.js",
  "React",
  "TypeScript",
  "JavaScript",
  "Astro",
  "PHP",
  "PostgreSQL",
  "Supabase",
  "HTML5",
  "CSS",
  "Git",
  "GitHub",
];

const highlights = [
  {
    number: "01",
    title: "Desarrollo web",
    description:
      "Aplicaciones y APIs con Next.js, TypeScript y Supabase. Desde landings y tiendas hasta paneles de administración y blogs.",
  },
  {
    number: "02",
    title: "Videojuegos HTML5",
    description:
      "Juegos y experiencias interactivas para navegador, publicados en itch.io y CrazyGames. Mecánicas simples, buen rendimiento y juego inmediato.",
  },
];

const processSteps = [
  {
    title: "Entender la idea",
    description:
      "Definimos el objetivo, el alcance y lo que realmente necesita el proyecto.",
  },
  {
    title: "Diseñar la estructura",
    description:
      "Organizo pantallas, contenido y flujo para que la experiencia sea clara.",
  },
  {
    title: "Construir e iterar",
    description:
      "Desarrollo por partes, probando y ajustando sobre la marcha.",
  },
  {
    title: "Publicar y acompañar",
    description:
      "Despliego el proyecto, reviso detalles y dejo todo listo para usarse.",
  },
];

export default function SobreMiPage() {
  return (
    <div className="container">
      <section className="about-hero">
        <div className="about-hero-copy">
          <p className="about-eyebrow">
            <span className="about-status" aria-hidden="true" />
            Sobre mí
          </p>
          <h1 className="about-name">Hola, soy Kevin Larico</h1>
          <p className="about-role">Desarrollador web y de videojuegos</p>
          <p className="about-lead">
            Me gusta convertir ideas en productos que se puedan usar. Construyo
            aplicaciones web con Next.js, TypeScript y Supabase, y desarrollo
            videojuegos HTML5 para web y móvil. Este portal reúne dos cosas que
            disfruto: programar y publicar lo que hago.
          </p>
          <div className="about-actions">
            <Link href="/proyectos" className="btn btn-primary">
              Ver proyectos
            </Link>
            <Link href="/#contacto" className="btn btn-secondary">
              Hablemos
            </Link>
          </div>
        </div>
        <div className="about-avatar">
          <Image
            src="/profile.jpg"
            alt="Retrato de Kevin Larico"
            fill
            sizes="168px"
            className="about-avatar-img"
            priority
          />
        </div>
      </section>

      <section className="about-section">
        <h2 className="about-section-title">Qué hago</h2>
        <div className="about-cards">
          {highlights.map((item) => (
            <article key={item.title} className="about-card">
              <span className="about-card-number">{item.number}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-section">
        <h2 className="about-section-title">Tecnologías con las que trabajo</h2>
        <ul className="about-stack">
          {stack.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
      </section>

      <section className="about-section">
        <h2 className="about-section-title">Cómo trabajo</h2>
        <ol className="about-process">
          {processSteps.map((step, index) => (
            <li key={step.title} className="about-step">
              <span className="about-step-index">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="about-cta">
        <div>
          <h2>¿Trabajamos en algo juntos?</h2>
          <p>
            Tengo disponibilidad para proyectos web, videojuegos y
            colaboraciones.
          </p>
        </div>
        <Link href="/#contacto" className="btn btn-primary">
          Cuéntame tu proyecto
        </Link>
      </section>
    </div>
  );
}
