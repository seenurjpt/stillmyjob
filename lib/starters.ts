export type Situation = "working" | "preparing";

/** One tap fills the box with a draft the person can edit. */
export const STARTERS: Record<Situation, { label: string; text: string }[]> = {
  working: [
    { label: "BPO / customer support", text: "I work in customer support. I answer calls and chats, solve common problems, update tickets, and pass difficult cases to my senior." },
    { label: "Accountant", text: "I am an accountant. I enter bills in Tally, prepare GST returns, match bank statements, make monthly reports and talk to clients." },
    { label: "Software developer", text: "I am a software developer. I build new features, fix bugs, review code, test my work and discuss requirements with my team." },
    { label: "Bank staff", text: "I work in a bank branch. I help customers at the counter, check documents, open accounts, process loans and work on sales targets." },
    { label: "Teacher", text: "I am a teacher. I teach classes, plan lessons, check homework and exams, and talk to parents." },
    { label: "HR", text: "I work in HR. I shortlist resumes, schedule interviews, handle joining and leave paperwork, and help employees with problems." },
    { label: "Sales / marketing", text: "I work in sales and marketing. I find new customers, make calls and visits, send proposals, run social media posts and follow up." },
    { label: "Data entry / back office", text: "I work in the back office. I enter data in Excel, check forms for mistakes, send emails and prepare daily reports." },
    { label: "Shop owner", text: "I run a shop. I buy stock, deal with suppliers, serve customers, manage staff and keep the accounts." },
  ],
  preparing: [
    { label: "Software developer", text: "I am studying computer science and want to become a software developer. I am learning programming and have made a few small projects." },
    { label: "Bank or government job", text: "I am preparing for bank and government job exams. I have finished my degree and study aptitude, reasoning and general knowledge." },
    { label: "Accountant / CA", text: "I am a commerce student and want to become an accountant or CA. I am learning accounting, tax and Excel." },
    { label: "Teacher", text: "I am training to become a teacher. I am doing my B.Ed and have done some practice teaching." },
    { label: "Digital marketing", text: "I want a job in digital marketing. I am learning social media, ads and content writing." },
    { label: "BPO / customer support", text: "I am looking for my first job in customer support. I can speak Hindi and English and know basic computer work." },
  ],
};

export const EXPERIENCE = ["Less than 1 year", "1 to 3 years", "4 to 8 years", "More than 8 years"];
