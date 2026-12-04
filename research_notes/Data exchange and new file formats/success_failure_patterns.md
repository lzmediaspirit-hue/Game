# Why file formats and data standards succeed or fail, and design principles of durable formats

Researcher note on evidence quality: most findings below come from search-result summaries of the cited pages; four pages were fetched and read directly (RFC 5218, RFC 9413, Roelofs' PNG history, Sivonen's XHTML2 Q&A). Where a claim is well known but I could not source it in this session, it is listed under Gaps as "unverified background", not as a finding.

## 1. Case studies of success (PDF, JPEG, MP3, ZIP, JSON, PNG, glTF, Parquet, SQLite, Markdown, safetensors, HTML)

### Takeaway
The successes share a small set of traits: they met an immediate need better than the incumbent, could be adopted incrementally, had a freely available implementation and specification, and were simple enough to be reimplemented many times. Technical elegance, formal standardisation and security came later (often 5-15 years later) or not at all.

### Cited Findings

**PNG (born from a patent dispute)**
- Unisys held the LZW patent (granted December 1985); it began pursuing software-only LZW vendors in 1993, and CompuServe announced on 28 December 1994 that it would collect royalties from authors of GIF-supporting software — [Roelofs, History of PNG](https://www.libpng.org/pub/png/pnghist.html)
- Response was extremely fast: first draft ("PBF") posted to Usenet 4 January 1995; name PNG adopted 23 January; final 8-byte signature set 26 January; CompuServe endorsed PNG as GIF's successor 7 February 1995; Draft 9 frozen early March 1995, about two months after the start — [Roelofs](https://www.libpng.org/pub/png/pnghist.html)
- Stated goal of the group: a format that was "better, smaller, more extensible, and FREE" — [Roelofs](https://www.libpng.org/pub/png/pnghist.html)
- Free reference implementations arrived almost with the spec: zlib 0.9 and pnglib 0.6 on 1 May 1995, libpng 0.7 on 24 June 1995; zlib was "very carefully written to avoid all patents" — [Roelofs](https://www.libpng.org/pub/png/pnghist.html)
- Formal standardisation followed the working code: W3C Recommendation 1 October 1996; image/png registered 14 October 1996; RFC 2083 published January 1997 — [Roelofs](https://www.libpng.org/pub/png/pnghist.html)
- Browser support lagged the spec by about 2.5 years: IE 4.0 in October 1997, Netscape 4.04 on 11 November 1997; Roelofs wrote that Netscape's delay "considerably diminished" PNG's web usefulness and that IE 4.0 was "still regrettably weak" on alpha and gamma — [Roelofs](https://www.libpng.org/pub/png/pnghist.html)
- Stability as a feature: files from the 1995 Draft 9 are "still readable by any PNG decoder today" — [Roelofs](https://www.libpng.org/pub/png/pnghist.html)
- The companion animation format MNG went through about 31 drafts by January 1997 and never became mainstream; Roelofs predicted it "may never be perceived as anything more than PNG's response to GIF animations" — [Roelofs](https://www.libpng.org/pub/png/pnghist.html)
- PNG Third Edition became a W3C Recommendation on 24 June 2025, the first update since the Second Edition of 10 November 2003; it adds APNG, HDR (CICP colour identification) and Exif; the trigger was a W3C Timed Text group needing HDR subtitles; a fourth edition (gain maps) and fifth (better compression) are planned — [W3C news](https://www.w3.org/news/2025/portable-network-graphics-png-specification-third-edition-is-now-a-w3c-recommendation); [InfoQ](https://www.infoq.com/news/2025/08/png-3-hdr-animated-png-support); [Heise](https://heise.de/-10459132)

**JSON (vs XML)**
- Crockford says he "discovered" rather than invented JSON in April 2001 at State Software: "It already existed in nature. I just discovered it"; it reused JavaScript object-literal syntax already present in every browser — [Two-Bit History, The Rise and Rise of JSON](https://twobithistory.org/2017/09/21/the-rise-and-rise-of-json.html)
- json.org launched February 2005; Crockford did little promotion afterwards, yet people submitted parser implementations in many languages; AJAX drove an "explosion" in popularity — [Two-Bit History](https://twobithistory.org/2017/09/21/the-rise-and-rise-of-json.html)
- Crockford's pitch was explicitly about simplicity relative to the incumbent: "JSON: The Fat-Free Alternative to XML" — [json.org](https://json.org/fatfree.html)
- Formal standardisation trailed use by about a decade (ECMA specification 2014, per the summary) — [Two-Bit History](https://twobithistory.org/2017/09/21/the-rise-and-rise-of-json.html)

**PDF**
- Warnock's "Camelot" paper dates to 1991 (Adobe's own timeline says 1990); PDF and Acrobat were released 15 June 1993 — [Wikipedia, History of PDF](https://www.wikipedia.org/wiki/History_of_PDF); [Adobe timeline](https://www.adobe.com/acrobat/resources/pdf-timeline.html); [Britannica](https://www.britannica.com/print/article/471009)
- Acrobat 1.0's Reader was not free: Adobe charged about $35-$50 per seat; Reader became free with version 2.0 in 1994, which is the commonly cited turning point — [Knowledge at Wharton](https://knowledge.wharton.upenn.edu/article/adobe-acrobat-at-20-successes-second-guesses-and-a-few-miscues/); [Britannica](https://www.britannica.com/print/article/471009)
- PDF 1.7 became ISO 32000-1:2008 on 1 July 2008, 15 years after first release — [Wikipedia, History of PDF](https://www.wikipedia.org/wiki/History_of_PDF)

**MP3**
- Developed from the late 1980s at Fraunhofer IIS; part of MPEG-1 in 1991; the .mp3 extension dates to July 1995 — [Fraunhofer IIS](https://www.iis.fraunhofer.de/en/ff/amm/consumer-electronics/mp3.html); [The Register](https://www.theregister.com/2017/05/16/mp3_dies_nobody_noticed/)
- MP3 succeeded despite patents: adoption was driven by pirated encoder software and peer-to-peer services such as Napster and Kazaa, i.e. the patent licence was widely ignored at the consumer level — [The Register](https://www.theregister.com/2017/05/16/mp3_dies_nobody_noticed/); [Engadget](https://www.engadget.com/2017-05-12-mp3-is-dead-long-live-aac.html)
- The Technicolor/Fraunhofer licensing programme ended 23 April 2017; press accounts dispute whether this was a choice or simply patent expiry (Techdirt: the patents had expired; the patent thicket made exact dates unclear) — [Fraunhofer IIS](https://www.iis.fraunhofer.de/en/ff/amm/prod/audiocodec/audiocodecs/mp3.html); [Techdirt](https://www.techdirt.com/2017/05/15/mp3-is-about-as-dead-as-pepe-frog/)

**SQLite**
- SQLite is a Library of Congress Recommended Storage Format for datasets; the LoC notes the format specification is dedicated to the public domain — [sqlite.org](https://sqlite.org/locrsf.html); [LoC FDD000461](https://www.loc.gov/preservation/digital/formats/fdd/fdd000461.shtml)
- SQLite's own documentation promotes it as an "application file format" on the grounds of stability and cross-platform portability — [sqlite.org](https://sqlite.org/onefile.html)

**glTF**
- Conceived in 2012 by members of the COLLADA working group at Khronos; marketed as "the JPEG of 3D" (a compact delivery format, as opposed to an authoring interchange format); glTF 2.0 was published as ISO/IEC 12113:2022 — [Wikipedia, glTF](https://wikipedia.com/wiki/GlTF); [Khronos](https://www.khronos.org/gltf/); [LoC FDD000498](https://loc.gov/preservation/digital/formats/fdd/fdd000498.shtml)

**Parquet**
- Joint Twitter-Cloudera project building on Doug Cutting's Trevni and the record-shredding approach of Google's Dremel paper; 1.0 released July 2013; donated to the Apache Software Foundation to make it a community standard; integrated with Spark, Hive, Pig, Impala and MapReduce — [Twitter engineering blog](https://blog.twitter.com/2013/announcing-parquet-10-columnar-storage-for-hadoop); [Wikipedia](https://www.wikipedia.org/wiki/Apache_Parquet); [InfoQ](https://www.infoq.com/news/2015/06/apache-parquet)
- Parquet's extensibility rules: version in file metadata, new encodings and page types can be added, and readers can skip page types they do not recognise — [Parquet docs](https://parquet.apache.org/docs/file-format/extensibility)

**Markdown**
- Created 2004 by John Gruber with Aaron Swartz; overriding goal was that a document be "publishable as-is, as plain text" — [Wikipedia, Markdown](https://www.wikipedia.org/wiki/Markdown)
- The original description was ambiguous and the reference Markdown.pl was buggy, so implementations diverged; CommonMark (2014) tried to specify it unambiguously with a test suite; Gruber objected to the use of "Markdown" in the effort's name (September 2014); text/markdown registered by RFC 7763 in March 2016 — [commonmark.org](https://commonmark.org/); [LWN](https://lwn.net/Articles/610975/); [Wikipedia](https://www.wikipedia.org/wiki/Markdown)

**safetensors**
- Created to replace Python pickle for model weights, because pickle is an instruction stream that can call arbitrary functions on load; safetensors stores only tensor data — [Hugging Face blog](https://huggingface.co/blog/safetensors-security-audit); [OPSWAT](https://www.opswat.com/blog/the-hidden-security-risks-of-pre-trained-ai-models)
- Trail of Bits audited it 20-24 March 2023 (report 3 May 2023): no flaw leading to arbitrary code execution, but spec imprecision and missing validation allowed polyglot files and a file parsed as two different models; these were fixed — [Trail of Bits report](https://www.trailofbits.com/documents/2023-03-eleutherai-huggingface-safetensors-securityreview%20(2).pdf); [EleutherAI](https://blog.eleuther.ai/safetensors-security-audit/)
- Incumbents persist even after a safer replacement exists: a 2025 study found about 45% of popular Hugging Face models still used pickle, and nearly all malicious models on the hub used pickle — [arXiv 2508.15987](https://arxiv.org/html/2508.15987v1)

**HTML**
- RFC 5218's case study rates HTML/HTTP as delivering "substantially more value than Gopher and FTP", with only "Fair" technical design and threats not mitigated: "Only after HTML/HTTP became successful did security become an issue" — [RFC 5218](https://www.rfc-editor.org/rfc/rfc5218.html)
- HTML5 won over XHTML2 by keeping existing content working (e.g. accepting both XHTML-style and HTML4-style void-element syntax) — [Sivonen](https://hsivonen.fi/xhtml2-html5-q-and-a/)

### Inferences
- The recurring sequence is: working code and de facto use first, formal standard later (PNG about 1.5 years, JSON about 9-13 years, PDF 15 years, glTF about 7-10 years). A standards-body stamp ratifies success; it does not create it.
- Free readers matter more than free writers: PDF took off when the Reader became free while the authoring tool stayed paid.
- Patents are not an absolute bar (MP3, and GIF before 1994) when enforcement is weak and the need is strong, but a patent event is the single most reliable trigger for a successful replacement (PNG).
- Riding existing infrastructure lowers adoption cost to near zero: JSON needed no new parser in browsers; Markdown is readable without any tool; SQLite files are opened by a library already on most devices.
- Under-specification can help early spread and hurt later (Markdown's dialect fragmentation; safetensors' polyglot issue came from spec imprecision).

### Gaps
- JPEG (original, 1992) and ZIP: no sources retrieved this session. Unverified background: JPEG's baseline was royalty-free in practice and the Independent JPEG Group's free libjpeg (1991) is usually credited for its spread; ZIP's APPNOTE was published openly by PKWARE in 1989 after the ARC dispute and Info-ZIP/zlib provided free implementations.
- Why Parquet prevailed over ORC specifically: not found. Unverified background: Parquet was engine-neutral (Impala, Spark) while ORC was tied to Hive/Hortonworks.
- No quantitative adoption curves (share of files or sites per year) were retrieved for any format except WebP's 97% browser-support figure (see section 2).
- Hipp's own retrospectives on SQLite design, and the "supported through 2050" pledge, were not confirmed in this session.

## 2. Case studies of failure or stagnation (JPEG 2000, JPEG XL, COLLADA, IGES, XHTML2, SOAP/WS-*, ODF vs OOXML, FLIF, BPG, WebP, Wave, RSS, RDF)

### Takeaway
Formats fail when a "good enough" incumbent exists and the newcomer adds complexity, breaks compatibility, carries licensing doubt, or lacks a dominant gatekeeper willing to ship it. Technical superiority is close to irrelevant; for web formats in particular, browser vendors hold an effective veto.

### Cited Findings

**JPEG 2000**
- Library of Congress staff described JP2 as "quite complex", noted that complexity raises the barrier for new implementations, and that only one popular browser supported it — [LoC, The Signal (2013)](https://blogs.loc.gov/thesignal/2013/01/is-jpeg-2000-a-preservation-risk/)
- Safari was the only browser with native support; the codec is complex and often slower than JPEG — [Cloudinary](https://cloudinary.com/blog/the_great_jpeg_2000_debate_analyzing_the_pros_and_cons_to_widespread_adoption)
- At launch it needed more memory than typical machines had; websites and camera makers each waited for the other to adopt first — [ANSI blog](https://blog.ansi.org/2018/07/why-jpeg-2000-never-used-standard-iso-iec/)
- Jim Kasson's view: it failed through bureaucratic delay, the presence of a "pretty good" incumbent, no big market player stepping up, and intellectual-property worries: "a recipe for inaction" — [Kasson](https://blog.kasson.com/technology-hall-of-shame/tech-hall-of-shame-jpeg-2000/)
- It survived in niches: medical imaging, digital cinema, and partly the Apple ecosystem — [Cloudinary](https://cloudinary.com/blog/legacy_and_transition_creating_a_new_universal_image_codec)

**JPEG XL**
- Chrome removed its experimental JPEG XL support in 2022 (not shipped in v110), citing insufficient ecosystem interest, insufficient benefit over existing formats, and maintenance burden; co-author Jon Sneyers disputed this and suspected internal rivalry with Google's AVIF/WebP — [The Register, 2022](https://www.theregister.com/2022/10/31/jpeg_xl_axed_chrome/); [Heise](https://heise.de/-11089880)
- Apple added JPEG XL in Safari 17 (announced June 2023) — [The Register, 2023](https://www.theregister.com/2023/06/07/apple_safari_jpeg_xl/)
- Mozilla said in September 2024 it would consider shipping once a Rust decoder existed, citing the roughly 100K lines of multithreaded C++ in libjxl as a safety concern — [The Register, 2026](https://www.theregister.com/2026/01/14/google_rekindles_relationship_with_jilted/)
- Reversal: JPEG XL decoding was merged back into Chromium in January 2026 (Chromium 145, off by default), and Google's developer blog (dated 6 October 2026 per search summary) announces shipping in Chrome 155 using jxl-rs, a pure-Rust decoder, justified by image decoders being a heavily targeted attack surface — [Phoronix](https://phoronix.com/news/jpeg-xl-returns-chrome-chromium); [Chrome for Developers](https://developer.chrome.com/blog/jpeg-xl-in-chrome); conflicting detail: Heise reported the initial re-integration used libjxl — [Heise](https://heise.de/-11089880)
- JPEG XL is itself a merger of earlier research formats: FLIF led to FUIF, which was combined with Google's PIK; FLIF and FUIF development stopped — [Wikipedia, FLIF](https://en.wikipedia.org/wiki/Free_Lossless_Image_Format); [cloudinary/fuif](https://github.com/cloudinary/fuif); [arXiv 2506.05987](https://arxiv.org/pdf/2506.05987)

**WebP, AVIF, HEIC**
- WebP was announced September 2010; libwebp 1.0 came April 2018; Safari support arrived in 2020 (iOS 14 / macOS Big Sur), a decade after launch; by 2024 supporting browsers had about 97% share — [Wikipedia, WebP](https://www.wikipedia.org/wiki/WebP); [caniuse](https://caniuse.com/webp)
- AVIF (AOMedia, 2019): Chrome 2020, Firefox 2021, Safari 2022, about three years to all major engines — [web.dev](https://web.dev/learn/images/avif)
- HEIC is supported in Safari 17 only; caniuse states it is hard for browsers to support because it is "complex and expensive to license" — [caniuse HEIF](https://caniuse.com/heif)

**XHTML2**
- W3C let the XHTML2 Working Group charter expire at the end of 2009 and moved resources to HTML5 — [W3C](https://www.w3.org/news/2009/xhtml-2-working-group-expected-to-stop-work-end-of-2009-w3c-to-increase-resources-on-html-5)
- Henri Sivonen: XHTML2 was doomed partly by "its failure to be backwards compatible" and was implemented "not in any of the top 5 browsers"; HTML work had continued outside W3C at the WHATWG — [Sivonen](https://hsivonen.fi/xhtml2-html5-q-and-a/)

**SOAP / WS-***
- Tim Bray called the WS-* stack "bloated, opaque, and insanely complex" and in 2008 "an embarrassing failure" — [The Register, 2008](https://www.theregister.com/2008/02/25/ws_versus_rest/?page=2)
- Market evidence from Amazon, which offered both: about 80-85% of developers chose the REST API over SOAP because it was easier to start with — [The Register, 2006](https://www.theregister.com/2006/04/29/oreilly_amazon)
- Counter-views: Steve Jones argued REST is not actually simple and leaves security unaddressed; a Microsoft architect argued WS-* targeted more demanding requirements; Tim O'Reilly: "there's almost always a premature effort to standardise" — [InfoQ](https://www.infoq.com/news/2008/08/rest-vs-soap-stack); [Microsoft archive](https://docs.microsoft.com/en-us/archive/blogs/dareobasanjo/understanding-the-place-of-pox-soap-and-ws-in-building-xml-web-services); [The Register, 2006](https://www.theregister.com/2006/04/29/oreilly_amazon)

**OpenDocument vs OOXML**
- Ecma submitted OOXML to ISO/IEC JTC 1 fast-track in December 2006; the first ballot failed September 2007 with about 3,500 comments; after a February 2008 resolution meeting it passed (announced 2 April 2008); Brazil, India, South Africa and Venezuela appealed and were rejected August 2008; published as ISO/IEC 29500:2008 in November 2008 — [Wikipedia](https://www.wikipedia.org/wiki/OOXML_Ballot_Results); [ISO](https://www.iso.org/news/2008/04/Ref1123.html); [NISO](https://niso.org/niso-io/2008/08/isoiec-reject-appeals-against-ooxml)
- Gartner's Michael Silver characterised the fight as bitter arguments driven largely by vendor interests, about two years after ODF's own ISO approval — [Route Fifty](https://www.route-fifty.com/digital-government/2008/04/ooxml-approved/279082/)

**Semantic Web / RDF**
- Hugh Glaser (2017, W3C list): working with RDF data is "difficult, annoying, frustrating" and any individual project can usually get by without it — [W3C semantic-web list](https://lists.w3.org/Archives/Public/semantic-web/2017Apr/0077.html)
- A 2017 list participant's assessment: the tangible results are schema.org with JSON-LD for SEO, DBpedia and a few products; a Semantic Web Journal paper likewise finds real adoption in schema.org and Open Graph while the decentralised vision is unrealised — [W3C list](https://lists.w3.org/Archives/Public/semantic-web/2017Oct/0025.html); [Semantic Web Journal](https://www.semantic-web-journal.net/system/files/swj2229.pdf)

**WAP (extra failure case from RFC 5218)**
- WAP had no open code and two royalty-bearing patents; restrictions on code and specification access "were significant factors that hindered its ability to succeed" — [RFC 5218](https://www.rfc-editor.org/rfc/rfc5218.html)

### Inferences
- The failures cluster into five causes: (1) a good-enough incumbent and no forcing event (JPEG 2000, FLIF, WebP's first decade); (2) backward incompatibility (XHTML2); (3) complexity that only large vendors can implement (WS-*, JPEG 2000, RDF stack, HEIC); (4) licensing cost or doubt (HEIC, WAP, JPEG 2000 worries); (5) a gatekeeper declining to ship (JPEG XL 2022-2025).
- JPEG XL's revival shows a newer criterion: a memory-safe decoder is now effectively a precondition for browser adoption. The format did not change; the implementation language did.
- Semantic-web ideas succeeded only where a dominant consumer (search engines) gave publishers a direct incentive and the syntax was folded into an already-popular format (JSON-LD inside JSON). The RSS/Wave/RDF pattern suggests formats without a paying or dominant consumer stagnate.
- "Winning" the standards process is not the same as open interoperability: OOXML passed ISO but the process itself damaged trust in fast-track standardisation.
- Niche survival is common. Failure in the mass market does not mean extinction (JPEG 2000 in cinema and medicine).

### Gaps
- COLLADA: no post-mortem found; only a low-authority framing that COLLADA was heavy for runtime delivery and glTF was its runtime-focused counterpart ([Novedge blog](https://novedge.com/blogs/design-news/design-software-history-gltf-and-khronos-architecting-a-runtime-centric-web-native-format-for-portable-3d)).
- IGES/STEP, BPG, Google Wave, RSS decline: searches returned nothing usable. Unverified background: IGES (1980) suffered from vendor "flavours" and lossy translation and was succeeded by STEP (ISO 10303); BPG (Bellard, 2014) was based on HEVC and blocked by HEVC patent pools; Google Wave was announced 2009 and ended 2010 with no federation uptake; Google Reader shut down 1 July 2013 and RSS persisted mainly as podcast infrastructure.
- ODF vs OOXML market-share outcome: not found. Unverified background: OOXML is the de facto default because Microsoft Office defaults to it; several governments mandate ODF.
- Draconian XML error handling as a cause of XHTML's failure: widely claimed, but Sivonen's page does not say it and I found no primary source this session.
- Google has made no official statement on the internal-politics allegation regarding the 2022 JPEG XL removal; that claim is Sneyers' suspicion only.

## 3. General principles cited by designers and archivists

### Takeaway
Two authoritative checklists exist and largely agree: the Library of Congress's seven sustainability factors (for durability) and the IAB's RFC 5218 success factors (for adoption). Both rank openness and meeting a real need above technical quality. The old "be liberal in what you accept" rule is now officially contested by the IAB itself.

### Cited Findings
- Library of Congress seven sustainability factors: disclosure, adoption, transparency, self-documentation, external dependencies, impact of patents, technical protection mechanisms — [LoC Sustainability of Digital Formats](https://www.loc.gov/preservation/digital/formats/index.html)
- On disclosure, the LoC holds that what matters is the existence of complete documentation, not approval by a recognised standards body; adoption is evidenced by bundled tools and native browser support; transparency means inspectable with basic tools (encryption is incompatible with it, compression inhibits it) — [LoC](https://loc.gov/preservation/digital/formats/intro/format_eval_rel.shtml)
- The LoC Recommended Formats Statement applies these factors and the weighting varies by content genre — [LoC RFS](https://loc.gov/preservation/resources/rfs/introduction.html)
- RFC 5218 (Thaler and Aboba, IAB, July 2008) initial success factors: positive net value (meets a real need), incremental deployability, open code availability, freedom from usage restrictions, open specification availability, open maintenance processes, good technical design — [RFC 5218](https://www.rfc-editor.org/rfc/rfc5218.html)
- RFC 5218 "wild success" factors: extensible, no hard scalability bound, threats sufficiently mitigated — [RFC 5218](https://www.rfc-editor.org/rfc/rfc5218.html)
- RFC 5218 conclusions: "the most important initial success factors are filling a real need and being incrementally deployable"; "Technically inferior proposals can win if they are openly available"; good design, security and open maintenance are not significant for initial success but matter for wild success; IPv4 beat the technically superior IPX "because of its openness" — [RFC 5218](https://www.rfc-editor.org/rfc/rfc5218.html)
- RFC 5218 warns of "death by success": a format used far beyond its design scope can fail from attacks or scaling limits — [RFC 5218](https://www.rfc-editor.org/rfc/rfc5218.html)
- RFC 9413 "Maintaining Robust Protocols" (Thomson and Schinazi, IAB, June 2023) on the robustness principle: tolerance leads to decay ("Divergent implementations of a specification emerge over time"), flaws become de facto standards ("bug-for-bug compatible"), and "the need to interoperate with deployed implementations is a de facto conformance test suite that can supersede any formal protocol definition" — [RFC 9413](https://www.rfc-editor.org/rfc/rfc9413.html)
- RFC 9413's alternative: active maintenance of specs alongside implementations, and "Choosing to generate fatal errors for unspecified conditions instead of attempting error recovery can ensure that faults receive attention"; it distinguishes extensibility (explicit rules for unknown elements) from tolerance of errors; it concedes leniency may help accessibility in cases such as HTML authoring — [RFC 9413](https://www.rfc-editor.org/rfc/rfc9413.html)
- LangSec's "patch" for Postel: replace "be liberal about what you accept" with "be definite about what you accept"; treat input as a formal language and accept it with a recogniser of matching (minimal) computational power — [Sassaman, Patterson, Bratus](https://www.cs.dartmouth.edu/~sergey/langsec/postel-principle-patch.txt)
- Header essentials per Andy McFadden ("Designing File Formats"): identification marker, checksum, version number, offset to data; use major/minor versions so old software can refuse incompatible files — [fadden.com](https://fadden.com/tech/file-formats.html)
- Bert Bos (W3C design guide): assume version 2 and 3 will be needed; put a version-bearing magic number at the start; HTML shows extension can work without old software rejecting new documents — [W3C](https://www.w3.org/People/Bos/DesignGuide/extensibility)
- An IETF draft on magic numbers cautions that a magic check is only a partial validity test and identification gets less reliable as more signatures are checked — [draft-main-magic](https://datatracker.ietf.org/doc/html/draft-main-magic-00)
- A long-standing design trade-off: compactness, fast access and generality/extensibility conflict; usage rules and data dependencies are often neglected — [Hugi, A Brief Look at File Format Design](https://hugi.scene.org/online/coding/hugi%2014%20-%20cofilefd.htm)
- PNG as the worked example: fixed 8-byte signature, named chunks, per-chunk CRCs, decided within the first two months — [Roelofs](https://www.libpng.org/pub/png/pnghist.html)

### Inferences
- LoC factors predict durability, RFC 5218 factors predict adoption; a proposal should be scored on both, since a format can be adopted but fragile (pickle, legacy Office binaries) or durable but unadopted (JPEG 2000).
- The modern consensus on Postel is narrower than the slogan: be strict on malformed input, but define explicit, mandatory rules for unknown-but-well-formed extensions (skip unknown chunks, ignore unknown fields). Parquet and PNG both do this.
- "Worse is better" is empirically supported by RFC 5218's own conclusion that technically inferior but open proposals win.
- A format's test suite and dominant implementation become the real specification; designers should ship conformance tests with the spec.

### Gaps
- Not sourced this session (unverified background): Richard Gabriel's "worse is better" essay (1989/1991); xkcd 927 "Standards" (2011: "14 competing standards ... now 15"); Postel's original wording in RFC 761/793; PNG's chunk-name case bits (critical vs ancillary, safe-to-copy) and the rationale for each signature byte (non-ASCII first byte, CR-LF, Ctrl-Z, LF to detect transfer corruption); protocol "greasing" (RFC 8701) as an anti-ossification technique (RFC 9413 does not mention it).
- National Archives (US NARA, UK TNA) format guidance was not retrieved.
- No academic network-effects literature (Katz and Shapiro, Shapiro and Varian, David's QWERTY paper) was retrieved; the report writer should treat any such references as unsourced.

## 4. Recurring security lessons

### Takeaway
Format-level expressiveness is the root cause of most format security failures: anything that lets a file carry code, recursion, references or ambiguous structure becomes an attack surface. The current remedy is twofold: simpler, strictly specified formats, and memory-safe or formally checked decoders.

### Cited Findings
- LangSec position: define valid input as a grammar, keep it as simple as possible, fully recognise input before processing, and reject everything else; rejection is "crucial" and absent from Postel's principle — [Postel patch paper](https://www.cs.dartmouth.edu/~sergey/langsec/papers/postel-patch.pdf); [Poll, Radboud](https://www.cs.ru.nl/E.Poll/papers/secure_input_handling.pdf)
- Pickle executes code on load because it is an instruction stream; nearly all malicious models found on Hugging Face use pickle — [OPSWAT](https://www.opswat.com/blog/the-hidden-security-risks-of-pre-trained-ai-models); [arXiv 2508.15987](https://arxiv.org/html/2508.15987v1)
- Even a deliberately minimal format (safetensors) had polyglot and parser-differential issues caused by spec imprecision, found only by external audit — [Trail of Bits](https://www.trailofbits.com/documents/2023-03-eleutherai-huggingface-safetensors-securityreview%20(2).pdf)
- Zip bombs: 42.zip is 42 KB and expands to about 4.5 PB if recursively unpacked; David Fifield (USENIX WOOT 2019) showed a non-recursive bomb using overlapping files that beats DEFLATE's 1032:1 limit, e.g. 42 KB to 5.4 GB and 10 MB to 281 TB — [Fifield, WOOT 19](https://www.usenix.org/conference/woot19/presentation/fifield); [Gigazine](https://gigazine.net/gsc_news/en/20190705-zip-bomb)
- Wuffs ("Wrangling Untrusted File Formats Safely", Google): a language whose compiler proves absence of buffer overflows, integer overflows and null dereferences at compile time; its GIF decoder has shipped in Chrome since M93 (June 2021); the project claims it is 2x faster than giflib (project's own benchmark) — [google/wuffs](https://github.com/google/wuffs)
- Browser vendors now treat decoder memory safety as an adoption gate: Mozilla cited libjxl's roughly 100K lines of multithreaded C++; Chrome shipped JPEG XL only via the Rust jxl-rs decoder because image decoders are heavily targeted — [The Register, 2026](https://www.theregister.com/2026/01/14/google_rekindles_relationship_with_jilted/); [Chrome for Developers](https://developer.chrome.com/blog/jpeg-xl-in-chrome)
- RFC 5218 observes that successful formats typically address security only after success, which is when attacks arrive — [RFC 5218](https://www.rfc-editor.org/rfc/rfc5218.html)
- A magic-number check alone is not validation, and multiple-signature matching is how polyglots confuse identification — [draft-main-magic](https://datatracker.ietf.org/doc/html/draft-main-magic-00)

### Inferences
- Design rules that follow: no embedded code or macros; no general-purpose references or entity expansion; declare sizes up front and bound decompression ratios; require the signature at offset zero and forbid trailing or overlapping data (the ZIP overlap bomb and polyglots both exploit permissive layout); make each byte sequence have exactly one valid interpretation so two parsers cannot disagree.
- Complexity is a security cost as well as an adoption cost: the same decoder size that blocked JPEG XL in Firefox also made JPEG 2000 hard to reimplement.
- A new format proposal should ship with a fuzzed, memory-safe reference decoder and an independent audit; in 2026 this is an adoption requirement at the major gatekeepers, not an optional extra.

### Gaps
- Not sourced this session (unverified background): the XML "billion laughs" entity-expansion attack and XXE; Office macro malware and Microsoft's 2022 default blocking of internet macros; Ange Albertini's polyglot/"Corkami" research and his advice to enforce magic at offset 0; Google Project Zero image-parser cases such as the 2021 FORCEDENTRY exploit (JBIG2 in a PDF/GIF-labelled file) and the 2023 libwebp CVE-2023-4863; Stagefright (2015).
- No CVE-count comparisons between formats or between C/C++ and memory-safe decoders were retrieved.

## 5. Standards bodies, governance, and how long adoption takes

### Takeaway
The venue matters less than openness and implementer buy-in. Formal bodies mostly ratify formats that already won in the market; when they are used to manufacture legitimacy (OOXML) or design ahead of implementers (XHTML2, WS-*), the results are contested or ignored. Adoption timelines run from about 2-3 years in the best case to a decade or more.

### Cited Findings
- LoC: approval by a recognised standards body is less significant than complete, accessible documentation — [LoC](https://loc.gov/preservation/digital/formats/intro/format_eval_rel.shtml)
- RFC 5218 lists "open maintenance processes" as a factor but concludes it is not significant for initial success — [RFC 5218](https://www.rfc-editor.org/rfc/rfc5218.html)
- Informal group then W3C/IETF: PNG was designed by volunteers on Usenet and mailing lists in two months, then ratified by W3C (October 1996) and IETF (RFC 2083) — [Roelofs](https://www.libpng.org/pub/png/pnghist.html)
- Single author then ECMA/IETF: JSON spread from one person's website (2005) and was standardised about a decade later — [Two-Bit History](https://twobithistory.org/2017/09/21/the-rise-and-rise-of-json.html)
- Single vendor then ISO: PDF was Adobe-controlled 1993-2008 before ISO 32000-1 — [Wikipedia](https://www.wikipedia.org/wiki/History_of_PDF)
- Consortium then ISO: glTF at Khronos (from 2012) then ISO/IEC 12113:2022 — [LoC FDD000498](https://loc.gov/preservation/digital/formats/fdd/fdd000498.shtml)
- Vendor pair then Apache: Parquet's donation to the ASF was explicitly intended to attract outside developers and make it a community standard — [Twitter blog](https://blog.twitter.com/2013/announcing-parquet-10-columnar-storage-for-hadoop)
- Public-domain single-team: SQLite's spec is public domain and it is an LoC-recommended format with no standards body at all — [LoC FDD000461](https://www.loc.gov/preservation/digital/formats/fdd/fdd000461.shtml)
- ISO fast-track under vendor pressure: OOXML's approval drew about 3,500 comments, four national-body appeals and a European Commission inquiry — [Wikipedia](https://www.wikipedia.org/wiki/OOXML_Ballot_Results); [EDRi](https://edri.org/our-work/edrigramnumber6-7ooxml-adopted-iso/)
- W3C designing ahead of browsers: XHTML2 had no top-5 browser implementation; browser vendors formed the WHATWG and their work became HTML5 — [Sivonen](https://hsivonen.fi/xhtml2-html5-q-and-a/)
- No steward: Markdown's author declined to standardise, producing dozens of divergent implementations and a separately branded CommonMark — [commonmark.org](https://commonmark.org/); [Wikipedia](https://www.wikipedia.org/wiki/Markdown)
- Observed adoption lags: PNG spec to major browsers about 2.5 years (1995 to late 1997) and longer for correct alpha — [Roelofs](https://www.libpng.org/pub/png/pnghist.html); WebP to Safari 10 years (2010-2020) — [Wikipedia](https://www.wikipedia.org/wiki/WebP); AVIF to all engines about 3 years (2019-2022) — [web.dev](https://web.dev/learn/images/avif); JPEG XL from Chrome's removal to shipping about 4 years (2022-2026) — [Chrome for Developers](https://developer.chrome.com/blog/jpeg-xl-in-chrome); PNG's own second-to-third edition gap 22 years (2003-2025) — [Heise](https://heise.de/-10459132)
- Even with a clearly safer replacement and platform backing, about 45% of popular Hugging Face models still used pickle roughly three years after safetensors launched — [arXiv 2508.15987](https://arxiv.org/html/2508.15987v1)

### Inferences
- A practical planning figure: 2-3 years to reach major implementations when a coalition of gatekeepers backs the format from the start (AVIF, PNG); around 10 years when a single sponsor pushes against indifferent rivals (WebP); never, when no gatekeeper ships (XHTML2, FLIF, BPG).
- The most reliable governance path is "implement first, donate to a neutral home second" (Parquet to Apache, glTF at Khronos, PDF to ISO). A neutral home reduces rivals' fear of vendor capture, which is what stalled WebP at Apple and Mozilla.
- AVIF's speed versus WebP's slowness suggests that multi-vendor royalty-free consortia (AOMedia) shorten adoption by resolving the patent and rivalry questions before launch.
- Tail migration is slow everywhere; old formats persist for decades, so a new format must coexist with, and convert from, the incumbent.

### Gaps
- No systematic or academic dataset on adoption time by governance model was found; the timeline figures above are individual cases, not a statistical finding.
- ECMA, Linux Foundation and IETF processes specifically (rough consensus and running code; two-implementation requirements at W3C) were not sourced this session.
- Royalty terms and patent-pool details for HEVC/HEIC and AV1 were not retrieved.

## 6. Criteria a new format must meet to be worth creating rather than extending an existing one

### Takeaway
No single canonical checklist was found, but the sources converge: a new format is justified only when it meets a real, currently unmet need by a wide margin, can be adopted incrementally alongside the incumbent, is free in spec, code and patents, and has a credible gatekeeper or killer application. Otherwise, extending an existing container is the better path.

### Cited Findings
- RFC 5218's test question for any proposal: "Does the protocol exhibit one or more of the critical initial success factors?", the critical ones being real need and incremental deployability — [RFC 5218](https://www.rfc-editor.org/rfc/rfc5218.html)
- Kasson: displacing an incumbent "that's pretty good already" requires a big market player, or a group of them, to commit — [Kasson](https://blog.kasson.com/technology-hall-of-shame/tech-hall-of-shame-jpeg-2000/)
- Chrome's 2022 stated bar for adding a format: sufficient interest from the whole ecosystem and sufficient incremental benefit over existing formats to justify permanent maintenance cost — [The Register, 2022](https://www.theregister.com/2022/10/31/jpeg_xl_axed_chrome/)
- Chrome/Mozilla's 2024-2026 added bar: a memory-safe decoder — [Chrome for Developers](https://developer.chrome.com/blog/jpeg-xl-in-chrome); [The Register, 2026](https://www.theregister.com/2026/01/14/google_rekindles_relationship_with_jilted/)
- Extension instead of replacement works when the base format was built for it: PNG gained animation, HDR and Exif in 2025 through new chunks without breaking 1995 decoders; APNG succeeded where the separate MNG format did not — [W3C](https://www.w3.org/news/2025/portable-network-graphics-png-specification-third-edition-is-now-a-w3c-recommendation); [Roelofs](https://www.libpng.org/pub/png/pnghist.html)
- Semantic-web vocabulary reached scale only when carried inside an existing popular syntax (JSON-LD/schema.org) with a search-engine incentive — [W3C list](https://lists.w3.org/Archives/Public/semantic-web/2017Oct/0025.html)
- Glaser's counter-test: if "any individual project can generally get by without" the new format, it will not be adopted — [W3C list](https://lists.w3.org/Archives/Public/semantic-web/2017Apr/0077.html)
- Legitimate grounds for a clean break seen in the cases: a legal blocker on the incumbent (GIF/LZW leading to PNG) and an unfixable safety property of the incumbent (pickle leading to safetensors) — [Roelofs](https://www.libpng.org/pub/png/pnghist.html); [Hugging Face](https://huggingface.co/blog/safetensors-security-audit)
- Tim O'Reilly's caution: "there's almost always a premature effort to standardise" — [The Register, 2006](https://www.theregister.com/2006/04/29/oreilly_amazon)

### Inferences
A proposal-screening checklist synthesised from the evidence (each item traces to findings above):
1. Forcing reason: is there a legal, safety or capability gap the incumbent cannot close by extension? (PNG, safetensors yes; JPEG 2000, FLIF no.)
2. Margin: is the benefit large and obvious to non-experts, not 20-30% better? Incremental gains lost to incumbents repeatedly (JPEG 2000, WebP's first decade, JPEG XL 2022).
3. Incremental deployability: can it coexist, convert losslessly from the incumbent, and degrade gracefully? (HTML5 yes; XHTML2 no.)
4. Simplicity: can one competent developer write a reader in days from the spec alone? (JSON, Markdown, safetensors yes; WS-*, RDF stack, JPEG 2000 no.)
5. Free triple: open spec, open reference implementation, no royalties or patent doubt (RFC 5218; LoC patents factor).
6. Gatekeeper or killer app: which dominant consumer will ship a reader by default, and why is it in their interest? (Adobe's free Reader, browsers for PNG/AVIF, search engines for JSON-LD, Spark/Impala for Parquet.)
7. Safety by construction: no executable content, bounded resource use, unambiguous parse, memory-safe reference decoder, fuzzing and audit.
8. Evolution plan: magic number, version field, defined behaviour for unknown extensions, strict rejection of malformed input, conformance test suite.
9. Durability: scores acceptably on the seven LoC factors, especially transparency, self-documentation and no external dependencies.
10. Neutral stewardship path: a plan to move governance to a neutral body once implementations exist.
- If items 1-3 fail, the evidence says extend an existing format or container instead (new PNG chunk, JSON-LD vocabulary, SQLite schema, Parquet metadata) rather than add a competing standard.

### Gaps
- I found no single expert-authored "when to create a new format" checklist; the list above is my synthesis, not a cited authority.
- The xkcd 927 framing and any quantitative study of standards proliferation were not sourced this session.
- No evidence was retrieved on the cost side (what it costs an ecosystem to add and maintain one more format), beyond Chrome's stated maintenance-burden argument.
