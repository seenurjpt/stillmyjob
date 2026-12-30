// Public "Will AI replace ...?" pages, one per role in lib/roles.ts.
// The ratings are our own editorial judgement for a typical week. The score comes from the same code as a personal report.
import { ROLES } from "./roles";
import { scoreJob, type ExposureLevel, type ProtectionLevel, type Rating, type Score } from "./scoring";

export const REVIEWED = "2026-12-30";

/**
 * Each task has a five-letter rating and a reason, in the same order as the role's tasks.
 * Letter: how much AI can do (n none, l low, p partial, h high, a nearly all).
 * Digits: protection from physical work, accountability, relationships, cost of mistakes (0 none, 1 some, 2 strong).
 */
type Draft = { slug: string; plural: string; answer: string; tasks: [string, string][]; steps: string[]; ask: [string, string] };

const DRAFTS: Record<string, Draft> = {
  "Accountant": {
    slug: "accountant", plural: "accountants",
    answer: "Not the whole job, but the bookkeeping half is changing fast. Entries, matching and standard reports can mostly be automated, while signing off, handling notices and advising clients still need a person.",
    tasks: [
      ["a0001", "Software can already read a bill, pick the ledger and post the entry. Someone still has to catch the odd ones."],
      ["h0202", "AI can fill in and cross-check a return, but a person answers to the client and the tax department if it is wrong."],
      ["h0001", "Matching two lists is what software does best. The unexplained differences still need someone who knows the business."],
      ["h0100", "Drafting a standard report is quick for AI. Explaining why the numbers moved takes someone who knows the company."],
      ["l0120", "Clients want a person who knows their history, especially when cash is tight or a notice arrives."],
    ],
    steps: ["Let software do the first pass on entries and matching, and become the person who reviews it.", "Take on work with judgement in it: notices, audits, cash flow and tax planning.", "Learn to explain numbers to an owner in plain words. That is what clients pay for."],
    ask: ["Is Tally work safe from AI?", "Typing entries into Tally is one of the most exposed parts of the job. Knowing whether an entry is right, and what it means for tax, is much safer. Move towards checking and advising."],
  },
  "Data entry operator": {
    slug: "data-entry-operator", plural: "data entry operators",
    answer: "This is one of the most exposed jobs we looked at. Most of the week is moving information from one place to another, and AI can now read forms, scans and handwriting well enough to do much of it.",
    tasks: [
      ["a0000", "Reading a document and typing it into fields is now a standard software feature."],
      ["h0101", "AI finds missing and mismatched fields quickly. A person is still needed where a mistake is costly."],
      ["a0000", "A daily report from clean data can be fully automatic."],
      ["h0010", "Sorting mail and filing is easy to automate. Messages that need tact are not."],
    ],
    steps: ["Learn Excel properly: formulas, lookups, pivots and cleaning messy data.", "Offer to be the person who checks what the software entered and fixes the exceptions.", "Use the knowledge you already have of one field, such as billing or medical records, to move into operations there."],
    ask: ["Should I still learn data entry?", "Not as a long-term career on its own. As a first job it can teach you how a business runs, but plan your next step early, for example towards Excel reporting, billing or operations."],
  },
  "Office admin / receptionist": {
    slug: "office-admin-receptionist", plural: "office admins and receptionists",
    answer: "Partly. Calendars, records and routine calls can be automated, but a workplace still needs someone present who can deal with people and fix small problems on the spot.",
    tasks: [
      ["p1020", "AI can answer common calls. Welcoming a visitor and reading the situation is done in person."],
      ["h0010", "Finding a free slot and booking travel is easy for AI. Settling clashes between busy people is less so."],
      ["h0100", "Naming, sorting and finding files is work software does well."],
      ["p0110", "AI can compare prices and draft orders. Vendors still respond to a person who follows up."],
      ["l1020", "The problems are small, varied and in the building. That is hard to automate."],
    ],
    steps: ["Use AI for minutes, travel plans and drafts, so your time goes to people.", "Own something visible, such as vendors, events or facilities.", "Learn basic HR or accounts work, which often sits next to this role."],
    ask: ["Will AI answer all the office phones?", "It can take many routine calls. Offices that deal with clients, patients or visitors usually still want a person who can handle the unusual ones."],
  },
  "HR executive": {
    slug: "hr-executive", plural: "HR executives",
    answer: "Not fully. Screening and paperwork are very exposed, but interviews, conflict and trust are the heart of HR and stay with people.",
    tasks: [
      ["h0101", "AI can sort hundreds of resumes in minutes. A person must still check for unfair or silly rejections."],
      ["p0120", "AI can schedule and suggest questions. Judging a person, and selling them the job, is human work."],
      ["h0100", "Joining letters and leave records follow fixed rules, so they are easy to automate."],
      ["l0220", "People share real problems with someone they trust, and the company must answer for how it responds."],
      ["h0101", "Collecting inputs can be automated, but a wrong salary causes real trouble, so someone must check."],
    ],
    steps: ["Learn how screening tools decide, so you can question their results.", "Build skill in difficult conversations, grievances and labour law basics.", "Move from processing people to planning: retention, training and manager support."],
    ask: ["Will AI reject resumes without HR?", "Some systems already filter automatically. That makes a person who can check the filter for mistakes and bias more useful, not less."],
  },
  "Government clerk": {
    slug: "government-clerk", plural: "government clerks",
    answer: "The tasks are exposed, but the job usually changes more slowly than in private offices. Files and letters can be automated, while rules, sign-offs and public service slow that down.",
    tasks: [
      ["h0201", "AI can check forms and summarise files. An official still has to be answerable for the decision."],
      ["h0100", "Standard letters and notes are easy for AI to draft in the right format."],
      ["p1120", "Portals and chatbots help some people. Many still need someone at the counter to guide them."],
      ["h0100", "Keeping records current is routine digital work once files are online."],
    ],
    steps: ["Become the person in your office who is good with the new portals and digital files.", "Learn the rules deeply. Knowing which rule applies is harder to automate than typing the note.", "Use departmental exams to move towards roles with decisions and public contact."],
    ask: ["Are government jobs safe from AI?", "They are usually more secure than similar private jobs because of how they are set up. But fewer new clerical posts is a real possibility, so do not count on the role staying the same."],
  },
  "Lawyer": {
    slug: "lawyer", plural: "lawyers",
    answer: "Unlikely as a whole, but junior work is changing. Research and first drafts are exposed, while court, strategy and client trust are not. AI also invents case citations, so checking matters.",
    tasks: [
      ["h0101", "AI finds and summarises cases quickly, but it can make them up. Every citation needs checking."],
      ["h0202", "First drafts are fast. The lawyer still answers for every clause."],
      ["l1222", "Only a qualified person may argue, and reading a judge or witness is live human work."],
      ["l0222", "Clients need judgement, confidentiality and someone who takes responsibility."],
      ["h0101", "Tracking dates and papers is easy to automate, though a missed deadline is serious."],
    ],
    steps: ["Use AI for first drafts, and get known for careful checking.", "Get into court, negotiation and client meetings as early as you can.", "Pick a field where local practice and relationships matter."],
    ask: ["Should law students worry about AI?", "Expect fewer hours of basic research and more pressure to show judgement early. Moot courts, internships with real client contact and strong drafting review skills will help."],
  },
  "Bank clerk / teller": {
    slug: "bank-clerk", plural: "bank clerks and tellers",
    answer: "A large part of this work is already moving to apps and machines, and AI speeds that up. What stays is helping people who are stuck, checking doubtful cases and building trust.",
    tasks: [
      ["p1101", "UPI, apps and cash machines took much of this before AI. The cash that remains needs a careful person."],
      ["h0201", "Document checks can be automated, but the bank must answer for who it lets in."],
      ["h0020", "Chatbots handle simple questions. Worried or older customers often want a person."],
      ["p0120", "AI can suggest who may want what. People buy a loan or deposit from someone they trust."],
    ],
    steps: ["Move towards loans, customer advice or compliance.", "Learn to spot fraud. It is a growing problem and needs human judgement.", "Take the promotion exams while the clerical role is still a good base."],
    ask: ["Are bank clerk exams still worth it?", "They can be, if you treat the post as a way into officer, credit or compliance work. The routine counter work itself is likely to keep shrinking."],
  },
  "Bank PO / manager": {
    slug: "bank-po", plural: "bank POs and managers",
    answer: "Mostly no. AI will prepare more of the analysis, but lending decisions, staff and important customers need a person who is answerable.",
    tasks: [
      ["h0212", "AI can score an application. A person must own the decision, and the bad loan if it fails."],
      ["l0120", "Large customers stay because of people, not software."],
      ["l0120", "Motivating a tired team and settling disputes is human work."],
      ["p0110", "AI can find leads and track numbers. The branch still has to win the business."],
      ["h0201", "AI can scan reports and flag gaps. Someone must sign and act on them."],
    ],
    steps: ["Learn how credit models work, so you know when to overrule one.", "Build strength in small business lending, where local knowledge counts.", "Get good at managing people. It is the least exposed part of the job."],
    ask: ["Can AI approve loans on its own?", "For small, standard loans much of the process can already be automatic. Larger or unusual loans still need a person who understands the borrower and takes responsibility."],
  },
  "Insurance agent": {
    slug: "insurance-agent", plural: "insurance agents",
    answer: "Not agents who are trusted advisers. Simple policies are moving online and forms can be automated, but people still want a person for big decisions and for claims.",
    tasks: [
      ["p0020", "AI can find and rank leads. Most agents still grow through people who recommend them."],
      ["p0120", "AI can compare policies. Trust closes the sale, especially for life and health cover."],
      ["h0101", "Filling in forms is easy to automate. Wrong details can sink a claim, so check them."],
      ["h0010", "Reminders can be automatic. A personal call still saves some renewals."],
      ["p0121", "Families remember who helped them at a bad time. That is hard to replace."],
    ],
    steps: ["Be the agent who helps with claims, and let customers know it.", "Let software handle reminders and paperwork.", "Focus on cover that needs explaining, such as health, business and family planning."],
    ask: ["Will people just buy insurance online?", "Many will for simple cover such as vehicles. For products that are harder to understand, advice still matters, as long as it is honest and useful."],
  },
  "Software developer": {
    slug: "software-developer", plural: "software developers",
    answer: "AI is changing this job faster than most, but writing code is only part of it. Routine features and tests are exposed. Deciding what to build, and being answerable when it breaks, is not.",
    tasks: [
      ["h0101", "AI writes standard features quickly. It struggles more with large, old or unusual systems."],
      ["h0101", "It finds many common bugs. The hard ones need someone who understands the whole system."],
      ["h0100", "AI can write tests and flag problems, but someone must decide what is safe to release."],
      ["l0120", "Finding out what people really need takes conversation and trust."],
      ["p0102", "AI offers options. Choosing one the team can live with for years takes experience."],
    ],
    steps: ["Use AI coding tools daily, and get good at reviewing what they write.", "Learn system design, security and how your product makes money.", "If you are new, build and run real projects. Finishing something is better proof than a certificate."],
    ask: ["Should freshers still choose software?", "Yes if you enjoy it, but expect a tougher start. Entry work such as simple features and manual testing is the most exposed, so aim to show you can own a problem from start to finish."],
  },
  "Software tester (QA)": {
    slug: "software-tester", plural: "software testers",
    answer: "Manual, scripted testing is very exposed. Testers who understand users, risk and automation are in a much better place.",
    tasks: [
      ["h0000", "Following fixed steps and noting the result is easy to automate."],
      ["h0000", "AI can write long lists of test cases from a requirement. Picking the ones that matter is harder."],
      ["h0010", "Logging and rechecking bugs can be automated. Convincing a team that one matters still takes a person."],
      ["h0001", "AI writes test scripts well, though they need care to stay reliable."],
      ["l0110", "Agreeing on what is good enough to release is a human discussion."],
    ],
    steps: ["Learn one test automation tool well, and use AI to write scripts faster.", "Get good at exploring a product the way a confused or careless user would.", "Move towards security, performance or payments, where a missed bug is expensive."],
    ask: ["Is manual testing dead?", "Scripted manual testing is shrinking. Exploring a product with a sharp eye is still valuable, but few companies will pay for only that, so add automation."],
  },
  "IT support": {
    slug: "it-support", plural: "IT support staff",
    answer: "Partly. Password resets and common questions can be handled by AI, but hardware, networks and stressed users still need someone who can turn up and sort it out.",
    tasks: [
      ["h0010", "AI can solve common tickets from past answers. Unclear problems still reach a person."],
      ["h1001", "Accounts and access can be automated. Physical set-up cannot."],
      ["l2001", "Someone has to be there to find the bad cable or replace the part."],
      ["a0000", "Turning a fixed ticket into a guide is an easy job for AI."],
    ],
    steps: ["Move towards networks, cloud or security.", "Learn to set up and look after the AI help tools your company buys.", "Keep your hands-on skills. They are the hardest part to automate."],
    ask: ["Is the help desk a good first job now?", "It can be, because you see how a whole company works. Choose a place where you also touch networks or cloud, not only password resets."],
  },
  "Data analyst": {
    slug: "data-analyst", plural: "data analysts",
    answer: "The technical half is exposed, the thinking half less so. AI can write queries and charts, but it does not know which question matters or when the data is misleading.",
    tasks: [
      ["h0001", "AI writes the code to clean and join data. Knowing why the numbers look wrong takes context."],
      ["h0000", "Standard charts and dashboards can be made from a plain request."],
      ["p0111", "AI can answer the question asked. A good analyst notices it is the wrong question."],
      ["l0120", "Managers act on findings when they trust the person explaining them."],
    ],
    steps: ["Learn one business area deeply, such as pricing, supply or credit.", "Use AI for queries, then spend the saved time checking and explaining.", "Practise giving a recommendation, not only a chart."],
    ask: ["Do analysts still need SQL?", "Yes. You do not have to type every query, but you must be able to read one and spot why it is wrong."],
  },
  "Project manager": {
    slug: "project-manager", plural: "project managers",
    answer: "Unlikely for those who really lead. AI can write plans, notes and status reports, but getting people to agree and deliver is still a human job.",
    tasks: [
      ["p0110", "AI drafts a plan quickly. It does not know who is overloaded or who will be late."],
      ["l0120", "Finding out what is really stuck, and getting it moving, depends on relationships."],
      ["a0100", "Status reports can be built from the team's tools almost automatically."],
      ["l0220", "Telling a client the bad news, and keeping them, takes trust."],
    ],
    steps: ["Hand notes, minutes and status reports to AI.", "Get closer to the product or the money, so you are not only passing on messages.", "Build a name for calm handling of clients and trouble."],
    ask: ["Which project managers are most at risk?", "Those whose week is mostly collecting updates and sending reports. If you decide, negotiate and take responsibility, you are far less exposed."],
  },
  "BPO / call centre agent": {
    slug: "bpo-call-centre", plural: "BPO and call centre agents",
    answer: "Many of the tasks, yes. Simple calls, chats and ticket notes are among the easiest work for AI to take on. Angry, unusual and sensitive cases still need a person.",
    tasks: [
      ["h0010", "Voice AI can now handle many simple calls. Accents, noise and emotion still trip it up."],
      ["a0010", "Most routine chats and emails can be answered from a help guide, which suits AI."],
      ["a0000", "Call notes and ticket updates can be written automatically."],
      ["l0121", "An upset customer wants to be heard by someone who can actually fix it."],
      ["h0000", "Deciding where a case should go is a simple sorting task for software."],
    ],
    steps: ["Ask to work on escalations, complaints or key accounts.", "Move towards quality, training or managing the AI agents themselves.", "Build deep knowledge of one field, such as insurance, travel or healthcare."],
    ask: ["Should I leave my BPO job because of AI?", "Not in a panic. Use the job while you have it: move to harder cases, learn a field and save some money. Avoid staying for years on a process that is only simple scripts."],
  },
  "Telecaller": {
    slug: "telecaller", plural: "telecallers",
    answer: "Highly exposed. Calling a list with a fixed script is work that voice AI is built for. Building real interest and closing a sale is safer.",
    tasks: [
      ["a0010", "AI can call thousands of numbers at once and never gets tired."],
      ["p0020", "It can answer standard doubts. People still open up more to someone who listens."],
      ["a0000", "Updating a call record is easy to automate."],
      ["p0020", "A warm follow-up from a real person often makes the difference."],
    ],
    steps: ["Move from cold lists to warm leads and closing.", "Learn a product well enough to advise, not only to read a script.", "Aim for inside sales or customer success, where relationships count."],
    ask: ["Is telecalling a good job for freshers?", "It teaches confidence and handling rejection, which are useful. Treat it as a short first step and move into sales as soon as you can."],
  },
  "Sales executive (field)": {
    slug: "sales-executive", plural: "field sales executives",
    answer: "Mostly no. Field sales runs on visits, trust and negotiation. AI will plan routes, find leads and write reports, which leaves more time to sell.",
    tasks: [
      ["l2020", "Being there, seeing the shelf and knowing the owner cannot be done by software."],
      ["l0120", "AI can suggest a price. Closing depends on reading the other person."],
      ["p0020", "Finding and ranking leads is a good use of AI. The first meeting is still yours."],
      ["h0110", "Reports can be automatic. Getting an overdue payment takes a relationship."],
    ],
    steps: ["Let AI plan visits and write reports.", "Keep good notes on every customer. That knowledge is your value.", "Move towards larger accounts, where decisions are slow and personal."],
    ask: ["Will online ordering replace field sales?", "Repeat orders are moving to apps. New products, new shops, disputes and payments still bring a person through the door."],
  },
  "Shop owner / retailer": {
    slug: "shop-owner", plural: "shop owners",
    answer: "AI is unlikely to replace you. Online shopping and quick delivery are the bigger threat, and AI can help a small shop with stock, accounts and marketing.",
    tasks: [
      ["l2020", "Regular customers come for service, advice and familiarity."],
      ["p1101", "AI can predict what will sell. You still know your street, festivals and customers best."],
      ["l0120", "Credit and good terms come from years of trust."],
      ["l1120", "Hiring, training and trusting helpers is personal."],
      ["h0101", "Billing and accounts are easy to automate, and it is worth doing."],
    ],
    steps: ["Start with billing and stock software. It pays back quickly.", "Take orders on WhatsApp and deliver nearby.", "Offer what a warehouse cannot: advice, fitting, repair, credit or freshness."],
    ask: ["How can a small shop use AI?", "Good first uses are writing offers for WhatsApp, checking which items are slow, and keeping accounts. Start with one and see if it saves you time."],
  },
  "Digital marketer": {
    slug: "digital-marketer", plural: "digital marketers",
    answer: "The production work is very exposed: posts, ad copy and reports. Knowing the customer, choosing the message and owning the result are what keep a marketer valuable.",
    tasks: [
      ["a0000", "AI can write dozens of versions in a minute. Most sound alike without a person's taste."],
      ["h0101", "Ad platforms already set bids and audiences. Someone must still watch the money."],
      ["h0000", "Pulling numbers into a report is easy to automate."],
      ["p0110", "AI gives ideas. Choosing one bold idea and defending it is human work."],
      ["l0120", "Clients stay with people who understand their business."],
    ],
    steps: ["Link your work to sales, not likes.", "Talk to real customers often. AI has not met them.", "Learn testing and tracking, so you can prove what works."],
    ask: ["Is digital marketing still a good career?", "Yes, if you can show results. A person who only writes posts or presses the ad buttons will find it harder every year."],
  },
  "Graphic designer": {
    slug: "graphic-designer", plural: "graphic designers",
    answer: "Quick social posts and banners are very exposed. Brand thinking, taste and understanding a client who cannot explain what they want are much harder to replace.",
    tasks: [
      ["h0000", "Templates and image AI can produce these in seconds, though many look the same."],
      ["p0110", "AI gives many options. A brand needs one idea that fits, and that no one else owns."],
      ["h0010", "Small edits are getting faster. Guessing what vague feedback means is still hard."],
      ["l0020", "Listening and asking good questions is where the real design starts."],
    ],
    steps: ["Use image AI for rough ideas, then finish with your own craft.", "Move from single posts to whole brands, packaging or product design.", "Show your thinking in your portfolio, not only the final picture."],
    ask: ["Will clients just use AI for design?", "Many small clients will for simple posts. They come back when it has to look right, match everywhere or stand out."],
  },
  "Content writer": {
    slug: "content-writer", plural: "content writers",
    answer: "General articles and web copy are among the most exposed work there is. Writers with first-hand knowledge, original reporting or a strong voice are in a better place.",
    tasks: [
      ["a0000", "AI writes a passable general article in seconds, so a passable article is worth little."],
      ["h0001", "It collects background quickly but makes mistakes. Real interviews are still yours."],
      ["h0100", "Grammar and structure are easy for AI. Judging whether a piece is true and worth reading is not."],
      ["p0020", "Clients want someone who understands their goals and pushes back on weak ideas."],
    ],
    steps: ["Choose a field and learn it well enough to have opinions.", "Add what AI cannot: interviews, tests, photos and real experience.", "Offer strategy and editing, not a price per word."],
    ask: ["Can freelancers still earn from writing?", "Yes, but rates for general content are under pressure. Specialist, technical and personal writing hold up better."],
  },
  "Video editor": {
    slug: "video-editor", plural: "video editors",
    answer: "Basic cutting, captions and short clips are quickly being automated. Pace, emotion and storytelling still depend on a good editor.",
    tasks: [
      ["p0010", "AI removes silences and picks takes. Rhythm and feeling are still an editor's choice."],
      ["h0000", "Captions, music and simple effects are now close to one click."],
      ["h0000", "Turning a long video into shorts is a popular use of AI."],
      ["l0020", "Working out what the client is really trying to say is a conversation."],
    ],
    steps: ["Let AI do captions, rough cuts and clips.", "Study storytelling, not only software.", "Work in longer or higher-value video, such as ads, films and courses."],
    ask: ["Will AI video replace editors?", "It creates more footage, and someone must still choose, shape and fix it. Editors who only follow instructions are more exposed than those who shape the story."],
  },
  "School teacher": {
    slug: "teacher", plural: "teachers",
    answer: "Very unlikely. AI can help with lesson plans, worksheets and checking, but a class of children needs a trusted adult in the room.",
    tasks: [
      ["l1122", "AI can explain a topic. It cannot hold the attention of forty children."],
      ["h0010", "Plans, worksheets and examples are quick to draft, and worth adapting to your class."],
      ["h0110", "AI can check many answers. A teacher still knows what a mistake says about the child."],
      ["n1222", "Safety, behaviour and encouragement depend on a real relationship."],
      ["l0120", "Parents want to talk to the person who knows their child."],
    ],
    steps: ["Use AI for worksheets and question papers, and take the time back.", "Learn how pupils use AI, so you can set work that still makes them think.", "Build your skill in class management and mentoring. It is your strongest protection."],
    ask: ["Will AI tutors replace schools?", "They can help with practice at home. School is also about safety, friends, discipline and motivation, which an app does not provide."],
  },
  "Tutor / coaching teacher": {
    slug: "tutor", plural: "tutors and coaching teachers",
    answer: "More exposed than school teachers, because AI can explain and solve doubts at any hour. Tutors who motivate, plan and keep a student on track are still worth paying for.",
    tasks: [
      ["p0020", "AI answers doubts patiently at midnight. Many students still learn better with a person."],
      ["h0000", "Notes and tests on a known syllabus are easy for AI to produce."],
      ["h0000", "Checking standard tests can be mostly automatic."],
      ["l0020", "Keeping a worried student going until the exam is human work."],
    ],
    steps: ["Let AI make practice papers, and spend class time on weak areas.", "Sell results and personal attention, not notes.", "Track each student closely and talk to parents often."],
    ask: ["Is AI better than coaching?", "For quick doubts it can be. For discipline, exam strategy and confidence, a good teacher still does more."],
  },
  "Nurse": {
    slug: "nurse", plural: "nurses",
    answer: "No, not in any realistic near future. Nursing is hands-on, high-stakes and personal. AI can mainly take away some of the paperwork.",
    tasks: [
      ["n2222", "Washing, moving and comforting a patient needs hands and kindness."],
      ["l2212", "AI can warn about a wrong dose. A trained person gives it and answers for it."],
      ["h0102", "Notes can be drafted from speech, which gives time back."],
      ["l1212", "Spotting a change and speaking up is a judgement made at the bedside."],
      ["n0120", "Families need a person at a hard moment."],
    ],
    steps: ["Use digital records and AI notes to cut writing time.", "Specialise, for example in intensive care, theatre or elderly care.", "Learn the new monitoring tools, so you can tell when they are wrong."],
    ask: ["Is nursing a safe career from AI?", "It is one of the least exposed jobs on our list. Long hours and staffing are bigger concerns than AI."],
  },
  "Doctor": {
    slug: "doctor", plural: "doctors",
    answer: "No, but the work will change. AI can help read scans, suggest causes and write notes. Examining, deciding and taking responsibility stay with the doctor.",
    tasks: [
      ["p2222", "AI can suggest causes and read some scans well. The examination and the final call are the doctor's."],
      ["l0222", "Patients need to understand and trust the plan, and someone must be answerable."],
      ["n2212", "Procedures need trained hands and quick judgement."],
      ["h0202", "Notes can be drafted automatically, but every prescription must be checked."],
    ],
    steps: ["Use AI for notes and as a second opinion, never the only one.", "Protect time for listening. It is what patients value most.", "Learn where AI tools fail, especially for patients unlike those they were trained on."],
    ask: ["Which medical fields will AI change most?", "Those built around images and patterns, such as radiology and pathology, are changing first. That mostly means doctors working with AI, not being replaced by it."],
  },
  "Civil / site engineer": {
    slug: "civil-engineer", plural: "civil and site engineers",
    answer: "Mostly no. Estimates, quantities and reports can be automated in part, but a site needs someone who can see what is wrong and is responsible for safety.",
    tasks: [
      ["l2212", "Every site is different, and mistakes can hurt people. Someone must be there."],
      ["p0102", "AI can measure drawings and find clashes. An engineer must confirm them."],
      ["h0101", "First estimates and daily reports are quick for AI to draft."],
      ["l1120", "Getting contractors to do it right, and on time, takes presence and respect."],
    ],
    steps: ["Learn digital drawing and quantity tools, and check their output on site.", "Build a record in safety and quality.", "Learn contracts and billing, which lead to project management."],
    ask: ["Is civil engineering safe from AI?", "Site work is well protected. Office roles that only draft or count quantities are more exposed, so keep some site experience."],
  },
  "Electrician / technician": {
    slug: "electrician", plural: "electricians and technicians",
    answer: "Very unlikely. The work happens in real buildings that are all different. AI may help find a fault, but it cannot open the panel and fix it.",
    tasks: [
      ["l2102", "AI can suggest causes from a photo. Testing it safely is done by hand."],
      ["n2102", "Wiring and repair in tight, messy places is beyond today's robots."],
      ["l1120", "People let someone they trust into their home."],
      ["h0000", "Parts lists, bills and records are easy to automate."],
    ],
    steps: ["Add skills in solar, EV charging, inverters or smart homes.", "Use your phone for bills, reminders and customer reviews.", "Get certified. It lets you charge more and take bigger jobs."],
    ask: ["Is a trade safer than an office job?", "From AI, often yes, because it is physical and different every day. Income can be uneven, so good customers and a speciality matter."],
  },
  "Driver / delivery partner": {
    slug: "driver", plural: "drivers and delivery partners",
    answer: "Not soon on most Indian roads. Self-driving works in some limited areas abroad, but busy, unpredictable streets are much harder. App rules and pay affect drivers more today.",
    tasks: [
      ["l2102", "Mixed traffic, poor markings and sudden obstacles are still very hard for self-driving systems."],
      ["n2010", "Stairs, gates and handing over the right parcel need a person."],
      ["a0000", "Routes and status updates are already mostly automatic."],
      ["p0110", "Simple payments are automatic. A lost address or an upset customer is not."],
    ],
    steps: ["Keep a clean record and good ratings.", "Learn to drive heavier or special vehicles, which pay better.", "Look at regular contracts, such as schools, companies or tourism, instead of only apps."],
    ask: ["When will self-driving cars replace drivers in India?", "Nobody can give an honest date. Technology, roads, rules and cost all have to line up, and highway freight may change before city driving."],
  },
  "Factory / machine operator": {
    slug: "factory-worker", plural: "factory and machine operators",
    answer: "It depends on the factory. Robots and sensors are a bigger factor here than chat-style AI. Repetitive work in large plants is exposed, while varied work and repair are safer.",
    tasks: [
      ["p2001", "Sensors can watch a machine. Someone still has to act when it jams."],
      ["l2000", "Robots do this in large plants. In smaller ones people are often cheaper and more flexible."],
      ["h1001", "Cameras with AI are good at spotting defects on a steady line."],
      ["n2001", "Fixing and cleaning real machines is hands-on, varied work."],
    ],
    steps: ["Learn maintenance. The people who fix machines are the last to go.", "Ask for training on CNC, PLC or robot operation.", "Learn quality and safety systems, which lead to supervisor roles."],
    ask: ["Will robots take factory jobs in India?", "Some, mainly in large plants with steady, repeated work. How fast it happens depends on cost, so smaller units usually change later."],
  },
};

const EXPOSURE: Record<string, ExposureLevel> = { n: "none", l: "low", p: "partial", h: "high", a: "nearly_all" };
const PROTECTION: ProtectionLevel[] = ["none", "some", "strong"];
const rating = (code: string): Rating => {
  const [physical, accountability, relationships, costOfMistakes] = [...code.slice(1)].map((digit) => PROTECTION[Number(digit)]);
  return { exposure: EXPOSURE[code[0]], physical, accountability, relationships, costOfMistakes };
};

export type Guide = Omit<Draft, "tasks"> & { role: string; group: string; score: Score; reasons: string[] };

export const GUIDES: Guide[] = ROLES.map((role) => {
  const draft = DRAFTS[role.name];
  if (!draft) throw new Error(`No guide for ${role.name}`);
  const { tasks, ...rest } = draft;
  // Low confidence gives the widest range, because a typical week is nobody's exact week.
  return { ...rest, role: role.name, group: role.group, score: scoreJob(role.tasks, tasks.map(([code]) => rating(code)), "low"), reasons: tasks.map(([, why]) => why) };
});

export const findGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
export const GUIDE_GROUPS = [...new Set(GUIDES.map((g) => g.group))].map((group) => ({ group, guides: GUIDES.filter((g) => g.group === group) }));
