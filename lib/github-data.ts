export type GitHubRepo = {
  id: number;
  title: string;
  description: string;
  url: string;
};

export const githubRepos: GitHubRepo[] = [
  {
    id: 1291509311,
    title: "AstroDemo",
    description: "probando hacer un proyecto en astro",
    url: "https://github.com/dev-kevinl95/AstroDemo",
  },
  {
    id: 1294659567,
    title: "CSS Practice",
    description: "Practicando agregar estilos con CSS",
    url: "https://github.com/dev-kevinl95/css-practice",
  },
  {
    id: 1365319645,
    title: "Helpdesk PHP",
    description:
      "Sistema de gestión de tickets de soporte técnico. PHP 8.5 + PostgreSQL. Arquitectura MVC con REST API.",
    url: "https://github.com/dev-kevinl95/helpdesk-php",
  },
  {
    id: 1310740357,
    title: "JavaScript Practice",
    description:
      "Colección de ejercicios realizados para reforzar los fundamentos de JavaScript moderno.",
    url: "https://github.com/dev-kevinl95/javascript-practice",
  },
  {
    id: 1299745491,
    title: "Landing Page",
    description: "mi landing page creada con astro",
    url: "https://github.com/dev-kevinl95/landing-page",
  },
  {
    id: 1311665441,
    title: "Mini Store",
    description:
      "Creando una mini store con la api de FakeStoreAPI usando HTML, CSS y javascript.",
    url: "https://github.com/dev-kevinl95/mini-store",
  },
  {
    id: 1298852598,
    title: "Todo App React",
    description:
      "todo app - puedes crear, completar, editar, borrar, filtrar tus tareas.",
    url: "https://github.com/dev-kevinl95/todo-app-react",
  },
];
