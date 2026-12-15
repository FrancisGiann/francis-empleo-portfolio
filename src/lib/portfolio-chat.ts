import { getProject, nowItems, profile, projects, skillGroups } from "@/data/projects";

export const MAX_CHAT_MESSAGE_LENGTH = 1000;
export const MAX_CHAT_REQUEST_BYTES = 18 * 1024;
const MAX_CHAT_HISTORY_MESSAGES = 12;

export type ChatPrompt = { label: string; question: string };
export type ChatLink = { label: string; projectId?: string; href?: string };
export type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  links: ChatLink[];
  prompts: ChatPrompt[];
  retryable: boolean;
};

export type ChatRequestMessage = { role: "assistant" | "user"; content: string };

export function createBoundedChatRequest(
  messages: readonly Pick<ChatMessage, "role" | "text">[],
  projectId?: string,
) {
  const context: ChatRequestMessage[] = messages
    .slice(-MAX_CHAT_HISTORY_MESSAGES)
    .map(({ role, text }) => ({ role, content: text }));
  while (context[0]?.role === "assistant") context.shift();

  const body = () => ({
    messages: [...context],
    ...(projectId ? { projectId } : {}),
  });
  const encoder = new TextEncoder();
  let serialized = JSON.stringify(body());

  while (encoder.encode(serialized).byteLength > MAX_CHAT_REQUEST_BYTES && context.length > 1) {
    if (context[0]?.role === "user" && context[1]?.role === "assistant") {
      context.splice(0, 2);
    } else {
      context.shift();
    }
    serialized = JSON.stringify(body());
  }

  return serialized;
}

export type ChatValidation =
  { ok: true; value: string } | { ok: false; reason: "empty" | "too-long" };

export function validateChatInput(input: unknown): ChatValidation {
  const value = typeof input === "string" ? input.trim() : "";
  if (!value) return { ok: false, reason: "empty" };
  if (value.length > MAX_CHAT_MESSAGE_LENGTH) return { ok: false, reason: "too-long" };
  return { ok: true, value };
}

const generalPrompts: ChatPrompt[] = [
  { label: "About Francis", question: "Can you tell me about yourself?" },
  { label: "Projects", question: "What projects have you worked on?" },
  { label: "Skills", question: "What skills do you have?" },
  { label: "Android apps", question: "What Android apps have you built?" },
];

const projectPrompts: ChatPrompt[] = [
  { label: "What's the stack?", question: "What stack did you use?" },
  { label: "Key features", question: "What features does it have?" },
  { label: "What was challenging?", question: "What was the hardest part?" },
];

export const welcomeMessage: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Hey! I'm Francis's portfolio assistant. Ask me about my projects, tech stack, Android apps, or what I'm building right now.",
  links: [],
  prompts: generalPrompts,
  retryable: false,
};

function normalize(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function hasAny(question: string, terms: string[]) {
  const paddedQuestion = ` ${question} `;
  return terms.some((term) => paddedQuestion.includes(` ${term} `));
}

function findMentionedSkill(question: string) {
  for (const group of skillGroups) {
    for (const skill of group.skills) {
      const normalizedSkill = normalize(skill);
      if (!normalizedSkill) continue;
      if (hasAny(question, [normalizedSkill])) {
        return { skill, group: group.label };
      }
    }
  }
  if (hasAny(question, ["node", "nodejs"])) return { skill: "Node.js", group: "Frameworks" };
  if (hasAny(question, ["tailwind"])) return { skill: "Tailwind CSS", group: "Frameworks" };
  if (hasAny(question, ["postgres"])) return { skill: "PostgreSQL", group: "Data & tools" };
  if (hasAny(question, ["gemini"])) return { skill: "Gemini API", group: "AI & developer tools" };
  if (hasAny(question, ["ts"])) return { skill: "TypeScript", group: "Languages" };
  if (hasAny(question, ["js"])) return { skill: "JavaScript", group: "Languages" };
  return undefined;
}

export function resolveChatProjectId(question: string, currentProjectId?: string) {
  const normalized = normalize(question);
  const mentionedProject = findMentionedProject(normalized);
  if (mentionedProject) return mentionedProject.id;
  return currentProjectId && getProject(currentProjectId) ? currentProjectId : undefined;
}

export function resolveChatProjectIdFromHistory(
  messages: readonly Pick<ChatRequestMessage, "role" | "content">[],
  currentProjectId?: string,
) {
  const latestUserMessage = [...messages].reverse().find((message) => message.role === "user");
  const latestMention = latestUserMessage
    ? findMentionedProject(normalize(latestUserMessage.content))
    : undefined;
  if (latestMention) return latestMention.id;
  if (currentProjectId && getProject(currentProjectId)) return currentProjectId;

  for (const message of [...messages].reverse()) {
    if (message.role !== "user") continue;
    const mentioned = findMentionedProject(normalize(message.content));
    if (mentioned) return mentioned.id;
  }
  return undefined;
}

const projectAliases: Array<{ id: string; terms: string[] }> = [
  { id: "sevilla360", terms: ["sevilla360", "sevilla 360", "sevilla", "m i sevilla", "resort"] },
  { id: "healthmate", terms: ["healthmate", "health mate", "clinic"] },
  {
    id: "arktiesiis",
    terms: ["arktiesiis", "ark tiesiis", "arktiesis", "arklucena", "school information"],
  },
  {
    id: "ponpon",
    terms: ["ponpon", "pon pon", "ledger", "expense tracker", "budget tracker", "wallet"],
  },
  { id: "ready-yet", terms: ["ready yet", "readyyet", "packing list", "checklist"] },
  { id: "arkhive", terms: ["arkhive", "ark hive", "manga", "webtoon", "epub"] },
  {
    id: "defense-studio",
    terms: ["defense studio", "panelready", "panel ready", "thesis", "rehearsal"],
  },
  { id: "rko", terms: ["rko", "paper trading", "crypto"] },
];

function findMentionedProject(question: string) {
  const catalogMatch = projects.find(
    ({ id, title }) =>
      hasAny(question, [normalize(id)]) ||
      (id !== "flow-typing-workspace" && hasAny(question, [normalize(title)])),
  );
  if (catalogMatch) return catalogMatch;

  for (const alias of projectAliases) {
    if (hasAny(question, alias.terms)) {
      return getProject(alias.id);
    }
  }

  if (
    question === "flow" ||
    hasAny(question, ["typing", "typing practice", "ghost racer", "flow project", "flow app"]) ||
    (hasAny(question, ["flow"]) &&
      hasAny(question, [
        "what",
        "about",
        "project",
        "stack",
        "tech",
        "hardest",
        "challenging",
        "built",
        "made",
        "tell",
        "explain",
        "describe",
        "how",
        "repo",
        "github",
        "demo",
        "link",
        "feature",
        "features",
        "status",
        "live",
        "work",
      ]))
  ) {
    return getProject("flow-typing-workspace");
  }
  return undefined;
}

function projectLinks(project: NonNullable<ReturnType<typeof getProject>>): ChatLink[] {
  const links: ChatLink[] = [
    { label: `Read the ${project.title} case study`, projectId: project.id },
  ];
  if (project.external?.demo) {
    links.push({ label: "Live site", href: project.external.demo });
  }
  if (project.external?.repo) {
    links.push({ label: "GitHub repo", href: project.external.repo });
  }
  return links;
}

function contactLinks(): ChatLink[] {
  return [{ label: `Email ${profile.name.split(" ")[0]}`, href: `mailto:${profile.email}` }];
}

function projectReply(
  project: NonNullable<ReturnType<typeof getProject>>,
  intent: "overview" | "stack" | "challenge" | "outcome" | "contribution" | "features" | "links",
): ChatMessage {
  let answer: string;
  if (intent === "stack") {
    answer = `For ${project.title}, I used ${project.tech.join(", ")}.`;
  } else if (intent === "challenge") {
    const challenges = project.challenges?.slice(0, 2) ?? [];
    answer = challenges.length
      ? `A few tricky parts in ${project.title}: ${challenges.join(" ")}`
      : `I don't have challenge details for ${project.title} in this portfolio yet.`;
  } else if (intent === "outcome") {
    const outcomes = project.outcomes?.slice(0, 2) ?? [];
    answer = outcomes.length
      ? `From the ${project.title} notes: ${outcomes.join(" ")}`
      : `I don't have outcome details for ${project.title} in this portfolio yet.`;
  } else if (intent === "contribution") {
    answer = `On ${project.title}, I focused on ${project.contribution.charAt(0).toLowerCase()}${project.contribution.slice(1)}`;
  } else if (intent === "features") {
    const features = project.features.map((feature) => `- ${feature}`).join("\n");
    answer = `${project.title} (${project.category ?? "project"}):\n${features}`;
  } else if (intent === "links") {
    const parts: string[] = [];
    if (project.external?.demo) parts.push(`live at ${project.external.demo}`);
    if (project.external?.repo) parts.push(`source code on GitHub`);
    const summary = parts.length
      ? `${project.title} has ${parts.join(" and ")}—you can open them right below.`
      : `${project.title} doesn't have a public URL or repo linked here yet, though you can view the case study below.`;
    answer = summary;
  } else {
    answer = `${project.title}: ${project.description}`;
  }

  const statusNote = project.status === "wip" ? " It's currently a work in progress." : "";
  return {
    id: "",
    role: "assistant",
    text: `${answer}${statusNote}\n\n(Case-study details are still drafts, so treat them as qualitative notes rather than verified metrics.)`,
    links: projectLinks(project),
    prompts: projectPrompts,
    retryable: false,
  };
}

export function answerPortfolioQuestion(question: string, currentProjectId?: string): ChatMessage {
  const normalized = normalize(question);
  const mentionedProject = findMentionedProject(normalized);
  const currentProjectIdSafe =
    currentProjectId && getProject(currentProjectId) ? currentProjectId : undefined;
  const currentProject = currentProjectIdSafe ? getProject(currentProjectIdSafe) : undefined;
  const project = mentionedProject ?? currentProject;
  const nowTopicTerms = ["ai automation", "automation", "youtube shorts", "youtube", "shorts"];
  const asksNowTopic = hasAny(normalized, nowTopicTerms);

  if (
    /^(hi|hello|hey|yo|howdy|sup|whats up|good morning|good afternoon|good evening)( there| francis)?$/.test(
      normalized,
    )
  ) {
    return {
      ...welcomeMessage,
      id: "",
      text: currentProject
        ? `Hey! You're checking out ${currentProject.title} right now—want to hear about its stack, features, or my other projects?`
        : "Hey! Ask me anything about my projects, tech stack, Android apps, or background.",
      prompts: currentProject ? projectPrompts : generalPrompts,
    };
  }

  if (
    /^(thanks|thank you|thx|ty|cool|nice|awesome|great|got it|ok|okay|alright|sounds good)( francis)?$/.test(
      normalized,
    )
  ) {
    return {
      id: "",
      role: "assistant",
      text: "Anytime! Let me know if you want to explore another project, check out my tech stack, or grab my résumé.",
      links: [],
      prompts: currentProject ? projectPrompts : generalPrompts,
      retryable: false,
    };
  }

  if (
    hasAny(normalized, [
      "help",
      "what can you do",
      "what can i ask",
      "what do you know",
      "how can you help",
    ])
  ) {
    return {
      id: "",
      role: "assistant",
      text: "You can ask me about Francis's background, his web and Android projects (like Sevilla360, HealthMate, ARKTIESIIS, PonPon, or Arkhive), the tech stack he uses, what he's working on now, or how to reach him.",
      links: [{ label: "Browse projects", href: "/#projects" }],
      prompts: generalPrompts,
      retryable: false,
    };
  }

  if (
    hasAny(normalized, [
      "approach",
      "process",
      "workflow",
      "philosophy",
      "how do you work",
      "how do you build",
      "how do you design",
    ]) &&
    !mentionedProject &&
    !asksNowTopic
  ) {
    return {
      id: "",
      role: "assistant",
      text: profile.longBio,
      links: [{ label: "Read about me", href: "/#about" }],
      prompts: generalPrompts,
      retryable: false,
    };
  }

  if (
    hasAny(normalized, [
      "who are you",
      "tell me about yourself",
      "about you",
      "about francis",
      "who is francis",
      "your name",
      "what do you do",
      "introduce yourself",
      "background",
      "bio",
      "education",
      "school",
      "college",
      "student",
      "graduating",
      "experience",
    ]) &&
    !mentionedProject
  ) {
    return {
      id: "",
      role: "assistant",
      text: `I'm ${profile.name}—a ${profile.role} and graduating IT student. I build across the stack (UI, APIs, and databases) and also work on offline-first Android apps, focusing on software that fits smoothly into real-world workflows.`,
      links: [
        { label: "About me", href: "/#about" },
        { label: "Download résumé", href: profile.resumeHref },
      ],
      prompts: generalPrompts,
      retryable: false,
    };
  }

  if (hasAny(normalized, ["resume", "cv", "curriculum vitae"])) {
    return {
      ...welcomeMessage,
      id: "",
      text: "Here's Francis's résumé as a PDF—you can open or download it directly below.",
      links: [{ label: "Download résumé", href: profile.resumeHref }],
    };
  }

  if (
    !mentionedProject &&
    hasAny(normalized, [
      "email",
      "contact",
      "get in touch",
      "reach you",
      "reach out",
      "reach francis",
      "linkedin",
      "github",
      "social",
      "socials",
      "where can i find you",
      "message you",
    ])
  ) {
    return {
      id: "",
      role: "assistant",
      text: `You can email me at ${profile.email}, or check out my GitHub and LinkedIn below. (Just note this chat can't send messages to Francis directly.)`,
      links: [
        ...contactLinks(),
        { label: "GitHub", href: profile.github },
        { label: "LinkedIn", href: profile.linkedin },
      ],
      prompts: generalPrompts,
      retryable: false,
    };
  }

  if (
    !mentionedProject &&
    hasAny(normalized, [
      "salary",
      "rate",
      "rates",
      "availability",
      "available",
      "work preference",
      "remote",
      "hire",
      "hiring",
      "freelance",
      "internship",
      "job",
      "open to work",
      "looking for",
      "start date",
      "compensation",
    ])
  ) {
    return {
      id: "",
      role: "assistant",
      text: `I'm open to new opportunities, though the portfolio doesn't include rates, salary, or a specific start date. Email me at ${profile.email} to chat through the details.`,
      links: contactLinks(),
      prompts: generalPrompts,
      retryable: false,
    };
  }

  const asksAboutAndroid = hasAny(normalized, ["android", "mobile", "apps", "app"]);
  const asksAboutWeb = hasAny(normalized, [
    "web",
    "website",
    "websites",
    "live site",
    "live sites",
  ]);
  const asksAboutAi = hasAny(normalized, ["ai", "llm", "openrouter"]);

  if (!mentionedProject && !currentProject && asksAboutAndroid) {
    const androidApps = projects.filter((item) => /android/i.test(item.category ?? ""));
    return {
      id: "",
      role: "assistant",
      text: `On Android, I've built ${androidApps.map((item) => `${item.title} (${item.cardSummary.replace(/\.$/, "")})`).join("; ")}—using Flutter, Dart, Kotlin, and Jetpack Compose.`,
      links: androidApps.map((item) => ({ label: item.title, projectId: item.id })),
      prompts: generalPrompts,
      retryable: false,
    };
  }

  if (!mentionedProject && !currentProject && asksAboutWeb) {
    const webProjects = projects.filter((item) => !/android/i.test(item.category ?? ""));
    return {
      id: "",
      role: "assistant",
      text: `On the web side, I've built ${webProjects.map((item) => item.title).join(", ")}—ranging from resort booking and campus clinic systems to school records and rehearsal tools.`,
      links: webProjects.slice(0, 4).map((item) => ({ label: item.title, projectId: item.id })),
      prompts: generalPrompts,
      retryable: false,
    };
  }

  if (
    !mentionedProject &&
    hasAny(normalized, [
      "projects",
      "project",
      "project list",
      "show me your work",
      "your work",
      "portfolio",
      "what have you built",
      "what did you build",
      "what have you made",
      "what did you make",
      "best project",
      "favorite project",
      "featured",
    ])
  ) {
    return {
      id: "",
      role: "assistant",
      text: `Here are the ${projects.length} projects featured in my portfolio:\n${projects.map((item) => `- ${item.title} — ${item.cardSummary}`).join("\n")}`,
      links: projects.slice(0, 5).map((item) => ({ label: item.title, projectId: item.id })),
      prompts: generalPrompts,
      retryable: false,
    };
  }

  const asksGeneralSkillsPhrase = hasAny(normalized, [
    "skills",
    "skill",
    "your stack",
    "what tech do you know",
    "tools do you use",
    "what languages do you know",
    "frameworks",
    "databases",
  ]);
  const asksForSkills =
    asksGeneralSkillsPhrase ||
    hasAny(normalized, ["languages", "stack", "technology", "technologies", "tech"]);
  const asksForProjectLinks = hasAny(normalized, [
    "demo",
    "live",
    "website",
    "url",
    "repo",
    "github",
    "source",
    "code",
    "link",
    "links",
    "try",
  ]);
  const asksForProjectStack =
    !asksGeneralSkillsPhrase &&
    hasAny(normalized, [
      "stack",
      "tech",
      "technology",
      "technologies",
      "built with",
      "which languages",
      "frameworks",
      "database",
      "tools",
    ]);
  const asksForChallenge = hasAny(normalized, [
    "hardest",
    "challenging",
    "challenge",
    "difficult",
    "tricky",
    "problem",
    "problems",
  ]);
  const asksForOutcome = hasAny(normalized, ["outcome", "outcomes", "results", "result", "impact"]);
  const asksForContribution = hasAny(normalized, [
    "what did you do",
    "what did you build",
    "your role",
    "your contribution",
    "what did francis do",
    "role",
    "contribution",
  ]);
  const asksForFeatures = hasAny(normalized, [
    "feature",
    "features",
    "what can it do",
    "what does it do",
    "how does it work",
    "capabilities",
  ]);
  const asksAboutProject = hasAny(normalized, [
    "what is it",
    "tell me more",
    "tell me about this project",
    "explain it",
    "describe it",
    "project details",
    "project overview",
    "overview",
    "summary",
    "status",
  ]);

  if (
    project &&
    (asksForProjectLinks ||
      asksForProjectStack ||
      asksForChallenge ||
      asksForOutcome ||
      asksForContribution ||
      asksForFeatures ||
      asksAboutProject ||
      mentionedProject)
  ) {
    const intent = asksForProjectLinks
      ? "links"
      : asksForProjectStack
        ? "stack"
        : asksForChallenge
          ? "challenge"
          : asksForOutcome
            ? "outcome"
            : asksForContribution
              ? "contribution"
              : asksForFeatures
                ? "features"
                : "overview";
    return { ...projectReply(project, intent), id: "" };
  }

  const mentionedSkill = findMentionedSkill(normalized);
  if (mentionedSkill) {
    const matchingProjects = projects.filter((item) =>
      item.tech.some((tech) => normalize(tech) === normalize(mentionedSkill.skill)),
    );
    const projectSummary = matchingProjects.length
      ? ` I've used it in ${matchingProjects.map((item) => item.title).join(", ")}.`
      : "";
    return {
      id: "",
      role: "assistant",
      text: `Yes—${mentionedSkill.skill} is in my ${mentionedSkill.group.toLowerCase()} toolkit.${projectSummary}`,
      links: matchingProjects.length
        ? matchingProjects.map((item) => ({ label: item.title, projectId: item.id }))
        : [{ label: "See my skills", href: "/#about" }],
      prompts: generalPrompts,
      retryable: false,
    };
  }

  if (asksAboutAi && !asksNowTopic) {
    const aiTools =
      skillGroups.find((group) => group.label === "AI & developer tools")?.skills ?? [];
    return {
      id: "",
      role: "assistant",
      text: `I work with ${aiTools.join(", ")}. In my projects, ARKTIESIIS uses Gemini for bounded document prechecks, and Flow integrates OpenRouter for generating practice drills.`,
      links: [
        { label: "ARKTIESIIS", projectId: "arktiesiis" },
        { label: "Flow", projectId: "flow-typing-workspace" },
      ],
      prompts: generalPrompts,
      retryable: false,
    };
  }

  if (asksForSkills || hasAny(normalized, ["frontend", "backend", "full stack", "fullstack"])) {
    const summaryLines = skillGroups.map((group) => `- ${group.label}: ${group.skills.join(", ")}`);
    return {
      id: "",
      role: "assistant",
      text: `Here's what I work with:\n${summaryLines.join("\n")}`,
      links: [{ label: "See the skills section", href: "/#about" }],
      prompts: generalPrompts,
      retryable: false,
    };
  }

  if (
    asksNowTopic ||
    hasAny(normalized, [
      "now",
      "currently",
      "learning",
      "building",
      "working on",
      "these days",
      "lately",
      "focus",
      "up to",
    ])
  ) {
    return {
      id: "",
      role: "assistant",
      text: `Right now I'm focused on a few things:\n${nowItems.map((item) => `- ${item.label}: ${item.text}`).join("\n")}`,
      links: [{ label: "See the Now section", href: "/#now" }],
      prompts: generalPrompts,
      retryable: false,
    };
  }

  return {
    id: "",
    role: "assistant",
    text: "I'm mostly set up to answer questions about Francis's portfolio—his web and Android projects, tech stack, background, and contact info. Try asking about a specific project or pick one of the suggestions below.",
    links: [...contactLinks(), { label: "Browse projects", href: "/#projects" }],
    prompts: generalPrompts,
    retryable: false,
  };
}
