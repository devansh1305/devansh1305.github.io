import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const SSR_DIR = path.join(ROOT, ".ssr-temp");
const STATIC_DIR = path.join(ROOT, "static");
const SITE_URL = "https://devansh1305.github.io";

function buildLlmsTxt(data) {
  const { profile, workExperience, education, certifications, socialLinks } =
    data;
  const currentRole = workExperience[0];
  const github = socialLinks.find(s => s.title === "GitHub")?.link;
  const linkedin = socialLinks.find(s => s.title === "LinkedIn")?.link;

  return `# ${profile.name}

> ${profile.role} at ${currentRole.company}, M.S. in Computer Science from ${education[0].school}, B.S. in Computer Science from ${education[1].school}, and ${certifications[0].title}.

## Quick Facts

- **Full Name:** ${profile.name} (${profile.nickname})
- **Current Role:** ${currentRole.role} at ${currentRole.company} (${currentRole.location})
- **Education:** ${education[0].degree}, ${education[0].school} (${education[0].period}); ${education[1].degree}, ${education[1].school} (${education[1].period})
- **Certification:** ${certifications[0].title} (${certifications[0].issuer})
- **Contact:** ${profile.email}

## Machine-Readable Artifacts

- [Full Resume in Markdown](${SITE_URL}/llms-full.txt): Complete biography, work experience, education, skills, languages, and community work.
- [JSON Resume](${SITE_URL}/resume.json): Structured resume following the open JSON Resume schema.
- [oEmbed Metadata](${SITE_URL}/oembed.json): Embed and preview metadata for chat apps and external websites.
- [Sitemap](${SITE_URL}/sitemap.xml): XML sitemap for search engines and crawlers.

## Profiles

- [Website](${SITE_URL}/)
- [GitHub](${github})
- [LinkedIn](${linkedin})
`;
}

function buildLlmsFullTxt(data) {
  const {
    profile,
    aboutMeParagraphs,
    workExperience,
    education,
    certifications,
    skills,
    spokenLanguages,
    philanthropy,
    socialLinks,
  } = data;

  const lines = [
    `# ${profile.name} (${profile.nickname}) | ${profile.role}`,
    "",
    `> Canonical URL: ${SITE_URL}/`,
    `> Email: ${profile.email}`,
    ...socialLinks
      .filter(s => s.title !== "Email")
      .map(s => `> ${s.title}: ${s.link}`),
    "",
    "## About",
    "",
    ...aboutMeParagraphs.flatMap(p => [p, ""]),
    "## Work Experience",
    "",
    ...workExperience.flatMap(job => [
      `### ${job.company}`,
      `- **Role:** ${job.role}`,
      `- **Period:** ${job.period}`,
      `- **Location:** ${job.location}`,
      `- **Technologies & Focus:** ${job.specialization}`,
      "",
    ]),
    "## Education",
    "",
    ...education.flatMap(ed => [
      `### ${ed.school}`,
      `- **Degree:** ${ed.degree}`,
      `- **Period:** ${ed.period}`,
      `- **Location:** ${ed.location}`,
      "",
    ]),
    "## Certifications",
    "",
    ...certifications.map(cert => `- **${cert.title}** (${cert.issuer})`),
    "",
    "## Technical Skills",
    "",
    ...skills.map(skill => `- **${skill.name}:** ${skill.tech}`),
    "",
    "## Languages",
    "",
    ...spokenLanguages.map(lang =>
      lang.translation
        ? `- **${lang.language}:** ${lang.translation}`
        : `- **${lang.language}:** ${lang.text}`,
    ),
    "",
    "## Philanthropy & Community",
    "",
    ...philanthropy.map(item => `- **${item.title}:** ${item.description}`),
    "",
  ];

  return lines.join("\n");
}

function buildResumeJson(data) {
  const {
    profile,
    aboutMeParagraphs,
    workExperience,
    education,
    certifications,
    skills,
    spokenLanguages,
    philanthropy,
    socialLinks,
  } = data;

  return {
    $schema:
      "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
    basics: {
      name: profile.name,
      label: `${profile.role} at ${workExperience[0].company}`,
      image: `${SITE_URL}/og-image.png`,
      email: profile.email,
      url: `${SITE_URL}/`,
      summary: aboutMeParagraphs.slice(1, 4).join(" "),
      location: {
        city: "Indianapolis",
        region: "Indiana",
        countryCode: "US",
      },
      profiles: socialLinks
        .filter(s => s.title !== "Email")
        .map(s => ({
          network: s.title,
          username: s.link.split("/").filter(Boolean).pop(),
          url: s.link,
        })),
    },
    work: workExperience.map(job => ({
      name: job.company,
      position: job.role,
      location: job.location,
      period: job.period,
      summary: job.specialization,
      keywords: job.specialization.split(",").map(s => s.trim()),
    })),
    education: education.map(ed => ({
      institution: ed.school,
      studyType: ed.degree,
      location: ed.location,
      period: ed.period,
    })),
    certificates: certifications.map(cert => ({
      name: cert.title,
      issuer: cert.issuer,
    })),
    skills: skills.map(skill => ({
      name: skill.name,
      keywords: skill.tech.split(",").map(s => s.trim()),
    })),
    languages: spokenLanguages.map(lang => ({
      language: lang.language,
      fluency: lang.language === "Gujarati" ? "Native speaker" : "Fluent",
    })),
    volunteer: philanthropy.map(item => ({
      organization: item.title,
      summary: item.description,
    })),
  };
}

function buildSitemapXml() {
  const lastmod = new Date().toISOString().split("T")[0];
  const urls = [
    { loc: `${SITE_URL}/`, priority: "1.0", changefreq: "monthly" },
    { loc: `${SITE_URL}/llms.txt`, priority: "0.8", changefreq: "monthly" },
    {
      loc: `${SITE_URL}/llms-full.txt`,
      priority: "0.8",
      changefreq: "monthly",
    },
    { loc: `${SITE_URL}/resume.json`, priority: "0.8", changefreq: "monthly" },
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    u => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
}

async function main() {
  fs.rmSync(SSR_DIR, { recursive: true, force: true });

  try {
    console.log("1/3 Building SSR bundle for static pre-rendering...");
    execSync("npx vite build --ssr src/entry-server.jsx --outDir .ssr-temp", {
      stdio: "inherit",
    });

    console.log(
      "2/3 Pre-rendering HTML and generating llms.txt, resume.json, sitemap.xml...",
    );
    const entryUrl = pathToFileURL(path.join(SSR_DIR, "entry-server.js")).href;
    const { render, profileData } = await import(entryUrl);

    const appHtml = render();
    fs.writeFileSync(path.join(SSR_DIR, "app.html"), appHtml, "utf8");

    fs.writeFileSync(
      path.join(STATIC_DIR, "llms.txt"),
      buildLlmsTxt(profileData),
      "utf8",
    );
    fs.writeFileSync(
      path.join(STATIC_DIR, "llms-full.txt"),
      buildLlmsFullTxt(profileData),
      "utf8",
    );
    fs.writeFileSync(
      path.join(STATIC_DIR, "resume.json"),
      `${JSON.stringify(buildResumeJson(profileData), null, 2)}\n`,
      "utf8",
    );
    fs.writeFileSync(
      path.join(STATIC_DIR, "sitemap.xml"),
      buildSitemapXml(),
      "utf8",
    );

    console.log("3/3 Building production client bundle + PWA...");
    execSync("npx vite build", { stdio: "inherit" });
  } finally {
    fs.rmSync(SSR_DIR, { recursive: true, force: true });
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
