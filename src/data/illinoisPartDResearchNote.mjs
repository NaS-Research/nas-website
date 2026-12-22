export const illinoisPartDResearchNote = {
  "slug": "illinois-part-d-diabetes-formularies",
  "title": "Farxiga disappeared from 34 Cook County plan listings. Dapagliflozin didn’t.",
  "shortTitle": "Diabetes drug listings in Illinois Medicare Part D plans",
  "type": "Research Notes",
  "area": "Healthcare Operations",
  "scientificArea": "Infectious Disease & Epidemiology",
  "variant": "paper",
  "theme": "dark",
  "date": "December 22, 2026",
  "dateISO": "2026-12-22",
  "publishedAt": "2026-12-22T17:00:00Z",
  "authors": [
    "NaS Research"
  ],
  "version": "1.0",
  "publicationStatus": "published",
  "reviewState": "Research note · Not peer reviewed",
  "citable": true,
  "pdfUrl": null,
  "pdfStatus": "none",
  "abstract": "In 34 of 80 matched Cook County Medicare Part D plan options, Farxiga was listed in June but not July 2026. Unbranded dapagliflozin was already listed at both 5 mg and 10 mg in all 34 and remained listed. The files show listings, not patient access.",
  "summary": "Farxiga was listed at both strengths in all 80 matched Cook County plan options in June 2026. In July, 34 of those options no longer listed the brand at either strength. All 34 had already listed unbranded dapagliflozin at 5 mg and 10 mg in June, and they still did in July. This was not new coverage for those tablets, and the data cannot tell us whether anyone received them.",
  "sections": [
    {
      "id": "across-illinois",
      "title": "Five brands across Illinois",
      "paragraphs": [
        "We started with a six-month census of Illinois plans, following five named diabetes drug products in the same benefit year. Ozempic, Mounjaro and Jardiance appeared in every eligible plan-segment in every monthly snapshot. Farxiga and Januvia did not. Statewide Farxiga listings dropped from 150 of 150 eligible segments in June to 93 of 150 in July, and remained at 93 through September.",
        "A listing does not mean a prescription is automatically approved. Every listed Ozempic and Mounjaro observation carried a prior-authorization flag on at least one formulation; none of the other three brands did. Every listed observation carried a quantity-limit flag. None carried a step-therapy flag. The files tell us which rules a plan reported, not how often a patient encountered one."
      ],
      "resultsTable": [
        [
          "Brand",
          "Listed / observed",
          "Listed (%)",
          "Prior auth.¹"
        ],
        [
          "Ozempic",
          "905 / 905",
          "100.0%",
          "905 / 905"
        ],
        [
          "Mounjaro",
          "905 / 905",
          "100.0%",
          "905 / 905"
        ],
        [
          "Jardiance",
          "905 / 905",
          "100.0%",
          "0 / 905"
        ],
        [
          "Farxiga",
          "734 / 905",
          "81.1%",
          "0 / 734"
        ],
        [
          "Januvia",
          "891 / 905",
          "98.5%",
          "0 / 891"
        ]
      ],
      "tableSourceRefs": [
        1
      ],
      "resultsTableCaption": "Illinois plan-segment–months, April–September 2026",
      "resultsTablePresentation": {
        "variant": "editorial",
        "label": "Table 1",
        "id": "table-1",
        "title": "Brand listings and prior authorization",
        "percentageColumn": 2,
        "highlight": {
          "row": "Farxiga",
          "column": 2
        },
        "note": "¹ Prior authorization on at least one listed formulation. The denominator includes only listed observations."
      },
      "figures": [
        {
          "kind": "evidence",
          "id": "statewide",
          "number": 1,
          "afterParagraph": 0,
          "src": "/research/illinois-part-d/illinois.svg",
          "mobileSrc": "/research/illinois-part-d/illinois-mobile.svg",
          "width": 860,
          "height": 415,
          "mobileWidth": 380,
          "mobileHeight": 455,
          "dataUrl": "/research/illinois-part-d/illinois-monthly.csv",
          "alt": "Of 150 eligible segments each month from June through September, Farxiga was listed by 150 in June and by 93 in July, August and September. Januvia moved from 150 in August to 136 in September. Ozempic, Mounjaro and Jardiance remained at 100 percent.",
          "caption": "Each point is one CMS snapshot. Lines connect the observations; they do not date a policy change within a month. Ozempic, Mounjaro and Jardiance overlap at 100% throughout.",
          "sourceRefs": [
            1
          ],
          "lineChart": {
            "editorial": {
              "eyebrow": "ILLINOIS MEDICARE PART D",
              "headline": "One brand, two snapshots.",
              "subject": "Farxiga · Brand listing",
              "snapshots": [
                {
                  "period": "June",
                  "count": 150,
                  "eligible": 150
                },
                {
                  "period": "July",
                  "count": 93,
                  "eligible": 150
                }
              ]
            },
            "eyebrow": "ILLINOIS  /  APR–SEP 2026",
            "title": "Which brands stayed listed?",
            "accessibleTitle": "Diabetes drug listings in Illinois Medicare Part D plans, April to September 2026",
            "subtitle": "Share of eligible Medicare Part D plan segments",
            "highlight": {
              "tone": "mint",
              "title": "Farxiga  ·  100% → 62%",
              "detail": "June: 150/150   ·   July: 93/150"
            },
            "note": "Each mark represents a monthly CMS snapshot.",
            "periods": [
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep"
            ],
            "series": [
              {
                "key": "januvia",
                "label": "Januvia",
                "legendOrder": 1,
                "tone": "amber",
                "line": "dash",
                "shape": "diamond",
                "markers": [
                  5
                ],
                "values": [
                  [
                    155,
                    155
                  ],
                  [
                    150,
                    150
                  ],
                  [
                    150,
                    150
                  ],
                  [
                    150,
                    150
                  ],
                  [
                    150,
                    150
                  ],
                  [
                    136,
                    150
                  ]
                ]
              },
              {
                "key": "farxiga",
                "label": "Farxiga",
                "legendOrder": 0,
                "tone": "mint",
                "line": "solid",
                "markers": [
                  2,
                  3,
                  4,
                  5
                ],
                "emphasize": [
                  2,
                  3
                ],
                "values": [
                  [
                    155,
                    155
                  ],
                  [
                    150,
                    150
                  ],
                  [
                    150,
                    150
                  ],
                  [
                    93,
                    150
                  ],
                  [
                    93,
                    150
                  ],
                  [
                    93,
                    150
                  ]
                ]
              },
              {
                "key": "overlap",
                "label": "Ozempic, Mounjaro and Jardiance (overlap)",
                "legendOrder": 2,
                "tone": "primary",
                "line": "dot",
                "shape": "small",
                "markers": [
                  0,
                  1,
                  3,
                  4,
                  5
                ],
                "values": [
                  [
                    155,
                    155
                  ],
                  [
                    150,
                    150
                  ],
                  [
                    150,
                    150
                  ],
                  [
                    150,
                    150
                  ],
                  [
                    150,
                    150
                  ],
                  [
                    150,
                    150
                  ]
                ]
              }
            ]
          },
          "dataTable": {
            "label": "View chart data",
            "caption": "Illinois plan segments listing the brand / eligible plan segments, 2026",
            "headers": [
              "Brand",
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep"
            ],
            "rows": [
              [
                "Farxiga",
                "155 / 155",
                "150 / 150",
                "150 / 150",
                "93 / 150",
                "93 / 150",
                "93 / 150"
              ],
              [
                "Januvia",
                "155 / 155",
                "150 / 150",
                "150 / 150",
                "150 / 150",
                "150 / 150",
                "136 / 150"
              ],
              [
                "Ozempic",
                "155 / 155",
                "150 / 150",
                "150 / 150",
                "150 / 150",
                "150 / 150",
                "150 / 150"
              ],
              [
                "Mounjaro",
                "155 / 155",
                "150 / 150",
                "150 / 150",
                "150 / 150",
                "150 / 150",
                "150 / 150"
              ],
              [
                "Jardiance",
                "155 / 155",
                "150 / 150",
                "150 / 150",
                "150 / 150",
                "150 / 150",
                "150 / 150"
              ]
            ]
          }
        }
      ]
    },
    {
      "id": "the-question",
      "title": "The brand name was only half the question",
      "paragraphs": [
        "In June, all 80 matched Cook County Medicare Part D plan options listed Farxiga at both 5 mg and 10 mg. In July, only 46 did. The other 34 stopped listing both strengths of the brand but still listed both strengths of unbranded dapagliflozin. Those unbranded listings were already present in June.",
        "This was a change in the brand’s formulary listing, not the addition of an unbranded alternative. Each matched option counts once. The files do not show whether patients filled a prescription, were approved for treatment, or paid a different price."
      ],
      "citationsByParagraph": {
        "0": [
          1,
          4,
          5
        ]
      },
      "figures": [
        {
          "kind": "evidence",
          "id": "matched",
          "barChart": {
            "eyebrow": "COOK COUNTY  /  JUN–JUL 2026",
            "title": "The brand dropped. Unbranded didn’t.",
            "compactTitle": [
              "The brand dropped.",
              "Unbranded didn’t."
            ],
            "subtitle": "Plans listing both strengths, out of 80 matched plans",
            "maxCount": 80,
            "groups": [
              {
                "name": "Farxiga",
                "observations": [
                  {
                    "label": "Jun",
                    "count": 80
                  },
                  {
                    "label": "Jul",
                    "count": 46,
                    "highlight": true
                  }
                ]
              },
              {
                "name": "Unbranded dapagliflozin",
                "observations": [
                  {
                    "label": "Jun",
                    "count": 80
                  },
                  {
                    "label": "Jul",
                    "count": 80
                  }
                ]
              }
            ]
          },
          "number": 2,
          "afterParagraph": 1,
          "src": "/research/illinois-part-d/figure-1.svg",
          "mobileSrc": "/research/illinois-part-d/figure-1-mobile.svg",
          "width": 760,
          "height": 340,
          "mobileWidth": 420,
          "mobileHeight": 340,
          "dataUrl": "/research/illinois-part-d/figure-1.csv",
          "alt": "Farxiga listed at both strengths: 80 of 80 plans in June and 46 of 80 in July. Unbranded dapagliflozin: 80 of 80 in both months.",
          "caption": "A plan counts as listed only if both 5 mg and 10 mg tablets appeared. Farxiga fell 42.5 percentage points, from 100% to 57.5%. Unbranded dapagliflozin was listed by all 80 matched plans in both months.",
          "sourceRefs": [
            1,
            4,
            5
          ]
        }
      ]
    },
    {
      "id": "counting",
      "title": "What counts as one observation?",
      "paragraphs": [
        "CMS publishes monthly files describing formularies, the lists of drugs that Medicare prescription drug plans report. We used its geographic locator and plan records to identify eligible stand-alone prescription drug plans and Medicare Advantage plans with drug benefits serving Illinois. We also studied the subset serving Cook County. That subset is included in the statewide totals, not added to them.",
        "One observation was one plan-segment, in one month, for one brand. A segment is a separately identified part of a plan. Across six snapshots we found 155 distinct Illinois plan-segments, 155 in April and 150 in each later month. That gives 905 plan-segment–months and 4,525 brand observations. The Cook County subset had 83 distinct segments and 2,415 brand observations. Multiple plan options can use the same formulary. These counts describe options, not independent policy decisions or numbers of people.",
        "For each snapshot, we joined plans to that month’s formulary version and matched branded products by prespecified labeled package codes or RxNorm identifiers. Any listed target formulation counted toward the primary brand result. Missing or unresolved records were not counted as negative listings. All 905 observations per brand in the primary statewide table could be classified. A separate exploratory check matched Cook County plans by contract, plan and segment, then checked brand and unbranded listings at both exact tablet strengths."
      ],
      "citationsByParagraph": {
        "0": [
          1,
          2
        ],
        "2": [
          3,
          4,
          5
        ]
      }
    },
    {
      "id": "interpretation",
      "title": "What the data cannot tell us",
      "paragraphs": [
        "Thirty-four plan options losing a brand listing is a real difference in what appeared in the file. It is not evidence that 34 independent insurers made a change, that patients switched products, or that anyone paid more or less. A formulary’s representative package code does not identify what a pharmacy supplied. The brand-to-unbranded comparison in Cook County does not establish the same pattern elsewhere.",
        "These files contain no individual prescriptions, patient records, diagnoses, prices, claims, denials or clinical outcomes. They do not establish access for a particular indication or why a plan listed a drug. The figures are historical snapshots, not a current coverage lookup. National studies have examined annual formulary restrictions. Jain and McCoy used early-year snapshots from 2019 through 2026; our Cook County comparison instead matches the same plan options across two consecutive months within one year."
      ],
      "citationsByParagraph": {
        "0": [
          3
        ],
        "1": [
          6,
          7
        ]
      }
    },
    {
      "id": "reproduce",
      "title": "How to check our work",
      "paragraphs": [
        "The download below includes the frozen study protocol, product mapping, analysis scripts, source-file checksums, monthly and pooled aggregate results, and code for the matched June–July comparison. The protocol was fixed internally before the primary analysis; it was not publicly preregistered. The code distinguishes the exploratory follow-up from that primary analysis. Original CMS archives are not republished.",
        "To regenerate the Cook County figure, rebuild the June and July plan sets with the supplied paired extraction script, then run the four-row aggregation described in the README. The check requires 80 matched plan tuples with both strengths and exactly 34 full brand dropouts, all with unbranded listings at both strengths in both months.",
        "This research note has not been peer reviewed. We welcome independent replication, corrections to the product mapping, and alternative interpretations of the published plan rules."
      ]
    }
  ],
  "sources": [
    {
      "title": "CMS · Monthly Prescription Drug Plan Formulary and Pharmacy Network Information",
      "url": "https://data.cms.gov/provider-summary-by-type-of-service/medicare-part-d-prescribers/monthly-prescription-drug-plan-formulary-and-pharmacy-network-information",
      "role": "Six snapshots for the 2026 benefit year, April through September."
    },
    {
      "title": "CMS · CY 2026 public-use file methodology",
      "url": "https://data.cms.gov/sites/default/files/2025-10/8f1d8b42-bfd1-4f9c-b86d-b92af0c6f3d5/Methodology-PUF-2026.pdf",
      "role": "Geographic scope and construction of the source files."
    },
    {
      "title": "CMS · CY 2026 record layout",
      "url": "https://data.cms.gov/sites/default/files/2025-10/0564eb37-402d-4110-bd98-2d5399dc30e7/PUFRecordLayout-2026.pdf",
      "role": "Field definitions for drug identifiers, proxy NDC, tiers and restriction flags."
    },
    {
      "title": "DailyMed · Farxiga prescribing information",
      "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=40cc4f5d-bcf6-4016-9d1e-838bbc4bdddc",
      "role": "Identifies Farxiga as dapagliflozin and its 5 mg and 10 mg tablet strengths."
    },
    {
      "title": "DailyMed · Unbranded dapagliflozin tablets",
      "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=3aba33aa-f8c6-4b10-85c8-dfa14578d07c",
      "role": "Cross-check on the active ingredient and strengths; a listed code is not proof of dispensing."
    },
    {
      "title": "Wisniewski et al. · Medicare formulary restrictions, 2019–2023",
      "url": "https://pubmed.ncbi.nlm.nih.gov/38153863/",
      "role": "Prior national research on formulary restrictions for two diabetes drug classes."
    },
    {
      "title": "Jain and McCoy · Medicare Part D formulary coverage of SGLT2 inhibitors, 2019–2026",
      "url": "https://pubmed.ncbi.nlm.nih.gov/42955528/",
      "citation": "Jain V, McCoy RG. Endocrine. 2026;91(1):359. doi:10.1007/s12020-026-04821-2.",
      "role": "Prior national study using January or February formulary snapshots each year. It is not a source for the Cook County monthly matched result."
    }
  ],
  "reproducibilityUrl": "/research/illinois-part-d/reproducibility.zip",
  "publicationNote": "Version 1.0 · Research note for community review; not peer reviewed."
};
