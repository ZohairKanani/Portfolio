/*
 * "Ask my résumé": a tiny in-browser search engine.
 * Passages from my CV are indexed once on load and ranked with Okapi BM25.
 * Nothing leaves the browser; there is no API or language model involved.
 */
(() => {
  const PASSAGES = [
    {
      title: "Oxbridge Economics: multi-agent econometrics",
      section: "Experience",
      href: "#experience",
      text: "Data Science Intern at Oxbridge Economics through the HKUST CSE Co-op Programme, Jun 2026 to present. Engineered a multi-agent system in Python that automates data modeling, code execution, and visualization in isolated sandbox environments, making econometric analysis 3x faster.",
      extra: "agents agentic llm finfast work job internship current company backend",
    },
    {
      title: "Oxbridge Economics: agentic RAG and prompt caching",
      section: "Experience",
      href: "#experience",
      text: "Reduced LLM token consumption by up to 70% by implementing prompt caching inside an agentic RAG pipeline built for financial entity extraction across US and Chinese news articles.",
      extra: "retrieval augmented generation llm cost optimization finance nlp chinese english",
    },
    {
      title: "Oxbridge Economics: market intelligence dashboard",
      section: "Experience",
      href: "#experience",
      text: "Improved sentiment analysis scores by 30% by moving topic modeling from LDA to a custom BERTopic model, and surfaced live insights through a React and TypeScript dashboard backed by REST APIs.",
      extra: "frontend nlp topic modelling sentiment finfast web",
    },
    {
      title: "WeevilTrak: pest forecasting with LightGBM",
      section: "Experience",
      href: "#experience",
      text: "Cut mean forecast error by 19% (11.7 to 9.4 days) and raised 3-day-accurate predictions from 27% to 38% by engineering a LightGBM pipeline with Ridge calibration for pest prediction.",
      extra: "machine learning forecasting gradient boosting regression time series agriculture predictive analytics",
    },
    {
      title: "MobileVision.ai: distributed training performance",
      section: "Experience",
      href: "#experience",
      text: "Data Science Intern at MobileVision.ai, Jun to Aug 2025. Increased throughput 3.2x across multi-node Linux clusters by optimizing quantitative vision models with PyTorch Lightning, DeepSpeed, and DDP distributed computing.",
      extra: "gpu deep learning computer vision distributed training internship hpc",
    },
    {
      title: "MobileVision.ai: GPU-as-a-Service platform",
      section: "Experience",
      href: "#experience",
      text: "Built a real-time streaming MVP using Redis, PostgreSQL, and WebSockets, and consolidated vision and ML models from several teams into containerized environments for direct inference.",
      extra: "backend docker containers infrastructure database sql realtime",
    },
    {
      title: "Fantasktic.ai: RAG pipelines for EdTech",
      section: "Experience",
      href: "#experience",
      text: "AI Product Intern at Fantasktic.ai, Jun to Aug 2024. Improved the factual accuracy of generated output by 40% by designing RAG pipelines with LangChain, ChromaDB vector search, and custom metadata filtering for context retrieval.",
      extra: "retrieval augmented generation llm education tutoring embeddings internship",
    },
    {
      title: "Fantasktic.ai: product and UX design",
      section: "Experience",
      href: "#experience",
      text: "Built high-fidelity Figma prototypes for interactive LLM tools and ran iterative reviews with key business stakeholders to improve the user experience.",
      extra: "product management ux ui design figma stakeholders",
    },
    {
      title: "NTEP: hierarchical Bayesian rater model",
      section: "Research",
      href: "#research",
      text: "Research with the National Turfgrass Evaluation Program, supervised by Prof. Yuanshuo Qu and advised by Prof. Sehi Lyi. Showed why rater severity and location quality are confounded, designed a shared-photo linking framework to separate them, and specified an identifiable hierarchical Bayesian model with rater, photo-versus-field, location, and genotype-by-environment effects.",
      extra: "statistics pymc bayes probabilistic modelling turfgrass research",
    },
    {
      title: "NTEP: rating portal and USDA grant",
      section: "Projects",
      href: "#projects",
      text: "Developed the NTEP rating portal with Next.js, Strapi, and PostgreSQL, including location-scoped role-based access and photo-calibration sets. Prepared, with Prof. Qu, the project narrative for a multi-institution USDA NIFA DSFAS grant (FY27) with Oregon State and U-Spatial.",
      extra: "web full stack cms rbac aws amplify funding proposal",
    },
    {
      title: "FinFAST: live economic data platform",
      section: "Projects",
      href: "#projects",
      text: "FinFAST provides macroeconomic data charts, policy and market document search, and AI answers on inflation, trade, property, and monetary indicators for China and the US. You can use the live site in the Projects section.",
      extra: "finance economics web app nextjs search ai",
    },
    {
      title: "UROP: deep learning segmentation",
      section: "Research",
      href: "#research",
      text: "Student Researcher in HKUST's Undergraduate Research Opportunities Program, May to Aug 2024. Increased image segmentation accuracy by 12% by evaluating ResNet-50 and EfficientNet with custom data augmentation, quality validation, and hyperparameter tuning. Researched a computer vision pipeline that estimates food volume from images to compute macronutrients and dietary recommendations.",
      extra: "cnn computer vision pytorch nutrition food",
    },
    {
      title: "HKUST: BEng Computer Science",
      section: "Education",
      href: "#home",
      text: "BEng in Computer Science at The Hong Kong University of Science and Technology with a minor in Business and Mathematics, Aug 2023 to Jun 2027. Awarded a 100% full academic admission scholarship for 4 years. Coursework: Data Structures and Algorithms, OOP, Software Engineering, Data Mining, Applied Statistics, Structured Machine Learning, Intermediate Investments.",
      extra: "university degree school study student graduate graduation education gpa",
    },
    {
      title: "University of Helsinki exchange",
      section: "Education",
      href: "#home",
      text: "Study abroad at the University of Helsinki, Finland, from Jan to Jun 2026. Coursework: Information Retrieval, Models of Computation, and Data Science for IoT.",
      extra: "exchange europe finland university study abroad semester",
    },
    {
      title: "Teaching and mentoring",
      section: "Leadership",
      href: "#research",
      text: "Teaching Assistant for the Software Engineering course, co-designing the curriculum for a new course launching in Spring 2027. Mentored 5 CSE undergraduates on academic pathways.",
      extra: "ta teach mentor leadership students",
    },
    {
      title: "Varsity squash and cricket",
      section: "My Life",
      href: "#my-life",
      text: "HKUST varsity athlete in squash and cricket. I represent HKUST in inter-university tournaments, train every week, and analyze opponents with coaches to refine match strategy. The cricket team won the Inter-University League in 2023-2024.",
      extra: "sport sports athlete team hobby hobbies fun champion",
    },
    {
      title: "Hiking, cycling, and cooking",
      section: "My Life",
      href: "#my-life",
      text: "Outside work I hike Hong Kong's trails (Peng Chau and Little Hawaii Trail are favorites), cycle from Sha Tin to Tai Po with friends, and cook on weekends.",
      extra: "hobby hobbies free time weekend outdoors food fun",
    },
    {
      title: "Skills: languages and tools",
      section: "Skills",
      href: "#home",
      text: "Languages: C++, Python, Java, SQL, TypeScript, R, HTML/CSS. Tools: AWS, Kubernetes, Docker, GitHub Actions, Linux, Git, Redis, PostgreSQL, REST APIs, Next.js.",
      extra: "programming stack tech technologies cloud devops",
    },
    {
      title: "Skills: AI and machine learning",
      section: "Skills",
      href: "#home",
      text: "Generative AI (RAG), PyTorch, DeepSpeed, LangChain, BERTopic, ChromaDB, PyMC, Pandas. Certifications: Supervised Machine Learning; Applied Plotting, Charting and Data Representation in Python.",
      extra: "ml ai deep learning llm frameworks libraries certificate",
    },
    {
      title: "Languages spoken and background",
      section: "About",
      href: "#home",
      text: "I speak English fluently and Urdu/Hindi natively. I grew up in Pakistan and moved to Hong Kong for university.",
      extra: "language speak origin from where nationality",
    },
    {
      title: "How to reach me",
      section: "Contact",
      href: "#contact",
      text: "Email me at mzkanani@connect.ust.hk, or find me on LinkedIn and GitHub (ZohairKanani). I'm happy to talk about machine learning, product work, research, or anything you're building.",
      extra: "contact email reach hire hiring linkedin github message",
    },
  ];

  const STOP = new Set(
    "a an and are as at be been but by can could did do does for from had has have how i if in into is it its me my of on or our so than that the their them then there these they this to was we were what when where which who why will with would you your yours about tell show give any some much many".split(
      " "
    )
  );

  /* Query-side expansions for common shorthand. */
  const SYNONYMS = {
    ml: ["machine", "learning"],
    ai: ["ai", "llm", "machine", "learning"],
    llm: ["llm", "rag", "langchain"],
    llms: ["llm", "rag", "langchain"],
    rag: ["rag", "retrieval"],
    nlp: ["nlp", "topic", "sentiment"],
    bayesian: ["bayesian", "pymc", "hierarchical"],
    stats: ["statistic", "bayesian"],
    js: ["typescript", "react"],
    ts: ["typescript"],
    k8s: ["kubernetes"],
    sport: ["squash", "cricket"],
    sports: ["squash", "cricket"],
    gpa: ["scholarship"],
    hire: ["contact", "email"],
    reach: ["contact", "email"],
    phone: ["contact"],
    job: ["intern", "experience"],
    work: ["intern", "experience"],
    internship: ["intern"],
    internships: ["intern"],
    school: ["university", "hkust"],
    college: ["university", "hkust"],
    hobby: ["hobby", "squash", "hiking"],
    hobbies: ["hobby", "squash", "hiking"],
  };

  const stem = (w) => {
    if (w.length <= 3) return w;
    if (w.endsWith("ies") && w.length > 4) return w.slice(0, -3) + "y";
    if (w.endsWith("ing") && w.length > 5) return w.slice(0, -3);
    if (w.endsWith("ed") && w.length > 4) return w.slice(0, -2);
    if (w.endsWith("es") && w.length > 4 && /(ss|x|ch|sh)es$/.test(w)) return w.slice(0, -2);
    if (w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us") && !w.endsWith("is")) return w.slice(0, -1);
    return w;
  };

  const rawTokens = (text) =>
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/c\+\+/g, "cpp")
      .match(/[a-z0-9]+/g) || [];

  const tokenize = (text) => rawTokens(text).filter((t) => !STOP.has(t)).map(stem);

  /* ---- Index ---- */
  const K1 = 1.2;
  const B = 0.75;
  const docs = PASSAGES.map((p) => {
    const tokens = tokenize(`${p.title} ${p.title} ${p.section} ${p.text} ${p.extra || ""}`);
    const tf = new Map();
    tokens.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
    return { ...p, tf, len: tokens.length };
  });
  const N = docs.length;
  const avgdl = docs.reduce((s, d) => s + d.len, 0) / N;
  const df = new Map();
  docs.forEach((d) => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
  const idf = (t) => {
    const n = df.get(t) || 0;
    return Math.log(1 + (N - n + 0.5) / (n + 0.5));
  };

  const expandQuery = (q) => {
    const out = [];
    rawTokens(q).forEach((w) => {
      if (SYNONYMS[w]) out.push(...SYNONYMS[w].map(stem));
      if (!STOP.has(w)) out.push(stem(w));
    });
    return [...new Set(out)];
  };

  const search = (q, k = 3) => {
    const terms = expandQuery(q);
    const scored = docs
      .map((d) => {
        let score = 0;
        const hits = [];
        terms.forEach((t) => {
          const f = d.tf.get(t);
          if (!f) return;
          hits.push(t);
          score += (idf(t) * (f * (K1 + 1))) / (f + K1 * (1 - B + (B * d.len) / avgdl));
        });
        return { doc: d, score, hits };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score);
    return { terms, results: scored.slice(0, k), matched: scored.length };
  };

  /* ---- UI ---- */
  const form = document.getElementById("ask-form");
  const input = document.getElementById("ask-input");
  const list = document.getElementById("ask-results");
  const meta = document.getElementById("ask-meta");
  const sugg = document.getElementById("ask-suggestions");
  const explain = document.getElementById("ask-explain");
  const termsEl = document.getElementById("ask-terms");
  if (!form || !input || !list) return;

  const SUGGESTIONS = [
    "What have you built with RAG?",
    "Bayesian modeling research",
    "Which ML frameworks do you use?",
    "Do you play any sports?",
    "Where do you study?",
    "How can I contact you?",
  ];

  SUGGESTIONS.forEach((s) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ask-suggestion";
    b.textContent = s;
    b.addEventListener("click", () => {
      input.value = s;
      run(s);
      input.focus();
    });
    sugg.appendChild(b);
  });

  const escapeHtml = (s) =>
    s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* Wrap words whose stem matched a query term in <mark>. */
  const highlight = (text, hitSet) =>
    text
      .split(/(\s+)/)
      .map((chunk) => {
        const words = rawTokens(chunk);
        const isHit = words.some((w) => !STOP.has(w) && hitSet.has(stem(w)));
        return isHit ? `<mark>${escapeHtml(chunk)}</mark>` : escapeHtml(chunk);
      })
      .join("");

  const run = (q) => {
    const query = q.trim();
    if (!query) {
      list.innerHTML = "";
      meta.textContent = "";
      if (explain) explain.hidden = true;
      return;
    }

    const t0 = performance.now();
    const { terms, results, matched } = search(query);
    const ms = performance.now() - t0;

    meta.textContent = `${matched} of ${N} passages matched · top ${results.length} shown · BM25 in ${ms.toFixed(2)} ms`;

    if (!results.length) {
      list.innerHTML = `<li class="ask-empty">Nothing in my CV matches that. Try one of the suggestions above, or <a href="#contact">just email me</a>.</li>`;
    } else {
      const top = results[0].score;
      list.innerHTML = results
        .map(({ doc, score, hits }, i) => {
          const pct = Math.max(6, Math.round((score / top) * 100));
          return `<li class="ask-result">
            <span class="ask-rank">#${i + 1}</span>
            <div class="ask-result-head">
              <span class="ask-result-title"><a href="${doc.href}">${escapeHtml(doc.title)}</a></span>
              <span class="ask-score">${doc.section} · score ${score.toFixed(2)}</span>
            </div>
            <div class="ask-bar"><span style="width:${pct}%"></span></div>
            <p class="ask-result-text">${highlight(doc.text, new Set(hits))}</p>
          </li>`;
        })
        .join("");
    }

    if (explain && termsEl) {
      explain.hidden = false;
      termsEl.innerHTML = terms
        .map((t) => {
          const known = df.has(t);
          return `<span class="ask-term${known ? "" : " is-miss"}">${escapeHtml(t)}${
            known ? ` <b>idf ${idf(t).toFixed(2)}</b>` : ""
          }</span>`;
        })
        .join("");
    }
  };

  let timer;
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => run(input.value), 120);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    run(input.value);
  });

  /* Shareable searches: /?q=bayesian#ask */
  const initial = new URLSearchParams(window.location.search).get("q");
  if (initial) {
    input.value = initial;
    run(initial);
  }

  /* "/" jumps to the search box from anywhere on the page. */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || document.activeElement.isContentEditable) return;
    e.preventDefault();
    document.getElementById("ask").scrollIntoView({ behavior: "smooth", block: "start" });
    input.focus({ preventScroll: true });
  });
})();
