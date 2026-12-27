type Props = {
  title: string;
  subtitle: string;
};

export function HeroBanner({ title, subtitle }: Props) {
  return (
    <section className="hero" id="videojuegos">
      <h1 className="hero-title">{title}</h1>
      <p className="hero-subtitle">{subtitle}</p>
    </section>
  );
}
