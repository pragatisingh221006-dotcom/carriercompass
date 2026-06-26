"""Career goal definitions with industry skill requirements."""

CAREERS = {
    "digital_marketing": {
        "id": "digital_marketing",
        "title": "Digital Marketing",
        "icon": "Megaphone",
        "description": "Drive brand growth through SEO, paid ads, content and social media.",
        "core_skills": ["SEO", "Google Analytics", "Meta Ads", "Content Writing", "Email Marketing", "Social Media Strategy", "Canva", "Copywriting", "Google Ads"],
        "soft_skills": ["Communication", "Creativity", "Analytical Thinking"],
        "tools": ["Google Analytics", "HubSpot", "Meta Business Suite", "Mailchimp", "Canva"],
    },
    "data_analyst": {
        "id": "data_analyst",
        "title": "Data Analyst",
        "icon": "BarChart3",
        "description": "Turn raw data into business insights using SQL, Excel, and visualization tools.",
        "core_skills": ["SQL", "Excel", "Python", "Tableau", "Power BI", "Statistics", "Data Cleaning", "Pandas", "Data Visualization"],
        "soft_skills": ["Problem Solving", "Attention to Detail", "Storytelling"],
        "tools": ["SQL", "Tableau", "Power BI", "Excel", "Python"],
    },
    "business_analyst": {
        "id": "business_analyst",
        "title": "Business Analyst",
        "icon": "Briefcase",
        "description": "Bridge business needs and technology through requirements analysis.",
        "core_skills": ["Requirement Gathering", "SQL", "Excel", "Process Mapping", "Stakeholder Management", "Agile", "JIRA", "Documentation", "Data Analysis"],
        "soft_skills": ["Communication", "Critical Thinking", "Negotiation"],
        "tools": ["JIRA", "Confluence", "Excel", "Power BI", "Visio"],
    },
    "teacher": {
        "id": "teacher",
        "title": "Teacher",
        "icon": "GraduationCap",
        "description": "Educate and inspire learners using modern pedagogy and curriculum design.",
        "core_skills": ["Lesson Planning", "Classroom Management", "Curriculum Design", "Student Assessment", "Educational Technology", "Public Speaking", "Subject Matter Expertise"],
        "soft_skills": ["Patience", "Empathy", "Communication"],
        "tools": ["Google Classroom", "MS Office", "Canva", "Zoom"],
    },
    "hr_executive": {
        "id": "hr_executive",
        "title": "HR Executive",
        "icon": "Users",
        "description": "Manage talent acquisition, employee engagement and HR operations.",
        "core_skills": ["Recruitment", "Employee Engagement", "HRIS", "Payroll", "Performance Management", "Labor Laws", "Onboarding", "MS Excel"],
        "soft_skills": ["Communication", "Empathy", "Negotiation"],
        "tools": ["Workday", "LinkedIn Recruiter", "BambooHR", "Excel"],
    },
    "product_manager": {
        "id": "product_manager",
        "title": "Product Manager",
        "icon": "Compass",
        "description": "Define product vision, roadmap and ship features users love.",
        "core_skills": ["Product Strategy", "User Research", "Roadmapping", "Agile", "Wireframing", "Data Analysis", "A/B Testing", "JIRA", "SQL"],
        "soft_skills": ["Leadership", "Communication", "Decision Making"],
        "tools": ["JIRA", "Figma", "Amplitude", "Mixpanel", "Notion"],
    },
    "software_developer": {
        "id": "software_developer",
        "title": "Software Developer",
        "icon": "Code2",
        "description": "Design, build and ship reliable software products.",
        "core_skills": ["Data Structures", "Algorithms", "Git", "JavaScript", "Python", "REST APIs", "SQL", "System Design", "Testing", "Cloud Basics"],
        "soft_skills": ["Problem Solving", "Collaboration", "Continuous Learning"],
        "tools": ["VS Code", "Git", "Docker", "AWS", "Postman"],
    },
}


def list_careers():
    return [
        {"id": c["id"], "title": c["title"], "icon": c["icon"], "description": c["description"]}
        for c in CAREERS.values()
    ]


def get_career(career_id: str):
    return CAREERS.get(career_id)
