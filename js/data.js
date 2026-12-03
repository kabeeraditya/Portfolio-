/**
 * Minimal Scene Choreography & 5-Option Interactive Resume Data
 * Scene 1: KABEER ADITYA
 * Scene 2: FILMMAKING / MARKETING / CONTENT
 * Scene 3: Unobstructed Dance Performance (auto-advances to Scene 4 when dance finishes, or on tap)
 * Scene 4: 5 Interactive Resume Options (Educational BG, Professional Experience, Filmmaking, POR, Contact)
 */

window.RESUME_SCENES = {
  profile: {
    name: "Kabeer Aditya",
    location: "Greater Noida, Uttar Pradesh",
    email: "kabeeraditya05@gmail.com",
    phone: "+91 9717827130",
    showPhone: true,
    linkedinUrl: "https://www.linkedin.com/in/kabeer-aditya-32586a2b8/",
    filmPortfolioUrl: "", // Paste Filmmaker / Content Creation Portfolio URL here
  },

  scenes: [
    {
      id: "name",
      shortLabel: "01 Name",
      type: "statement",
      enterFrom: 0.0,
      loopStart: 0.2,
      loopEnd: 4.4,
      pauseAt: null,
      autoAdvanceAt: null,
      headline: "KABEER ADITYA",
      subline: "",
      prompt: "Tap anywhere to continue",
    },
    {
      id: "pillars",
      shortLabel: "02 Craft",
      type: "statement",
      videoSource: "scene2",
      enterFrom: 0.0,
      loopStart: 0.0,
      loopEnd: 19.5,
      pauseAt: null,
      autoAdvanceAt: null,
      headline: "FILMMAKING / MARKETING / CONTENT",
      subline: "",
      prompt: "Tap anywhere to continue",
    },
    {
      id: "dance",
      shortLabel: "03 Dance",
      type: "dance",
      videoSource: "dance",
      enterFrom: 0.0,
      loopStart: 0.0,
      loopEnd: 10.0,
      pauseAt: null,
      autoAdvanceAt: 9.75, // Plays full 4K-sourced dancer jump-out & dance over HD curved wall, then brings About Me
      headline: "",
      subline: "",
      prompt: "Watch the sequence — or tap anywhere to skip",
    },
    {
      id: "menu",
      shortLabel: "04 Menu",
      type: "menu",
      videoSource: "scene3bg",
      enterFrom: 0.0,
      loopStart: 0.0,
      loopEnd: 19.5,
      pauseAt: null,
      autoAdvanceAt: null,
      headline: "Explore My Resume",
      subline: "Select around the stage",
      prompt: "Hover options to preview · Click About Me or any section",
    },
  ],

  aboutMe: {
    badge: "ABOUT ME · THE HEART BEHIND THE CRAFT",
    opening:
      "I’m 19 — somewhere like Farhan from 3 Idiots in real life, where my heart has always been pulled toward something creative.",
    roles: ["Passionate Marketer", "Content Creator", "Director", "Scriptwriter", "Actor"],
    bio:
      "I love marketing, creative ideas, and turning random thoughts into something people actually want to watch, read, or remember. I’m also a scriptwriter and a passionate actor, writing plays and short films whenever an idea refuses to stay inside my head.",
    photo: "./assets/about-me-profile.png",
  },

  options: [
    {
      id: "education",
      number: "01",
      title: "Educational Background",
      subtitle: "IIM Sambalpur · Ryan International School · Merit Award",
      items: [
        {
          heading: "IIM Sambalpur",
          meta: "2025 – 2029 · B.S. (Hons) in Management and Public Policy",
          badge: "8.03 CGPA",
          photos: [
            "./assets/education/iim-01-campus.jpg",
            "./assets/education/iim-02-orientation.jpg",
            "./assets/education/iim-03-statecraft.jpg",
            "./assets/education/iim-04-class-act.jpg",
            "./assets/education/iim-05-desk-act.jpg",
            "./assets/education/iim-06-team-wall.jpg",
            "./assets/education/iim-07-faculty.jpg",
          ],
          bullets: [
            "Indian Institute of Management Sambalpur (2025 – 2029) — B.S. (Hons) in Management and Public Policy.",
          ],
        },
        {
          heading: "Class XII · Ryan International School, Greater Noida",
          meta: "Senior Secondary (2025) & Class X (2023 · 92.2%)",
          badge: "96% in Class XII",
          photos: [
            "./assets/education/ryan-06-campus.jpg",
            "./assets/education/ryan-school.jpg",
            "./assets/education/ryan-02-farewell.jpg",
            "./assets/education/ryan-03-exchange.jpg",
            "./assets/education/ryan-04-intl-desk.jpg",
            "./assets/education/ryan-05-stage.jpg",
          ],
          bullets: [
            "Class XII — 96% (Ryan International School, Greater Noida, 2025).",
            "Class X — 92.2% (Ryan International School, Greater Noida, 2023).",
          ],
        },
        {
          heading: "PhysicsWallah City Topper Merit Award",
          meta: "Class XII Academic Honor · 96%",
          badge: "City Topper Award",
          photo: "./assets/education/pw-merit-award.jpg",
          bullets: [
            "Awarded the PhysicsWallah City Topper Merit Award for achieving 96% in Class XII.",
          ],
        },
      ],
    },
    {
      id: "experience",
      number: "02",
      title: "Professional Experience",
      subtitle: "Select an organization to roll the reel",
      hasSubOptions: true,
      items: [
        {
          id: "dabur",
          shortName: "DABUR",
          heading: "Dabur India Limited",
          role: "CSR Intern & Dabur Impact Portal",
          meta: "Jul 2026 – Aug 2026",
          badge: "70+ Students · 3 Sites",
          accent: "#22c55e",
          cover: "./assets/experience/dabur-01.jpg",
          link: {
            label: "Open Dabur Impact Portal ↗",
            url: "https://v0-daburimpact.vercel.app/",
          },
          photos: [
            "./assets/experience/dabur-01.jpg",
            "./assets/experience/dabur-02.jpg",
            "./assets/experience/dabur-03.jpg",
            "./assets/experience/dabur-04.jpg",
          ],
          bullets: [
            "Carried out CSR initiatives during a one-month internship, visiting 3 community sites.",
            "Engaged 70+ students through interactive teaching sessions, created content, and worked on employee engagement.",
            "Project — Dabur Impact Portal: Designed an online microvolunteering portal featuring short, fully remote tasks employees can complete anytime to solve low volunteer engagement.",
          ],
        },
        {
          id: "prepium",
          shortName: "PREPIUM",
          heading: "Prepium (MSME Registered)",
          role: "Head of Marketing",
          meta: "Feb 2026 – May 2026",
          badge: "3,600+ Community",
          accent: "#a855f7",
          cover: "./assets/experience/prepium-01.jpg",
          photos: [
            "./assets/experience/prepium-01.jpg",
            "./assets/experience/prepium-02.jpg",
            "./assets/experience/prepium-03.jpg",
            "./assets/experience/prepium-04.jpg",
            "./assets/experience/prepium-05.jpg",
            "./assets/experience/prepium-06.jpg",
            "./assets/experience/prepium-07.jpg",
          ],
          bullets: [
            "Created long-format YouTube videos and engaging short-format Instagram content and Reels from scratch.",
            "Executed influencer marketing campaigns and connected all growth channels from the ground up, scaling the community from zero to 3,600+ students.",
          ],
        },
        {
          id: "unicef",
          shortName: "UNICEF · BGVS",
          heading: "UNICEF-Supported Live Project, BGVS",
          role: "Public Policy & Field Research",
          meta: "Live Research Project",
          badge: "Menstrual Hygiene",
          accent: "#38bdf8",
          cover: "./assets/experience/bgvs-07.jpg",
          photos: [
            "./assets/experience/bgvs-07.jpg",
            "./assets/experience/bgvs-02.jpg",
            "./assets/experience/bgvs-06.jpg",
            "./assets/experience/bgvs-04.jpg",
            "./assets/experience/bgvs-05.jpg",
            "./assets/experience/bgvs-03.jpg",
            "./assets/experience/bgvs-01.jpg",
          ],
          bullets: [
            "Researched World Menstrual Hygiene Day initiatives and Odisha ground realities (NFHS-4/5 baselines, WASH & rural/tribal access gaps).",
            "Designed R1–R6 policy recommendations—including Mission Shakti convergence, RKSK peer education, and decentralized waste management—and presented findings live to the BGVS team.",
          ],
        },
        {
          id: "sarvam",
          shortName: "SARVAM",
          heading: "Sarvam Foundation",
          role: "Project Coordinator (POC) · Impact Fellowship",
          meta: "1 Jul 2026 – 31 Jul 2026",
          badge: "28 Fellows · Certificate",
          accent: "#f59e0b",
          cover: "./assets/experience/sarvam-cert.jpg",
          photo: "./assets/experience/sarvam-cert.jpg",
          bullets: [
            "Led a team of 28 students across 4 teams for 4 weeks as Project Coordinator (POC) for the IIM Sambalpur student cohort in the Marginalized Girl Child Fellowship.",
            "Recognized for organizational skills, smooth communication, reliability, dedication, work ethic, and future leadership potential.",
          ],
        },
        {
          id: "srijan",
          shortName: "SRIJAN",
          heading: "Srijan Ek Soch NGO",
          role: "Internship Coordinator · Programme Management & Analytics",
          meta: "1 Jul 2026 – 30 Jul 2026",
          badge: "30 Days · Special LOR",
          accent: "#14b8a6",
          cover: "./assets/experience/srijan-lor.jpg",
          photo: "./assets/experience/srijan-lor.jpg",
          bullets: [
            "Managed internship facilitation for 16 students end to end from scratch—from opportunity calling to completion—across 15 topics over 30 continuous days.",
            "Awarded an official Letter of Recommendation (Ref. 121) for outstanding leadership, accountability, and a collaborative mindset.",
          ],
        },
      ],
    },
    {
      id: "filmmaking",
      number: "03",
      title: "Filmmaking & Content",
      subtitle: "iPhone 15 Short Films · Creative Content & Memes · Mood Indigo · Ryan TV",
      filmBanner: {
        badge: "SINGLE-GADGET CINEMA · IPHONE 15",
        headline: "INDIVIDUAL DIRECTIONS — SHOT ON IPHONE 15",
        note: "All four short films below were independently directed by Kabeer Aditya and shot entirely on a single gadget — iPhone 15.",
      },
      shortFilms: [
        {
          title: "A FAILED ENTREPRENEUR",
          thumbnail: "./assets/films/film-01-failed-entrepreneur.jpg",
          url: "https://drive.google.com/file/d/15w7cx3ZowotTWjWjWKnPEMOVylcR2cSN/view?usp=drive_link",
          tag: "Directed by Kabeer · iPhone 15",
        },
        {
          title: "NEXT WHEN ?",
          thumbnail: "./assets/films/film-02-next-when.jpg",
          url: "https://drive.google.com/file/d/1oPcLbCK5L864uYOcxldIbh40hWNBNbyX/view?usp=drive_link",
          tag: "Directed by Kabeer · iPhone 15",
        },
        {
          title: "11:11",
          thumbnail: "./assets/films/film-03-11-11.jpg",
          url: "https://drive.google.com/file/d/1HbRVVEy3TZsejizEaRXY3kJtWKLyeC7p/view?usp=drive_link",
          tag: "Directed by Kabeer · iPhone 15",
        },
        {
          title: "NAAM MEIN KYA RAKHA HAI",
          thumbnail: "./assets/films/film-04-naam-mein.jpg",
          url: "https://drive.google.com/file/d/1kQ_Kwkq-pafpVPaTPTw9HdV-insGjFn9/view?usp=drive_link",
          tag: "Directed by Kabeer · iPhone 15",
        },
      ],
      items: [
        {
          heading: "Creative Content — Instagram Funny Reels & Memes",
          meta: "Short-Form Comedy · Relatable Campus & Pop Culture",
          badge: "Reels & Memes",
          photos: [
            "./assets/films/content-01.jpg",
            "./assets/films/content-02.jpg",
            "./assets/films/content-03.jpg",
            "./assets/films/content-04.jpg",
            "./assets/films/content-05.jpg",
            "./assets/films/content-07.jpg",
          ],
          bullets: [
            "Created high-engagement Instagram funny reels, comedy skits, and viral meme formats tailored for student and campus audiences.",
            "Handled scripting, acting, timing, editing, and visual hooks end to end.",
          ],
        },
        {
          heading: "Finalist, Mood Indigo 2025 — Asia's Largest College Festival",
          meta: "Jul 2025 – Dec 2025",
          badge: "Golden Ticket",
          photos: [
            "./assets/films/mi-01-ticket.jpg",
            "./assets/films/mi-02-green-1.jpg",
            "./assets/films/mi-03-red.jpg",
            "./assets/films/mi-04-green-2.jpg",
            "./assets/films/mi-05-group.jpg",
            "./assets/films/mi-06-green-3.jpg",
          ],
          bullets: [
            "Won the Golden Ticket directly to the finals in Street Play at the Bangalore city eliminations.",
            "Wrote original scripts for short films and Proscenium (theatre) on the same festival circuit.",
          ],
        },
        {
          heading: "Ryan TV Young Directors Programme — Filmmaker",
          meta: "2019 – 2022",
          badge: "3 Consecutive Years",
          photos: [
            "./assets/films/ryantv-01-studio.jpg",
            "./assets/films/ryantv-02-cohort.jpg",
          ],
          bullets: [
            "Part of the programme for 3 consecutive years as a passionate filmmaker.",
            "Directed and learned cinematography; created short films across production and post-production.",
          ],
        },
      ],
    },
    {
      id: "por",
      number: "04",
      title: "Positions of Responsibility",
      subtitle: "IIM Sambalpur · MUN · School Council",
      items: [
        {
          heading: "Senior Coordinator, Career and Skill Development Committee",
          meta: "IIM Sambalpur · Oct 2025 – Present",
          badge: "40+ Placements",
          photo: "./assets/por/career-skill.jpg",
          bullets: [
            "Facilitated internship placements for 40+ students as point of contact with 2 partner organizations.",
          ],
        },
        {
          heading: "Coordinator, Ethos Marketing and PR Team",
          meta: "IIM Sambalpur · Nov 2026 – Present",
          badge: "Annual Fest PR",
          photos: [
            "./assets/por/ethos-01.jpg",
            "./assets/por/ethos-02-jump.jpg",
            "./assets/por/ethos-03.jpg",
          ],
          bullets: [
            "Created content for Ethos, the annual fest of IIM Sambalpur, working with the Marketing and PR team to support the fest's promotion and outreach.",
          ],
        },
        {
          heading: "Under Secretary General – Finance, RISGNMUN",
          meta: "Jul 2024 – Aug 2024",
          badge: "Inaugural MUN",
          photo: "./assets/por/usg-mun.jpg",
          bullets: [
            "Managed the event budget, resource procurement, and logistics for the school's first-ever Model United Nations conference.",
          ],
        },
        {
          heading: "House Captain and Deputy Speaker, School Council",
          meta: "Ryan International School · 2023",
          badge: "1,400 Students",
          photos: [
            "./assets/por/council-01.jpg",
            "./assets/por/council-02.jpg",
          ],
          bullets: [
            "Curated house activities and led the house to victory at the school's first-ever Decathlon inter-house event.",
            "Represented the student voice of 1,400 students as Deputy Speaker.",
          ],
        },
      ],
    },
    {
      id: "additional",
      title: "Additional Information",
      subtitle: "Technical & Domain Skills · Languages",
      isAdditional: true,
      skills: [
        "CapCut",
        "DaVinci Resolve",
        "Adobe Premiere Pro",
        "Canva",
        "Excel",
        "Video Editing",
        "Photography",
        "Cinematography",
        "Public Policy",
        "Content Creation & Management",
        "Creative Writing",
        "Community Outreach",
      ],
      languages: ["Hindi", "English"],
    },
    {
      id: "contact",
      title: "Contact",
      subtitle: "Get in touch · Email · Phone · LinkedIn",
      isContact: true,
    },
  ],
};
