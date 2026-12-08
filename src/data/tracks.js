// The "playlist" for the Play my work section. Each item is scored on six dimensions (0 to 1).
// Edit the numbers to change how the queue ranks things. Dimensions: see src/lib/adaptive.js.
import { links } from "./portfolio";
import { toVector } from "../lib/adaptive";

const t = (id, kind, title, line, detail, weights, href, cta) => ({
  id,
  kind,
  title,
  line,
  detail,
  vec: toVector(weights),
  href,
  cta,
});

export const moods = [
  { id: "backend", label: "Hiring for backend", weights: { backend: 1, dsa: 0.7, ml: 0.2 } },
  { id: "security", label: "Security-curious", weights: { security: 1, backend: 0.3 } },
  { id: "product", label: "Product and UI", weights: { web: 1, product: 0.9 } },
  { id: "ml", label: "ML and AI", weights: { ml: 1, backend: 0.4, dsa: 0.3 } },
];

export const tracks = [
  t(
    "adaptivemusic",
    "project",
    "AdaptiveMusic",
    "Recommender that rewrites its queue while you listen",
    "A Python recommendation engine. It tracks short-term taste per session, applies weighted feedback (like, complete, skips, dislike) and ranks the queue with separate similarity, exploration and diversity scores. The offline evaluation compares it with a non-adaptive baseline on mid-session mood shifts. This section is a small version of it.",
    { backend: 0.8, ml: 0.9, dsa: 0.3, product: 0.5, web: 0.2 },
    links.adaptiveMusic,
    "See it on GitHub"
  ),
  t(
    "resolveai",
    "project",
    "ResolveAI",
    "Support tickets with an AI copilot",
    "A Next.js dashboard for support tickets. Each ticket gets a copilot drawer with a confidence score and step-by-step guidance, and resolving one updates the whole screen at once.",
    { web: 0.95, product: 0.9, ml: 0.4, backend: 0.3 },
    "https://github.com/Yashsingh0607/resolveai",
    "View source"
  ),
  t(
    "encrypter",
    "project",
    "Secure File Encrypter",
    "Java CLI for AES file encryption",
    "Encrypts files with AES-CBC. The key comes from a password through PBKDF2 with 65,536+ iterations, and every file gets its own salt and IV, so decrypting needs only the password.",
    { security: 0.95, backend: 0.5, dsa: 0.2 },
    "https://github.com/Yashsingh0607/SecureFileEncrypter",
    "View source"
  ),
  t(
    "sih",
    "milestone",
    "Smart India Hackathon 2026",
    "Led a team",
    "Team lead at Smart India Hackathon 2026: split the work, set the pace and kept a deadline-driven build moving.",
    { product: 0.7, web: 0.4, backend: 0.4 },
    "#about",
    "Read about me"
  ),
  t(
    "cp",
    "milestone",
    "Competitive programming",
    "1000+ problems, mostly in Java",
    "Codeforces 1236, CodeChef 1421 and a LeetCode contest rating of 1583. The habit that keeps my problem solving sharp.",
    { dsa: 1, backend: 0.4 },
    "#coding",
    "See my profiles"
  ),
  t(
    "nptel-dsa",
    "certificate",
    "DSA using Java",
    "NPTEL, IIT Kharagpur",
    "Data Structures and Algorithms using Java, July to October 2025.",
    { dsa: 0.95, backend: 0.3 },
    "#certificates",
    "See certificates"
  ),
  t(
    "nptel-java",
    "certificate",
    "Programming in Java",
    "NPTEL, IIT Kharagpur. Elite",
    "Programming in Java, January to April 2025, with an Elite certificate.",
    { backend: 0.6, dsa: 0.4 },
    "#certificates",
    "See certificates"
  ),
  t(
    "nptel-crypto",
    "certificate",
    "Cryptography and Network Security",
    "NPTEL, IIT Kharagpur. Elite",
    "Cryptography and Network Security, January to April 2026, with an Elite certificate. It is where the encrypter came from.",
    { security: 0.9, backend: 0.2 },
    "#certificates",
    "See certificates"
  ),
  t(
    "nptel-ml",
    "certificate",
    "Introduction to Machine Learning",
    "NPTEL, IIT Madras",
    "Introduction to Machine Learning, July to October 2026. The theory behind what AdaptiveMusic does in code.",
    { ml: 0.95, dsa: 0.2 },
    "#certificates",
    "See certificates"
  ),
];
