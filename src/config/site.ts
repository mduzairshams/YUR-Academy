export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  imageUrl?: string;
  linkedinUrl?: string;
}

export const siteConfig = {
  name: "YUR Academy",
  tagline: "Learn. Evolve. Rise Above the Herd.",
  description:
    "YUR Academy is an online learning and technical training platform focused on practical skills, structured instruction, and real-world projects.",
  // Replace with your official logo path when available (e.g. "/yur-logo.png")
  logoPath: "/yur-logo.svg",
  contact: {
    phones: [
      { display: "+91 8688852742", raw: "+918688852742", whatsapp: "918688852742" },
      { display: "+91 63024 19470", raw: "+916302419470", whatsapp: "916302419470" },
    ],
    // Editable placeholders — update with official details when ready
    emailPlaceholder: "admissions@yuracademy.example (Editable placeholder)",
    websitePlaceholder: "https://yuracademy.example (Editable placeholder)",
    locationPlaceholder: "Online / India (Editable placeholder)",
    socialLinks: [
      { label: "LinkedIn", href: "", placeholder: "Add LinkedIn URL" },
      { label: "Instagram", href: "", placeholder: "Add Instagram URL" },
      { label: "YouTube", href: "", placeholder: "Add YouTube URL" },
    ],
  },
  navLinks: [
    { label: "Home", href: "/" },
    { label: "Courses", href: "/courses" },
    { label: "Products", href: "/products" },
    { label: "Our Team", href: "/team" },
    { label: "Contact", href: "/contact" },
  ],
  team: [
    {
      id: "mohammed-uzair-shams",
      name: "Mohammed Uzair Shams",
      role: "Full Stack Developer, Zelvora Technologies Pvt. Ltd.",
      bio: "Building real-world tech solutions and helping students turn ideas into impactful products through technology.",
      imageUrl: "/images/founders/mohammed-uzair-shams.jpg",
      linkedinUrl: "https://www.linkedin.com/in/mohammed-uzair-shams-2659a2297/",
    },
    {
      id: "shaik-yasar-ahmed",
      name: "Shaik Yasar Ahmed",
      role: "Python Backend Developer",
      bio: "Helping students integrate backend features to their applications.",
      imageUrl: "/images/founders/shaik-yasar-ahmed.jpg",
      linkedinUrl: "https://www.linkedin.com/in/shaik-yasar-ahmed-085a23360/",
    },
    {
      id: "abdul-rayyan",
      name: "Abdul Rayyan",
      role: "Flutter Developer",
      bio: "Empowering students to build beautiful, high-performance apps with Flutter.",
      imageUrl: "/images/founders/abdul-rayyan.jpg",
      linkedinUrl: "https://www.linkedin.com/in/abdul-rayyan-76ar/",
    },
  ] satisfies TeamMember[],
};
