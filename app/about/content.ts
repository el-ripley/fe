export type Lang = "en" | "vi";

export interface SkillGroup {
  category: string;
  skills: string[];
}

export interface Project {
  id: string;
  period: string;
  title: string;
  tag: string;
  description: string;
  bullets: string[];
  tech: string[];
  links?: { label: string; url: string }[];
  featured?: boolean;
}

export interface PhilosophyItem {
  title: string;
  body: string;
}

export interface LookingForItem {
  title: string;
  body: string;
}

export interface ContentShape {
  meta: {
    title: string;
    description: string;
  };
  toc: { id: string; label: string }[];
  hero: {
    name: string;
    title: string;
    tagline: string;
    available: string;
  };
  story: {
    sectionTitle: string;
    paragraphs: string[];
  };
  projects: {
    sectionTitle: string;
    items: Project[];
  };
  philosophy: {
    sectionTitle: string;
    intro: string;
    items: PhilosophyItem[];
  };
  skills: {
    sectionTitle: string;
    groups: SkillGroup[];
  };
  lookingFor: {
    sectionTitle: string;
    intro: string;
    items: LookingForItem[];
    roles: string[];
  };
  contact: {
    sectionTitle: string;
    cta: string;
    downloadLabel: string;
    talkLabel: string;
  };
}

export const CONTENT: Record<Lang, ContentShape> = {
  en: {
    meta: {
      title: "About — Đàm Quốc Dũng | AI Engineer & Full-Stack Developer",
      description:
        "Self-taught developer with 4+ years shipping real-world systems. Currently building El Ripley — a production AI SaaS platform live with users.",
    },
    toc: [
      { id: "story", label: "1. My Story" },
      { id: "projects", label: "2. What I Built" },
      { id: "philosophy", label: "3. How I Build" },
      { id: "skills", label: "4. Technical Skills" },
      { id: "looking-for", label: "5. What I'm Looking For" },
      { id: "contact", label: "6. Contact" },
    ],
    hero: {
      name: "Đàm Quốc Dũng",
      title: "AI Engineer / Full-Stack Developer",
      tagline:
        "Self-taught developer. Shipped 5 production systems in 4 years. Currently building El Ripley — the product you're looking at right now.",
      available: "Available immediately",
    },
    story: {
      sectionTitle: "My Story",
      paragraphs: [
        "I don't have a university degree. I started coding in 2021 with zero background — no bootcamp, no CS classes, just a problem I wanted to solve. My first project was FinalMatch, a sports booking app. I built it from scratch, figured out React Native, Node.js, and App Store deployment on my own, and shipped it. That experience taught me something important: I could build real things.",
        "So I kept going. Each project after that forced me to learn an entirely new domain. The blockchain gig (2022–2023) meant diving into Solidity, DeFi protocols, and EVM chains. The gaming payment platform (2024) meant designing distributed microservices with Go and NestJS. The YBDS CRM (2025) was a full-stack system delivered in 7 days — roughly 30,000 lines of code.",
        "In 2025 I started building El Ripley — a production SaaS platform that helps Facebook Page operators reply to customers using AI that learns from their business. It's not a side project or a demo. It's live, it has real users, and it's the most technically complex thing I've built. The platform you're using right now is it.",
        "What drives me is the ownership. I design the architecture, write the code, deploy the infrastructure, and maintain the system. Every project has been mine start to finish. That's how I learn — not through courses, but by building things that actually have to work.",
      ],
    },
    projects: {
      sectionTitle: "What I Built",
      items: [
        {
          id: "finalmatch",
          period: "2021 – 2022",
          title: "FinalMatch",
          tag: "Mobile App",
          description:
            "Sports booking mobile app — my very first project. Built from zero as a complete beginner and shipped to the App Store.",
          bullets: [
            "Cross-platform app for players and venue suppliers on iOS/Android",
            "Built and shipped entirely solo — code, design, deployment",
            "Learned React Native and Node.js from scratch while building it",
            "This is where I proved to myself I could ship real software",
          ],
          tech: ["React Native", "Node.js", "iOS / Android"],
        },
        {
          id: "blockchain",
          period: "2022 – 2023",
          title: "Blockchain Developer (Employment)",
          tag: "Work Experience",
          description:
            "My only period of company employment — about 6 months working on blockchain infrastructure and DApps.",
          bullets: [
            "Deployed custom Bitcoin test network (\"Zimbcoin\") for consensus mechanism research",
            "Built and deployed Solidity-based DApps: DEX forks, yield farming protocols",
            "Integrated smart contracts across Ethereum, BNB Chain, and Polygon",
          ],
          tech: ["Solidity", "EVM", "Ethereum", "BNB Chain", "Polygon"],
        },
        {
          id: "gaming-payment",
          period: "2024",
          title: "Gaming Payment Platform",
          tag: "Microservices",
          description:
            "Cryptocurrency payment infrastructure for a gaming platform — 7-service distributed architecture.",
          bullets: [
            "Engineered 7 microservices: gateway, users, payment, credits using NestJS & Go",
            "Designed secure deposit/withdrawal workflows with cryptocurrency",
            "Built custom CLI tool in Go for administrative fund management",
            "Set up full infrastructure: Docker, GitLab CI/CD, Ansible",
          ],
          tech: ["Go", "NestJS", "PostgreSQL", "Docker", "GitLab CI/CD", "Ansible"],
          links: [{ label: "Source", url: "https://github.com/crypto-game-fin" }],
        },
        {
          id: "ybds-crm",
          period: "2025",
          title: "YBDS CRM",
          tag: "Full-Stack",
          description:
            "Complete sales management CRM for a football retail business — delivered in 7 days.",
          bullets: [
            "~30,000 lines of code, solo, delivered in 7 days",
            "ReactJS frontend + Go backend",
            "Real-time inventory tracking, order management, notification systems",
            "Automated CI/CD pipelines for zero-downtime deployments",
          ],
          tech: ["ReactJS", "Go", "PostgreSQL", "Docker", "GitLab CI/CD"],
          links: [{ label: "Source", url: "https://github.com/crm-yeubongdashop" }],
        },
        {
          id: "el-ripley",
          period: "2025 – Present",
          title: "El Ripley",
          tag: "AI SaaS · Live Product",
          description:
            "Production AI platform for Facebook Page customer support. Currently live with early adopters. This is what you're using right now.",
          bullets: [
            "Layered AI architecture: dashboard → AI suggest → Ripley agent → memory & playbooks → escalation → progressive auto-reply",
            "Context engineering pipeline: Page Memory + User Memory + semantically-retrieved Playbooks assembled per AI suggestion",
            "5-stage progressive automation: Manual → AI Assist → Auto-Suggest → Selective Auto-Reply → Full Automation",
            "Ripley management agent — conversational AI for configuring memory, playbooks, escalations via natural language",
            "React + Tailwind three-panel dashboard with real-time sync, drag-and-drop context, mobile support",
            "Python/FastAPI backend, PostgreSQL, Qdrant vector search, Facebook Graph API webhooks",
            "Early adopters reporting 63% routine questions handled by AI, ~70% time saved on replies",
          ],
          tech: [
            "Python", "FastAPI", "React", "TypeScript", "Tailwind CSS",
            "PostgreSQL", "MongoDB", "Qdrant", "OpenAI", "Anthropic",
            "Facebook Graph API", "Docker", "GitLab CI/CD",
          ],
          links: [
            { label: "Live product", url: "https://elripley.com" },
            { label: "GitHub", url: "https://github.com/el-ripley" },
            { label: "White Paper", url: "/white-paper" },
          ],
          featured: true,
        },
      ],
    },
    philosophy: {
      sectionTitle: "How I Build",
      intro:
        "A few principles that come from 4 years of building things alone with real stakes:",
      items: [
        {
          title: "Ship, don't study",
          body: "Every major skill I have came from a project deadline, not a tutorial. React Native from FinalMatch. Go from the CRM. AI agent architecture from El Ripley. The fastest way I learn is by having something that needs to work.",
        },
        {
          title: "Full ownership, start to finish",
          body: "I've never handed off a project mid-build. I design the architecture, write the code, deploy the infrastructure, and handle production issues. That means I understand how all the layers connect — which makes me faster and more reliable.",
        },
        {
          title: "Real users over perfect code",
          body: "El Ripley is live because I prioritized shipping over perfection. The architecture is solid but I didn't wait for it to be perfect. I iterated with real feedback from real users. The product is better for it.",
        },
        {
          title: "AI-assisted development",
          body: "I use Cursor and Claude Code daily. Not as a crutch — as a force multiplier. I review everything, understand the output, and use AI to move faster on boilerplate so I can focus on the hard architectural decisions.",
        },
      ],
    },
    skills: {
      sectionTitle: "Technical Skills",
      groups: [
        {
          category: "Languages",
          skills: ["Python", "TypeScript", "JavaScript", "Go", "SQL", "Cypher (Neo4j)", "Rust (basic)"],
        },
        {
          category: "AI & ML",
          skills: ["LangChain", "LlamaIndex", "AI Agents", "Context Engineering", "RAG Systems", "Prompt Engineering"],
        },
        {
          category: "Vector & Graph DBs",
          skills: ["Qdrant", "Neo4j", "Knowledge Graphs", "Hybrid Search", "Vector Embeddings"],
        },
        {
          category: "Databases & Messaging",
          skills: ["PostgreSQL", "MongoDB", "Redis", "RabbitMQ"],
        },
        {
          category: "Frameworks",
          skills: ["React", "React Native", "Next.js", "NestJS", "FastAPI", "Node.js"],
        },
        {
          category: "DevOps & Tools",
          skills: ["Docker", "Docker Compose", "Nginx", "GitLab CI/CD", "Ansible", "Traefik"],
        },
      ],
    },
    lookingFor: {
      sectionTitle: "What I'm Looking For",
      intro:
        "I've spent 4 years building alone. I want to join a team now — to learn from experienced engineers, get code reviews, work to shared standards, and build things at a scale I can't reach solo.",
      items: [
        {
          title: "Collaboration",
          body: "Code reviews, architecture discussions, pair programming. I learn fastest when I can see how other engineers think and get direct feedback on my work.",
        },
        {
          title: "Technical depth",
          body: "A team that cares about how things are built, not just that they ship. I want to level up on fundamentals — distributed systems, performance, reliability — not just add features.",
        },
        {
          title: "Ownership",
          body: "I work best when I can take a problem end-to-end. I'm not looking to be told exactly what to code — I want to understand the problem and figure out the right solution.",
        },
      ],
      roles: ["Full-Stack Developer", "AI Engineer", "Backend Developer", "Software Engineer"],
    },
    contact: {
      sectionTitle: "Contact",
      cta: "I'm available immediately. If my background is relevant to what you're building, I'd like to hear from you.",
      downloadLabel: "Download CV",
      talkLabel: "Send email",
    },
  },

  vi: {
    meta: {
      title: "Giới thiệu — Đàm Quốc Dũng | AI Engineer & Full-Stack Developer",
      description:
        "Lập trình viên tự học với 4+ năm kinh nghiệm xây dựng hệ thống thực tế. Hiện đang phát triển El Ripley — nền tảng AI SaaS đang hoạt động với người dùng thực.",
    },
    toc: [
      { id: "story", label: "1. Câu chuyện của tôi" },
      { id: "projects", label: "2. Những gì tôi đã xây" },
      { id: "philosophy", label: "3. Cách tôi làm việc" },
      { id: "skills", label: "4. Kỹ năng kỹ thuật" },
      { id: "looking-for", label: "5. Tôi đang tìm kiếm gì" },
      { id: "contact", label: "6. Liên hệ" },
    ],
    hero: {
      name: "Đàm Quốc Dũng",
      title: "AI Engineer / Full-Stack Developer",
      tagline:
        "Lập trình viên tự học. 5 hệ thống production trong 4 năm. Đang xây dựng El Ripley — sản phẩm bạn đang xem ngay lúc này.",
      available: "Có thể bắt đầu ngay",
    },
    story: {
      sectionTitle: "Câu chuyện của tôi",
      paragraphs: [
        "Tôi không có bằng đại học. Tôi bắt đầu code năm 2021 từ con số không — không bootcamp, không lớp học CS, chỉ có một vấn đề tôi muốn giải quyết. Project đầu tiên của tôi là FinalMatch, một app đặt sân thể thao. Tôi xây từ đầu, tự tìm hiểu React Native, Node.js, và cách deploy lên App Store, rồi ship nó. Trải nghiệm đó dạy tôi một điều quan trọng: tôi có thể xây dựng những thứ thực sự có giá trị.",
        "Và tôi tiếp tục. Mỗi project sau đó buộc tôi phải học một lĩnh vực hoàn toàn mới. Công việc blockchain (2022–2023) đồng nghĩa với việc đào sâu vào Solidity, DeFi protocol, và EVM chain. Nền tảng thanh toán gaming (2024) có nghĩa là thiết kế microservices phân tán với Go và NestJS. CRM YBDS (2025) là một hệ thống full-stack được giao trong 7 ngày — khoảng 30.000 dòng code.",
        "Năm 2025, tôi bắt đầu xây dựng El Ripley — một nền tảng SaaS production giúp các Facebook Page trả lời khách hàng bằng AI học từ chính doanh nghiệp của họ. Đây không phải side project hay demo. Nó đang chạy thực, có người dùng thực, và là thứ kỹ thuật phức tạp nhất tôi từng xây. Nền tảng bạn đang sử dụng lúc này chính là nó.",
        "Điều thúc đẩy tôi là sự làm chủ toàn bộ. Tôi thiết kế kiến trúc, viết code, deploy hạ tầng, và duy trì hệ thống. Mỗi project đều là của tôi từ đầu đến cuối. Đó là cách tôi học — không qua khóa học, mà bằng cách xây dựng những thứ thực sự phải hoạt động được.",
      ],
    },
    projects: {
      sectionTitle: "Những gì tôi đã xây",
      items: [
        {
          id: "finalmatch",
          period: "2021 – 2022",
          title: "FinalMatch",
          tag: "Mobile App",
          description:
            "Ứng dụng đặt sân thể thao — project đầu tiên của tôi. Xây từ đầu khi chưa biết gì và ship lên App Store.",
          bullets: [
            "App đa nền tảng cho người chơi và chủ sân trên iOS/Android",
            "Tự xây và ship hoàn toàn — code, thiết kế, deployment",
            "Học React Native và Node.js từ đầu trong quá trình xây",
            "Đây là nơi tôi chứng minh với bản thân rằng mình có thể ship phần mềm thật",
          ],
          tech: ["React Native", "Node.js", "iOS / Android"],
        },
        {
          id: "blockchain",
          period: "2022 – 2023",
          title: "Blockchain Developer (Đi làm)",
          tag: "Kinh nghiệm làm việc",
          description:
            "Giai đoạn duy nhất tôi làm việc tại công ty — khoảng 6 tháng làm về hạ tầng blockchain và DApps.",
          bullets: [
            "Triển khai mạng test Bitcoin tùy chỉnh (\"Zimbcoin\") cho nghiên cứu cơ chế đồng thuận",
            "Xây và deploy DApps dựa trên Solidity: DEX fork, giao thức yield farming",
            "Tích hợp smart contract trên Ethereum, BNB Chain và Polygon",
          ],
          tech: ["Solidity", "EVM", "Ethereum", "BNB Chain", "Polygon"],
        },
        {
          id: "gaming-payment",
          period: "2024",
          title: "Nền tảng thanh toán Gaming",
          tag: "Microservices",
          description:
            "Hạ tầng thanh toán tiền mã hóa cho nền tảng gaming — kiến trúc phân tán với 7 service.",
          bullets: [
            "Thiết kế 7 microservice: gateway, users, payment, credits dùng NestJS & Go",
            "Xây dựng workflow nạp/rút tiền mã hóa bảo mật",
            "Phát triển CLI tool bằng Go cho quản lý quỹ nội bộ",
            "Dựng toàn bộ hạ tầng: Docker, GitLab CI/CD, Ansible",
          ],
          tech: ["Go", "NestJS", "PostgreSQL", "Docker", "GitLab CI/CD", "Ansible"],
          links: [{ label: "Source", url: "https://github.com/crypto-game-fin" }],
        },
        {
          id: "ybds-crm",
          period: "2025",
          title: "YBDS CRM",
          tag: "Full-Stack",
          description:
            "CRM quản lý bán hàng toàn diện cho doanh nghiệp bán lẻ bóng đá — giao hàng trong 7 ngày.",
          bullets: [
            "~30.000 dòng code, một mình, giao trong 7 ngày",
            "Frontend ReactJS + Backend Go",
            "Theo dõi tồn kho thời gian thực, quản lý đơn hàng, hệ thống thông báo",
            "CI/CD tự động hóa đảm bảo deployment không downtime",
          ],
          tech: ["ReactJS", "Go", "PostgreSQL", "Docker", "GitLab CI/CD"],
          links: [{ label: "Source", url: "https://github.com/crm-yeubongdashop" }],
        },
        {
          id: "el-ripley",
          period: "2025 – Hiện tại",
          title: "El Ripley",
          tag: "AI SaaS · Sản phẩm đang hoạt động",
          description:
            "Nền tảng AI production cho hỗ trợ khách hàng Facebook Page. Đang hoạt động với early adopters. Đây chính là thứ bạn đang dùng lúc này.",
          bullets: [
            "Kiến trúc AI nhiều lớp: dashboard → AI suggest → Ripley agent → memory & playbook → escalation → tự động hóa dần",
            "Pipeline context engineering: Page Memory + User Memory + Playbooks được truy xuất theo ngữ nghĩa",
            "5 giai đoạn tự động hóa dần: Thủ công → AI Hỗ trợ → Tự động gợi ý → Tự trả lời có chọn lọc → Tự động hoàn toàn",
            "Ripley management agent — AI hội thoại để cấu hình memory, playbook, xử lý leo thang bằng ngôn ngữ tự nhiên",
            "Dashboard React + Tailwind 3 panel với đồng bộ thời gian thực, drag-and-drop context, hỗ trợ mobile",
            "Backend Python/FastAPI, PostgreSQL, Qdrant vector search, Facebook Graph API webhooks",
            "Early adopters báo cáo 63% câu hỏi thông thường được AI xử lý, ~70% thời gian tiết kiệm khi trả lời",
          ],
          tech: [
            "Python", "FastAPI", "React", "TypeScript", "Tailwind CSS",
            "PostgreSQL", "MongoDB", "Qdrant", "OpenAI", "Anthropic",
            "Facebook Graph API", "Docker", "GitLab CI/CD",
          ],
          links: [
            { label: "Sản phẩm", url: "https://elripley.com" },
            { label: "GitHub", url: "https://github.com/el-ripley" },
            { label: "White Paper", url: "/white-paper" },
          ],
          featured: true,
        },
      ],
    },
    philosophy: {
      sectionTitle: "Cách tôi làm việc",
      intro:
        "Một vài nguyên tắc đúc kết từ 4 năm xây dựng độc lập với áp lực thực:",
      items: [
        {
          title: "Ship, không chỉ học",
          body: "Mọi kỹ năng quan trọng tôi có đều đến từ deadline của một project, không phải từ tutorial. React Native từ FinalMatch. Go từ CRM. Kiến trúc AI agent từ El Ripley. Cách tôi học nhanh nhất là khi có thứ gì đó cần phải hoạt động được.",
        },
        {
          title: "Làm chủ toàn bộ từ đầu đến cuối",
          body: "Tôi chưa bao giờ bàn giao project giữa chừng. Tôi thiết kế kiến trúc, viết code, deploy hạ tầng, và xử lý sự cố production. Điều đó có nghĩa là tôi hiểu cách các lớp kết nối với nhau — khiến tôi nhanh hơn và đáng tin cậy hơn.",
        },
        {
          title: "Người dùng thực quan trọng hơn code hoàn hảo",
          body: "El Ripley đang chạy vì tôi ưu tiên ship hơn hoàn hảo. Kiến trúc vững chắc nhưng tôi không đợi đến khi hoàn hảo mới ra mắt. Tôi iterate với feedback từ người dùng thực. Sản phẩm tốt hơn nhờ điều đó.",
        },
        {
          title: "Phát triển với AI hỗ trợ",
          body: "Tôi dùng Cursor và Claude Code hàng ngày. Không phải như một cái nạng — mà như một bộ khuếch đại. Tôi review mọi thứ, hiểu output, và dùng AI để tăng tốc phần boilerplate để tập trung vào các quyết định kiến trúc khó.",
        },
      ],
    },
    skills: {
      sectionTitle: "Kỹ năng kỹ thuật",
      groups: [
        {
          category: "Ngôn ngữ",
          skills: ["Python", "TypeScript", "JavaScript", "Go", "SQL", "Cypher (Neo4j)", "Rust (cơ bản)"],
        },
        {
          category: "AI & ML",
          skills: ["LangChain", "LlamaIndex", "AI Agents", "Context Engineering", "RAG Systems", "Prompt Engineering"],
        },
        {
          category: "Vector & Graph DB",
          skills: ["Qdrant", "Neo4j", "Knowledge Graphs", "Hybrid Search", "Vector Embeddings"],
        },
        {
          category: "Cơ sở dữ liệu & Messaging",
          skills: ["PostgreSQL", "MongoDB", "Redis", "RabbitMQ"],
        },
        {
          category: "Frameworks",
          skills: ["React", "React Native", "Next.js", "NestJS", "FastAPI", "Node.js"],
        },
        {
          category: "DevOps & Tools",
          skills: ["Docker", "Docker Compose", "Nginx", "GitLab CI/CD", "Ansible", "Traefik"],
        },
      ],
    },
    lookingFor: {
      sectionTitle: "Tôi đang tìm kiếm gì",
      intro:
        "Tôi đã dành 4 năm xây dựng một mình. Giờ tôi muốn gia nhập một team — để học từ những kỹ sư có kinh nghiệm, được code review, làm việc theo chuẩn chung, và xây dựng những thứ ở quy mô tôi không thể đạt được khi làm độc lập.",
      items: [
        {
          title: "Cộng tác",
          body: "Code review, thảo luận kiến trúc, pair programming. Tôi học nhanh nhất khi có thể quan sát cách kỹ sư khác suy nghĩ và nhận phản hồi trực tiếp về công việc của mình.",
        },
        {
          title: "Chiều sâu kỹ thuật",
          body: "Một team coi trọng cách xây dựng, không chỉ là việc ship. Tôi muốn nâng cao về nền tảng — hệ thống phân tán, hiệu năng, độ tin cậy — chứ không chỉ thêm tính năng.",
        },
        {
          title: "Trách nhiệm sở hữu",
          body: "Tôi làm việc hiệu quả nhất khi có thể đảm nhận một vấn đề từ đầu đến cuối. Tôi không tìm kiếm việc được chỉ định từng dòng code — tôi muốn hiểu vấn đề và tìm ra giải pháp đúng.",
        },
      ],
      roles: ["Full-Stack Developer", "AI Engineer", "Backend Developer", "Software Engineer"],
    },
    contact: {
      sectionTitle: "Liên hệ",
      cta: "Tôi có thể bắt đầu ngay. Nếu background của tôi liên quan đến những gì bạn đang xây dựng, tôi muốn được nghe từ bạn.",
      downloadLabel: "Tải CV",
      talkLabel: "Gửi email",
    },
  },
};
