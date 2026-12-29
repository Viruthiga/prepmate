// SAMPLE DATA. Company overviews used only while no backend is connected.
// Hiring rounds change every season, so the interface always asks students to check the official notice.

export const sampleCompanies = [
  {
    id: "tcs",
    name: "TCS",
    fullName: "Tata Consultancy Services",
    headquarters: "Mumbai, India",
    founded: 1968,
    summary:
      "One of India's largest IT services companies, known for hiring fresh graduates in large numbers through the TCS National Qualifier Test (NQT).",
    roles: ["Ninja", "Digital", "Prime"],
    skills: ["Aptitude", "Programming basics", "SQL", "Communication"],
    rounds: [
      {
        name: "National Qualifier Test",
        detail: "Numerical, verbal and reasoning ability, with advanced and coding sections.",
      },
      {
        name: "Technical interview",
        detail: "Your projects, one programming language, OOP and DBMS.",
      },
      { name: "HR interview", detail: "Motivation, flexibility on location and communication." },
    ],
    focus: ["Percentages", "Number series", "SQL", "OOP"],
  },
  {
    id: "infosys",
    name: "Infosys",
    fullName: "Infosys Limited",
    headquarters: "Bengaluru, India",
    founded: 1981,
    summary:
      "A global consulting and IT services company with a large training campus in Mysuru for new graduates.",
    roles: ["System Engineer", "Digital Specialist Engineer", "Specialist Programmer"],
    skills: ["Logical reasoning", "Pseudocode", "Data structures", "English"],
    rounds: [
      {
        name: "Online assessment",
        detail: "Reasoning, mathematical ability, verbal ability and pseudocode.",
      },
      {
        name: "Technical interview",
        detail: "Problem solving, projects and core computer science.",
      },
      { name: "HR interview", detail: "Communication, teamwork and career goals." },
    ],
    focus: ["Syllogisms", "Permutations", "Data structures", "Algorithms"],
  },
  {
    id: "wipro",
    name: "Wipro",
    fullName: "Wipro Limited",
    headquarters: "Bengaluru, India",
    founded: 1945,
    summary:
      "An IT services and consulting company that recruits engineering graduates through national-level campus drives.",
    roles: ["Project Engineer", "Turbo"],
    skills: ["Aptitude", "Written English", "Coding", "Core subjects"],
    rounds: [
      {
        name: "Online assessment",
        detail: "Aptitude, written communication and a coding section.",
      },
      { name: "Technical discussion", detail: "Coding answers, projects and core subjects." },
      { name: "HR discussion", detail: "Background, relocation and expectations." },
    ],
    focus: ["Speed and distance", "Grammar", "DBMS", "OOP"],
  },
  {
    id: "accenture",
    name: "Accenture",
    fullName: "Accenture plc",
    headquarters: "Dublin, Ireland",
    founded: 1989,
    summary:
      "A global professional services company with a large technology workforce in India and a focus on client-facing roles.",
    roles: ["Associate Software Engineer", "Advanced Associate Software Engineer"],
    skills: ["Critical reasoning", "Cloud basics", "Coding", "Spoken English"],
    rounds: [
      {
        name: "Cognitive and technical assessment",
        detail: "Reasoning, verbal ability, pseudocode, networking and cloud basics.",
      },
      {
        name: "Coding and communication",
        detail: "A coding assessment and a separate communication assessment.",
      },
      { name: "Interview", detail: "Projects, behaviour and communication in one conversation." },
    ],
    focus: ["Profit and loss", "Directions", "Computer networks", "Web"],
  },
  {
    id: "cognizant",
    name: "Cognizant",
    fullName: "Cognizant Technology Solutions",
    headquarters: "Teaneck, New Jersey, USA",
    founded: 1994,
    summary:
      "A technology services company with major delivery centres in India, hiring graduates through its GenC programmes.",
    roles: ["GenC", "GenC Elevate", "GenC Next"],
    skills: ["Aptitude", "Java or Python", "SQL", "Problem solving"],
    rounds: [
      {
        name: "Communication and aptitude",
        detail: "English communication with quantitative and logical ability.",
      },
      {
        name: "Technical assessment",
        detail: "Programming, SQL and web basics, depending on the role.",
      },
      { name: "Interview", detail: "Technical and HR questions, usually in one sitting." },
    ],
    focus: ["Interest", "Blood relations", "SQL", "Python"],
  },
];
