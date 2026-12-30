export const launchSections = [
  {
    id: "overview",
    icon: "overview",
    label: "Overview",
    title: "Let’s bring your vision to life.",
    intro:
      "Tell me what you want to create. Share your goals, plans, links or notes in any order. I’ll help organize them and ask focused questions.",
    question: "What matters most for this launch?",
    choices: ["Community impact", "Faith and leadership", "Practical skills", "Lifelong learning"],
    artifacts: ["Launch brief", "Initial priorities", "Open decisions"],
  },
  {
    id: "community",
    icon: "family",
    label: "Our community",
    title: "Who do you want to serve?",
    intro:
      "Tell me about your community, its needs and aspirations. Share a ZIP code, neighborhoods, local organizations or research, and describe the people you want to reach.",
    question: "Which audiences are you thinking about?",
    choices: ["Adults (18+)", "Older adults (55+)", "High school learners", "Families", "Ministry leaders"],
    artifacts: ["Community profile", "Audience needs", "Service area and ZIP codes"],
  },
  {
    id: "website",
    icon: "website",
    label: "Website & brand",
    title: "Let’s create an amazing website.",
    intro:
      "Share websites you love, your colors, content, photos, or anything that captures your vision. I’ll ask a few questions so we understand what you want.",
    question: "What should your website feel like?",
    choices: ["Welcoming and inspiring", "Academic and credible", "Faith-rooted", "Modern and practical"],
    artifacts: ["Website brief", "Brand direction", "Page outline and media ideas"],
  },
  {
    id: "programs",
    icon: "program",
    label: "Programs",
    title: "Let’s shape meaningful learning.",
    intro:
      "Share your program ideas, curricula, syllabi, intended outcomes or existing course links. We can build on catalog offerings instead of starting over.",
    question: "What kinds of learning would you like to offer?",
    choices: [
      "Faith and leadership",
      "AI and digital skills",
      "Financial literacy",
      "Career development",
      "Community workshops",
    ],
    artifacts: ["Program portfolio", "Learning outcomes", "Curriculum and delivery needs"],
  },
  {
    id: "people",
    icon: "people",
    label: "People & hiring",
    title: "Let’s find the people who will bring this to life.",
    intro:
      "Tell me who will lead, teach, support or volunteer. Share role descriptions, names, qualifications and availability. We’ll prepare recruitment and onboarding, without sending invitations or making hiring decisions automatically.",
    question: "Which roles do you need to fill?",
    choices: ["Institutional leadership", "Instructors", "Room facilitators", "Registrar and support", "Volunteers"],
    artifacts: ["Staffing and hiring brief", "Role and qualification needs", "Recruitment and onboarding plan"],
  },
  {
    id: "spaces",
    icon: "site",
    label: "Learning spaces",
    title: "Let’s plan the places where people will learn.",
    intro:
      "Describe the rooms, facilities, technology, locations and accessibility needs. Share floor plans, photos or notes about what you already have.",
    question: "What kinds of learning spaces will you use?",
    choices: ["Classrooms", "Multipurpose space", "Technology lab", "Online or hybrid"],
    artifacts: ["Space inventory brief", "Technology needs", "Accessibility and capacity questions"],
  },
  {
    id: "outreach",
    icon: "announcement",
    label: "Outreach",
    title: "Let’s introduce your vision to the community.",
    intro:
      "Share your message, existing channels, upcoming events and audience. We’ll prepare outreach drafts for review before anything is sent.",
    question: "How would you like to reach people?",
    choices: ["Church announcements", "Email and text", "Social media", "Community partners", "Flyers and events"],
    artifacts: ["Outreach brief", "Channel and campaign plan", "Messaging ideas"],
  },
  {
    id: "enrollment",
    icon: "enrollment",
    label: "Enrollment",
    title: "Let’s make joining easy and welcoming.",
    intro:
      "Describe how people should register, what information is necessary, fees or sponsorship, accessibility and support. We’ll prepare a registration experience appropriate to each offering.",
    question: "Which enrollment experiences do you need?",
    choices: [
      "Open community registration",
      "Application and review",
      "Family and guardian registration",
      "Certificate admission",
      "Sponsored participation",
    ],
    artifacts: [
      "Enrollment experience brief",
      "Registration and support requirements",
      "Participation and funding decisions",
    ],
  },
  {
    id: "scheduling",
    icon: "calendar",
    label: "Scheduling",
    title: "Let’s plan the first learning experiences.",
    intro:
      "Share dates, availability, preferred times, delivery formats, capacity and any constraints. We’ll identify scheduling decisions before classes are opened.",
    question: "Which delivery patterns fit your learners?",
    choices: ["One-time workshops", "Multi-session classes", "Evening or weekend", "Online or hybrid"],
    artifacts: ["Initial schedule brief", "Delivery and capacity needs", "Unresolved scheduling decisions"],
  },
  {
    id: "opening",
    icon: "launch",
    label: "Opening",
    title: "Let’s get ready to welcome your community.",
    intro:
      "Tell me how you imagine opening day and what must be in place. We’ll identify outstanding decisions. Drafts never substitute for actual approval, qualification or operational readiness.",
    question: "What are your opening priorities?",
    choices: ["Publish the website", "Begin outreach", "Open registration", "Start instructional delivery"],
    artifacts: ["Opening brief", "Decisions to confirm", "Operational readiness review"],
  },
] as const;

export type LaunchSection = (typeof launchSections)[number]["id"];
export function launchSection(value: string | null): LaunchSection {
  return launchSections.find((section) => section.id === value)?.id ?? "overview";
}
