"""Career goal definitions with industry skill requirements."""

CAREERS = {
    "digital_marketing": {
        "id": "digital_marketing",
        "title": "Digital Marketing",
        "icon": "Megaphone",
        "description": "Drive brand growth through SEO, paid ads, content and social media.",
        "core_skills": [
            "SEO", "On-page SEO", "Off-page SEO", "Google Analytics 4", "Google Tag Manager",
            "Google Ads", "Meta Ads", "LinkedIn Ads", "Email Marketing", "Marketing Automation",
            "Content Writing", "Copywriting", "Social Media Strategy", "Influencer Marketing",
            "Canva", "Adobe Photoshop Basics", "Conversion Rate Optimization", "A/B Testing",
            "Landing Page Design", "Marketing Funnels", "WordPress", "Keyword Research",
            "Web Analytics", "UTM Tracking",
        ],
        "soft_skills": ["Communication", "Creativity", "Analytical Thinking", "Storytelling"],
        "tools": ["Google Analytics", "HubSpot", "Meta Business Suite", "Mailchimp", "Canva", "SEMrush", "Ahrefs"],
    },
    "data_analyst": {
        "id": "data_analyst",
        "title": "Data Analyst",
        "icon": "BarChart3",
        "description": "Turn raw data into business insights using SQL, Excel, and visualization tools.",
        "core_skills": [
            "SQL", "Joins & Subqueries", "Window Functions", "Excel", "Advanced Excel Formulas",
            "Pivot Tables", "Python", "Pandas", "NumPy", "Matplotlib", "Seaborn",
            "Tableau", "Power BI", "Data Cleaning", "ETL Basics", "Statistics",
            "Hypothesis Testing", "Probability", "Regression Analysis", "Data Visualization",
            "Dashboard Design", "Storytelling with Data", "Google Sheets", "Web Scraping Basics",
        ],
        "soft_skills": ["Problem Solving", "Attention to Detail", "Storytelling", "Business Acumen"],
        "tools": ["SQL", "Tableau", "Power BI", "Excel", "Python", "BigQuery"],
    },
    "business_analyst": {
        "id": "business_analyst",
        "title": "Business Analyst",
        "icon": "Briefcase",
        "description": "Bridge business needs and technology through requirements analysis.",
        "core_skills": [
            "Requirement Gathering", "BRD Writing", "FRD Writing", "User Stories", "Use Cases",
            "SQL", "Excel", "Process Mapping (BPMN)", "Stakeholder Management", "Gap Analysis",
            "Agile Methodology", "Scrum", "JIRA", "Confluence", "Documentation",
            "Data Analysis", "Power BI", "SWOT Analysis", "Cost-Benefit Analysis",
            "UAT", "Wireframing", "Flowcharts", "Visio",
        ],
        "soft_skills": ["Communication", "Critical Thinking", "Negotiation", "Facilitation"],
        "tools": ["JIRA", "Confluence", "Excel", "Power BI", "Visio", "Lucidchart"],
    },
    "teacher": {
        "id": "teacher",
        "title": "Teacher",
        "icon": "GraduationCap",
        "description": "Educate and inspire learners using modern pedagogy and curriculum design.",
        "core_skills": [
            "Lesson Planning", "Classroom Management", "Curriculum Design", "Bloom's Taxonomy",
            "Differentiated Instruction", "Student Assessment", "Formative Assessment",
            "Summative Assessment", "Educational Technology", "Google Classroom",
            "Microsoft Teams for Education", "Public Speaking", "Subject Matter Expertise",
            "Child Psychology", "Learning Disabilities Awareness", "Inclusive Education",
            "Rubric Design", "Parent Communication", "Gamification", "Canva for Educators",
        ],
        "soft_skills": ["Patience", "Empathy", "Communication", "Adaptability"],
        "tools": ["Google Classroom", "MS Office", "Canva", "Zoom", "Kahoot", "Quizizz"],
    },
    "hr_executive": {
        "id": "hr_executive",
        "title": "HR Executive",
        "icon": "Users",
        "description": "Manage talent acquisition, employee engagement and HR operations.",
        "core_skills": [
            "Recruitment", "Talent Sourcing", "Boolean Search", "LinkedIn Recruiting",
            "Interviewing", "Employee Engagement", "HRIS", "Payroll Basics",
            "Performance Management", "OKRs/KPIs", "Labor Laws", "Onboarding",
            "Offboarding", "Compensation & Benefits", "HR Analytics", "MS Excel",
            "Employee Relations", "Diversity & Inclusion", "Training & Development",
            "Conflict Resolution", "HR Documentation",
        ],
        "soft_skills": ["Communication", "Empathy", "Negotiation", "Confidentiality"],
        "tools": ["Workday", "LinkedIn Recruiter", "BambooHR", "Excel", "Naukri Resdex", "Greenhouse"],
    },
    "product_manager": {
        "id": "product_manager",
        "title": "Product Manager",
        "icon": "Compass",
        "description": "Define product vision, roadmap and ship features users love.",
        "core_skills": [
            "Product Strategy", "Product Vision", "User Research", "User Interviews",
            "Roadmapping", "Prioritization (RICE, MoSCoW)", "Agile", "Scrum", "Kanban",
            "Wireframing", "Figma", "PRD Writing", "Data Analysis", "SQL",
            "A/B Testing", "Product Analytics", "Amplitude", "Mixpanel",
            "JIRA", "Customer Journey Mapping", "Competitor Analysis", "Go-To-Market Strategy",
            "Metrics (DAU, MAU, Retention, NPS)", "Stakeholder Management",
        ],
        "soft_skills": ["Leadership", "Communication", "Decision Making", "Empathy"],
        "tools": ["JIRA", "Figma", "Amplitude", "Mixpanel", "Notion", "Productboard"],
    },
    "software_developer": {
        "id": "software_developer",
        "title": "Software Developer",
        "icon": "Code2",
        "description": "Design, build and ship reliable software products.",
        "core_skills": [
            "Data Structures", "Algorithms", "Big-O Analysis", "Git", "GitHub",
            "JavaScript", "TypeScript", "Python", "Java", "HTML/CSS", "React",
            "Node.js", "REST APIs", "GraphQL Basics", "SQL", "MongoDB", "PostgreSQL",
            "System Design", "Object-Oriented Programming", "Design Patterns",
            "Unit Testing", "Integration Testing", "Debugging", "CI/CD",
            "Docker", "Linux Basics", "Cloud Basics (AWS/GCP)", "Authentication & Security",
            "Agile Development",
        ],
        "soft_skills": ["Problem Solving", "Collaboration", "Continuous Learning", "Code Reviews"],
        "tools": ["VS Code", "Git", "Docker", "AWS", "Postman", "GitHub", "Vercel"],
    },
}


def list_careers():
    return [
        {"id": c["id"], "title": c["title"], "icon": c["icon"], "description": c["description"]}
        for c in CAREERS.values()
    ]


def get_career(career_id: str):
    return CAREERS.get(career_id)
