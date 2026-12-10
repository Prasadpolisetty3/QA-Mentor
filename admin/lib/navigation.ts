export const navigationItems = [
  { href: "/", label: "Overview", title: "Welcome to QA Mentor AI", description: "Manage learning content, practical exercises, assessments and learner progress from one place.", icon: "overview" },
  { href: "/courses", label: "Courses", title: "Course Management", description: "Manage course structure, course information and course status.", icon: "courses" },
  { href: "/lessons", label: "Lessons", title: "Lesson Management", description: "Manage lessons, topics, lesson content and content versions.", icon: "lessons" },
  { href: "/practicals", label: "Practicals", title: "Practical Exercises", description: "Manage exercise instructions, submission requirements and evaluation criteria.", icon: "practicals" },
  { href: "/reviews", label: "Reviews", title: "Review Management", description: "Review learner submissions and provide rubric-based feedback.", icon: "reviews" },
  { href: "/assessments", label: "Assessments", title: "Assessment Management", description: "Manage questions, answer explanations, scoring and pass criteria.", icon: "assessments" },
  { href: "/learners", label: "Learners", title: "Learner Management", description: "View authorised learner information and learning progress when connected.", icon: "learners" },
  { href: "/skills", label: "Skills", title: "Skills Management", description: "Manage skill definitions, skill mappings and mastery requirements.", icon: "skills" },
  { href: "/settings", label: "System Settings", title: "System Settings", description: "Review application settings, privacy controls and future AI provider configuration.", icon: "settings" },
] as const;

export type NavigationItem = (typeof navigationItems)[number];
export type IconName = NavigationItem["icon"];
export const sectionContent = Object.fromEntries(
  navigationItems.filter((item) => item.href !== "/").map((item) => [item.href.slice(1), item])
) as Record<string, Omit<NavigationItem, "href" | "label" | "icon"> & { icon: IconName }>;