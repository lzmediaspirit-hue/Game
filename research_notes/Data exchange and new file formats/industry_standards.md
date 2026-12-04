# Industry-specific data exchange standards (healthcare, finance, commerce/supply chain, science, government) — state as of late 2026

> Researcher's note on evidence quality (read first):
> - Research date: 2026-12-04. Almost all findings below come from web-search result summaries; only one page (the ASTP/ONC HIE news item) was fetched and read in full. Figures should be treated as "reported by the cited page per search summary", not as independently verified against the full text.
> - Several scheduled milestones fall in 2026 (DPP registry 20 July 2026, France e-invoicing 1 Sept 2026, SWIFT unstructured-address removal Nov 2026, EUDI wallet 24 Dec 2026). I found the schedules but, except where stated, did NOT confirm that each happened on time.
> - Definitions of the standards themselves (what HL7 v2, FIX, HDF5 etc. are) were not sourced in this session. They are listed under "Inferences" as unverified background knowledge and clearly marked; the writer should treat them as commonly known but uncited.

## Healthcare: what are HL7 v2, CDA, FHIR, DICOM, how widely adopted is each, what failures persist, and what do the US Cures Act and EU EHDS require?

### Takeaway
In the US, the older standards (HL7 v2 messages and CDA documents) still carry most routine exchange between organisations, while FHIR APIs are widely *available* at hospitals (mandated via certification) but far less used for organisation-to-organisation exchange; fax remains a large channel. Regulation is the main driver on both sides of the Atlantic: the US Cures Act (information-blocking penalties, certified FHIR R4 APIs, TEFCA) and the EU EHDS (binding European EHR exchange format, phased 2027–2031).

### Cited Findings
Adoption of HL7 v2 / CDA / FHIR (US)
- 2023 national survey of health information exchange organisations (HIEs/HIOs), published as an ASTP/ONC data brief in Oct 2024: 96% of HIEs reported receiving HL7 v2 ADT (admit/discharge/transfer) messages; over 90% routinely or sometimes receive and send (or make available) CDA documents; FHIR API adoption is described as slower than HL7 v2 and CDA. — [ASTP/ONC news item (fetched)](https://healthit.gov/news/most-hies-routinely-use-hl7-v2-and-cda-health-data-standards/)
- Same 2023 survey, per the data brief: more than 80% of HIOs routinely or sometimes sent and received HL7 v2 messages of any type; 90% routinely received HL7 v2 ADT messages from participants; only about one-fifth of HIOs routinely or sometimes sent/made available and received data via HL7 FHIR APIs. — [ASTP data brief: Standards adoption among HIOs](https://healthit.gov/data/data-briefs/standards-adoption-among-health-information-exchange-organizations/) (note: the 96% "reported receiving" and 90% "routinely received" ADT figures are two different cuts of the same survey)
- Hospital patient-facing FHIR access (2024 data, ASTP/ONC data brief Aug 2025): FHIR-based app access available at 84% of large hospitals vs 66% of small hospitals; among hospitals on the market-leading EHR developer vs others, 92% vs 70% offered app access and 83% vs 56% FHIR app access. Small, rural, Critical Access and independent hospitals lag. — [ASTP/ONC Data Brief 79 (PDF)](https://www.healthit.gov/sites/default/files/2025-08/Patient-Engagement-Capabilities-Among-Hospitals-DB79_508.pdf)
- 99% of hospitals enable patients to view their health information electronically; 80% offer all four "view, download, transmit, message" capabilities (the ONC blog says "2025" but the underlying brief covers 2021–2024, so the year is probably 2024). — [ASTP/ONC blog](https://healthit.gov/blog/insights-updates/digital-dividends-realized-hospital-patient-engagement-capabilities/)

US regulation (21st Century Cures Act and follow-on rules)
- Information blocking: developers of certified health IT, health information networks and exchanges face civil monetary penalties of up to $1 million per violation; healthcare providers instead face "appropriate disincentives". — [ONC Cures Act Final Rule overview (2020)](https://www.healthit.gov/sites/default/files/page2/2020-03/ONC21stCenturyCuresActFinalRuleOverview.pdf)
- Provider disincentives are not fines; a 2024 HHS/CMS final rule established them through existing Medicare programs for certain Medicare-enrolled providers. — [Federal Register, July 2024 final rule](https://govinfo.gov/content/pkg/FR-2024-07-01/pdf/2024-13793.pdf)
- The certification criterion requires API "read" services using FHIR Release 4. — [ONC Cures Act Final Rule overview](https://www.healthit.gov/sites/default/files/page2/2020-03/ONC21stCenturyCuresActFinalRuleOverview.pdf)
- HTI-1 final rule (published Jan 2024): updated the FHIR US Core implementation guide to v6.1.0 and adopted USCDI v3 as the new baseline data set, coexisting with USCDI v1 until v1 expired on 1 January 2026. — [HTI-1 overview factsheet](https://www.healthit.gov/sites/default/files/page/2023-12/HTI-1_Gen-Overview_factsheet_508.pdf); [HTI-1 final rule, Federal Register](https://www.federalregister.gov/documents/2024/01/09/2023-28857/health-data-technology-and-interoperability-certification-program-updates-algorithm-transparency-and)
- ASTP/ONC has begun sending information-blocking notices to certain certified health IT developers about possible compliance issues (reported 2026; no penalty details found). — [Fierce Healthcare](https://www.fiercehealthcare.com/health-tech/500m-records-exchanged-through-tefca-federal-health-it-office-boasts)

TEFCA (US national exchange framework)
- Records exchanged grew from about 10 million (Jan 2025) to nearly 500 million (HHS release, 11 Feb 2026). — [HHS press release](https://www.hhs.gov/press-room/tefca-americas-national-interoperability-network-reaches-nearly-500-million-health-records-exchanged.html)
- HHS reported more than 1 billion records exchanged by 26 June 2026. — [HHS press release](https://www.hhs.gov/press-room/onc-strengthens-tefca-one-billion-health-records-exchanged.html)
- Conflicting count from the Recognized Coordinating Entity (Sequoia Project): about 464 million documents in 2025, about 415 million in Jan–Mar 2026, 889 million since go-live; a "Consequences for QHIN Non-Compliance" procedure took effect 4 June 2026. The difference from HHS figures probably reflects counting method; not confirmed. — [RCE info call deck, 19 May 2026](https://rce.sequoiaproject.org/wp-content/uploads/2026/04/5.19.26-RCE-Info-Call-Deck-FINAL.pdf)
- Designated QHINs (Qualified Health Information Networks) include eHealth Exchange, Epic Nexus, Health Gorilla, KONZA, MedAllies, and later Netsmart, Surescripts and Oracle Health Information Network. — [ASTP TEFCA history page](https://healthit.gov/resources/data-liquidity-affordability-and-access-the-history-growth-of-tefca/)
- The Department of Veterans Affairs and Department of Defense joined TEFCA (reported Nov 2026). — [HIT Consultant](https://hitconsultant.net/2026/11/05/hhs-welcomes-va-and-defense-to-tefca-network-expanding-veteran-health-exchange/)

EU: European Health Data Space (Regulation (EU) 2025/327)
- Entered into force 26 March 2025 (some sources say 25 March). General application 26 March 2027; further milestones 26 March 2029, 26 March 2031, 26 March 2035. — [European Commission EHDS regulation page](https://health.ec.europa.eu/ehealth-digital-health-and-care/european-health-data-space-regulation-ehds_en); [Digital Policy Alert](https://digitalpolicyalert.org/event/28170-general-application-of-european-health-data-space-regulation-2025327-enters-into-force)
- March 2029: first group of priority data categories for primary use (Patient Summaries, ePrescriptions/eDispensations) must be exchangeable; secondary-use chapter (Chapter IV) also applies from 26 March 2029. March 2031: expansion to further data categories, with EHR systems processing them required to meet interoperability and security requirements. — [European Commission EHDS page](https://health.ec.europa.eu/ehealth-digital-health-and-care/european-health-data-space-regulation-ehds_en)
- Article 30(1) mandates EHR-system compliance with the European Electronic Health Record Exchange Format (EEHRxF) specifications; a peer-reviewed analysis flags that stable specifications are not expected until 2027 while compliance is required by 2029. — [PMC article on EHDS/EHR compliance](https://pmc.ncbi.nlm.nih.gov/articles/PMC12454429)

Persistent failures
- Fax: a 2025 survey by Documo (a cloud-fax vendor, so self-interested) found 35% of inbound documents to hospitals and healthcare facilities are still faxes (over 45% at higher-volume organisations) and 88% of practitioners said fax-related delays affect patient care. — [Business Wire, 15 Oct 2025](https://www.businesswire.com/news/home/20251015114710/en/88-of-Healthcare-Practitioners-Say-Fax-Related-Delays-Impact-Patient-Care-New-Survey-Finds)
- A Consensus (also a fax vendor) CIO survey: 46% of healthcare facilities still rely on paper fax machines rather than digital fax to send information to other providers. Survey timing not confirmed. — [Consensus](https://www.consensus.com/?p=10984)
- One syndicated report says the share of hospitals that often send patient information by mail or fax rebounded to 40% in 2025, near its 2018 level; the original source of that figure was not verified. — [Stacker](https://stacker.com/stories/health/new-digital-frontier-healthcares-most-resilient-communication-tool-fax)
- Historical (2019): a TigerConnect survey reported 89% of the healthcare industry still using fax and 39% using pagers. — [Fierce Healthcare, 2019](https://www.fiercehealthcare.com/practices/it-1970-or-2019-89-healthcare-industry-still-using-fax-machines-39-using-pagers-survey)
- Digital divide by EHR vendor and hospital size (see 83% vs 56% FHIR app access above). — [ASTP/ONC Data Brief 79](https://www.healthit.gov/sites/default/files/2025-08/Patient-Engagement-Capabilities-Among-Hospitals-DB79_508.pdf)

### Inferences
- Availability is not use: FHIR is near-universal as a certified capability at large hospitals because certification requires it, yet only about a fifth of HIEs used FHIR APIs for exchange in 2023. Mandates create endpoints faster than they create traffic.
- The old standards persist because they are embedded in working interfaces (ADT feeds, lab results, document exchange); new standards add a layer rather than replacing them.
- TEFCA's 100x volume growth in 18 months, after years of slow voluntary uptake, coincides with large networks (Epic Nexus) and federal agencies joining — a network-effect/anchor-participant pattern rather than a technical change.
- EHDS repeats a known risk: a compliance deadline (2029) set before the technical specification is stable (2027).
- Unverified background (researcher's prior knowledge, not sourced this session): HL7 v2 is a pipe-delimited event-message standard dating from the late 1980s, highly customised per site; CDA is an XML clinical-document standard (C-CDA is the US profile); FHIR is a RESTful resource/JSON API standard first published in the 2010s, with R4 the first normative release (2019); DICOM is the near-universal medical-imaging file and network standard, maintained by NEMA/MITA with a web variant (DICOMweb). Semantic mismatch arises from local code sets and differing use of SNOMED CT, LOINC, RxNorm and ICD; the US lacks a national patient identifier, making patient matching probabilistic.

### Gaps
- No hospital-level 2025/2026 measure of HL7 v2 vs FHIR traffic share was found; the best data are the 2023 HIE survey.
- No sourced adoption figure for DICOM, nor volumes of C-CDA documents exchanged via Carequality/CommonWell, was found.
- No quantitative source found this session on semantic mismatch (terminology mapping error rates) or patient-matching failure rates.
- Not confirmed: current state of HTI-2/HTI-4/HTI-5 rulemaking, CMS-0057 prior-authorisation API deadlines (2027), or any information-blocking penalty actually levied.
- The widely repeated claim that "95% of US healthcare organisations use HL7 v2" could not be traced to a source.
- Non-US/EU national programmes (UK NHS, India ABDM, Australia) were not researched.

## Finance: what are SWIFT MT, ISO 20022, FIX, XBRL, OFX, EDIFACT/X12; what is the status of the ISO 20022 migration; what do e-invoicing mandates look like?

### Takeaway
The cross-border payments migration from SWIFT MT to ISO 20022 formally completed on 22 November 2025, but with a paid conversion safety net for laggards and richer-data requirements still being phased in. E-invoicing is moving from voluntary to mandatory across the EU on a staggered national schedule (Belgium Jan 2026, France Sept 2026, Germany phased to 2028), converging on the EN 16931 semantic model ahead of the EU-wide ViDA requirement on 1 July 2030.

### Cited Findings
ISO 20022 migration
- Coexistence of MT and ISO 20022 for cross-border payment instructions ended on 22 November 2025; SWIFT announced completion on 25 November 2025. — [SWIFT press release](https://www.swift.com/about-us/media-centre/press-releases/global-financial-community-completes-switch-iso-20022-paving-way-new-levels-cross-border-payment-speed-and-innovation-around-world)
- Before the deadline, ISO 20022 exceeded 60% of average daily payment-instruction messages (SWIFT update, about Sept–Oct 2025); August 2025 daily average was 2,360,000+ ISO 20022 payment instructions. — [SWIFT ISO 20022 Bytes: one month to go](https://www.swift.com/standards/iso-20022/iso-20022-bytes/one-month-go)
- 16 payment market infrastructures had fully migrated and 5 were in coexistence, together over 70% of market-infrastructure traffic on Swift (pre-cutover figure). — [SWIFT ISO 20022 Bytes](https://www.swift.com/insights/news/iso-20022-bytes-payments-one-month-go)
- MT is not hard-rejected: MT 103, 103 STP, 200, 202, 202 COV, 205 and 205 COV sent bank-to-bank since 22 Nov 2025 go through "contingency processing" — converted, at a charge, to ISO 20022 equivalents and delivered in ISO 20022. — [SWIFT](https://www.swift.com/standards/iso-20022/iso-20022-bytes/one-month-go)
- Next milestone: unstructured postal addresses scheduled for removal in November 2026 (not confirmed as executed). — [Thoughtworks](https://www.thoughtworks.com/en-gb/insights/articles/becoming-ISO-native-navigating-end-of-coexistence-in-ISO-20022-migration-journey)

XBRL
- EU ESEF requires listed companies reporting consolidated IFRS accounts to file annual financial reports in XHTML with Inline XBRL tags. — [ESMA electronic reporting](https://www.esma.europa.eu/issuer-disclosure/electronic-reporting)
- ESEF was due to start January 2021; a number of member states postponed mandatory adoption to 2022 (historical). — [XBRL International](https://www.xbrl.org/news/esef-postponements-what-do-we-know/)
- Inline XBRL keeps spreading: the US SEC continues to expand its use; the EU chose Inline XBRL for crypto-asset white papers under MiCA; XBRL International reports implementations "gathered pace" in 2025. — [XBRL International](https://www.xbrl.org/news/implementations-gathered-pace-across-2025/)

FIX
- FIX is described as the dominant standard in equities and widely used in fixed income, derivatives and FX; exchange-specific "native" binary protocols persist for low-latency trading. — [The TRADE](https://www.thetradenews.com/the-long-journey-to-frictionless-electronic-trading/); [Wikipedia list of electronic trading protocols](https://wikipedia.com/wiki/List_of_electronic_trading_protocols)
- Historical (mid-2000s TowerGroup survey): 75% of buy-side and 80% of sell-side firms used FIX for electronic trading. — [Oxera, Benefits of the FIX Protocol](https://www.oxera.com/wp-content/uploads/2018/03/Benefits-of-the-FIX-Protocol.pdf)

E-invoicing mandates
- ViDA (VAT in the Digital Age) package adopted by the Council on 11 March 2025. From 1 July 2030, EN 16931-compliant structured e-invoicing becomes mandatory for intra-EU B2B transactions, with digital reporting. — [TrueCommerce](https://www.truecommerce.com/en-gb/blog/vida-e-invoicing-requirements/); [Edicom](https://edicomgroup.com/blog/vida-the-european-union-promotes-b2b-electronic-invoicing)
- Belgium: B2B e-invoicing mandatory from 1 January 2026 over Peppol (Peppol BIS). — [KPMG Luxembourg](https://kpmg.com/lu/en/insights/risk-and-regulation/hitting-send-time-preparing-mandatory-e-invoicing-requirements.html)
- France: large and mid-sized companies from 1 September 2026; small and micro businesses by 1 September 2027. — [fiskaly](https://www.fiskaly.com/blog/e-invoicing-mandates-in-europe-2026)
- Germany: obligation to be able to *receive* e-invoices since January 2025; issuance phased (one source: above EUR 800k turnover from January 2027; another: full mandatory use from January 2028). No single format mandated — XRechnung (pure XML) and ZUGFeRD (hybrid PDF + XML) are both used. Sources differ on phasing detail. — [Grant Thornton NL](https://www.grantthornton.nl/en/insights-en/tax/btw/recent-e-invoicing-developments-in-europe/); [Descartes](https://www.descartes.com/e-invoicing-europe)
- A revised EN 16931-1 was reportedly released by CEN on 18 March 2026, and the Commission reportedly published a ViDA implementation work programme on 20 May 2026 (both from vendor/advisory summaries; not verified against primary sources). — [European Commission e-invoicing page](https://single-market-economy.ec.europa.eu/single-market/public-procurement/digital-procurement/einvoicing_en); [fiskaly](https://www.fiskaly.com/blog/e-invoicing-mandates-in-europe-2026)

Payment processing friction (US)
- Federal Reserve Bank research briefs (Kansas City; Cleveland, Sept 2026) examine why B2B payments fail to achieve straight-through processing — i.e. remittance data arriving separately from the payment. Details not read. — [Kansas City Fed](https://www.kansascityfed.org/research/payments-system-research-briefings/b2b-payments-business-processing-and-challenges-to-achieving-straight-through-processing/); [Cleveland Fed, 25 Sept 2026](https://www.clevelandfed.org/publications/payments-research-brief/2026/prb-20260925-b2b-payments-part-two)

### Inferences
- The ISO 20022 "completion" is a format migration with a translation backstop. Converted MT messages cannot contain data the sender never captured, so the promised richer, structured data arrives only as banks become "ISO-native"; the November 2026 structured-address deadline is the first hard data-quality step.
- The migration took well over a decade of planning and slipped repeatedly before a hard date with a priced penalty (paid conversion) forced closure — evidence that network-wide format changes need a deadline plus a cost for non-compliance.
- EU e-invoicing shows "one semantic model, many syntaxes and networks": EN 16931 fixes meaning, but national formats (XRechnung, ZUGFeRD/Factur-X, Peppol BIS, plus France's platform model) and staggered national dates mean a multinational must implement several variants before 2030.
- Hybrid formats (Factur-X/ZUGFeRD: human-readable PDF with embedded XML) succeed as a transition device because they let small firms keep a PDF workflow while machines read the XML.
- Unverified background (prior knowledge, not sourced this session): SWIFT MT is the fixed-field text message family (e.g. MT103) used since the 1970s; ISO 20022 is an XML-based (also JSON/ASN.1) business-model standard also used by SEPA, TARGET2/T2, Fedwire (migrated 2025), CHAPS and FedNow; FIX is a tag=value trading-session protocol from 1992 governed by FIX Trading Community; XBRL is governed by XBRL International and mandated by the SEC since 2009; OFX is a late-1990s consumer bank-download format largely being displaced in the US by API standards (FDX) and elsewhere by open-banking APIs; Factur-X and ZUGFeRD are the same Franco-German hybrid specification; Peppol is governed by OpenPeppol and uses a four-corner access-point model.

### Gaps
- No post-cutover SWIFT statistic on what share of traffic still originates as MT and is converted.
- No sourced figures on XBRL data-quality/error rates (SEC or ESEF) or on the number of jurisdictions mandating XBRL.
- No current quantitative FIX adoption figure; the only numbers found are about 20 years old.
- OFX, FDX, open-banking APIs (PSD2/PSD3, US CFPB Section 1033 rule status) were not researched.
- Peppol network size (participants, transaction volumes) and non-EU mandates (Italy SdI since 2019, India, Brazil, Mexico, Malaysia, Singapore) not sourced.
- Whether France's 1 Sept 2026 go-live and the Nov 2026 SWIFT address deadline occurred as scheduled was not confirmed.
- Germany's exact phase-in dates conflict between sources; check the Wachstumschancengesetz text.

## Supply chain/commerce: EDI (X12, EDIFACT), GS1 standards, digital product passports (EU ESPR); how much trade still runs on PDFs, email and spreadsheets?

### Takeaway
Classic EDI still dominates high-volume trading relationships among large firms, but the long tail and cross-border trade documentation remain overwhelmingly manual: only about 11–13% of bills of lading were issued electronically in 2025. Two forcing events are under way — GS1's "Sunrise 2027" shift to 2D barcodes and the EU's digital product passport, starting with batteries on 18 February 2027.

### Cited Findings
EDI and manual exchange
- Vendor claims (unverified, self-interested): over 80% of global B2B transactions rely on EDI; conversely "over 40% of businesses still rely on manual processes". — [OpenText blog](https://blogs.opentext.com/hidden-savings-in-your-edi-landscape-why-edi-adoption-matters-more-than-implementation/)
- A large share of inbound orders still arrives by email as PDF, Excel or scanned attachment (vendor statement, no percentage). — [Conexiom](https://conexiom.com/glossary/what-is-electronic-data-interchange?hsLang=en)

Electronic bills of lading (eBL)
- About 11% of bills of lading were issued electronically as of 2025 (DCSA data). — [Company of Master Mariners of Australia, citing DCSA](https://www.mastermariners.org.au/news-international/6427-shipping-industry-pushes-toward-electronic-bills-of-lading-as-adoption-reaches-11-in-2025)
- Another summary puts 2025 eBL adoption at 12.8%, i.e. about 87% still paper. — [Pulse (secondary blog)](https://www.pulse.bot/supply-chain/blogs/ebl-adoption-128-but-87-of-trade-is-still-paper-c3041cb3-b84b-4691-9354-f563a69e1d00/)
- FIT Alliance survey (firm-level, different measure): 51.1% of respondents use eBLs at all (49.2% in 2024, 33.0% in 2022), mostly alongside paper; exclusive eBL use is 11.2%. Focus has shifted to interoperability between eBL platforms. — [ICC](https://iccwbo.org/news-publications/news/electronic-bill-of-lading-adoption-grows-as-focus-shifts-to-interoperability/)
- Banks lag corporates in eBL readiness ("half of firms eBL-ready but bank adoption lags"). — [Global Trade Review](https://www.gtreview.com/?p=112320)
- DCSA attributes slow uptake to "soft barriers" (legal, process, trust) rather than technology. — [DCSA](https://dcsa.org/newsroom/understanding-soft-barriers-to-digital-adoption)

GS1
- Sunrise 2027: by the end of 2027 retail point-of-sale systems should read 2D codes as well as linear barcodes; manufacturers are asked to print both 1D and 2D codes at least through 2027. Some sources give the start rather than end of 2027. — [GS1 single 2D barcode guidance (2025)](https://ref.gs1.org/docs/2025/single-2D-barcode-for-private-label-products/); [Axios](https://www.axios.com/2023/04/17/2d-barcode-transition-2027)
- Retail-approved 2D carriers: GS1 DataMatrix, Data Matrix with GS1 Digital Link URI, QR Code with GS1 Digital Link URI. GS1 Digital Link encodes the GTIN plus other data as a web URI. — [GS1 guidance](https://ref.gs1.org/docs/2025/single-2D-barcode-for-private-label-products/)
- A global industry endorsement statement for QR codes with GS1 standards was published June 2024. — [GS1](https://gs1.org/sites/gs1/files/2024-06/global-industry-endorsement-statement-qr-codes-with-gs1-standards.pdf)

EU digital product passport (DPP)
- Battery passport mandatory from 18 February 2027 (Commission labels dates indicative) for EV batteries, light-means-of-transport batteries and industrial batteries above 2 kWh, under Regulation (EU) 2023/1542. — [European Commission, DPP batteries](https://single-market-economy.ec.europa.eu/single-market/digital-product-passport/batteries_en)
- The central EU DPP Registry was scheduled to be operational on 20 July 2026; it records that a passport exists and where to find it, while detailed data stays with the economic operator. A law-firm note reports the launch. — [European Commission](https://single-market-economy.ec.europa.eu/single-market/digital-product-passport/batteries_en); [CMS Law](https://cms.law/en/aut/legal-updates/key-development-in-the-eu-digital-product-passport-launch-of-the-dpp-registry)
- A German test environment for battery passports (BatteryPass-Ready) launched June 2026. — [Fraunhofer IPK](https://www.ipk.fraunhofer.de/en/media/news/20260624-batterypass-ready-launches-test-environment-for-digital-battery-passport.html)
- Sources conflict on whether every battery needs a QR code from 18 Feb 2027 or only in-scope categories. — [Scantrust](https://www.scantrust.com/eu-battery-regulation-eu-battery-passport-requirements/) vs [Plytix](https://www.plytix.com/blog/eu-battery-passport/)

### Inferences
- The gap between "51% of firms use eBLs" and "11% of bills are electronic" is the standard pattern for any exchange standard: adoption by an organisation does not mean its counterparties (banks, customs, consignees) can accept the output, so paper remains the common denominator.
- DPP architecture (decentralised data, central registry of pointers, GS1 Digital Link-style identifiers on a QR code) deliberately avoids a central database; this reduces governance conflict but leaves data-model harmonisation per product group to delegated acts.
- 2D barcode migration follows the hybrid-transition playbook also seen in e-invoicing: dual marking for years before the old carrier can be retired.
- Unverified background (prior knowledge): ANSI ASC X12 (1979) dominates North America, UN/EDIFACT (1987) the rest of the world; both are typically run over VANs or AS2; GS1 (barcode GTIN since 1974) also publishes EPCIS for event traceability and GDSN for master data; ESPR is Regulation (EU) 2024/1781, in force July 2024, with textiles, steel, and other groups to follow batteries.

### Gaps
- No independent, quantified estimate of the share of B2B orders/invoices exchanged by EDI vs PDF/email/spreadsheet. Only vendor claims were found; treat "80% EDI" as unreliable.
- GS1's "10 billion scans per day" figure and number of member companies were not confirmed this session.
- No data on Sunrise 2027 retailer readiness percentages.
- Legal status of electronic transferable records (UNCITRAL MLETR adoption count; UK Electronic Trade Documents Act 2023) not researched.
- Customs standards (WCO Data Model), UN/CEFACT, and ESPR delegated-act schedule for non-battery product groups not researched.

## Science: HDF5, NetCDF, FITS, Zarr, ROOT, FASTA/FASTQ/BAM/CRAM/VCF, CIF/mmCIF, and FAIR; what reproducibility and metadata problems are documented?

### Takeaway
Science has stable, community-governed binary containers per field, and the live change is the move from single-file formats (HDF5/NetCDF) to chunked, object-store-friendly layouts (Zarr v3) and from text genomics formats to compressed/columnar ones. The documented failures are less about containers than about metadata and human tooling: a decade after FAIR, compliance is measured inconsistently, and about 31% of genomics papers with Excel gene lists contain autocorrect-corrupted gene names.

### Cited Findings
- Zarr v3 core specification (ZEP 1) is accepted and is backwards-incompatible with Zarr v2. — [Zarr ZEP 1](https://zarr.dev/zeps/accepted/ZEP0001); [Zarr v3 core spec](https://zarr-specs.readthedocs.io/en/main/v3/core/v3.0.html)
- Zarr follows a data model similar to HDF5/NetCDF but stores chunks as separate objects rather than one file, which suits cloud object storage. — [NASA Earthdata wiki, Zarr overview](https://wiki.earthdata.nasa.gov/x/3ZIVE)
- NASA's Earth Science Data Systems adopted Zarr v2 as an approved storage specification (ESDS-RFC-048). — [NASA ESDS RFC-048 (PDF)](https://www.earthdata.nasa.gov/s3fs-public/2024-05/ESDS-RFC-048%20Zarr%20Storage%20Specification%20V2%20v1.pdf)
- NetCDF-4 can use HDF5 as its storage backend; since netCDF-C 4.8.0, Unidata's NCZarr lets the library read/write Zarr, supporting netCDF-4 minus user-defined types and full string support. — [netCDF NCZarr documentation](https://sources.debian.org/src/netcdf/1%3A4.9.3-1/docs/nczarr.md)
- Bioimaging's OME-Zarr adopted Zarr v3 as its underlying format, a precondition for sharding (packing many chunks per object). — [OME-NGFF RFC-2](https://joshmoore-ngff.readthedocs.io/en/latest/_sources/rfc/2/index.md)
- Zarr is described as heavily adopted from genomics to astrophysics. — [PMC9980008](https://pmc.ncbi.nlm.nih.gov/articles/PMC9980008)
- VCF Zarr (GigaScience 2025): a Zarr encoding of variant-call data that is much more compact than text VCF and speeds common analyses. — [PMC11195102](https://pmc.ncbi.nlm.nih.gov/articles/PMC11195102)
- GA4GH describes CRAM (reference-based compressed reads) as becoming the field's preferred format for storing sequence reads (advocacy item, not an adoption study). — [GA4GH](https://ga4gh.org/news/cram-compression-for-genomics)
- Gene-name corruption by spreadsheets: 2016 screen of 18 journals (2005–2015) found 19.6% of papers with supplementary Excel gene lists had gene-name errors (e.g. SEPT2 converted to a date). — [Ziemann et al., Genome Biology 2016](https://link.springer.com/10.1186/s13059-016-1044-7)
- Follow-up covering 2014–2020: 30.9% (3,436 of 11,117) of articles with supplementary Excel gene lists had errors; the rate did not fall after 2016. Authors recommend sharing as TXT/CSV/TSV. — [Abeysooriya et al., PLoS Comput Biol 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8357140)
- FAIR at ten years: a 2026 preprint studies how data sharing evolved since 2016, distinguishing "compliance" from mere "presence" of machine-actionable metadata, and notes the main assessment tools (F-UJI, JATS4R) measure a snapshot, not change over time. — [arXiv 2611.20319](https://arxiv.org/pdf/2611.20319)
- Springer Nature's State of Open Data retrospective: the field has moved from awareness to infrastructure; next challenge is moving "from compliance to quality". — [Springer Nature](https://springernature.com/gp/librarians/the-link/open-science-blogpost/open-data-progress-challenges-institutions/52378334)
- A CASRAI retrospective: the four-letter FAIR framing held up, but the detailed sub-principles and supporting infrastructure proved harder to deliver. — [CASRAI](https://casrai.org/wp/?p=3371)

### Inferences
- Scientific formats succeed where one reference library and one funder-backed archive define practice (HDF Group/HDF5, Unidata/NetCDF, wwPDB/mmCIF, CERN/ROOT); the standard is effectively "whatever the library reads", which gives strong interoperability within a field and little across fields.
- The file container is rarely the failure point; the failure is metadata conventions layered on top (which variable names, units, coordinate systems), plus the last mile where scientists exchange results in spreadsheets. The gene-name finding shows a general-purpose tool silently changing data, and five years of publicity did not reduce it (the HGNC eventually renamed genes instead — prior knowledge, uncited).
- FAIR became a funder/publisher requirement without an agreed test, so "FAIR" is asserted far more often than it is measured.
- Unverified background (prior knowledge): HDF5 is a hierarchical binary container (HDF Group); NetCDF with CF conventions dominates climate/ocean data; FITS (1981, IAU-endorsed) is astronomy's archival format; ROOT is CERN's columnar format holding LHC data at exabyte scale, with RNTuple succeeding TTree; FASTA/FASTQ are text sequence formats, SAM/BAM/CRAM alignment formats and VCF variant format are maintained under GA4GH (hts-specs); mmCIF/PDBx replaced the fixed-column PDB format as the wwPDB archive standard and became mandatory for crystallographic depositions in 2019; FAIR principles were published by Wilkinson et al. in Scientific Data, 2016.

### Gaps
- No sourced quantitative adoption figures for HDF5, NetCDF, FITS, ROOT, CRAM or Zarr.
- FITS, ROOT/RNTuple and mmCIF facts could not be sourced this session (searches returned nothing relevant).
- No study found linking FAIR-compliance scores to reproducibility outcomes; general "reproducibility crisis" statistics (e.g. Nature 2016 survey) were not retrieved.
- Details and results of the 2026 FAIR-decade preprint were not read beyond the search summary; it is a preprint, not peer reviewed.
- Geospatial (OGC: GeoTIFF/COG, GeoParquet, STAC) and tabular research formats (Parquet, Arrow) were not researched here.

## Government/identity: verifiable credentials, mDL (ISO 18013-5), EU digital identity wallet, PDF/A archives, open data portals

### Takeaway
Digital identity is at the mandate stage but not the delivery stage: every EU member state must offer a digital identity wallet by 24 December 2026, and multiple 2026 assessments said most would miss full readiness. The W3C Verifiable Credentials 2.0 family became a formal standard in 2025, while US mobile driver's licences are accepted by TSA from a limited, growing list of states with the physical card still required as backup.

### Cited Findings
- W3C published the Verifiable Credentials 2.0 family as seven W3C Recommendations (2025): Data Model v2.0, Data Integrity 1.0, EdDSA and ECDSA cryptosuites, Securing VCs using JOSE and COSE, and Bitstring Status List v1.0 (revocation/suspension). — [W3C news](https://www.w3.org/news/2025/the-verifiable-credentials-2-0-family-of-specifications-is-now-a-w3c-recommendation)
- EUDI wallet: by 24 December 2026 each member state must offer citizens at least one free European Digital Identity Wallet; regulated private-sector relying parties (e.g. banks) must accept it roughly a year later; accession/Western Balkan countries have until December 2027. — [Estonian RIA](https://www.ria.ee/en/state-information-system/electronic-identity-eid-and-trust-services/eudi-wallet); [Trinsic](https://www.trinsic.id/blog/europe-s-digital-identity-deadline-is-real.-but-the-rollout-won-t-be-uniform)
- Readiness (2026 assessments, differing): the European Commission was reported in April 2026 as doubtful that all member states could launch in 2026; fewer than half of the 27 were reported on track; a Q1 2026 vendor review rated 3 countries almost certain, 5 very likely, 8 likely, 7 "might" and 4 unlikely, with Bulgaria, Croatia, Malta and Romania reportedly not started and Italy, France and Finland leading. — [Biometric Update, Apr 2026](https://www.biometricupdate.com/202604/eu-commission-doubtful-all-member-states-will-be-able-launch-eudi-wallets-this-year); [Sumsub](https://sumsub.com/media/news/germany-moves-ahead-with-eudi-wallet/); [Namirial](https://www.namirial.com/en/blog/stories/status-check-eudi-wallet/)
- Experts were already saying in December 2025 that the wallet would "probably not" be ready in 2026. — [Biometric Update, Dec 2025](https://www.biometricupdate.com/202512/will-the-eudi-wallet-be-ready-in-2026-experts-say-probably-not)
- US mDL: TSA issued a final rule (Oct 2024) enabling continued acceptance of mobile driver's licences via state waivers. A January 2025 TSA release listed Arizona, California, Colorado, Georgia, Hawaii, Iowa, Louisiana, Maryland, New Mexico, New York, Ohio, Puerto Rico, Utah and added West Virginia. — [TSA final rule release](https://tsa.gov/news/press/releases/2024/10/24/tsa-announces-final-rule-enables-continued-acceptance-mobile-drivers); [TSA, Jan 2025](https://tsa.gov/news/press/releases/2025/01/07/tsa-expands-acceptance-digital-ids-west-virginia)
- TSA digital ID reportedly accepted at about 250 US airports (press report); travellers are still told to carry the physical card. — [IBTimes UK](https://www.ibtimes.co.uk/travelling-us-just-got-easier-tsa-now-accepting-mobile-ids-250-us-airports-heres-how-it-works-1740925); [TSA digital ID page](https://tsa.gov/digital-id)
- Open data: the EU Open Data Maturity 2025 assessment scored participating countries 81% on average (EU member states 86%), across policy, portals, quality and impact; the portal dimension scored 85%. — [data.europa.eu Open Data Maturity 2025](https://data.europa.eu/de/open-data-maturity/2025?page=1%2C0); [EU Digital Skills & Jobs Platform](https://digital-skills-jobs.europa.eu/en/latest/news/2025-open-data-maturity-highlights-progress-eu-countries)

### Inferences
- Identity is split across at least three credential formats — ISO mdoc (CBOR, used by mDL), IETF SD-JWT VC, and W3C VC with Data Integrity — and the EUDI wallet requires more than one. A "standard" outcome with several incompatible encodings pushes the interoperability burden to wallets and verifiers. (Format list is prior knowledge, not sourced this session.)
- Both the EU and US cases show issuance outrunning acceptance: a credential is only useful where verifiers accept it, so physical documents remain mandatory backups, mirroring eBL and e-invoice transitions.
- Open-data maturity scores are self-reported policy/portal measures; high scores do not show that published datasets are machine-readable, current, or reused.
- Unverified background (prior knowledge): ISO/IEC 18013-5 (2021) defines in-person mDL presentation and 18013-7 (2024) online presentation; eIDAS 2 is Regulation (EU) 2024/1183; PDF/A is ISO 19005 (parts 1–4, 2005–2020), the standard archival PDF profile required by many national archives and courts; the US OPEN Government Data Act (2018) requires machine-readable publication by default.

### Gaps
- Could not confirm which member states had actually launched EUDI wallets as of December 2026, three weeks before the deadline.
- Current count of US states issuing mDLs and of TSA-accepted states in late 2026 not confirmed (latest official list found is January 2025; a secondary source says 16 states plus Puerto Rico via Apple Wallet).
- PDF/A adoption/requirements, data.gov and data.europa.eu dataset counts, and OPEN Government Data Act implementation status were not sourced (search returned nothing relevant).
- Other national systems (India Aadhaar/DigiLocker, Estonia X-Road, Singapore Singpass, UK digital ID plans) not researched.
- "Politecnico di Milano: fewer than one third of member states meet the readiness benchmark" appeared in a search summary without a clear page attribution; treat as unverified.

## Across sectors: why do standards succeed or fail, and what gaps remain unsolved?

### Takeaway
In every sector reviewed, the decisive adoption events were mandates with dates and penalties (or a dominant participant joining), not technical merit; and in every sector the residual failure is the same — organisations "adopt" a standard faster than their counterparties can accept its output, and shared syntax does not deliver shared meaning. This section is mostly synthesis from the findings above.

### Cited Findings
- Mandate with a hard date and a cost closes migrations: SWIFT ended MT coexistence on 22 Nov 2025 and charges for converting remaining MT traffic. — [SWIFT](https://www.swift.com/about-us/media-centre/press-releases/global-financial-community-completes-switch-iso-20022-paving-way-new-levels-cross-border-payment-speed-and-innovation-around-world)
- Mandated capability is not the same as use: FHIR app access at 84% of large hospitals vs about one-fifth of HIEs using FHIR APIs for exchange. — [ASTP/ONC DB79](https://www.healthit.gov/sites/default/files/2025-08/Patient-Engagement-Capabilities-Among-Hospitals-DB79_508.pdf); [ASTP HIO standards brief](https://healthit.gov/data/data-briefs/standards-adoption-among-health-information-exchange-organizations/)
- Firm-level adoption overstates real flow: 51.1% of firms use eBLs but only about 11% of bills are electronic. — [ICC/FIT Alliance](https://iccwbo.org/news-publications/news/electronic-bill-of-lading-adoption-grows-as-focus-shifts-to-interoperability/); [DCSA figure via Master Mariners](https://www.mastermariners.org.au/news-international/6427-shipping-industry-pushes-toward-electronic-bills-of-lading-as-adoption-reaches-11-in-2025)
- Barriers are often "soft" (legal, process, trust), not technical. — [DCSA](https://dcsa.org/newsroom/understanding-soft-barriers-to-digital-adoption)
- Resource and vendor divides shape adoption: small/rural hospitals and those not on the leading EHR vendor lag (83% vs 56% FHIR app access). — [ASTP/ONC DB79](https://www.healthit.gov/sites/default/files/2025-08/Patient-Engagement-Capabilities-Among-Hospitals-DB79_508.pdf)
- Deadlines set ahead of stable specifications create compliance risk (EHDS: specs 2027, compliance 2029). — [PMC12454429](https://pmc.ncbi.nlm.nih.gov/articles/PMC12454429)
- Legacy channels persist as the universal fallback: 35% of inbound hospital documents are faxes (vendor survey). — [Business Wire/Documo](https://www.businesswire.com/news/home/20251015114710/en/88-of-Healthcare-Practitioners-Say-Fax-Related-Delays-Impact-Patient-Care-New-Survey-Finds)
- General-purpose tools corrupt structured data at the human boundary: 30.9% of genomics papers with Excel gene lists affected. — [PLoS Comput Biol 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8357140)
- Principles without tests are hard to enforce: FAIR assessments measure presence vs compliance inconsistently. — [arXiv 2611.20319](https://arxiv.org/pdf/2611.20319)

### Inferences
Recurring reasons standards succeed
- Regulatory mandate with date and penalty (Cures Act certification, ESEF, ViDA, SWIFT cutover, EU Batteries Regulation, eIDAS 2).
- An anchor participant or network operator that can impose the format (SWIFT, Epic within TEFCA, large retailers for EDI/GS1, CERN, wwPDB, sequencing consortia).
- A single reference implementation/library that defines de facto behaviour (HDF5, htslib, ROOT).
- Transition devices that let old and new coexist: translation services (SWIFT), hybrid files (Factur-X/ZUGFeRD), dual marking (1D+2D barcodes), conversion layers (NCZarr).
- A pointer/registry architecture instead of a central database (DPP registry, Peppol directory, TEFCA record locators), which lowers governance resistance.

Recurring reasons standards fail or stall
- Optionality and local profiles: a permissive base standard (HL7 v2, EDI, FHIR without US Core/EEHRxF, EN 16931 with national extensions) yields mutually incompatible "conformant" implementations; each trading pair needs its own mapping.
- Syntactic without semantic interoperability: agreeing on a container (FHIR resource, XBRL tag set, HDF5 file) does not align code sets, units, or extension taxonomies.
- Asymmetric costs and benefits: the sender pays to structure data, the receiver benefits; small participants lack resources (small hospitals, SMEs, small carriers).
- Two-sided acceptance problem: issuers move before verifiers/receivers (eBL vs banks, mDL vs relying parties, EUDI wallets vs services).
- Fragmented competing formats within one "standard" space (three credential formats; several e-invoice syntaxes; multiple eBL platforms).
- Legal recognition lagging technology (paper originals, wet signatures, physical ID backup).
- Timelines that slip: ISO 20022 cross-border, ESEF (2021 to 2022), EUDI wallets, repeated national e-invoicing postponements.

Unsolved gaps as of 2026
- Semantic interoperability and identity matching across organisations (patients, legal entities, products) without manual mapping.
- The long tail: small organisations still exchanging PDFs, email attachments, spreadsheets and faxes, because these need no bilateral setup.
- Measuring real use rather than claimed capability; most available adoption statistics are capability surveys or vendor claims.
- Cross-domain linkage (e.g. invoice to payment remittance to customs record to product passport) — each sector standard stops at its own boundary.
- Verifiable metadata quality and long-term readability of scientific data.

### Gaps
- No peer-reviewed cross-sector study of standards success/failure factors was retrieved; this section is the researcher's synthesis of sector findings and should be presented as analysis, not as an established result.
- No cost figures (e.g. total industry spend on ISO 20022 migration, cost of healthcare non-interoperability) were sourced.
- The role of AI/LLM document extraction as a substitute for standards adoption (reading PDFs/faxes instead of replacing them) was seen only in vendor marketing and is not evidenced here.
