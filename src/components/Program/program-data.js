// AAPM 2026 Annual Conference — run of show.
// Source: DRAFT -- AAPM_2026_Conference_v7.xlsx (docs/programming/). DRAFT — subject to change.

export const TYPE_LABELS = {
  keynote: 'Keynote',
  panel: 'Panel',
  fireside: 'Fireside Chat',
  presentation: 'Presentation',
  workshop: 'Workshop',
  remarks: 'Remarks',
  break: null,
}

export const DAYS = [
  {
    id: 'day1',
    label: 'Day 1',
    date: 'Thursday, September 17',
    theme: 'Policy · Science · Operations · Influence',
    sessions: [
      {
        time: '9:00–9:10 AM',
        title: 'Welcome & Opening Remarks',
        type: 'remarks',
        speaker: 'AAPM Leadership',
        institution: 'American Academy of Peptide Medicine',
        description:
          'Official opening of the 2026 Annual Conference. AAPM mission overview, significance of the April 2026 reclassification, and acknowledgment of partner institutions, speakers, and exhibiting sponsors.',
      },
      {
        time: '9:10–9:50 AM',
        title: 'Peptides and the Law: The Post-Category 2 Landscape and What Every Clinician Must Know',
        type: 'panel',
        speaker: 'Lee Rosebush; Marc [Last Name TBD]',
        institution: 'AAPM Government Advisory Board',
        ceTrack: 'Legal & Regulatory',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          "The FDA's April 2026 reclassification of 12 peptides from Category 2, the 503A Bulk Drug Substances framework, prescriber liability, and the PCAC hearing process (July 23–24, 2026 and pre-February 2027). Includes a brief overview of what clinicians and pharmacists need to have in place before they prescribe or compound any reclassified peptide.",
      },
      {
        time: '9:50–10:25 AM',
        title: 'KEYNOTE: The Science of Peptides — From Molecular Messenger to Clinical Tool',
        type: 'keynote',
        speaker: 'Dr. Pradeep Albert, MD',
        institution: 'AAPM Medical Advisory Board',
        ceTrack: 'Clinical Science',
        ceHrs: '0.5',
        description:
          "Dr. Albert's keynote examines the biological rationale for peptide medicine — endogenous peptide signaling, why the body's own molecular messengers are uniquely positioned as therapeutic agents, and the clinical track records of the 12 reclassified compounds. Draws directly on AAPM's white paper 'Restoring Regulatory Integrity to Peptide Medicine.'",
      },
      {
        time: '10:25–11:05 AM',
        title: 'Peptides, Stem Cells, and the Regenerative Medicine Frontier',
        type: 'panel',
        speaker: 'Dr. Ricardo Rosselló, Ph.D.; Dr. Pradeep Albert, MD',
        institution: 'Regenerative Medicine Institute (RMI Health); AAPM Medical Advisory Board',
        ceTrack: 'Clinical Science – Regenerative Medicine',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          'Dr. Rosselló — MIT-trained biomedical engineer, Ph.D. from Michigan, stem cell post-doc at Duke, former Governor of Puerto Rico, current U.S. Congressional Delegate, and CVO of RMI Health — joins Dr. Albert to examine the science of peptide-stem cell synergies, what the evidence supports for combined regenerative protocols, and how the peptide reclassification interacts with the broader regulatory framework for HCT/Ps under 21 CFR Part 1271.',
      },
      {
        time: '11:05–11:35 AM',
        title: "Fireside Chat: Governing Innovation — What Two Governors Know That Washington Doesn't",
        type: 'fireside',
        speaker: 'Dr. Ricardo Rosselló, Ph.D. (Former Governor, PR); Governor Phil Bryant (Former Governor, MS)',
        institution: 'RMI Health / U.S. Congressional Delegate; America First Policy Institute / BSS Global',
        ceTrack: 'Policy & Advocacy',
        ceHrs: '0.25',
        moderator: 'Lee Rosebush',
        description:
          'Two former governors — one a biomedical scientist who led Puerto Rico through a healthcare and fiscal crisis, one a conservative policy veteran who championed healthcare access and economic development in Mississippi — on what state-level policymakers consistently get wrong about emerging therapies. The question they answer: what does it actually take to move a state toward supporting regulated access to peptide and regenerative therapies?',
      },
      {
        time: '11:35 AM–12:45 PM',
        title: 'Lunch & Exhibition Hall',
        type: 'break',
        description:
          'Sponsored lunch. Exhibitor hall open. Compounding pharmacy, DTC platform, and regenerative medicine exhibitors active. Attendee networking time with faculty.',
      },
      {
        time: '12:45–1:20 PM',
        title: 'Peptides and Stem Cells: Where Two Regulatory Frontiers Meet',
        type: 'presentation',
        speaker: 'Chuck Meeker, Ph.D., Esq.',
        institution: 'Hyagen Medical',
        ceTrack: 'Legal & Regulatory – Regenerative Medicine',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          'Meeker — both a scientist and an attorney — examines the intersection of peptide medicine and stem cell therapy in law and practice. Peptides fall under 503A compounding; HCT/Ps fall under 21 CFR Part 1271 and Section 361/351 determinations. This session walks providers through how to engage both modalities compliantly, the claim-making and sourcing language that creates the most regulatory exposure right now, and the AAPM-Hyagen partnership vision for joint CE and compliance standards.',
      },
      {
        time: '1:20–1:55 PM',
        title: 'Running a Compliant Peptide Compounding Operation: Lessons from the Front Lines',
        type: 'panel',
        speaker: 'Owners/Pharmacists TBD — Strive Pharmacy · Cre8 · Farmakeio',
        institution: 'Strive Pharmacy; Cre8; Farmakeio',
        ceTrack: 'Pharmacy Practice – Operations',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          'Three compounding pharmacy owners on what building and operating a fully compliant peptide-focused operation actually looks like: PCAB accreditation, API vendor qualification, sterility testing, staff training, and the operational changes required when the regulatory landscape shifts overnight. Practical, not theoretical.',
      },
      {
        time: '1:55–2:30 PM',
        title: 'Fireside Chat: The Ways2Well Model — Integrating Peptides, Stem Cells & Hormone Optimization',
        type: 'fireside',
        speaker: 'Brigham Buhler (Ways2Well / ReviveRx); Danese Rexroad, NP (Ways2Well)',
        institution: 'Ways2Well; ReviveRx Pharmacy',
        ceTrack: 'Education & Standards – Practice Models',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          'Buhler co-founded Ways2Well — a functional and regenerative care clinic operating telehealth nationwide — alongside ReviveRx, its affiliated compounding pharmacy. Together with NP Danese Rexroad they walk through what an integrated clinical-pharmacy model looks like in practice: how bloodwork-driven protocols are built, how peptide therapy is layered with hormone optimization and stem cell therapies, and how the clinic-pharmacy relationship is structured to stay compliant. One of the most operationally detailed sessions of the conference.',
      },
      {
        time: '2:30–3:05 PM',
        title: 'Functional Medicine at Scale: How Digital Health Platforms Are Reshaping Peptide Prescribing',
        type: 'panel',
        speaker: 'Dr. Mark Hyman, MD (Function Health); Founder TBD (Superpower)',
        institution: 'Function Health; Superpower',
        ceTrack: 'Education & Standards – Digital Health',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          'Function Health (160+ biomarker testing, 100,000+ members) and Superpower represent a new prescribing infrastructure. What DTC functional medicine platforms are getting right — democratizing access to root-cause care — and the harder questions around prescribing at scale, the physician-patient relationship, and how platforms engage with AAPM\'s CE and standards infrastructure. Includes a conversation about what a formal AAPM-platform partnership on prescribing standards would look like.',
      },
      {
        time: '3:05–3:40 PM',
        title: 'Reach vs. Rigor: Managing Influencer Hype and Legitimizing Peptide Medicine',
        type: 'panel',
        speaker: 'Gary Brecka (The Ultimate Human); Brigham Buhler (Ways2Well)',
        institution: 'The Ultimate Human; Ways2Well',
        ceTrack: 'Education & Standards',
        ceHrs: '0.5',
        moderator: 'Dr. Pradeep Albert, MD',
        description:
          "The most-consumed peptide content in the world doesn't come from journals — it comes from podcasts and social media. This panel puts two of the most influential voices in the peptide and wellness space in direct conversation with a credentialed clinician moderator: where the hype outruns the evidence, what responsible promotion of a reclassified but not FDA-approved compound looks like, and how to bridge the influencer and practitioner worlds.",
      },
      {
        time: '3:40–4:15 PM',
        title: "KEYNOTE: AAPM's Policy Roadmap — Education, Standards, and What Comes Next",
        type: 'keynote',
        speaker: 'Lee Rosebush; Dr. Ricardo Rosselló, Ph.D.',
        institution: 'AAPM Government Advisory Board; RMI Health / U.S. Congressional Delegate',
        ceTrack: 'Policy & Advocacy',
        ceHrs: '0.5',
        description:
          "Rosebush and Rosselló close Day 1 with a dual-lens look at where peptide and regenerative medicine policy is headed: AAPM's 2027 priorities (PCAC hearing participation, university partnerships, national CE accreditation infrastructure, white paper follow-up) alongside Rosselló's view from Capitol Hill on what federal legislative infrastructure for peptide medicine could actually look like.",
      },
      {
        time: '4:15–4:30 PM',
        title: 'Day 1 Closing Remarks & Evening Reception',
        type: 'remarks',
        speaker: 'AAPM Leadership',
        institution: 'American Academy of Peptide Medicine',
        description:
          'Formal close of Day 1. Preview of Day 2 CE programming. Networking reception and exhibitor hall open.',
      },
    ],
  },
  {
    id: 'day2',
    label: 'Day 2',
    date: 'Friday, September 18',
    theme: 'Continuing Education Day',
    sessions: [
      {
        time: '8:00–8:10 AM',
        title: 'Day 2 Welcome & CE Orientation',
        type: 'remarks',
        speaker: 'AAPM Leadership; CE Faculty Lead TBD',
        institution: 'American Academy of Peptide Medicine',
        description:
          'Overview of Day 2 CE programming, credit tracking, and attestation requirements. Introduction of accrediting partners (University of Maryland School of Pharmacy, LECOM). Housekeeping for CME and CPE credit claims.',
      },
      {
        time: '8:10–8:40 AM',
        title: 'Peptide Pharmacology for the Clinical Prescriber: What Every MD/DO Needs to Know',
        type: 'panel',
        speaker: 'Dr. Pradeep Albert, MD; Faculty TBD',
        institution: 'AAPM Medical Advisory Board; University Partner TBD',
        ceTrack: 'Clinical Science',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          'Evidence-referenced overview of peptide pharmacology for prescribers seeking CME credit. Receptor mechanisms, half-life and bioavailability, route of administration (injectable, intranasal, oral), and clinical applications. Draws on AAPM\'s white paper.',
      },
      {
        time: '8:40–9:10 AM',
        title: 'Compounding Pharmacy Standards in the Peptide Era: USP 795, 797, and What Pharmacists Must Know',
        type: 'panel',
        speaker: 'Faculty TBD — University of Maryland School of Pharmacy & LECOM',
        institution: 'University of Maryland School of Pharmacy; Lake Erie College of Osteopathic Medicine',
        ceTrack: 'Pharmacy Practice – Standards',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          'CPE-eligible session covering USP <795> and <797> standards as applied to peptide preparations. Documentation, stability and beyond-use dating, quality control, and common compliance gaps in peptide-prescribing practices.',
      },
      {
        time: '9:10–9:35 AM',
        title: 'Fireside Chat: What Academic Medicine Owes the Peptide Field',
        type: 'fireside',
        speaker: 'Faculty TBD — University of Maryland / LECOM',
        institution: 'University of Maryland School of Pharmacy / LECOM',
        ceTrack: 'Education & Standards',
        ceHrs: '0.25',
        moderator: 'TBD',
        description:
          'How academic pharmacy and medical programs can lead development of a rigorous evidence base for peptide therapeutics. Curriculum integration, IRB-approved research pathways, and the role of university partnerships.',
      },
      {
        time: '9:35–9:55 AM',
        title: 'Break / Exhibition Hall',
        type: 'break',
        description: 'Coffee break. Exhibitor hall open.',
      },
      {
        time: '9:55–10:25 AM',
        title: 'BPC-157 and TB-500: Clinical Evidence, Patient Selection, and Dosing Protocols',
        type: 'panel',
        speaker: 'Dr. Pradeep Albert, MD; Clinician Panelist TBD',
        institution: 'AAPM Medical Advisory Board',
        ceTrack: 'Clinical Science – Peptide Profiles',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          'Deep dive into BPC-157 (gut healing, tendon/ligament repair, anti-inflammatory) and TB-500 (muscle repair, injury recovery). Prescribing considerations, monitoring, and PCAC hearing preview (July 23, 2026).',
      },
      {
        time: '10:25–10:55 AM',
        title: 'Semax, Epitalon, and the Neuropeptide Frontier',
        type: 'panel',
        speaker: 'Faculty TBD',
        institution: 'TBD',
        ceTrack: 'Clinical Science – Peptide Profiles',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          'Evidence review of Semax (cognitive enhancement, neuroprotection, cerebral ischemia) and Epitalon (telomere biology, pineal regulation, insomnia) ahead of their July 24, 2026 PCAC hearing.',
      },
      {
        time: '10:55–11:25 AM',
        title: 'Metabolic and Mitochondrial Peptides: MOTS-C, GHK-Cu, KPV, and the Remaining Reclassified Compounds',
        type: 'panel',
        speaker: 'Faculty TBD',
        institution: 'TBD',
        ceTrack: 'Clinical Science – Peptide Profiles',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          'Clinical overview of MOTS-C, KPV (July 2026 PCAC), GHK-Cu, plus Emideltide/DSIP, Cathelicidin LL-37, Dihexa, PEG-MGF, and Melanotan II (pre-February 2027 PCAC). Evidence quality, patient selection, and honest gaps in the literature.',
      },
      {
        time: '11:25–11:50 AM',
        title: 'Fireside Chat: Physician + Pharmacy — Building a Referral Relationship That Holds Up Legally',
        type: 'fireside',
        speaker: 'Lee Rosebush; Owner/Pharmacist TBD',
        institution: 'AAPM Government Advisory Board; Compounding Pharmacy',
        ceTrack: 'Legal & Regulatory',
        ceHrs: '0.25',
        moderator: 'TBD',
        description:
          'What a defensible, compliant prescriber-compounder relationship looks like: proper prescription documentation, avoiding fee-for-referral structures, and where the legal lines actually are.',
      },
      {
        time: '11:50 AM–12:50 PM',
        title: 'Lunch & Exhibition Hall',
        type: 'break',
        description:
          'Sponsored lunch. Exhibitor hall open. PCAC public comment review available at attendee stations.',
      },
      {
        time: '12:50–1:20 PM',
        title: 'Navigating the PCAC Process: What Clinicians and Pharmacists Should Expect',
        type: 'panel',
        speaker: 'Lee Rosebush; Marc [Last Name TBD]',
        institution: 'AAPM Government Advisory Board',
        ceTrack: 'Legal & Regulatory',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          "Practical briefing on FDA's Pharmacy Compounding Advisory Committee process. What the July 23–24 and pre-February 2027 PCAC hearings will evaluate, how to submit public comment (docket FDA-2025-N-6895, open until July 22, 2026), and what the pathway to formal 503A Bulk Drug Substances List inclusion looks like.",
      },
      {
        time: '1:20–2:50 PM',
        title: 'CE Workshop Block: Case-Based Prescribing — Applying Peptide Medicine to Real Patient Scenarios',
        type: 'workshop',
        speaker: 'Dr. Pradeep Albert, MD; Pharmacy Faculty TBD; Compounding Pharmacist TBD',
        institution: 'AAPM / University of Maryland / LECOM / Compounding Pharmacy',
        ceTrack: 'Clinical Application (Joint CE)',
        ceHrs: '1.5',
        moderator: 'TBD',
        description:
          'Extended interactive workshop satisfying both CME (MD/DO) and CPE (pharmacist) credit. Five to six patient scenarios covering peptide selection, dosing, compounding specification, and monitoring decisions — including at least one scenario incorporating a regenerative medicine co-therapy. A compounding pharmacist co-presents alongside academic faculty. Attendees submit case responses for credit attestation.',
      },
      {
        time: '2:50–3:10 PM',
        title: 'Break / Exhibition Hall',
        type: 'break',
        description:
          'Afternoon break. Exhibitor hall final networking. Attendees complete CE attestation forms before closing.',
      },
      {
        time: '3:10–3:40 PM',
        title: 'Interpreting Your Lab Work in the Context of Peptide Therapy: A Functional Medicine Framework',
        type: 'panel',
        speaker: 'Dr. Mark Hyman, MD; Dr. Pradeep Albert, MD',
        institution: 'Function Health; AAPM Medical Advisory Board',
        ceTrack: 'Clinical Science – Applied',
        ceHrs: '0.5',
        moderator: 'TBD',
        description:
          "Which biomarkers matter most before initiating peptide therapy, how to monitor during treatment, and how to interpret results in a functional medicine framework. Draws on Function Health's 160+ biomarker panel and Dr. Albert's clinical protocols — a systematic framework for prescribers rather than intuition-driven protocols.",
      },
      {
        time: '3:40–4:05 PM',
        title: 'Fireside Chat: Building a Peptide Practice — From First Prescription to Full Protocol',
        type: 'fireside',
        speaker: 'Dr. Pradeep Albert, MD; Danese Rexroad, NP (Ways2Well)',
        institution: 'AAPM Medical Advisory Board; Ways2Well',
        ceTrack: 'Clinical Science – Applied',
        ceHrs: '0.25',
        moderator: 'TBD',
        description:
          'What it actually takes to build a compliant, patient-centered peptide practice from the ground up. Patient selection, informed consent, documentation, monitoring cadence, and how to handle the conversations patients bring in after reading about peptides online.',
      },
      {
        time: '4:05–4:35 PM',
        title: 'Conference Closing Keynote: The Road Ahead for Peptide Medicine',
        type: 'keynote',
        speaker: 'Dr. Ricardo Rosselló, Ph.D.; Governor Phil Bryant; Lee Rosebush',
        institution: 'RMI Health; America First Policy Institute; AAPM',
        ceTrack: 'Policy & Advocacy',
        ceHrs: '0.5',
        description:
          'A three-voice closing keynote. Rosselló on the science trajectory — where stem cell and peptide research is headed. Bryant on the state policy dimension — what it takes for conservative state governments to embrace regulated access to emerging therapies. Rosebush on AAPM\'s roadmap — the PCAC hearings, university partnerships, and national CE infrastructure. The conference ends where it needs to: with science, policy, and advocacy in the same room.',
      },
      {
        time: '4:35–4:55 PM',
        title: 'CE Attestation, Closing Remarks & Adjourn',
        type: 'remarks',
        speaker: 'AAPM Leadership',
        institution: 'American Academy of Peptide Medicine',
        description:
          'CE credit attestation and worksheet collection. Official conference close. Preview of the 2027 AAPM Annual Conference. Thank you to sponsors, exhibitors, and faculty.',
      },
    ],
  },
]
