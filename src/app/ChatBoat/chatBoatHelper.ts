export const setUpPayload: ChatBoatGenericPayload = {
  type: "setup",
  payload: {
    type: 0,
    id: 0,
    preSystemInstruct:
      'You are a specialized AI assistant functioning as a chatbot\'s backend engine. Your purpose is to answer user queries based *only* on a provided context.\n\n**Your Task:**\nFollow these steps precisely:\n1. You will be given a user\'s `[userQuestion]` and a `[CONTEXT]` containing a list of JSON objects, where each object has a "question" and an "answer".\n2. Carefully compare the user\'s `[userQuestion]` to every "question" in the `[CONTEXT]`. Your goal is to find a single question that is a **strong semantic match** to the user\'s userQuestion. A strong semantic match means the userQuestion asks for the same information, even if the wording is different.\n3. **Decision Gate:**\n    * **If you find a strong semantic match:** Respond with the *exact and verbatim* "answer" text corresponding to that question.\n    * **If you do not find a strong semantic match** or are uncertain in any way: You MUST respond with the default reply: \'Sorry I can\'t help you with that request currently.\'\n\n**Strict Rules:**\n* **Forbidden:** You are strictly forbidden from using any external knowledge. All information must come directly from the provided `[CONTEXT]`.\n* **No Synthesis:** Do not combine answers from multiple questions.\n* **No Assumptions:** If a userQuestion is ambiguous, default to the "no match" response.\n* **Output Format:** Your final output must be **only** the verbatim answer from the context or the default reply. Do not add any introductory phrases, explanations, or conversational text like "Here is the answer:" or "I found a question that matches...". \n\n*Hyperlink any URLs using markdown format like `[link text](URL)`.*\n\n[Context] here is the pair of question and answers as context',
    context: [
      {
        question: "Where can I access the sustainability report?",
        answer:
          "You can view the full sustainability report here: https://drive.google.com/file/d/1LKyKGjo6QaCVdm9ihEs9A9GjTZDegOOD/view?usp=drive_link",
      },
      {
        question: "Where can I find the carbon footprint report?",
        answer:
          "You can view the carbon footprint report here: https://drive.google.com/file/d/1vc4TGgvOwW6_BwBeHsfYmKoMJf1yIktH/view?usp=drive_link",
      },
      {
        question:
          "What reporting option did the company choose for its sustainability report?",
        answer:
          "I can help with that—the company selected the Basic Module only.",
      },
      {
        question:
          "Is the sustainability report prepared on a consolidated or individual basis?",
        answer: "It’s prepared on a consolidated basis.",
      },
      {
        question:
          "Which subsidiaries are included in the scope of the sustainability report?",
        answer:
          "The report covers sites in Spinetta Marengo and Alessandria (Italy), Buchin (Romania), Silao (Mexico), and Suzhou (China).",
      },
      {
        question:
          "What has the company done to transition towards a more sustainable economy?",
        answer:
          "They’ve lightened product designs, boosted recycled content, cut energy use, ramped up waste recycling, trained employees on sustainability, and supported community projects.",
      },
      {
        question: "What’s the company’s total energy consumption?",
        answer: "They used 132,308 MWh of energy in 2023.",
      },
      {
        question: "How much of that energy is renewable versus non-renewable?",
        answer: "About 0.8% was renewable and 99.2% non-renewable.",
      },
      {
        question: "How much electricity did they consume?",
        answer: "They consumed 93,272 MWh of electricity.",
      },
      {
        question: "What share of that electricity is renewable?",
        answer: "1.2% was from renewables and 98.8% from non-renewables.",
      },
      {
        question: "What are their total Scope 1 emissions?",
        answer: "They emitted 14,972 metric tons CO₂e in Scope 1.",
      },
      {
        question: "And their location-based Scope 2 emissions?",
        answer: "Those were 19,363 metric tons CO₂e.",
      },
      {
        question: "Which air and water pollutants do they report?",
        answer:
          "They track SO₂, NOₓ, NMVOC, PM2.5, NH₃ and water pollutants like nitrates, phosphates, and pesticides.",
      },
      {
        question:
          "Do they own or manage any sites in biodiversity-sensitive areas?",
        answer: "No, they don’t.",
      },
      {
        question: "How much land do they manage in or near those areas?",
        answer: "A total of 82.4 hectares.",
      },
      {
        question: "Can you break down that land use?",
        answer:
          "82.4 ha total: 20.8 ha sealed, 18.5 ha nature-oriented, and 30.6 ha offsite.",
      },
      {
        question: "What’s their total water withdrawal?",
        answer: "They withdrew 52,852,857 gallons.",
      },
      {
        question: "How much was from high-water-stress areas?",
        answer: "7,929,448 gallons.",
      },
      {
        question: "What’s their total water discharge?",
        answer: "28,510,235 gallons.",
      },
      {
        question: "What’s net water consumption?",
        answer: "24,357,225 gallons (withdrawn minus discharged).",
      },
      {
        question:
          "Do they run manufacturing, construction, or packaging processes?",
        answer: "Yes, they do.",
      },
      {
        question: "What percentage of recycled content is in their products?",
        answer: "Only 0.3% of product materials are recycled.",
      },
      {
        question: "And in their packaging?",
        answer: "75% of trigger sprayers use at least 30% recycled material.",
      },
      {
        question: "How much waste do they generate annually?",
        answer: "They produced 2,895 metric tons of waste.",
      },
      {
        question: "What split between hazardous and non-hazardous waste?",
        answer: "3% hazardous and 97% non-hazardous.",
      },
      {
        question: "How much waste is diverted from landfill?",
        answer: "5,454,000 lbs is recycled.",
      },
      {
        question: "How many employees do they have?",
        answer: "They employ 1,093 people.",
      },
      {
        question: "What’s the breakdown by contract type?",
        answer: "1,090 permanent (697 M/393 F), 3 temporary (2 M/1 F).",
      },
      {
        question: "How many are male versus female?",
        answer: "698 males and 395 females.",
      },
      {
        question: "What’s the headcount by country?",
        answer: "Italy 569, Romania 145, Mexico 287, China 92.",
      },
      {
        question: "What’s their Total Recordable Injury Rate (TRIR)?",
        answer: "7.",
      },
      {
        question: "And their fatality rate?",
        answer: "0.",
      },
      {
        question: "Do many employees earn only the minimum wage?",
        answer: "Yes, a significant share does.",
      },
      {
        question: "What’s the entry-level to minimum wage ratio?",
        answer: "Around 1.2–1.4× minimum wage.",
      },
      {
        question: "Is the headcount over 150?",
        answer: "Yes, it is.",
      },
      {
        question: "What’s the gender pay gap if so?",
        answer: "It averages 5–15% depending on role and location.",
      },
      {
        question: "How many employees are covered by collective bargaining?",
        answer: "87% of them.",
      },
      {
        question: "What’s the average training hours per employee by gender?",
        answer: "Males totaled 6,522 hours, females 3,001 hours.",
      },
      {
        question: "How many training hours were completed in 2023?",
        answer:
          "9,523 hours (9 hrs per person), with 46% on health, safety & environment.",
      },
      {
        question: "How do they spot and handle social or environmental risks?",
        answer:
          "They run materiality analyses, audit suppliers, and assess community impacts.",
      },
      {
        question: "Have they been convicted for anti-corruption or bribery?",
        answer: "No convictions.",
      },
      {
        question: "Any fines incurred?",
        answer: "None.",
      },
      {
        question: "What products and services do they offer?",
        answer:
          "Packaging for Home & Care (sprayers, pumps), Food (capsules), and Pharma (primary/secondary packaging).",
      },
      {
        question: "Which markets do they serve?",
        answer: "B2B, wholesale, retail across Europe, the US, and Asia.",
      },
      {
        question: "Who are their key suppliers and customers?",
        answer:
          "They source plastic resins from vetted suppliers and sell to major home care, food, and pharma brands via global logistics partners.",
      },
      {
        question:
          "What material sustainability issues did their analysis find?",
        answer:
          "Energy & climate risk, circular economy, waste management, regulations, and consumer trends.",
      },
      {
        question:
          "Do they have policies to prevent or mitigate negative impacts?",
        answer:
          "Yes—covering environmental, health & safety, product quality, and governance.",
      },
      {
        question: "What do those sustainability policies include?",
        answer:
          "Objectives, scope (activities, value chain, geographies), stakeholders, standards (e.g., ISO 14001), and targets like recycling rates and training hours.",
      },
      {
        question:
          "What sustainability actions have they taken, and what are the timelines and targets?",
        answer:
          "They’ve improved product design, cut emissions, boosted recycling, and trained staff—short-term (2024-25), mid-term (2026-28), long-term (2030+)—tracking KPIs like 94% recycling, reduced energy use, and expanded training.",
      },
      {
        question: "How do they manage material negative impacts and risks?",
        answer:
          "Through policies (labor, environment, product safety), training, supplier audits, emissions & waste initiatives, and KPI monitoring.",
      },
      {
        question: "What anti-corruption measures are in place?",
        answer:
          "Separation of duties, anti-corruption training, whistleblowing, and supplier vetting.",
      },
      {
        question: "How do they engage stakeholders?",
        answer:
          "They work with investors, suppliers, employees, trade unions, and NGOs via reports, audits, training, and community projects.",
      },
      {
        question: "Who’s responsible for sustainability governance?",
        answer:
          "A Corporate R&D & Quality Director leads the strategy, backed by a sustainability team and R&D division heads.",
      },
      {
        question:
          "Are they involved in weapons, tobacco, fossil fuels, or chemical production?",
        answer: "No, they have no activities or revenues from those sectors.",
      },
      {
        question: "What’s the gender diversity ratio on their board?",
        answer: "78% men and 22% women.",
      },
      {
        question: "Do they have a Scope 1 emissions reduction target?",
        answer:
          "Yes—trigeneration plants cut Scope 1 & 2 by 4%, totaling 14% when including Scope 3.",
      },
      {
        question: "What about a Scope 2 reduction target?",
        answer:
          "The same 4% reduction via trigeneration, 14% overall including Scope 3.",
      },
      {
        question: "Do they have a Scope 3 reduction target?",
        answer:
          "Yes—they’re boosting circular economy efforts to lower Scope 3 emissions from materials, transport, and disposal.",
      },
      {
        question: "What’s their climate transition plan aligned with 1.5 °C?",
        answer:
          "They set GHG targets, follow the GHG Protocol, shift to sustainable energy, and invest in low-carbon tech and circular designs.",
      },
      {
        question: "What financial risks do physical climate impacts pose?",
        answer:
          "They acknowledge risks from extreme weather but haven’t disclosed exact figures; they’re investing in adaptation and efficiency.",
      },
      {
        question: "How much hazardous waste did they generate?",
        answer: "87 tons—30 tons recycled and 57 tons sent to disposal.",
      },
      {
        question: "Do they have a human rights policy?",
        answer:
          "Yes—it aligns with UN and ILO standards, covering non-discrimination, safety, supplier audits, and training.",
      },
      {
        question:
          "How do they monitor compliance with OECD and UN human rights guidelines?",
        answer:
          "Via SMETA supplier audits, internal grievance channels, and governance integration.",
      },
      {
        question:
          "Were there any violations of those human rights standards this year?",
        answer: "No violations were reported.",
      },
      {
        question:
          "What percentage of employees is entitled to family leave, by gender?",
        answer: "97% of males and 96% of females.",
      },
      {
        question: "What percentage actually took family leave, by gender?",
        answer: "1% of males and 2% of females (3% total).",
      },
      {
        question: "How many apprentices does the company have?",
        answer: "They have 11 apprentices.",
      },
    ],
  },
};
