export const brcaRepeatabilityRelease = {
  slug: "pam50-technical-repeatability",
  narrationSrc: "https://d2jscton1nmbq9.cloudfront.net/public-media/8c5651627ab376cc7f58243e48973c8b396849c6e5a980f230f676a19cc65434/web.mp3",
  title: "Technical-repeat sensitivity of fixed-reference PAM50 subtyping",
  shortTitle: "PAM50 technical repeatability",
  type: "Publications",
  area: "Oncology",
  date: "September 11, 2026",
  dateISO: "2026-09-11",
  version: "1.0.3",
  updatedDate: "October 10, 2026",
  updatedDateISO: "2026-10-10",
  revisionHistory: [{ version: "1.0.2", dateISO: "2026-10-07", note: "Editorial update: section numbering removed. Scientific content and reported results are unchanged." }],
  revisionNote: "Editorial update: publication formats standardized and subject categories consolidated. Article content, scientific methods, reported results, and existing PDF editions are unchanged.",
  pdfVersion: "1.0.1",
  authors: ["Dalron J. Robertson"],
  affiliation: "NaS Research",
  readTime: "10 min read",
  pdfUrl: "/research/papers/nas-brca-002-pam50-repeatability-v1.0.1.pdf",
  reproducibilityUrl: "/research/nas-brca-002/reproducibility-v1.0.1.zip",
  abstract:
    "A public-data computational study of whether one frozen PAM50 method returns the same breast-cancer subtype label for repeated measurements linked to the same reported tumor RNA source.",
  summary:
    "We evaluated whether a frozen PAM50 implementation retains its breast-cancer subtype label across public RNA measurements linked to the same reported source. GSE96058 and the separate TCGA-BRCA check used a fixed gene panel, immutable reference, and fixed-centroid Spearman correlation without cohort centering; the E-TABM-576 sensitivity used its preregistered reporter collapse and singleton-reference centering. The frozen method returned matching subtype labels for 131 of 136 registered GSE96058 technical-repeat pairs (96.32%; 95% Wilson interval 91.68%-98.42%). Agreement was 83 of 87 in the prespecified HR-positive/HER2-negative subgroup, 5 of 5 in a small post-result-preregistered TCGA-BRCA check, and 13 of 16 in a preregistered E-TABM-576 cross-platform sensitivity analysis. These separate results measure source-bound repeatability. They do not establish biological truth, clinical accuracy, a population agreement rate, or a cause for differences between datasets.",
  sections: [
    {
      id: "question-and-design",
      title: "Question and design",
      paragraphs: [
        "When two public RNA measurements come from the same reported breast-cancer RNA source, does one frozen PAM50 computer method give them the same subtype label? The study tests repeatability, not whether either label is biologically correct.",
        "All 136 linked GSE96058 pairs were the primary analysis. The 87 HR-positive/HER2-negative pairs were a prespecified secondary analysis. A five-pair TCGA-BRCA check was registered after the original result but before molecular access. E-TABM-576 supplied a separately preregistered 16-pair cross-platform sensitivity analysis. Every registered pair remained in its attempted denominator.",
      ],
    },
    {
      id: "results",
      title: "Repeat-agreement results",
      paragraphs: [
        "Agreement was high but not perfect in the primary dataset. The TCGA-BRCA result is encouraging but highly uncertain because it contains only five pairs. The E-TABM-576 point estimate is numerically lower, but the datasets were not pooled and no between-source difference test was planned or performed.",
      ],
      resultsTableCaption:
        "Separate attempted-pair agreement estimates with two-sided 95% Wilson intervals; cohorts were not pooled.",
      resultsTable: [
        ["Cohort", "Matching / attempted", "Agreement", "95% Wilson interval"],
        ["GSE96058 primary", "131 / 136", "96.32%", "91.68%-98.42%"],
        ["GSE96058 HR+/HER2-", "83 / 87", "95.40%", "88.77%-98.20%"],
        ["TCGA-BRCA external check", "5 / 5", "100.00%", "56.55%-100.00%"],
        ["E-TABM-576 sensitivity", "13 / 16", "81.25%", "56.99%-93.41%"],
      ],
      figures: [
        {
          src: "/research/nas-brca-002/figure-1-agreement.png",
          height: 1181,
          alt: "Four separate technical-repeat agreement estimates with 95 percent Wilson intervals",
          caption:
            "Figure 1. Separate attempted-pair estimates. The five-pair TCGA-BRCA and 16-pair E-TABM-576 intervals are wide. No population rate or clinical claim is made.",
        },
      ],
    },
    {
      id: "cross-platform-sensitivity",
      title: "Cross-platform sensitivity",
      paragraphs: [
        "All 16 registered E-TABM-576 primary pairs were valid. Thirteen retained their labels and three did not, for 81.25% agreement with a 56.99%-93.41% Wilson interval. The median within-pair centered-profile Spearman correlation was 0.619.",
        "A secondary 31-of-39 result reuses profiles and is dependent. Participant-level nonoverlap with GSE96058 was not identifier-verified. Platform, processing, reference, cohort, preservation, and other differences remain entangled, so this analysis does not identify a cause for the lower numerical estimate.",
      ],
    },
    {
      id: "frozen-method",
      title: "Frozen method",
      paragraphs: [
        "GSE96058 and TCGA-BRCA used a fixed 50-gene panel, an immutable GSE81538 reference, five fixed PAM50 centroids, and Spearman correlation without cohort centering. E-TABM-576 used the preregistered 59-reporter collapse and gene-wise centering against 112 singleton profiles before the same fixed-centroid correlation.",
        "No imputation, outcome-guided adaptation, post-result threshold, or pair exclusion was allowed. Complete executions had to be byte-identical. A first TCGA implementation attempt mishandled two exact log2(0.1) boundary values; that provisional output was rejected, disclosed, and never interpreted. The accepted run applied only the tolerance frozen before molecular access.",
      ],
    },
    {
      id: "score-margins",
      title: "Score margins",
      paragraphs: [
        "The few nonmatching GSE96058 pairs had smaller winning-versus-runner-up score margins than matching pairs. This is descriptive: only five primary and four secondary pairs were nonmatching, no group test was planned, and no reliability cutoff was selected.",
      ],
      figures: [
        {
          src: "/research/nas-brca-002/figure-2-margins.png",
          height: 1181,
          alt: "Median smaller PAM50 subtype-score margin for matching and nonmatching repeat pairs",
          caption:
            "Figure 2. Median smaller subtype-score margins by repeat-label state. Sparse nonmatching groups do not define a reliability threshold.",
        },
      ],
    },
    {
      id: "interpretation-and-limits",
      title: "Interpretation and limits",
      paragraphs: [
        "The evidence supports a narrow source-bound repeatability conclusion: this frozen implementation usually retained its label across the registered repeats, with lower agreement in the separate microarray sensitivity analysis. Search completeness is not claimed, and no larger eligible unchanged-method repeat dataset has been identified.",
        "Technical-repeat agreement cannot identify biological truth or establish diagnostic, prognostic, predictive, treatment, clinical-utility, or general transportability validity. The study did not inspect clinical outcomes, fit a clinical model, choose a patient threshold, or test treatment benefit. The report is not clinical guidance.",
      ],
    },
    {
      id: "reproducibility-and-review",
      title: "Reproducibility",
      paragraphs: [
        "The downloadable package contains the versioned manuscript, checksum receipts, review records, numerical-incident record, search refresh, aggregate tables and verification records. It excludes raw molecular data, identifiers, credentials, outcomes, and controlled records.",
        "NaS completed a release audit covering the calculations, methods, provenance, claim boundaries, citations, and every rendered PDF page. Substantive corrections will produce a preserved, versioned successor rather than silently replacing this edition.",
      ],
    },
  ],
  sourcesIntro:
    "Dataset records, the original PAM50 description, published repeatability context, and the release manifest are linked below.",
  sources: [
    {
      title: "[1] GSE96058 - NCBI Gene Expression Omnibus",
      url: "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE96058",
    },
    {
      title: "[2] TCGA-BRCA - NCI Genomic Data Commons",
      url: "https://portal.gdc.cancer.gov/projects/TCGA-BRCA",
    },
    {
      title: "[3] E-TABM-576 - EMBL-EBI BioStudies",
      url: "https://www.ebi.ac.uk/biostudies/arrayexpress/studies/E-TABM-576",
    },
    {
      title: "[4] Parker et al. (2009). Original PAM50 description.",
      url: "https://pubmed.ncbi.nlm.nih.gov/19204204/",
    },
    {
      title: "[5] Published PAM50 repeatability context (2023).",
      url: "https://pubmed.ncbi.nlm.nih.gov/36892725/",
    },
    {
      title: "[6] NAS-BRCA-002 public release manifest",
      url: "/research/nas-brca-002/manifest.json",
    },
  ],
  publicationNote:
    "Version 1.0.1 · Editorial revision September 27, 2026. Originally published September 11, 2026. Numerical results and methods are unchanged.",
};
