import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getAdminPasswordFromRequest, verifyAdminPassword } from "@/lib/auth";
import { Project } from "@/models/Project";

const SAMPLE_PROJECTS = [
  {
    title: "BidLens – AI-Powered Freelance Proposal Copilot",
    slug: "bidlens",
    shortDescription:
      "Enterprise-grade AI copilot for freelancers with LangGraph agent orchestration, semantic RAG matching, and multi-model LLM generation.",
    longDescription:
      "BidLens helps freelancers turn cold job posts into high-ticket contracts. It orchestrates multi-step LangGraph agents, retrieves relevant past wins with semantic RAG over pgvector, and drafts tailored proposals across multiple LLM providers. Built as a production SaaS with auth, usage metering, and a polished Next.js frontend.",
    category: "AI / Full-Stack SaaS",
    actNumber: "ACT #01",
    technologies: [
      "Next.js 15",
      "React 19",
      "FastAPI",
      "Python",
      "LangGraph",
      "LangChain",
      "Supabase",
      "pgvector",
      "PostgreSQL",
      "Tailwind CSS v4",
    ],
    features: [
      "LangGraph agent orchestration for proposal workflows",
      "Semantic RAG matching against winning proposals",
      "Multi-model LLM generation with fallback routing",
      "Usage metering and workspace collaboration",
    ],
    demoUrl: "https://bidlens.ai.onrender.com",
    githubUrl: "https://github.com",
    imageType: "url" as const,
    imageUrl:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80",
    liveUrlLabel: "bidlens.ai.onrender.com",
    order: 0,
  },
  {
    title: "Open Brief – Digital News Platform",
    slug: "open-brief",
    shortDescription:
      "A modern digital news platform with real-time feeds, editorial workflows, and a responsive reading experience across devices.",
    longDescription:
      "Open Brief is a digital news platform built for speed and clarity. Editors manage stories through a structured workflow while readers get a clean, ad-aware layout with dark mode, search, and mobile-first article views. The stack centers on Next.js App Router with TypeScript and a Node-backed content API.",
    category: "Next-Full-Stack",
    actNumber: "ACT #05",
    technologies: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js"],
    features: [
      "Editorial workflow for drafts, review, and publish",
      "Responsive article layouts with dark mode",
      "Search and category browsing",
      "Mobile banner and ad slot ready layout",
    ],
    demoUrl: "https://openbrief.ai.studio",
    githubUrl: "https://github.com",
    imageType: "url" as const,
    imageUrl:
      "https://images.unsplash.com/photo-1504711435469-e81f9c5b0e6e?w=1200&q=80",
    liveUrlLabel: "openbrief.ai.studio",
    order: 1,
  },
  {
    title: "StackBoard – Team Project Hub",
    slug: "stackboard",
    shortDescription:
      "Collaborative project board for MERN teams with real-time updates, role-based access, and activity timelines.",
    longDescription:
      "StackBoard gives product teams a shared space to plan sprints, assign work, and track delivery. Built on the MERN stack with socket-powered live updates, JWT auth, and a clean kanban experience that stays readable under load.",
    category: "MERN-Full-Stack",
    actNumber: "ACT #03",
    technologies: [
      "MongoDB",
      "Express",
      "React",
      "Node.js",
      "Socket.io",
      "JWT",
    ],
    features: [
      "Real-time kanban board updates",
      "Role-based project access",
      "Activity timeline and comments",
      "Drag-and-drop task management",
    ],
    demoUrl: "https://example.com",
    githubUrl: "https://github.com",
    imageType: "url" as const,
    imageUrl:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1200&q=80",
    liveUrlLabel: "stackboard.demo",
    order: 2,
  },
];

export async function POST(request: NextRequest) {
  try {
    if (!verifyAdminPassword(getAdminPasswordFromRequest(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    await Project.deleteMany({});
    const created = await Project.insertMany(SAMPLE_PROJECTS);
    return NextResponse.json({
      message: `Seeded ${created.length} projects`,
      count: created.length,
    });
  } catch (error) {
    console.error("POST /api/seed", error);
    return NextResponse.json({ error: "Failed to seed projects" }, { status: 500 });
  }
}
