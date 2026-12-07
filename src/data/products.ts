export interface ProductItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  developers: string[];
  websiteUrl?: string;
  iconPath?: string;
  status: "live" | "coming-soon";
  accentColor: string;
}

export const productsList: ProductItem[] = [
  {
    id: "yur-library",
    name: "YUR Library",
    tagline: "Knowledge, Resources, and Learning — All in One Place.",
    description:
      "A digital learning library designed to make academic resources easily accessible to students. Discover and access study materials, notes, and learning resources through one centralized platform.",
    developers: [
      "Shaik Yasar Ahmed",
      "Mohammed Uzair Shams",
      "Abdul Rayyan",
    ],
    websiteUrl: "https://yur-library.vercel.app/login",
    iconPath: "/images/products/yur-library.jpeg",
    status: "live",
    accentColor: "#0B1F3A",
  },
  {
    id: "meem-momentum",
    name: "Meem Momentum",
    tagline: "Turn Small Steps Into Lasting Momentum.",
    description:
      "An application designed to help users build consistency, maintain momentum, and make meaningful progress towards their goals.",
    developers: ["Abdul Rayyan"],
    websiteUrl: "https://meem-momentum.vercel.app/",
    iconPath: "/images/products/meem-momentum.svg",
    status: "live",
    accentColor: "#6D28D9",
  },
  {
    id: "noor",
    name: "Noor",
    tagline: "Bring Your Work to Light. Build Your Portfolio.",
    description:
      "A platform that empowers individuals to create and showcase their professional portfolios. Build your digital identity, highlight your skills, and present your work to the world.",
    developers: ["Mohammed Uzair Shams"],
    websiteUrl: "https://noor-official.vercel.app/",
    iconPath: "/images/products/noor.svg",
    status: "live",
    accentColor: "#1E3A8A",
  },
  {
    id: "worktracky",
    name: "WorkTracky",
    tagline: "Your Workforce. Organized, Connected, Simplified.",
    description:
      "A workforce management solution designed to simplify employee management, streamline operations, and make workforce coordination easier.",
    developers: ["Shaik Yasar Ahmed"],
    status: "coming-soon",
    accentColor: "#475569",
  },
];
