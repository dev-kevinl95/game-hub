export type GamePlatform = "Itch.io" | "CrazyGames" | "Play Store";
export type categories = "Arcade" | "Accion" | "Clicker" | "Puzzle" | "Merge";

export type Game = {
  id: number;
  slug: string;
  title: string;
  image: string;
  description: string;
  featured: boolean;
  platform: GamePlatform;
  url: string;
  category: categories;
};

export const games: Game[] = [
  {
    id: 0,
    slug: "knight-survival",
    title: "Knight Survival",
    image: "/images/games/knightsurvival.webp",
    description: "",
    featured: true,
    platform: "CrazyGames",
    url: "https://www.crazygames.com/game/knight-survival-das",
    category: "Accion",
  },
  {
    id: 1,
    slug: "code-jump",
    title: "Code Jump",
    image: "/images/games/codejump.webp",
    description: "",
    featured: false,
    platform: "Itch.io",
    url: "https://dev990.itch.io/code-jump",
    category: "Arcade",
  },
  {
    id: 2,
    slug: "kitty-cupcake-merge",
    title: "Kitty Cupcake Merge",
    image: "/images/games/kittycupcakemerge.webp",
    description: "",
    featured: true,
    platform: "Itch.io",
    url: "https://dev990.itch.io/kitty-cupcake-merge",
    category: "Merge",
  },
  {
    id: 3,
    slug: "slime-flash",
    title: "Slime Flash!",
    image: "/images/games/slimeflash.webp",
    description: "",
    featured: true,
    platform: "Itch.io",
    url: "https://dev990.itch.io/slimeflash",
    category: "Arcade",
  },
  {
    id: 4,
    slug: "my-cupcake-clicker",
    title: "My Cupcake Clicker",
    image: "/images/games/mycupcakeclicker.webp",
    description: "",
    featured: false,
    platform: "Itch.io",
    url: "https://dev990.itch.io/my-cupcake-clicker",
    category: "Clicker",
  },
  {
    id: 5,
    slug: "shooter-rooms",
    title: "Shooter Rooms",
    image: "/images/games/shooterrooms.webp",
    description: "",
    featured: false,
    platform: "Itch.io",
    url: "https://dev990.itch.io/shooter-rooms",
    category: "Puzzle",
  },
  {
    id: 6,
    slug: "space-guardian",
    title: "Space Guardian",
    image: "/images/games/spaceguardian.webp",
    description: "",
    featured: false,
    platform: "Itch.io",
    url: "https://dev990.itch.io/space-guardian",
    category: "Arcade",
  },
  {
    id: 7,
    slug: "merge-hero-battle",
    title: "Merge Hero Battle",
    image: "/images/games/mergeherobattle.webp",
    description: "",
    featured: false,
    platform: "Itch.io",
    url: "https://dev990.itch.io/merge-hero-battle",
    category: "Merge",
  },
];

export function findGame(slug: string | null | undefined): Game | undefined {
  if (!slug) return undefined;
  return games.find((g) => g.slug === slug);
}

export function listLocalGames(): Game[] {
  return [...games].sort((a, b) => Number(b.featured) - Number(a.featured));
}

export function platformLabel(platform: GamePlatform): string {
  return `Jugar en ${platform}`;
}
