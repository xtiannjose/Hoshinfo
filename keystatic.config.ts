import { collection, config, fields, singleton } from "@keystatic/core";

/**
 * The site editor at /keystatic. Content is JSON under content/, read by src/content/index.ts.
 * Locally (npm run dev) edits are written to the files here; on the live site they are commits to
 * GitHub, which Vercel then deploys. NEXT_PUBLIC_KEYSTATIC_STORAGE=github tries GitHub mode locally,
 * which is how the GitHub App is first set up.
 */
const github = process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === "github";

// Screenshots are stored in public/shots/<entry>/ and referenced as /shots/<entry>/<file>.
const shotFiles = { directory: "public/shots", publicPath: "/shots/" };
const required = { validation: { isRequired: true } } as const;
// Text the site shows needs words: Keystatic's required check alone lets a single space through (T-21).
const words = { regex: /\S/, message: "Must not be blank" };
const requiredText = { validation: { isRequired: true, pattern: words } };
// The 404 proxy (src/proxy.ts) knows only these addresses; Keystatic's own check allows capitals and spaces.
const address = { regex: /^[a-z0-9-]+$/, message: "Lowercase letters, digits and hyphens only" };

const text = (label: string, description?: string) => fields.text({ label, description, ...requiredText });
const paragraph = (label: string, description?: string) => fields.text({ label, description, multiline: true, ...requiredText });
/**
 * A link that must start with https://. Keystatic's url field only checks that a link is safe and takes no pattern
 * (validateUrl in @keystatic/core), so "example.org" became a link to the site's own 404 page (T-21).
 */
// An https:// address with a host: "https:///x" would also break `new URL()` in the site's metadata.
const httpsUrl = /https:\/\/[^\s/?#]+\S*/;
const link = (label: string, description?: string, isRequired = true) =>
  fields.text({ label, description, validation: { isRequired, pattern: { regex: new RegExp(`^(${httpsUrl.source})?$`), message: "Starts with https://" } } });
const tintOptions = [
  { label: "Slate", value: "slate" },
  { label: "Mint (teal by night)", value: "mint" },
  { label: "Kopi (sand by day, navy by night)", value: "kopi" },
  { label: "Leaf", value: "leaf" },
  { label: "Sky", value: "sky" },
];
/** A cover's backdrop, one of the five --tint-<name> in src/app/globals.css (TINTS in src/content/index.ts). */
const tint = (description: string) => fields.select({ label: "Cover colour", description, options: tintOptions, defaultValue: "slate" });
const stack = fields.array(fields.text({ label: "Tool", ...requiredText }), {
  label: "Stack",
  description: "Tools as they should read, e.g. \"Next.js 16\". The first three show as labels beside the name, so put the main ones first. The Toolbox lists a project under a tool when a stack entry is the tool's name, with or without a version.",
  itemLabel: (props) => props.value,
});

const phoneImage = fields.image({
  label: "Same page on a phone",
  description: "Optional. Shown in the corner of the screenshot; on a cover below 640 px wide it replaces the desktop screen. Not shown for a Phone screenshot in More screenshots.",
  ...shotFiles,
});
const screenFields = {
  image: fields.image({ label: "Screenshot", description: "Desktop screens at 2880 × 1800 (16:10).", ...shotFiles, ...required }),
  alt: text("Alt text", "What the screenshot shows, for people who cannot see it."),
  caption: text("Caption"),
};
/** A desktop screenshot, optionally with the same page on a phone. */
const screen = (label: string) => fields.object({ ...screenFields, phone: phoneImage }, { label });

export default config({
  storage: github ? { kind: "github", repo: { owner: "xtiannjose", name: "Hoshinfo" } } : { kind: "local" },
  ui: {
    brand: { name: "Hoshinfo" },
    navigation: { Projects: ["projects", "work"], About: ["site", "experience", "toolbox"] },
  },
  collections: {
    projects: collection({
      label: "Personal projects",
      path: "content/projects/*",
      format: { data: "json" },
      slugField: "name",
      columns: ["order"],
      schema: {
        name: fields.slug({
          name: { label: "Name", ...requiredText },
          slug: { label: "Address", description: "The case study's link: /projects/<address>.", validation: { pattern: address } },
        }),
        order: fields.integer({ label: "Order", description: "Lower numbers show first on the home page and in lists.", defaultValue: 100, ...required }),
        // At most 160 characters: a longer line pushed the footer off the link-preview card (T-21).
        tagline: fields.text({
          label: "Tagline",
          description: "One line: under the project's cover on the home page, under its name on the case study, under its name on the 404 page, and as the case study's search description and link-preview line.",
          validation: { isRequired: true, pattern: words, length: { max: 160 } },
        }),
        summary: paragraph("Summary", "The general idea, shown on the case study."),
        // The proof first, under the tagline (docs/specs/portfolio-ideas.md, idea 1).
        facts: fields.array(fields.object({ value: text("Number", "As it should read, e.g. 1,182."), label: text("What it counts", "e.g. PHPUnit tests.") }), {
          label: "Facts",
          description: "Optional. A few numbers under the tagline on the case study. Each must appear in the project's sheet in docs/facts/, or the browser tests fail.",
          itemLabel: (props) => `${props.fields.value.value} ${props.fields.label.value}`,
        }),
        // Optional: each shows as its own section on the case study only once it has text (F-8).
        role: fields.text({ label: "My role", description: "Optional. What you did on it, and with whom.", multiline: true }),
        problem: fields.text({ label: "The problem", description: "Optional. What it set out to fix, and for whom.", multiline: true }),
        outcome: fields.text({ label: "Outcome and what I learned", description: "Optional. What it changed, and what you learned.", multiline: true }),
        live: link("Live site", "Optional.", false),
        code: link("Code", "The GitHub repository."),
        stack,
        tint: tint("The backdrop behind its screenshots: on the home page, and on the case study's cover, Screens and the Next project card. Pick the one nearest the product's own colours."),
        cover: screen("Cover screenshot"),
        phone: fields.object(
          { image: fields.image({ label: "Screenshot", description: "Phone screens 780 or 824 px wide (390 or 412 at 2x).", ...shotFiles, ...required }), alt: screenFields.alt, caption: screenFields.caption },
          { label: "Main phone screenshot" },
        ),
        gallery: fields.array(
          fields.object({
            kind: fields.select({
              label: "Kind",
              options: [
                { label: "Desktop", value: "desktop" },
                { label: "Phone", value: "phone" },
              ],
              defaultValue: "desktop",
            }),
            ...screenFields,
            phone: phoneImage,
          }),
          { label: "More screenshots", description: "On the case study: desktop ones under \"Screens\", phone ones under \"On a phone\".", itemLabel: (props) => props.fields.caption.value },
        ),
        features: fields.array(fields.text({ label: "Feature", multiline: true, ...requiredText }), {
          label: "What it does",
          description: "Shown on the case study.",
          itemLabel: (props) => props.value,
        }),
        build: fields.array(
          fields.object({
            title: text("Title"),
            body: paragraph("Text"),
            // Shown as a "Decision record" link; check:content refuses one outside the project's repository or not at a
            // commit (docs/specs/last-portfolio-ideas.md, idea 8).
            record: link(
              "Decision record",
              "Optional. The record of this choice in the project's repository, at a fixed commit: open the file on GitHub, press y, and copy the address.",
              false,
            ),
          }),
          {
            label: "Decisions",
            description: "Shown on the case study.",
            itemLabel: (props) => props.fields.title.value,
          },
        ),
        architecture: fields.array(
          fields.object({
            label: text("Tier", "Plain words, e.g. People who use it, The website, What the website relies on."),
            highlight: fields.checkbox({ label: "Highlight", description: "Give this tier the gold rule above it, usually the app itself." }),
            nodes: fields.array(
              fields.object({
                name: text("Name", "What it is, in plain words, e.g. Database."),
                detail: fields.text({
                  label: "What it does",
                  description: "Optional. One or two short lines anyone can follow, without jargon.",
                  multiline: true,
                }),
                tech: fields.text({ label: "Technical name", description: "Optional. Shown small, for technical readers, e.g. PostgreSQL." }),
              }),
              { label: "Boxes", itemLabel: (props) => props.fields.name.value },
            ),
          }),
          {
            label: "How it fits together",
            description: "Optional diagram on the case study: numbered tiers from top to bottom, each a row with its label on the left. Leave empty for none.",
            itemLabel: (props) => props.fields.label.value,
          },
        ),
      },
    }),
    work: collection({
      label: "Company work",
      path: "content/work/*",
      format: { data: "json" },
      slugField: "name",
      columns: ["order"],
      schema: {
        name: fields.slug({
          name: { label: "Name", ...requiredText },
          slug: { label: "Address", description: "Its anchor on the home page: /#<address>. Experience entries can link to it.", validation: { pattern: address } },
        }),
        order: fields.integer({ label: "Order", description: "Lower numbers show first.", defaultValue: 100, ...required }),
        company: text("Company", "Who it was built for. Its label on the home page, and the group's name: \"At <company>\"."),
        summary: paragraph("Summary"),
        live: link("Live site", "Optional. The code stays private; only the site is linked.", false),
        stack,
        tint: tint("The backdrop behind its screenshots on the home page: the one nearest the product's own colours."),
        shots: fields.array(
          fields.object(
            { ...screenFields, caption: text("Caption", "Not shown on the site: it names the screenshot in this list."), phone: phoneImage },
            { label: "Screenshot" },
          ),
          {
            label: "Screenshots",
            description: "Only the first is shown, as the cover on the home page. Leave empty when the screens cannot be shown.",
            itemLabel: (props) => props.fields.caption.value,
          },
        ),
      },
    }),
  },
  singletons: {
    site: singleton({
      label: "Site details",
      path: "content/site",
      format: { data: "json" },
      schema: {
        brand: text("Brand", "The name in the header, and the end of every page's title (\"Hoshikopi | Christian Jose\"), e.g. Christian Jose. Also the site's name for search engines."),
        name: text("Your name", "The start of the home page's title, the link-preview cards, the footer, and the person search engines are told the site belongs to."),
        role: text("Role", "Sentence case, e.g. Software developer. Opens the hero, before your location; also the home page's title, with a plain first word in lower case (\"software developer\"), on the link-preview cards, and your job title for search engines."),
        location: text("Location", "Where you work, e.g. Manila, Philippines. Shown in the header above Manila's time, after your role in the hero (\"Software developer in Manila, Philippines\"), in the footer, on the home page's link-preview card, and to search engines. The clock always shows Manila's time, whatever this says."),
        headline: text("Headline", "The home page's opening line, set thin, e.g. From first sketch."),
        headlineEmphasis: text("Headline ending", "Set heavy and wide after the headline, e.g. to production."),
        // Both lines count the projects, so they need an edit when a project is added or removed (audit SYNC-9).
        description: paragraph("Search description", "The summary search engines and link previews show. It counts the case studies: update it when one is added or removed."),
        projectsIntro: paragraph("Selected work line", "The line under the Selected work label on the home page, and the line on the home page's link-preview card. It counts the projects: update it when one is added or removed."),
        email: fields.text({
          label: "Contact email",
          description: "The footer's email link, the only one on the site.",
          validation: { isRequired: true, pattern: { regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "An email address" } },
        }),
        github: link("GitHub profile", "Linked in the header and footer, and given to search engines as your profile."),
        linkedin: link("LinkedIn profile", "Linked in the header and footer, and given to search engines as your profile."),
        url: link("Site address", "The live site's own address: every page's link for search engines and link previews starts with it."),
      },
    }),
    experience: singleton({
      label: "Experience",
      path: "content/experience",
      format: { data: "json" },
      schema: {
        roles: fields.array(
          fields.object({
            period: text("Period", "Shown in the date column, e.g. \"Nov 2025 - Now\"."),
            title: text("Job title"),
            org: text("Company"),
            href: fields.text({
              label: "Link",
              description: "Optional. A home page section such as #ione-website, or an outside link starting with https://.",
              validation: {
                pattern: { regex: new RegExp(`^(#[a-z0-9-]+|${httpsUrl.source})?$`), message: "A section such as #ione-website, or a link starting with https://" },
              },
            }),
            summary: paragraph("Summary"),
            highlights: fields.array(fields.text({ label: "Highlight", multiline: true, ...requiredText }), { label: "Highlights", itemLabel: (props) => props.value }),
          }),
          { label: "Roles", description: "Newest first. Drag to reorder. Keep phone, address, email and references off the site.", itemLabel: (props) => `${props.fields.title.value}, ${props.fields.org.value}` },
        ),
      },
    }),
    toolbox: singleton({
      label: "Toolbox",
      path: "content/toolbox",
      format: { data: "json" },
      schema: {
        groups: fields.array(
          fields.object({
            name: text("Group name"),
            tools: fields.array(
              fields.object({
                name: text("Tool name", "Match how projects write it in their stack, without the version."),
              }),
              { label: "Tools", itemLabel: (props) => props.fields.name.value },
            ),
          }),
          { label: "Groups", itemLabel: (props) => props.fields.name.value },
        ),
      },
    }),
  },
});
