const slug = "heart-disease-deaths-and-age-adjusted-rates";
const base = "/research/" + slug;
const area = "Infectious Disease & Epidemiology";
const rows = [
  // Year, final underlying-cause deaths, Vintage 2025 population, published adjusted rate.
  [2023, 680981, 336755052, 162.1],
  [2024, 683491, 340003797, 157.6],
  [2025, 695900, 341784857, 151.3],
];

export const heartDiseaseDataNote = {
  slug,
  title: "Heart Disease Deaths Rose Twice. The Rates Tell Two Different Stories",
  shortTitle: "Heart disease deaths and rates",
  authors: ["NaS Research"],
  type: "Research Notes",
  area,
  date: "December 20, 2026",
  dateISO: "2026-12-20",
  version: "1.0",
  theme: "dark",
  showArticleArtwork: false,
  narrationSrc: "https://d2jscton1nmbq9.cloudfront.net/public-media/0deb3dcf6cfb97343c2bbfa331b1a27f33e6b3068ad5d6e7a508b9aa00d784ba/web.mp3",
  narrationType: "summary",
  narrationTranscript: [
    "How can more people die of heart disease while the death rate falls?",
    "In 2024, the United States recorded 2,510 more heart disease deaths than the year before. But the population grew faster than the number of deaths. So the crude rate, measured in deaths per 100,000 people, fell by 0.59%.",
    "In 2025, that pattern reversed. Deaths rose by 12,409, outpacing population growth. The crude rate rose by 1.28%.",
    "The published age-adjusted rate fell both years. It gives each age group a fixed weight. But in 2025, the method for estimating the population in each age group changed.",
    "The counts tell us how many people died. These comparisons alone can’t tell us why the numbers changed.",
  ],
  pdfStatus: "none",
  pdfUrl: null,
  homeHero: { eyebrow: `${area} · NaS Data Note`, label: "Read the data note" },
  abstract: "What can a rising death count tell us about the death rate? We compared U.S. heart disease deaths and population estimates from 2023 through 2025.",
  summaryLabel: "In brief",
  summary: "In 2024, the United States recorded 2,510 more heart disease deaths than in 2023. The population grew faster than the death count, so the crude death rate fell by 0.59%. In 2025, deaths rose by another 12,409. This time the count grew faster than the population, and the crude rate rose by 1.28%.",
  sections: [
    {
      id: "counts-and-rates",
      title: "What changed between the two years?",
      paragraphs: [
        "A count tells us how many people died. To calculate the crude rate, divide that count by the population at midyear and multiply by 100,000. We used the same release of U.S. Census Bureau population estimates for all three years so that each calculation uses a consistent series.",
        "From 2023 to 2024, the population grew by 0.96% while heart disease deaths rose by 0.37%. The next year, population growth slowed to 0.52% while the increase in deaths reached 1.82%.",
        "Heart disease deaths rose in both years. But deaths per person fell in 2024 and rose in 2025. The total count alone misses that difference.",
      ],
      citationsByParagraph: [[1, 2, 3], [1, 2, 3]],
      figures: [{
        kind: "evidence", id: "heart-rates", number: 1,
        src: base + "/trends.svg", width: 768, height: 676,
        mobileSrc: base + "/trends-mobile.svg", mobileWidth: 280, mobileHeight: 795,
        dataUrl: base + "/heart-disease.csv",
        alt: "U.S. heart disease deaths rose by 2,510 in 2024 and 12,409 in 2025. The crude rate fell 0.59% and then rose 1.28%. The published age-adjusted rate fell both years.",
        caption: "The population grew faster than heart disease deaths in 2024. In 2025, deaths grew faster. Both panels use the same 0–2% scale for growth. NCHS changed its population method for the published age-adjusted rate in 2025.",
        sourceRefs: [1, 2, 3],
      }],
    },
    {
      id: "age-adjustment",
      title: "What does the age-adjusted rate tell us?",
      paragraphs: [
        "The crude rate reflects the actual mix of ages in each year. To calculate an age-adjusted rate, the National Center for Health Statistics (NCHS) gives each age group a fixed weight from the projected 2000 U.S. standard population. This makes it easier to compare populations with different age structures.",
        "The published age-adjusted rate went from 157.6 to 151.3 per 100,000 in 2025, a 4.0% decrease. There is an important limit to that comparison. The weights stayed fixed, but NCHS changed how it estimated the number of people in each age group. It used the Census Bureau’s blended base for 2024 and the Modified Age and Race Census file for 2025.",
        "Our recalculation puts the crude rates on a common population basis. The published age-adjusted rates still use different population methods. We cannot say how much of the 4.0% decline would remain if both years used the same population method.",
      ],
      citationsByParagraph: [[4], [2], [2, 3]],
    },
    {
      id: "age-example",
      title: "A closer look at ages 75–84",
      paragraphs: [
        "Even within a single age group, the count and the rate can move in opposite directions. In 2023, NCHS recorded 176,126 heart disease deaths among people ages 75–84. In 2024, it recorded 181,701, an increase of 5,575.",
        "The population estimates in those annual reports grew from 18,368,097 to 19,299,813. Dividing each count by its corresponding population and multiplying by 100,000 gives 958.87 deaths per 100,000 in 2023 and 941.47 in 2024. The group grew enough for the rate to fall even as the number of deaths rose.",
        "This example uses each annual report’s age-specific population, a different basis from the national crude rates above. It covers 2023–24 only.",
      ],
      citationsByParagraph: [[5, 6], [5, 6]],
      figures: [{
        kind: "evidence", id: "heart-ages-75-84", number: 2, afterParagraph: 1,
        src: base + "/ages-75-84.svg", width: 768, height: 433,
        mobileSrc: base + "/ages-75-84-mobile.svg", mobileWidth: 280, mobileHeight: 514,
        alt: "Among people ages 75–84, heart disease deaths rose from 176,126 to 181,701 as the population grew from 18,368,097 to 19,299,813. The rate fell from 958.87 to 941.47 per 100,000.",
        caption: "At ages 75–84, the population grew faster than the number of heart disease deaths from 2023 to 2024. Each rate uses its annual NCHS population estimate.",
        sourceRefs: [5, 6],
      }],
    },
    {
      id: "methods",
      title: "How to reproduce the comparison",
      paragraphs: [
        "We used final U.S. death certificate counts with diseases of heart as the underlying cause (ICD-10 I00–I09, I11, I13 and I20–I51). The table pairs those counts with July 1 populations from Census Vintage 2025. We calculated the crude rates and transcribed the age-adjusted rates directly from NCHS.",
        "To find a percentage change, divide the new value by the previous value, subtract one and multiply by 100. We rounded only for display. For ages 75–84 in 2023, we added the published populations for ages 75–79 and 80–84.",
        "Earlier work has examined how population aging relates to heart disease mortality. A separate federal analysis used provisional 2025 data. This note illustrates the arithmetic using final national counts. It does not establish what caused deaths to change or estimate individual risk.",
        "We did not have final 2025 heart disease death counts by age for this analysis. We can break down the 2024 increase by age and population change, but we haven’t verified what drove the 2025 increase.",
      ],
      citationsByParagraph: [[1, 2, 3], [5], [7, 8]],
    },
  ],
  visualsBySection: {
    "age-adjustment": [{
      kind: "table", number: 1, title: "U.S. heart disease deaths and rates",
      columns: ["Year", "Deaths", "Population", "Crude", "Adjusted"],
      rows: rows.map(([year, deaths, population, adjusted]) => [
        String(year), deaths.toLocaleString("en-US"), population.toLocaleString("en-US"),
        (100000 * deaths / population).toFixed(3), adjusted.toFixed(1),
      ]),
      notes: ["Both rates are per 100,000. Crude rates use Census Vintage 2025. Adjusted rates are age-adjusted values published by NCHS. The population method changed in 2025."],
    }],
  },
  sourcesHeading: "Data sources and prior work",
  sourcesIntro: "Table 4 in each NCHS brief reports final counts and age-adjusted rates. The national population estimates come from Table 1 of the Census release.",
  sources: [
    {title: "NCHS · Mortality in the United States, 2024", url: "https://www.cdc.gov/nchs/products/databriefs/db548.htm"},
    {title: "NCHS · Mortality in the United States, 2025", url: "https://www.cdc.gov/nchs/products/databriefs/db581.htm", role: "See Table 4 and the death rate definitions for the population change."},
    {title: "U.S. Census Bureau · Vintage 2025 population estimates, Table 1, United States row", url: "https://www.census.gov/newsroom/press-releases/2026/2025-popest-metro-micro-counties.html"},
    {title: "NCHS · Age adjustment", url: "https://www.cdc.gov/nchs/hus/sources-definitions/age-adjustment.htm"},
    {title: "NCHS · Deaths, final data for 2023", url: "https://www.cdc.gov/nchs/data/nvsr/nvsr75/nvsr75-08.pdf#page=42", role: "Table 6 on page 42 and Table V on page 125."},
    {title: "NCHS · Deaths, leading causes for 2024", url: "https://www.cdc.gov/nchs/data/nvsr/nvsr75/nvsr75-07.pdf#page=21", role: "Table 1 on page 21 and the population table on page 116."},
    {title: "Association Between Aging of the US Population and Heart Disease Mortality From 2011 to 2017", url: "https://pubmed.ncbi.nlm.nih.gov/31663094/"},
    {title: "HHS ASPE · The U.S. Age-Adjusted Death Rate Reached a Record Low in 2025", url: "https://aspe.hhs.gov/reports/death-rate-record-low"},
  ],
};
