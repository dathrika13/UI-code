const ENVIRONMENT_QUESTIONS = [
  {
    type: "text",
    title:
      // eslint-disable-next-line no-multi-str
      "Are the majority of your non-labor expenses from services or physical products? \
      Your answers determine which future questions in the assessment are applicable to your company.",
    description: "Majority of Purchases Physical Product or Services",
  },
  {
    type: "text",
    title:
      // eslint-disable-next-line no-multi-str
      "Are your company's products/services or processes structured to restore or preserve the environment in any of the following ways? (Please note: the environmental impact of your day-to-day operations will be assessed in the remaining sections of the Environment Impact Area. This question is specifically asking about your products/services or innovative production processes.) \
      Answering affirmatively will opt you into additional sections of the B Impact Assessment with more specific questions about this Impact Business Model.",
    description: "Environmental Business Model",
  },
  {
    type: "text",
    title:
      // eslint-disable-next-line no-multi-str
      "What percentage of company facilities (by area, both owned by company or leased) is certified to meet the requirements of an accredited green building program?",
    description: "Green Building Standards",
  },
  {
    type: "text",
    title:
      // eslint-disable-next-line no-multi-str
      "If you lease your facilities, have you worked with your landlord to implement or maintain any of the following?",
    description: "Facility Improvement with Landlord",
  },
  {
    type: "text",
    title:
      // eslint-disable-next-line no-multi-str
      "Does the company have a written and circulated environmentally preferable purchasing (EPP) policy that includes any of the following?",
    description: "Environmental Purchasing Policy Topics",
  },
  {
    type: "text",
    title:
      // eslint-disable-next-line no-multi-str
      "Does your company have an environmental management system (EMS) covering waste generation, energy usage, water usage, and carbon emissions that includes any of the following? \
      Please check all that apply.",
    description: "Environmental Management Systems",
  },
  {
    type: "text",
    title:
      // eslint-disable-next-line no-multi-str
      "How has your company utilized the results of your environmental footprint assessment to manage and minimize your overall impact?",
    description: "Management of Material Environmental Impact in Value Chain",
  },
];

const CUSTOMERS_QUESTIONS = [
  {
    type: "boolean",
    description: "Customer Impact Business Model Introduction",
    title:
      "Do any of your company's products/services address a social or economic problem for your customers and/or their beneficiaries?\nYour answers determine which future questions in the assessment are applicable to your company.",
  },
  {
    type: "boolean",
    description: "Customer Focus of Product or Service",
    title:
      "Is the social or economic problem addressed by your product/service one that is faced directly by your customers and/or your clients' beneficiaries?\nIf you answer “No” here, be sure to revisit the Environment and/or Community sections to ensure your business model impact is appropriately captured.",
    labelFalse:
      "No, customers support in our ability to produce a positive social/economic impact, but the primary beneficiaries are other stakeholders (i.e. we donate to charities based on sales to customers, we sell fair trade products to our customers, we sell environmentally beneficial products to our customers)",
  },
  {
    type: "text",
    description: "Positive Impact of Product/Service",
    title:
      "How would you describe the positive outcome for customers created by your product/service?",
  },
  {
    type: "dropdown",
    description: "Beneficial Product Type",
    title:
      "Which of the following most closely matches the outcome and/or problem solved for your customers as defined above?\nOnly select the ONE most relevant option for each product line. This will guide you to a series of questions specific to the type of impact you indicate you are creating.",
    choices: [
      {
        value: "1",
        text: "Access to products/services that fulfill basic human needs for individuals without prior access (e.g. providers of electricity or clean drinking water to rural poor communities, affordable housing projects, waste and sanitation systems or disposal)",
      },
      {
        value: "2",
        text: "Improved or maintained health and wellness (e.g. medical equipment, medical services and medicines, preventative health services or products, healthy living products, exercise and sporting products, prescription eyeglasses)",
      },
      {
        value: "3",
        text: "Improved education or skills development (e.g. schools, textbooks, tutoring services, career leadership training, education tools, games and software)",
      },
      {
        value: "4",
        text: "Increased economic opportunity for underserved groups (e.g. financial or insurance services or benefits consulting for the underserved, new mechanisms to connect products to market)",
      },
      {
        value: "5",
        text: "Increased operational success or capital for purpose driven or underserved enterprises (e.g. impact investing or fundraising platforms, nonprofit accounting services)",
      },
      {
        value: "6",
        text: "Increased social and/or environmental impact for businesses or other organizations (e.g. sustainability consulting)",
      },
      {
        value: "7",
        text: "Increased access to arts, media, or culture (e.g. independent media, artisanal crafts, photography, information services)",
      },
      {
        value: "8",
        text: "Improves market access through physical or technological infrastructure (e.g. mobile telecommunications, business technologies or software, roads, bridges, railways, ports, building and construction materials not previously available)",
      },
      {
        value: "9",
        text: "None of the Above",
      },
    ],
  },
  {
    type: "boolean",
    description: "Health and Environmental Impact",
    title:
      "Does the health impact of your product / service also have a significant positive environmental impact?\nLess toxic products, for example, have a positive environmental impact in addition to a human health impact. This impact is captured in the Environment Impact Area instead of this section.",
  },
  {
    type: "text",
    description: "Education Product/Service Overview",
    title:
      "Please tell us more about how your product or service promotes education or professional development and advancement.",
  },
  {
    type: "boolean",
    description: "Product or Service Focus on Education",
    title:
      "Is the support of education or knowledge the direct result of your revenue generating products or services?\nYour answers determine which future questions in the assessment are applicable to your company.",
    labelTrue:
      "Yes, the support of education or knowledge building is a core part of our product / service",
    labelFalse:
      "No, we provide or support education in other ways (e.g. through speaking engagements, through marketing and advertising, etc.)",
  },
  {
    type: "boolean",
    description: "Product or Service Focus on Environmental Issues",
    title:
      "Is your revenue generating educational product or service focused exclusively on environmental issues?\nIf your educational product or service is specifically focused on environmental issues, be sure the revisit the Environment section to ensure that your impact is captured.",
  },
  {
    type: "text",
    description: "Economic Empowerment Product/Service Overview",
    title:
      "Tell us more about how your product or service provides or improves economic opportunity and empowerment for individuals and/or communities.",
  },
  {
    type: "boolean",
    description: "Verification of Underserved Beneficiaries",
    title:
      "Can at least some of the beneficiaries of your product/service be verified to be underserved?\nAnswering affirmatively will opt you into additional sections of the B Impact Assessment with more specific questions about this Impact Business Model.",
  },
  {
    type: "text",
    description: "Flow of Capital Overview",
    title:
      "Please tell us more about how your product or service increases the flow of capital and/or provide capacity building to purpose driven enterprises.",
  },
  {
    type: "text",
    description:
      "Direct Impact on Supporting Purpose Driven / Underserved Businesses",
    title:
      'For your services that are focused on increasing the success of purpose driven or underserved enterprises, did you also select another specific outcome in the question "Beneficial Product Type" earlier in this section?\nOnly one answer per product/service line should be selected in "Beneficial Product Type". If you selected more than one, either select "Yes" here, or uncheck some of your responses in that question before selecting "No" here.',
    labelTrue:
      "Yes, I also selected a direct outcome that is produced through my service or the clients that I support",
  },
  {
    type: "text",
    description: "Direct Focus on Improving Impact of Organizations",
    title:
      'For your services that are focused on improving the impact of organizations, did you also select another specific outcome in the question "Beneficial Product Type" earlier in this section?\nOnly one answer per product/service line should be selected in "Beneficial Product Type". If you selected more than one, either select "Yes" here, or uncheck some of your responses in that question before selecting "No" here.',
    labelTrue:
      "Yes, I also selected a direct outcome that is produced through my service or the clients that I support",
  },
  {
    type: "dropdown",
    description: "Impact on Underserved Populations",
    title:
      "Does your product or service benefit underserved populations, either directly or by supporting organizations that directly serve them?\nAnswering affirmatively will opt you into additional sections of the B Impact Assessment with more specific questions about this Impact Business Model.",
    choices: [
      {
        text: "Our products or services directly support underserved populations",
        value: "1",
      },
      {
        text: "Our products or services support organizations that directly support underserved populations",
        value: "2",
      },
      { text: "Don’t know\nNone of the above", value: "3" },
    ],
  },
  {
    type: "text",
    description: "Total Customer Organizations",
    title:
      "Total Number of Customers\nOrganizations served in the last 12 months:",
  },
  {
    type: "text",
    description: "Total Customer Individuals",
    title:
      "Total Number of Customers\nIndividuals served in the last 12 months:",
  },
  {
    type: "dropdown",
    description: "Managing Customer Stewardship",
    title:
      "Does your company do any of the following to manage the impact and value created for your customers or consumers?",
    choices: [
      {
        text: "We offer product / service guarantees, warranties, or protection policies",
        value: "1",
      },
      {
        text: "We have third party quality certifications or accreditations",
        value: "2",
      },
      {
        text: "We have formal quality control mechanisms\nWe have feedback / customer service feedback or complaint mechanisms",
        value: "3",
      },
      {
        text: "We monitor customer or consumer satisfaction\nWe assess the outcomes produced for our customers through the use of our product or service",
        value: "4",
      },
      {
        text: "We have written policies in place for ethical marketing, advertisement, or customer engagement",
        value: "5",
      },
      {
        text: "We manage the privacy and security of client / customer data",
        value: "6",
      },
      { text: "None of the above", value: "7" },
    ],
  },
  {
    type: "dropdown",
    description: "Managing Product Impacts",
    title:
      "Does the company do any of the following with regards to managing the potential impact their products have on customers / beneficiaries?",
    choices: [
      {
        text: "Company regularly monitors customer outcomes and well-being",
        value: "1",
      },
      {
        text: "Company has formal program to incorporate customer testing and feedback into product design",
        value: "2",
      },
      {
        text: "Company has formal programs in place to continuously improve outcomes produced for customers (including reducing negative effects or increasing positive effects)",
        value: "3",
      },
      { text: "Other", value: "4" },
      { text: "None of the above", value: "5" },
    ],
  },
  {
    type: "dropdown",
    description: "Economic Empowerment Product/Service Description",
    title:
      "Which of the following product or service descriptions best fit your company?\nYour answer to this unscored question is combined with other answers to automatically calculate your score in this section of the assessment.",
    choices: [
      {
        text: "Products/services create economic opportunity for low-income/under-served individuals as a by-product and are designed for another purpose (e.g. worker benefits consulting, affordable quality day care, more efficient agricultural equipment)",
        value: "1",
      },
      {
        text: "Products/services create core economic opportunity for low-income/under-served individuals (e.g. financial literacy, micro-insurance, urban planning, legal services for under-served, employment firms)",
        value: "2",
      },
      {
        text: "These descriptions do not apply to our company's product/service",
        value: "3",
      },
    ],
  },
  {
    type: "text",
    description: "Revenue from Economic Empowerment",
    title:
      "What were your total revenues last fiscal year from the previous products or services?\nYour answer to this unscored question is combined with other answers to automatically calculate your score in this section of the assessment.",
  },
  {
    type: "dropdown",
    description: "Tracking Beneficiaries",
    title:
      "Does your company track the amount of any of the following beneficiary categories served?\nYou will be asked to report the # of beneficiaries reached for each category selected",
    choices: [
      { text: "Individuals", value: "1" },
      { text: "Households", value: "2" },
      { text: "Communities", value: "3" },
      { text: "Businesses or nonprofit organizations", value: "4" },
      { text: "Governments", value: "5" },
      { text: "None of the above", value: "6" },
    ],
  },
  {
    type: "text",
    description: "Client Tracking Methods",
    title:
      "Please provide a brief description of how you track your customer/client/beneficiary figures.",
  },
  {
    type: "dropdown",
    description: "Management of Economic Opportunity/Empowerment",
    title:
      "How does your company measure and manage the results, outcomes, effects, or impact of your product or service?\nSelect all that apply.",
    choices: [
      {
        text: "We have formally defined the outcomes sought by our product or service and have developed a theory of change for them",
        value: "0",
      },
      {
        text: "We have based our impactful product or service business model on established secondary research that demonstrates potential impact",
        value: "1",
      },
      {
        text: "We have directly and formally engaged stakeholders in understanding their desires and needs when developing, refining, and or delivering our products or services",
        value: "2",
      },
      {
        text: "We are verified to meet third-party standards for impact (e.g. we have impact-related product certifications)",
        value: "3",
      },
      {
        text: "We measure near-term outcomes of the product or service to determine whether it is meeting the needs and expectations of our beneficiaries",
        value: "4",
      },
      {
        text: "We measure long-term outcomes in order to assess whether the results of our product produce lasting positive impacts for our beneficiaries",
        value: "5",
      },
      {
        text: "We have identified and measure and manage the unintentional or potential negative impacts of the product or service in addition to intentional positive effects",
        value: "6",
      },
      {
        text: "We have identified and managed potential causes that could lead to a failure to deliver the positive outcome, to do so less efficiently than possible, or to produce other negative effects",
        value: "7",
      },
      { text: "None of the above", value: "8" },
    ],
  },
  {
    type: "text",
    description: "Innovative Economic Empowerment",
    title:
      "Is there something different or innovative about the company's products/services that has changed the industry? Is this something that is replicable, unique at the time that it was created, and that has been emulated by other organizations?",
  },
  {
    type: "text",
    description: "Underserved Beneficiaries Overview",
    title:
      "Describe the beneficiaries or end-users of your products or services and how you characterize them as underserved.",
  },
  {
    type: "dropdown",
    description: "Tracking Underserved Beneficiaries",
    title:
      "In what ways do you determine whether the organizations you serve directly support underserved populations?",
    choices: [
      {
        text: "We collect demographic data about the beneficiaries of the organizations that we work with (e.g. income level) that might qualify them as traditionally underserved",
        value: "0",
      },
      {
        text: "We review the mission of the organizations or projects that we work with to determine whether a core part of their mission specifically identifies underserved individuals",
        value: "1",
      },
      { text: "Other - please describe", value: "2" },
      { text: "None of the above", value: "3" },
    ],
  },
  {
    type: "dropdown",
    description: "Underserved Beneficiary Types",
    title:
      "Based on the results of how you track the demographics that you serve, which of the following best describe the populations that the organizations you serve work with?\nSelect the option that most accurately reflects the majority of underserved beneficiaries. Your answer to this unscored question is combined with other answers to automatically calculate your score in this section of the assessment.",
    choices: [
      { text: "Low-income, poor, or very poor individuals", value: "0" },
      {
        text: "Other individuals without access to positive outcomes delivered by the product or service",
        value: "1",
      },
      { text: "Individuals at the bottom of the pyramid", value: "2" },
      { text: "Don’t know", value: "3" },
      { text: "N/A", value: "4" },
    ],
  },
  {
    type: "dropdown",
    description: "Impact on Underserved Populations Description",
    title:
      "Which of the following best describes how your product or service benefits underserved populations described above?\nYour answer to this unscored question is combined with other answers to automatically calculate your score in this section of the assessment.",
    choices: [
      {
        text: "Our product or service directly helps purpose-driven enterprises improve positive impact for their underserved beneficiaries and is specifically designed to benefit that underserved population (e.g. teacher training or curriculum specifically designed to address challenges of teaching low income students)",
        value: "0",
      },
      {
        text: "Our product or service directly helps purpose-driven enterprises improve positive impact for their underserved beneficiaries, but it is not designed specifically for that underserved population (e.g. general teaching curriculum sold to low income schools)",
        value: "1",
      },
      {
        text: "Our product or service helps the financial viability of purpose-driven enterprises, which in turn allows them to continue to serve their underserved target population above (e.g. marketing or accounting services for a social service agency)",
        value: "2",
      },
      { text: "None of the above", value: "3" },
    ],
  },
  {
    type: "dropdown",
    description: "Underserved Group Demographics",
    title:
      "If relevant, which of the following beneficiary groups is your product/service targeting?\nNot all beneficiary populations are themselves under-served groups.",
    choices: [
      { text: "Young children (younger than 5 years old)", value: "0" },
      {
        text: "Children and adolescents (5 years of age or older but younger than 18)",
        value: "1",
      },
      { text: "Adults", value: "2" },
      { text: "Elderly/older adults", value: "3" },
      { text: "Persons with disabilities", value: "4" },
      { text: "Minority/previously excluded populations", value: "5" },
      { text: "Women", value: "6" },
      { text: "Pregnant women", value: "7" },
      { text: "Other at risk populations", value: "8" },
      { text: "None of the above", value: "9" },
    ],
  },
  {
    type: "text",
    description: "Revenue from Serving In Need Populations",
    title:
      'How much revenue was generated in the last fiscal year from products/services that benefited the underserved populations identified in the question "Underserved Beneficiary Types"?',
  },
  {
    type: "text",
    description: "% of Customers In-need",
    title:
      'What percentage of your revenues in the last fiscal year were generated from products/services that benefited the underserved populations identified in the question "Underserved Beneficiary Types"?\nYour answer to this unscored question is combined with other answers to automatically calculate your score in this section of the assessment.',
  },
  {
    type: "dropdown",
    description: "Tracking Beneficiaries",
    title:
      "If tracked, which unit of measure do you use to measure the amount of beneficiaries reached?\nYou will be asked to report the # of beneficiaries reached for each category selected",
    choices: [
      { text: "Individuals", value: "0" },
      { text: "Households", value: "1" },
      { text: "Communities", value: "2" },
      { text: "Businesses and nonprofits", value: "3" },
      { text: "Governments", value: "4" },
      { text: "Other - please describe", value: "5" },
      { text: "None of the above", value: "6" },
    ],
  },
  {
    type: "dropdown",
    description: "Underserved Client Tracking",
    title:
      "How would you calculate the total number of underserved beneficiaries that your company has reached?",
    choices: [
      {
        text: "Most clients continue with us year by year, and the figures reported for the last 12 months roughly reflect the total number of beneficiaries to date",
        value: "0",
      },
      {
        text: "The figures reported for the last 12 months are in addition to previous beneficiaries and the total number served should be calculated by adding together the numbers for each year",
        value: "1",
      },
      {
        text: "Don't know - We don't track the number of underserved beneficiaries reached through our clients",
        value: "2",
      },
    ],
  },
  {
    type: "dropdown",
    description: "Increasing Accessibility for Underserved Groups",
    title:
      "Does your company do any of the following to improve the access or impact of your product for the underserved populations that you serve?",
    choices: [
      {
        text: "We use a cross-subsidization model whereby higher pricing for traditional organizations allows for lower or subsidized pricing for financially-constrained organizations serving the underserved",
        value: "0",
      },
      {
        text: "We provide specific training or support to organizations on how to best serve underserved populations",
        value: "1",
      },
      {
        text: "We engage with underserved beneficiaries who are served by client organizations in order to incorporate their perspective in product offerings and design",
        value: "2",
      },
      { text: "None of the above", value: "3" },
    ],
  },
  {
    type: "text",
    description: "Innovative Practices to Increase Accessibility",
    title:
      "Use the field below to describe any innovative technology, distribution or pricing models selected previously.",
  },
];

const COMMUNITY_QUESTIONS =
  // eslint-disable-next-line no-unused-expressions
  [
    {
      type: "boolean",
      description: "Community Oriented Impact Business Model",
      title:
        "Does your company’s business model create a specific positive benefit for stakeholders such as charitable partners, vendors or suppliers in need, or your local community?\nYour answers determine which future questions in the assessment are applicable to your company.",
      "Answer(s)": "Yes\nNo",
    },
    {
      type: "dropdown",
      description: "Community Oriented Business Models",
      title:
        "Is your company structured to benefit community stakeholders in any of the following ways?\nYour answers determine which future questions in the assessment are applicable to your company.",
      choices: [
        {
          text: "A producer-owned cooperative structure in which suppliers share control and benefits of company operations (e.g. farmer cooperative, artisanal cooperative)",
          value: "0",
        },
        {
          text: "Purchasing fair or direct trade to improve livelihoods for underserved groups in your supply chain",
          value: "1",
        },
        {
          text: "A micro-distribution or micro-franchising model that provides economic opportunities to underserved groups",
          value: "2",
        },
        {
          text: "A formal standing commitment to donate a significant portion of sales, profits, or ownership to charitable causes (>2% sales, >20% profits/ownership)",
          value: "3",
        },
        {
          text: "A community-focused business model that supports and builds the economic vitality of local communities",
          value: "4",
        },
        { text: "None of the above", value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "Inclusive Hiring Practices",
      title:
        "How does your company create an inclusive recruiting and hiring process?",
      choices: [
        {
          text: "'We include a statement in all our job postings with a commitment to diversity, equity, and inclusion",
          value: "0",
        },
        {
          text: "We don’t ask about incarceration history during our application process",
          value: "1",
        },
        {
          text: 'We conduct anonymous or "blind" reviews of applications or resumes without attaching names or identifiable characteristics',
          value: "2",
        },
        {
          text: "We actively recruit through organizations or services that serve individuals from underrepresented populations",
          value: "3",
        },
        {
          text: "We conduct analyses of our job description language and requirements to ensure they are inclusive and equitable",
          value: "4",
        },
        { text: "None of the above'", value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "Diverse Ownership and Leadership",
      title:
        "Is your company majority-owned or -led by individuals from any of the following underrepresented groups?\nPlease select all that apply.",
      choices: [
        { text: '"Led by a woman', value: "0" },
        {
          text: "Led by an individual from an underrepresented racial or ethnic minority",
          value: "1",
        },
        {
          text: "Led by another underrepresented individual (veterans, LGBT, etc.)",
          value: "2",
        },
        { text: "Majority owned by women", value: "3" },
        {
          text: "Majority owned by individuals from underrepresented racial or ethnic minorities",
          value: "4",
        },
        {
          text: "Majority owned by other underrepresented individuals (veterans, LGBT, etc.)",
          value: "5",
        },
        { text: 'None of the above"', value: "6" },
      ],
    },
    {
      type: "dropdown",
      description: "Inclusive Work Environments",
      title:
        "How does your company create an equitable and inclusive workplace for employees?",
      choices: [
        {
          text: '"We have designated an individual or group explicitly responsible for diversity, equity, and inclusion (i.e. a Diversity Manager or Inclusion Committee)',
          value: "0",
        },
        {
          text: "We offer trainings for all employees on topics related to diversity, equity, and inclusion",
          value: "1",
        },
        {
          text: "We have voluntary employee resource or affinity groups",
          value: "2",
        },
        {
          text: "Our facilities are designed to meet accessibility requirements for individuals with physical disabilities",
          value: "3",
        },
        {
          text: "Our facility restrooms are gender-neutral or gender-inclusive",
          value: "4",
        },
        {
          text: "We have programs in place to provide mentorship, apprenticeships, or internships for individuals from underrepresented groups",
          value: "5",
        },
        {
          text: "We accommodate learning or emotional disabilities in work processes and workplace policies",
          value: "6",
        },
        { text: 'None of the above"', value: "7" },
      ],
    },
    {
      type: "dropdown",
      description: "Management of Diversity, Equity, and Inclusion",
      title:
        "How does your company manage and improve your workplace diversity and inclusivity?",
      choices: [
        {
          text: '"We anonymously survey employees on gender identity, race/ethnicity, disability status, and other demographic factors to track the diversity of our workforce',
          value: "0",
        },
        {
          text: "We have set specific, measurable diversity improvement goals that are reviewed by senior executives or our Board of Directors",
          value: "1",
        },
        {
          text: "We have conducted a pay equity analysis by gender, race/ethnicity, or other demographic factors and, if necessary, implemented equal compensation improvement plans or policies",
          value: "2",
        },
        {
          text: "We analyze job categories, satisfaction, promotion, retention rates, or benefits by different demographic groups, and if necessary, have implemented corrective actions for inequitable results",
          value: "3",
        },
        {
          text: "We specifically analyze diversity, equity, and inclusion data for individuals who are part of multiple underrepresented groups",
          value: "4",
        },
        { text: 'None of the above"', value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "Measurement of Diversity",
      title:
        "What attributes of a diverse workforce does your company track, either through anonymous surveys or other methods legal in your jurisdiction?\nIf collecting this type of demographic data is not legal in your jurisdiction, select None of the Above.",
      choices: [
        {
          text: '"Socioeconomic status (as determined by low income residence, education level, etc.)',
          value: "0",
        },
        { text: "Race or ethnicity", value: "1" },
        { text: "Gender", value: "2" },
        { text: "Age", value: "3" },
        { text: "Other - please describe", value: "4" },
        { text: 'None of the above"', value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "Low Income Workers",
      title:
        "What percentage of your workforce lives in poor/very poor or low-income areas or does not have college degree?",
      choices: [
        { text: '"0%', value: "0" },
        { text: "1-9%", value: "1" },
        { text: "10-19%", value: "2" },
        { text: "20-29%", value: "3" },
        { text: "30%+", value: "4" },
        { text: "Don't Know", value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "Workers from Ethnic or Racial Minorities",
      title:
        "What percentage of your workforce identifies as being from a racial or ethnic minority?",
      choices: [
        { text: '"0%', value: "0" },
        { text: "1-9%", value: "1" },
        { text: "10-19%", value: "2" },
        { text: "20-29%", value: "3" },
        { text: "30%+", value: "4" },
        { text: "Don't Know", value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "Women Workers",
      title: "How many of your non-managerial workers identify as women?",
      choices: [
        { text: '"0%', value: "0" },
        { text: "1-9%", value: "1" },
        { text: "10-24%", value: "2" },
        { text: "25-39%", value: "3" },
        { text: "40-49%", value: "4" },
        { text: "50%+", value: "5" },
        { text: "Don't know", value: "6" },
      ],
    },
    {
      type: "dropdown",
      description: "Age Diversity in Workforce",
      title:
        "What percentage of your workforce is either under the age of twenty four or over the age of fifty?",
      choices: [
        { text: "0%", value: "0" },
        { text: "1-9%", value: "1" },
        { text: "10-19%", value: "2" },
        { text: "20-29%", value: "3" },
        { text: "30%+", value: "4" },
        { text: "Don't Know", value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "High to Low Pay Ratio",
      title:
        "What multiple is the highest compensated individual paid, inclusive of bonus, as compared to the lowest paid full-time worker?",
      choices: [
        { text: ">20x", value: "0" },
        { text: "16-20x", value: "1" },
        { text: "11-15x", value: "2" },
        { text: "6-10x", value: "3" },
        { text: "1-5x", value: "4" },
      ],
    },
    {
      type: "dropdown",
      description: "Female Management",
      title: "How many of your company managers identify as women?",
      choices: [
        { text: "0%", value: "0" },
        { text: "1-9%", value: "1" },
        { text: "10-24%", value: "2" },
        { text: "25-39%", value: "3" },
        { text: "40-49%", value: "4" },
        { text: "50%+", value: "5" },
        { text: "Don't know", value: "6" },
        { text: "N/A", value: "7" },
      ],
    },
    {
      type: "dropdown",
      description: "Management from Underrepresented Populations",
      title:
        "How many of your company managers identify as from another underrepresented social group?\nIf collecting this type of demographic data is not legal in your jurisdiction, select Don't Know.",
      choices: [
        { text: "0%", value: "0" },
        { text: "1-9%", value: "1" },
        { text: "10-19%", value: "2" },
        { text: "20-29%", value: "3" },
        { text: "30%+", value: "4" },
        { text: "Don't know", value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "Female Directors",
      title: "How many of your company Board Directors identify as women?",
      choices: [
        { text: "0%", value: "0" },
        { text: "1-9%", value: "1" },
        { text: "10-24%", value: "2" },
        { text: "25-39%", value: "3" },
        { text: "40-49%", value: "4" },
        { text: "50%+", value: "5" },
        { text: "Don't know", value: "6" },
        { text: "N/A", value: "7" },
      ],
    },
    {
      type: "dropdown",
      description: "Directors from Underrepresented Populations",
      title:
        "How many of your company Board Directors identify as from another underrepresented social group?\nIf collecting this type of demographic data is not legal in your jurisdiction, select N/A.",
      choices: [
        { text: "0%", value: "0" },
        { text: "1-9%", value: "1" },
        { text: "10-19%", value: "2" },
        { text: "20-29%", value: "3" },
        { text: "30%+", value: "4" },
        { text: "Don't know", value: "5" },
        { text: "N/A", value: "6" },
      ],
    },
    {
      type: "dropdown",
      description: "Supplier Diversity Policies or Programs",
      title:
        "Does your company have any of the following policies or programs in place to promote diversity within your supply chain?",
      choices: [
        {
          text: '"We track diversity of ownership among our suppliers',
          value: "0",
        },
        {
          text: "We have a policy to give preferences to suppliers with ownership from underrepresented populations",
          value: "1",
        },
        {
          text: "We have formal targets to make a specific percentage of purchases from suppliers with diverse ownership",
          value: "2",
        },
        {
          text: "We have a formal program to purchase and provide support to suppliers with diverse ownership",
          value: "3",
        },
        { text: "None of the above", value: "4" },
        {
          text: 'N/A - Collecting supplier data or having preferential treatment policies is illegal in my country of operations"',
          value: "5",
        },
      ],
    },
    {
      type: "dropdown",
      description: "Supplier Ownership Diversity",
      title:
        "What percentage of your purchases were from companies that are majority-owned by women or individuals from underrepresented populations?",
      choices: [
        { text: "0%", value: "0" },
        { text: "1-9%", value: "1" },
        { text: "10-24%", value: "2" },
        { text: "25-39%", value: "3" },
        { text: "40-49%", value: "4" },
        { text: "50%+", value: "5" },
        { text: "Don't Know", value: "6" },
      ],
    },
    {
      type: "text",
      description: "Geographic Structure and Scope",
      title:
        "We realize that for companies with more than one office, the definition of local involvement is a more complicated one to answer. Please tell us a bit about the structure of your company geographically.",
    },
    {
      type: "text",
      description: "Job Growth Rate",
      title:
        "What was your company’s net job growth rate for full-time and part-time positions over the last 12 months? ONLY include newly created jobs that are paid a living wage.\nIf there is no living wage data available for your country of operations, include new jobs that pay 10% or more above a minimum wage.",
      choices: [
        { text: "0% (no growth on a net basis)", value: "0" },
        { text: "1-5%", value: "1" },
        { text: "6-15%", value: "2" },
        { text: ">15%", value: "3" },
      ],
    },
    {
      type: "text",
      description: "New Jobs Added Last Year",
      title:
        "Number of full-time and part-time jobs that have been added to your company's payroll. Enter 0 if none or if your company has no workers.\nLast twelve months:",
    },
    {
      type: "dropdown",
      description: "Non-accredited Investor Ownership",
      title:
        "What percentage of the company is owned by individuals who would qualify as non-accredited investors?",
      choices: [
        { text: "0%", value: "0" },
        { text: "1-4%", value: "1" },
        { text: "5-14%", value: "2" },
        { text: "15-24%", value: "3" },
        { text: "25%+", value: "4" },
        { text: "Don't know", value: "5" },
      ],
    },
    {
      type: "radiogroup",
      description: "Local Ownership",
      title:
        "Is the majority (over 50%) of the company's ownership located locally to the majority of the company's workforce?\n“Local\" is defined as being part of the same community. While the size and distance of a community may vary by context, they should generally be based on a small-scale economically and culturally connected area like a metropolitan area or a city/town.",
      choices: ["Yes", "No", "Don't know"],
    },
    {
      type: "dropdown",
      description: "National Sourcing",
      title:
        "What percentage of your company's Cost of Goods Sold (including value-adding activities) was spent within the country of operations, from in-country registered companies or national citizens?",
      choices: [
        { text: "0%", value: "0" },
        { text: "1-19%", value: "1" },
        { text: "20-39%", value: "2" },
        { text: "40-59%", value: "3" },
        { text: "60-79%", value: "4" },
        { text: "80%+", value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "Local Purchasing and Hiring Policies",
      title:
        'What written local purchasing or hiring policies does your company have in place?\n“Local" is defined as being part of the same community. While the size and distance of a community may vary by context, they should generally be based on a small-scale economically and culturally connected area like a metropolitan area or a city/town.',
      choices: [
        {
          text: '"Written preference at each facility to purchase from local suppliers',
          value: "0",
        },
        {
          text: "Formal targets or goals for the amount of local purchasing",
          value: "1",
        },
        {
          text: "Ready-to-use lists of preferred local suppliers and vendors for specific facilities",
          value: "2",
        },
        {
          text: "Written preference for hiring and recruiting local managers",
          value: "3",
        },
        {
          text: "Incentives for staff to live within 20 miles of local company facility",
          value: "4",
        },
        { text: "Other (please describe)", value: "5" },
        {
          text: 'No written local purchasing or hiring policies in place"',
          value: "6",
        },
      ],
    },
    {
      type: "dropdown",
      description: "Spending on Local Suppliers",
      title:
        "What percentage of your company's expenses (excluding labor) was spent with independent suppliers local to the company's headquarters or relevant facilities in the last fiscal year?\nPlease click \"Learn More\" to understand how to answer this question.",
      choices: [
        { text: "<20%", value: "0" },
        { text: "20-39%", value: "1" },
        { text: "40-59%", value: "2" },
        { text: "60%+", value: "3" },
        { text: "Don't know", value: "4" },
      ],
    },
    {
      type: "dropdown",
      description: "Facilities in Low-Income Communities",
      title:
        "What percentage of your workforce is low-income or does not have a college degree AND is also employed in company facilities located in low-income communities?",
      choices: [
        { text: "<10%", value: "0" },
        { text: "10-19%", value: "1" },
        { text: "20-29%", value: "2" },
        { text: "30%+", value: "3" },
        { text: "Don't Know", value: "4" },
      ],
    },
    {
      type: "dropdown",
      description: "Impactful Banking Services",
      title:
        "What characteristics apply to the financial institution that provides the majority of your company's banking services?",
      choices: [
        {
          text: '"Certified CDFI or national equivalent social investment organization',
          value: "0",
        },
        { text: "Certified B Corporation", value: "1" },
        {
          text: "Member of the Global Alliance for Banking on Values",
          value: "2",
        },
        { text: "Cooperative bank or credit union", value: "3" },
        { text: "Local bank committed to serving the community", value: "4" },
        { text: "Independently owned bank", value: "5" },
        { text: 'None of the above"', value: "6" },
      ],
    },
    {
      type: "dropdown",
      description: "Corporate Citizenship Program",
      title:
        "How does your company take part in civic engagement?\nYour answers determine which future questions in the assessment are applicable to your company.",
      choices: [
        {
          text: '"Financial or in-kind donations (excluding political causes)',
          value: "0",
        },
        { text: "Community investments", value: "1" },
        { text: "Community or pro-bono service", value: "2" },
        {
          text: "Advocacy for adopting improved social or environmental policies or performance",
          value: "3",
        },
        {
          text: "Partnerships with charitable organizations or membership with community organizations",
          value: "4",
        },
        {
          text: "Discounted products or services to qualified underserved groups",
          value: "5",
        },
        {
          text: "Free use of company facilities to host community events",
          value: "6",
        },
        {
          text: "Equity or ownership in the company granted to a nonprofit",
          value: "7",
        },
        { text: "Other - please describe", value: "8" },
        { text: 'None of the above"', value: "9" },
      ],
    },
    {
      type: "dropdown",
      description: "Community Service Policies and Practices",
      title: "How does your company manage employee community service?",
      choices: [
        {
          text: '"We have hosted or organized company service days in the last year',
          value: "0",
        },
        {
          text: "The company offers paid time off for community service",
          value: "1",
        },
        { text: "20 hours or more a year of paid time off", value: "2" },
        {
          text: "Our company monitors and records total volunteer hours",
          value: "3",
        },
        {
          text: "Our company has set community service or pro-bono targets",
          value: "4",
        },
        { text: "Other - please describe", value: "5" },
        { text: 'None of the above"', value: "6" },
      ],
    },
    {
      type: "dropdown",
      description: "% of Employees Volunteer Service",
      title:
        "What percentage of employees took paid time off for volunteer service last year?",
      choices: [
        { text: "0%", value: "0" },
        { text: "1-24%", value: "1" },
        { text: "25-49%", value: "2" },
        { text: "50-74%", value: "3" },
        { text: "75%+", value: "4" },
        { text: "Don't know", value: "5" },
      ],
    },
    {
      type: "text",
      description: "Total Amount of Volunteer Service Hours",
      title:
        "Number of hours volunteered by full-time and part-time employees of the organization during the last fiscal year\nThis should include both paid and unpaid time spent volunteering during traditional work hours, either for company-organized events or for employee-initiated activities.",
    },
    {
      type: "dropdown",
      description: "Volunteer Service Per Capita",
      title:
        "What was the percentage of per capita worker time donated as volunteer, community service, or pro bono time in the reporting period?\nCalculate by total volunteer hours / total hours worked, generally 2000 hours per FTE.",
      choices: [
        { text: "0%", value: "0" },
        { text: "0.1-0.5% of time", value: "1" },
        { text: "0.6-1% of time", value: "2" },
        { text: "1.1-2% of time", value: "3" },
        { text: "2%+ of time", value: "4" },
        { text: "Don't know", value: "5" },
      ],
    },
    {
      type: "dropdown",
      description:
        "Charitable Giving and Community Investment Policies and Practices",
      title:
        "What are your company’s practices regarding donations or community investments?",
      choices: [
        {
          text: "\"We have a formal statement on the intended social or environmental impact of our company's philanthropy",
          value: "0",
        },
        {
          text: "We have a formal donations commitment (e.g. 1% for the planet)",
          value: "1",
        },
        {
          text: "We match individual workers' charitable donations",
          value: "2",
        },
        {
          text: "We allow our workers or customers to select charities to receive our company's donations",
          value: "3",
        },
        {
          text: "We have screening practices for charitable contributions or impact measurement mechanisms for our community investments",
          value: "4",
        },
        { text: 'None of the above"', value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "Relative Input for Community Investments",
      title:
        "If you use an independent methodology to measure total commitment to community investment, what is the equivalent % of revenue contributed in the form of community investment?",
      choices: [
        { text: '"None', value: "0" },
        { text: "Less than 0.1% of revenues", value: "1" },
        { text: "0.1-0.4% of revenues", value: "2" },
        { text: "0.5-0.9% of revenues", value: "3" },
        { text: "1-1.9% of revenues", value: "4" },
        { text: '>2%"', value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "% of Revenue Donated",
      title:
        "What was the equivalent percentage of revenue donated to charity during the last fiscal year?\nPlease include tax deductible in-kind donations but do not include pro bono time.",
      choices: [
        { text: '"No donations last fiscal year', value: "0" },
        { text: "Less than 0.1% of revenue", value: "1" },
        { text: "0.1-0.4% of revenue", value: "2" },
        { text: "0.5-0.9% of revenue", value: "3" },
        { text: "1-1.9% of revenue", value: "4" },
        { text: "2%+ of revenue", value: "5" },
        { text: "Don't know\"", value: "6" },
      ],
    },
    {
      type: "text",
      description: "Total Amount of Charitable Donations",
      title:
        'Total amount (in currency terms) donated to registered charities in the last fiscal year\nReport with the currency specified in "Reporting currency" for this metric.',
    },
    {
      type: "dropdown",
      description: "Policy Advocacy for Social and Environmental Standards",
      title:
        "Has your company worked with policymakers to develop or advocate for policy changes explicitly designed to improve social or environmental outcomes in the past two years?",
      choices: [
        {
          text: '"Yes, company has offered support in name and/or signed petitions',
          value: "0",
        },
        {
          text: "Yes, company has provided active staff time or financial support",
          value: "1",
        },
        {
          text: "Yes, company has directly introduced, testified, made recommendations or provided expertise to advance standards",
          value: "2",
        },
        {
          text: "Yes, and efforts resulted in a specific institutional, industry or regulatory reform",
          value: "3",
        },
        { text: "Other - please describe", value: "4" },
        { text: 'None of the above"', value: "5" },
      ],
    },
    {
      type: "text",
      description: "Advancing Social and Environmental Performance",
      title:
        "How has your company worked with its stakeholders (including competitors) to improve behavior or performance on social or environmental issues in the past two years?",
      choices: [
        {
          text: '"We have worked with other industry players on a cooperative initiative on relevant social and environmental standards for our industry',
          value: "0",
        },
        {
          text: "We have provided data or contributed to academic research on social or environmental topics",
          value: "1",
        },
        {
          text: "We participate in panel presentations or other public forums on social or environmental topics",
          value: "2",
        },
        {
          text: "We provide public resources for other businesses or stakeholders on improving social or environmental performance",
          value: "3",
        },
        { text: "Other - please describe", value: "4" },
        { text: 'None of the above"', value: "5" },
      ],
    },
    {
      type: "dropdown",
      description: "Significant Supplier Descriptions",
      title:
        "Please select the types of companies that represent your Significant Suppliers:\nAll companies have significant suppliers, which are defined as the largest suppliers of the company amounting to approximately 80% of non-labor costs.  Select all that apply.",
      choices: [
        { text: '"Product Manufacturers', value: "0" },
        {
          text: "Professional Service Firms (Consulting, Legal, Accounting)",
          value: "1",
        },
        { text: "Independent Contractors", value: "2" },
        { text: "Marketing and advertising", value: "3" },
        { text: "Office Supplies", value: "4" },
        { text: "Benefits Providers", value: "5" },
        { text: "Technology", value: "6" },
        { text: "Raw materials", value: "7" },
        { text: "Farms", value: "8" },
        { text: 'Other - please describe"', value: "9" },
      ],
    },
    {
      type: "boolean",
      description: "Social or Environmental Screening of Suppliers",
      title:
        "Does your company screen or evaluate Significant Suppliers for social and environmental impact?\nThis question determines the set of supplier-focused questions your company will respond to.",
    },
    {
      type: "boolean",
      description: "Outsourced Staffing Services",
      title:
        "Does your company outsource support services (staffing) essential to the delivery of your services to other individuals or organizations?\nYour answers determine which future questions in the assessment are applicable to your company.",
    },
    {
      type: "dropdown",
      description: "Outsourced Staffing Screening Topics",
      title:
        "Does your company review or set requirements regarding the labor practices of its outsourced staffing service providers that includes the following topics?\nYour answers determine which future questions in the assessment are applicable to your company.",
      choices: [
        { text: '"Compliance with all local laws and regulations', value: "0" },
        {
          text: "Compliance with international human rights and labor standards (for employees and contractors)",
          value: "1",
        },
        { text: "Payment at or above industry benchmarks", value: "2" },
        {
          text: "Payment of a living wage (for employees and contractors)",
          value: "3",
        },
        { text: "Employee benefits provided", value: "4" },
        { text: "Professional development opportunities", value: "5" },
        { text: "Other labor practices", value: "6" },
        { text: "None of the above", value: "7" },
        { text: 'N/A"', value: "8" },
      ],
    },
    {
      type: "dropdown",
      description: "% of Outsourced Services Accountable to Code of Conduct?",
      title:
        "What % of your outsourced staffing services (on a currency basis) are accountable to the formalized code of conduct or requirements described in the previous question?",
      choices: [
        { text: "0%", value: "0" },
        { text: "1-20%", value: "1" },
        { text: "21-49%", value: "2" },
        { text: "50-74%", value: "3" },
        { text: "75-99%", value: "4" },
        { text: "100%", value: "5" },
        { text: "N/A", value: "6" },
      ],
    },
    {
      description: "Screening / Monitoring for Services",
      title:
        "Which of the following methods are used to evaluate the social or environmental impact of your outsourced staffing services?\nYour answers determine which future questions in the assessment are applicable to your company.",
      choices: [
        {
          text: '"Company shares policies or rules with subcontractors but does not have a verification process in place',
          value: "0",
        },
        {
          text: "Company requires subcontractors complete self-designed assessment",
          value: "1",
        },
        {
          text: "Company utilizes third party risk or impact assessment tools (BIA)",
          value: "2",
        },
        {
          text: "Company conducts routine audits/reviews of subcontractors at least every two years",
          value: "3",
        },
        {
          text: "Company has third parties conduct routine audits/reviews of subcontractors at least every two year",
          value: "4",
        },
        { text: "Other", value: "5" },
        { text: 'None of the above"', value: "6" },
      ],
    },
    {
      description: "% of Outsourced Staffing Services Screened / Monitored",
      title:
        "What % of your outsourced staffing services (on a currency basis) are evaluated based on the methods selected in the previous question?",
      "Answer(s)": "0%\n1-20%\n21-49%\n50-74%\n75-99%\n100%\nN/A",
      "Provided Answer(s)": "100%",
    },
    {
      description: "Suppliers in Low-Income Communities",
      title:
        "What percentage of your Significant Suppliers is located in low-income communities or create employment opportunities for other chronically underemployed populations?",
      "Answer(s)": "<10%\n10-19%\n20-30%\n30%+\nDon't Know",
      "Provided Answer(s)": "30%+",
    },
    {
      description: "Supplier Code of Conduct",
      title:
        "Is there a formal written Supplier Code of Conduct policy that specifically holds your company's suppliers accountable for social and environmental performance?\nYour answers determine which future questions in the assessment are applicable to your company.",
      "Answer(s)": "Yes\nNo",
      "Provided Answer(s)": "Yes",
    },
    {
      description: "Supplier Code of Conduct Topics",
      title:
        "What areas of social and environmental performance are specifically included in your company's Supplier Code of Conduct policy?",
      "Answer(s)":
        "Bribery, corruption, and fraud\nWorking hours\nFreely chosen employment\nCompensation\nChild labor\nFreedom of association\nHealth and safety\nUse of materials\nProduct's environmental impact\nInformation on how the Code will be monitored and reviewed (e.g. self-audits, site visits)\nN/A - No Supplier Code of Conduct",
      "Provided Answer(s)":
        "Bribery, corruption, and fraud\nWorking hours\nFreely chosen employment\nCompensation\nChild labor\nFreedom of association",
    },
    {
      description: "% of Suppliers Accountable to Code of Conduct",
      title:
        "What % of your suppliers (on a currency basis) are accountable to the formalized code of conduct or requirements described in the previous question?",
      "Answer(s)": "0%\n1-20%\n21-49%\n50-74%\n75-99%\n100%\nN/A",
      "Provided Answer(s)": "100%",
    },
    {
      description: "Disclosure of Suppliers",
      title:
        "What percentage of Significant Suppliers (on currency basis) are made transparent on your company's website?",
      "Answer(s)": "0%\n1-49%\n50-79%\n80%+\nDon't know",
      "Provided Answer(s)": "80%+",
    },
    {
      description:
        "Support for Improved Supply Chain Social or Environmental Performance",
      title:
        "How does your company encourage improved social and environmental performance among your suppliers?",
      "Answer(s)":
        "We provide incentives for suppliers with strong social and environmental performance\nWe set goals and expectations with suppliers to improve their social and environmental performance\nWe provide resources to suppliers to improve their social and environmental performance\nOther - please describe\nNone of the above",
      "Provided Answer(s)":
        "We provide incentives for suppliers with strong social and environmental performance\nWe set goals and expectations with suppliers to improve their social and environmental performance\nWe provide resources to suppliers to improve their social and environmental performance",
    },
    {
      description: "Improving Impact of Suppliers",
      title:
        "Does the company have any of the following policies or programs to improve the social and/or environmental impact of suppliers, either in cases of noncompliance or more broadly?",
      "Answer(s)":
        "Company formulates corrective action or improvement plans with goals for continuous improvement of their supplier performance\nCompany requires a specific time period for suppliers to make changes to remediate code of conduct non-compliance or otherwise terminates contract\nCompany provides training and/or resources on improving social or environmental performance to suppliers, either from the company itself or through a third party\nCompany provides training and/or resources to its own staff, focused on managing their own practices and relationships with suppliers to enable the suppliers to improve their performance\nCompany has participated in collaborative initiatives with other companies to help improve the social or environmental impact of their supply chain\nCompany incentivizes social and environmental performance or improvement through contract terms, prices, or other means\nCompany has achieved quantifiable improvements on social or environmental performance of its supply chain\nOther\nNone of the above",
      "Provided Answer(s)":
        "Company formulates corrective action or improvement plans with goals for continuous improvement of their supplier performance\nCompany requires a specific time period for suppliers to make changes to remediate code of conduct non-compliance or otherwise terminates contract\nCompany provides training and/or resources on improving social or environmental performance to suppliers, either from the company itself or through a third party\nCompany provides training and/or resources to its own staff, focused on managing their own practices and relationships with suppliers to enable the suppliers to improve their performance",
    },
    {
      description: "% of Suppliers with Programs to Improve Impact",
      title:
        "For what % of your suppliers (on a currency basis) do the policies and programs selected in the previous question apply?",
      "Answer(s)": "0%\n1-20%\n21-49%\n50-74%\n75-99%\n100%\nN/A",
      "Provided Answer(s)": "100%",
    },
    {
      description: "Length of Supplier Relationships",
      title:
        "What is the average tenure of your company's relationships with suppliers?",
      "Answer(s)":
        "Average tenure of supplier relationships is less than 24 months.\nAverage tenure of supplier relationships is greater than 24 months.\nAverage tenure of supplier relationships is greater than 60 months.\nAverage tenure of supplier relationships is greater than 96 months.\nOur company has had a relationship with a majority of our suppliers (on a currency basis) since our first year of operations.\nDon't Know",
      "Provided Answer(s)":
        "Average tenure of supplier relationships is less than 24 months.",
    },
    {
      description: "Support for In Need Suppliers",
      title:
        "Does your company do any of the following to support small scale or other in-need suppliers?",
      "Answer(s)":
        "We review suppliers for potential training needs\nWe have a formal education or support program for selected suppliers\nWe provide small scale suppliers the same contracts, prices, and payment terms (such as days payable outstanding) as other suppliers\nWe pay 30 days payable outstanding to small scale suppliers\nA formal mechanism is in place for suppliers to provide us feedback (e.g. supplier satisfaction surveys)\nWe have a formal grievance mechanism to address complaints and resolve disputes\nOther (please describe)\nNone of the above",
      "Provided Answer(s)":
        "We have a formal education or support program for selected suppliers\nWe provide small scale suppliers the same contracts, prices, and payment terms (such as days payable outstanding) as other suppliers\nWe pay 30 days payable outstanding to small scale suppliers",
    },
    {
      description: "Independent Contractor Practices",
      title:
        "What are your company's policies regarding independent contractors that do not work for the company greater than 20 hours per week for longer than a 6 month period?\nIndependent contractors that work for the company 20+ hours per week over a 6+ month period should be considered in the Workers section.",
      "Answer(s)":
        "We have a formal routine process for independent contractors to receive post-project or -contract performance feedback\nWe have a formal routine process for independent contractors to communicate post-project or post-contract feedback to the company\nOur independent contractors are verified to either work on a time-bound basis, split their time with work for other clients, or have been offered employment\nIndependent contractors are paid a living wage (calculated as hourly wage when living wage data is available)\nWe have independent contractors, but have not engaged in any of these practices\nN/A - We haven't used independent contractors in the last year",
      "Provided Answer(s)":
        "We have a formal routine process for independent contractors to communicate post-project or post-contract feedback to the company\nOur independent contractors are verified to either work on a time-bound basis, split their time with work for other clients, or have been offered employment\nIndependent contractors are paid a living wage (calculated as hourly wage when living wage data is available)",
    },
    {
      description: "Social or Environmental Purchases",
      title:
        "What percentage of materials or products purchased have third-party social or environmental certification or approval or are from Significant Suppliers that are purpose-driven or have third-party company level certification or approval?",
      "Answer(s)": "0\n1-24%\n25-49%\n50-74%\n75%+\nDon't know",
      "Provided Answer(s)": "75%+",
    },
  ];

const BASE_JSON = {
  title: "NPS Survey Question",
  completedHtml: "<h3>Thank you for your feedback</h3>",
  completedHtmlOnCondition: [
    {
      html: "<h3>Thank you for your feedback</h3> <h4>We are glad that you love our product. Your ideas and suggestions will help us make it even better.</h4>",
    },
    {
      html: "<h3>Thank you for your feedback</h3> <h4>We are glad that you shared your ideas with us. They will help us make our product better.</h4>",
    },
  ],
  pages: [
    {
      name: "page1",
      title: "Environment",
      elements: ENVIRONMENT_QUESTIONS,
    },
    {
      name: "page2",
      title: "Customers",
      elements: CUSTOMERS_QUESTIONS,
    },
    {
      name: "page3",
      title: "Community",
      elements: COMMUNITY_QUESTIONS,
    },
    {
      name: "page4",
      title: "Governance",
      elements: [
        {
          type: "comment",
          name: "disappointing_experience",
          title:
            "Please let us know why you had such a disappointing experience with our product",
        },
      ],
    },
    {
      name: "page5",
      title: "Workers",
      elements: [
        {
          type: "text",
          name: "disappointing_experience",
          title:
            "Please let us know why you had such a disappointing experience with our product",
        },
      ],
    },
  ],
  showQuestionNumbers: "off",
};

export const generateJSON = (title: string) => {
  BASE_JSON["title"] = title;
  return BASE_JSON;
};
