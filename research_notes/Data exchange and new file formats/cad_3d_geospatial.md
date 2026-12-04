# Data exchange formats in CAD, engineering, manufacturing, architecture, 3D graphics and geospatial (state as of December 2026)

Researcher note on sourcing: findings under "Cited Findings" come from web searches run on 2026-12-04. Most were read as search-result summaries, not full-page fetches, so exact wording and fine detail should be treated as search-level evidence. Widely known facts that I did not source in this session are listed under "Gaps" and labelled as unverified background knowledge; the report writer should not present them as sourced.

## 1. History, role, control and openness of the main CAD / 3D / BIM formats and kernels

### Takeaway
The field splits into (a) vendor-controlled native formats and kernels (DWG, FBX, Parasolid, ACIS), (b) formal ISO neutral standards that carry exact geometry and product data (IGES historically, STEP AP242, JT, IFC, 3MF), and (c) consortium-run open formats for visualization and scenes (glTF under Khronos, OpenUSD under AOUSD/Linux Foundation). STEP AP242 (edition 4, 2025), IFC 4.3 (ISO 16739-1:2024), 3MF (ISO/IEC 25422:2025) and OpenUSD Core Spec 1.0 (Dec 2025) are all recently refreshed; IGES has been frozen since 1996.

### Cited Findings

IGES (historical, frozen)
- IGES is a vendor-neutral format for exchange between CAD systems; its official title dates to 1980. Version 5.3 (1996) was the last published standard; interest declined after STEP (ISO 10303) appeared in 1994. — [Wikipedia: IGES](https://en.wikipedia.org/wiki/IGES)
- Since 1988 the US DoD required digital product and manufacturing information for weapons-system contracts to be delivered electronically, often in IGES. — [Wikipedia: IGES](https://en.wikipedia.org/wiki/IGES)
- IGES is an ASCII format with fixed 80-character lines (a punched-card legacy). — [Wikipedia: IGES](https://en.wikipedia.org/wiki/IGES)
- IGES 5.3 is still what current tools implement, e.g. Autodesk Alias. — [Autodesk Alias IGES reference](https://help.autodesk.com/cloudhelp/2024/ENU/Alias-ImportExportData/files/GUID-5CD31D30-B2CF-4C7E-9CC2-F4E1E2C995FF.html)

STEP (ISO 10303)
- ISO 10303-242:2025 (AP242 "Managed model-based 3D engineering") is published as Edition 4, August 2025; it replaces Edition 3 (2022), now withdrawn. — [ISO 84300](https://www.iso.org/standard/84300.html)
- AP242 edition 4 adds enhancements for datum sets and tolerance modifiers plus new definitions, with no changes to entity attributes relative to edition 3. — [STEP Tools AP242e4 notes](https://steptools.com/docs/stp_aim/notes_ap242e4.html)
- AP242 edition 2 (April 2020) added electrical wire harness content. — [Wikipedia: ISO 10303](https://en.wikipedia.org/wiki/ISO_10303)
- AP203 edition 1 covered geometry and topology but not features, parameters, constraints or construction history. — [Problems with 3D Data Exchange Between CAD Systems Using Neutral Formats](https://www.academia.edu/118657490/Problems_with_3D_Data_Exchange_Between_Cad_Systems_Using_Neutral_Formats)

DWG / DXF
- DWG dates to 1982 and is developed by Autodesk; the Open Design Alliance (ODA) also maintains a reverse-engineered specification. ODA was created in 1998 as a non-profit consortium of developers (including Autodesk competitors), originally named OpenDWG Alliance, renamed in 2003. — [Wikipedia: .dwg](https://en.wikipedia.org/wiki/.dwg)
- Autodesk sued ODA in November 2006 over its libraries writing the "TrustedDWG" watermark (which embeds the word "AutoCAD") into files; settled April 2007 with ODA ceasing to write the watermark. Sources differ on whether to call the outcome "dropped" or "settled on Autodesk's terms". — [Wikipedia: .dwg](https://en.wikipedia.org/wiki/.dwg); [Digital Engineering 24/7](https://www.digitalengineering247.com/article/open-design-alliance-caught-in-the-autodesk-solidworks-legal-tangle)
- Autodesk sued Dassault Systemes SolidWorks in September 2008 over DWG-related marks; SolidWorks gave up its DWG trademarks in a January 2010 settlement. — [Digital Engineering 24/7](https://www.digitalengineering247.com/article/solidworks-bows-out-dwg-goes-to-autodesk/engineering-resources)
- In April 2010 Autodesk and ODA settled the DWG trademark dispute: ODA cancelled its DWG-based trademark registrations and stopped using DWG in branding. ODA still publishes its Open Design Specification for .dwg. — [Autodesk investor release](https://investors.autodesk.com/node/14936); [Wikipedia: .dwg](https://en.wikipedia.org/wiki/.dwg)

JT
- JT was originally developed by Engineering Animation Inc. and Hewlett-Packard, passed to UGS, and to Siemens when it acquired UGS in 2007. The JT Open Program was formed in 2003. — [Wikipedia: JT](https://www.Wikipedia.com/wiki/JT_(visualization_format)); [Siemens JT Open Program](https://plm.sw.siemens.com/en-US/plm-components/jt/jt-open-program)
- JT became an ISO Publicly Available Specification in 2009, ISO 14306:2012 in December 2012 (based on JT 9.5), with a second edition published November 2017 whose main change was adding a STEP B-rep as an additional B-rep segment. — [Wikipedia: JT](https://www.Wikipedia.com/wiki/JT_(visualization_format)); [Library of Congress FDD000562](https://loc.gov/preservation/digital/formats/fdd/fdd000562.shtml)
- ISO 14306-1:2024 ("JT file format specification for 3D visualization, Part 1: Overview and fundamental principles", Edition 1, August 2024) indicates the standard is being restructured as a multi-part series. — [ISO 86063](https://www.iso.org/standard/86063.html)
- Siemens' own reference is at JT V10.6, ahead of what the Library of Congress page (2017 edition) and Wikipedia (10.5, 2019) list, i.e. the vendor spec runs ahead of the ISO text. — [Siemens JT](https://plm.sw.siemens.com/en-US/plm-components/jt)

Kernels: Parasolid and ACIS
- Parasolid (.x_t/.x_b) is owned by Siemens, used in NX and Solid Edge, and licensed to competitors including Dassault's SOLIDWORKS; Onshape (PTC, acquired 2019) also runs on it. — [Wikipedia: Geometric modeling kernel](https://www.Wikipedia.org/wiki/CAD_kernel); [Novedge kernel history](https://novedge.com/blogs/design-news/design-software-history-romulus-to-parasolid-and-acis-kernel-lineages-that-defined-modern-cad)
- ACIS (.sat/.sab) is developed by Spatial, which Dassault Systemes acquired in 2000; Dassault does not use ACIS in CATIA, which uses its own CGM kernel. ACIS adopters include AutoCAD R13, BricsCAD, IronCAD, Alibre and SpaceClaim. ACIS is described as "once the market leader... now a distant second to Parasolid". — [engineering.com: What is a geometric modeling kernel?](https://www.engineering.com/what-is-a-geometric-modeling-kernel/); [Novedge kernel history](https://novedge.com/blogs/design-news/design-software-history-romulus-to-parasolid-and-acis-kernel-lineages-that-defined-modern-cad)
- Autodesk bought rights to ACIS source and forked it into ShapeManager (Inventor, AutoCAD); PTC uses its own Granite kernel in Pro/ENGINEER and Creo. — [engineering.com](https://www.engineering.com/what-is-a-geometric-modeling-kernel/)

STL and 3MF
- STL stores only a triangle-mesh surface: no colour, materials, printer settings or units; CAD-to-STL conversion often produces mesh errors needing repair. Its remaining advantage is near-universal reader support. — [Snapmaker: 3MF vs STL](https://www.snapmaker.com/blog/3mf-vs-stl/); [3D Mag](https://www.3dmag.com/3d-wikipedia/stl-vs-3mf-for-3d-printing/)
- STL origin date conflicts between sources: 1987 (Snapmaker) versus "first documented 1988, second edition 1989" (3D Mag). — [Snapmaker](https://www.snapmaker.com/blog/3mf-vs-stl/); [3D Mag](https://www.3dmag.com/3d-wikipedia/stl-vs-3mf-for-3d-printing/)
- 3MF was introduced in 2015 by the 3MF Consortium (members include Microsoft, Autodesk, HP, Siemens, Stratasys); it is a ZIP container with XML holding multiple parts, positions, colour/material data and slicer settings. — [Snapmaker](https://www.snapmaker.com/blog/3mf-vs-stl/)
- 3MF became ISO/IEC 25422:2025 (Edition 1, June 2025) while remaining open source. — [3DPrint.com](https://3dprint.com/319794/3mf-becomes-iso-standard/)

glTF, COLLADA, FBX
- Khronos positions COLLADA as intermediate/authoring interchange and glTF as run-time delivery. — [Khronos COLLADA/glTF positioning (Aug 2017)](https://www.khronos.org/assets/uploads/apis/COLLADA-glTF-Positioning_Aug17.pdf)
- glTF 2.0 put the GLB binary container into the base specification. — [Wikipedia: glTF](https://wikipedia.com/wiki/GlTF)
- FBX has no published standard from Autodesk; third-party implementation is difficult and ambiguous. — [Godot: glTF 2.0 article](https://godotengine.org/article/we-should-all-use-gltf-20-export-3d-assets-game-engines)

OpenUSD
- The Alliance for OpenUSD (AOUSD) was announced 1 August 2023 by Pixar, Adobe, Apple, Autodesk and NVIDIA under the Linux Foundation's Joint Development Foundation; Cesium, Epic Games, Foundry, SideFX and Unity were early general members. — [Wikipedia: Alliance for OpenUSD](https://en.wikipedia.org/wiki/Alliance_for_OpenUSD); [CG Channel](https://www.cgchannel.com/2023/12/chaos-epic-games-foundry-otoy-sidefx-join-alliance-for-openusd/)
- Later joiners: Intel, Maxon, Trimble (March 2024); Microsoft, Sony Group, Shutterstock and others (July 2024). — [AWN](https://www.awn.com/news/aousd-announces-new-members)
- OpenUSD Core Specification 1.0 was announced 17 December 2025, unanimously approved by 18 voting-eligible member companies. It is the first normative definition of USD's data model, composition algorithm and value resolution, plus the USDA, USDC and USDZ file formats. It explicitly does not cover geometry, materials or physics, which are left to later domain standards. A 1.1 was planned for 2026 (animation splines, variable and path expressions, compliance rubric). — [Linux Foundation press release](https://www.linuxfoundation.org/press/alliance-for-openusd-announces-core-specification-1.0-the-universal-language-for-building-3d-worlds); [CG Channel](https://www.cgchannel.com/2025/12/aousd-releases-the-first-openusd-core-specification/)

IFC (BIM)
- ISO 16739-1:2024 (Edition 2, March 2024) is IFC 4.3, which added infrastructure: bridges, roads, railways, waterways and ports. — [ISO 84123](https://www.iso.org/standard/84123.html)
- buildingSMART's IFC 4.3.2 (IFC4X3_ADD2) documentation is content-identical to the ISO text with added examples; no schema change. — [buildingSMART IFC 4.3 docs](https://ifc43-docs.standards.buildingsmart.org)
- IFC5 exists as an "alpha" publication; it is heavily inspired by USD, modular, and uses JSON (the "IFCX" serialization) with pre-tessellated geometry instead of IFC4's parametric geometry. — [EC3 2026 paper 316](https://ec-3.org/wp-content/uploads/2026/08/EC32026_316.pdf); [buildingSMART IFC5-development README](https://raw.githubusercontent.com/buildingSMART/IFC5-development/main/README.md); [bimifc-parser source notes](https://docs.rs/crate/bimifc-parser/0.3.0/source/src/ifcx/mod.rs)

### Inferences
- Openness is a spectrum, not a binary: DWG is "open" only via ODA reverse engineering and was defended with trademark litigation; JT and 3MF are ISO standards whose reference implementations and leading-edge versions remain with a vendor or consortium; USD was a de facto standard defined by Pixar's code for years before a normative spec existed (Dec 2025).
- Kernel ownership shapes exchange: because Parasolid is licensed across competing products (NX, Solid Edge, SOLIDWORKS, Onshape), native .x_t exchange between those systems avoids geometry re-approximation, which is one reason kernel formats function as informal interchange formats alongside STEP.
- Recent ISO activity (AP242 ed.4 2025, 3MF 2025, IFC 4.3 2024, JT part 1 2024) shows the formal-standards track is still active, but it is formalizing and extending, not replacing, 1990s-2010s designs.

### Gaps
- Not sourced this session (unverified background knowledge; verify before use): DXF was introduced with AutoCAD 1.0 in 1982 and Autodesk publishes a DXF reference, though DXF does not cover every DWG object; OBJ originated at Wavefront Technologies (c. 1990) and has no governing body; FBX originated at Kaydara (Filmbox) and came to Autodesk via Alias in 2006; COLLADA originated at Sony Computer Entertainment (2004) and became ISO/PAS 17506:2012; VRML97 was ISO/IEC 14772 and was succeeded by X3D; Pixar open-sourced USD in 2016; glTF 1.0 dates to 2015, glTF 2.0 to 2017, and glTF 2.0 became ISO/IEC 12113:2022; STEP's first parts were published in 1994, AP203 and AP214 were merged into AP242 (first edition 2014); IFC originated with the International Alliance for Interoperability (1990s), now buildingSMART.
- I did not locate the Library of Congress format descriptions for DXF, DWG, IGES, STEP or STL in search results (only the JT and Shapefile pages surfaced).
- No market-share numbers for format usage were found (e.g. share of exchanges done via STEP vs native vs JT).
- Status of the remaining parts of the ISO 14306 multi-part JT series is unknown.

## 2. What is lost in CAD conversion, and the documented cost of interoperability problems

### Takeaway
Neutral exchange reliably carries final boundary-representation geometry but not how it was built: feature history, sketches, parameters and constraints do not survive, producing "dumb solids"; semantic PMI survival varies by translator. NIST-commissioned studies put the cost at at least $1 billion per year for the US automotive supply chain (1999) and $15.8 billion per year for US capital facilities (2004, 2002 data); both figures are old, US-only and described by their authors as conservative.

### Cited Findings
- Most STEP translators transfer only final "dumb" shape models; the construction process is lost and imported models are editable only to a limited extent in the receiving system. — [NISTIR 7433](https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir7433.pdf); [Bondar et al., IOS Press](https://ebooks.iospress.nl/pdf/doi/10.3233/978-1-61499-544-9-615)
- History-based CAD stores intelligence in sketches, features and constraints; with no implemented industry standard for it, "the intelligence does not survive the translation and what is left is just the geometry". — [Machine Design: Interoperability update](https://www.machinedesign.com/archive/interoperability-update)
- ISO 10303-108 (parameterization and constraints) and related STEP parts were designed to carry construction history and parametrics, but implementers commonly skip feature, constraint and history handling. — [NISTIR 7433](https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir7433.pdf); [Springer chapter](https://link.springer.com/chapter/10.1007/978-3-030-01614-2_51)
- NIST GCR 15-998 tested how well PMI (dimensions, tolerances, annotations) survives translation to STEP, JT and 3D PDF, i.e. PMI fidelity needed dedicated conformance testing as late as 2015. — [NIST GCR 15-998](https://nvlpubs.nist.gov/nistpubs/gcr/2015/NIST.GCR.15-998.pdf)
- Practitioner example: a Fusion 360 user whose SolidWorks-based fabricators could not recover features or PMI from STEP hand-offs. — [Autodesk forum thread](https://forums.autodesk.com/t5/fusion-design-validate-document/translating-fusion-360-feature-trees-design-intent-to-other-cad/m-p/10263307)
- NIST Planning Report 99-1 (RTI; Brunnermeier and Martin, March 1999): imperfect interoperability costs the US automotive supply chain at least $1 billion per year; described as conservative because not all sources could be quantified. — [NIST Planning Report 99-1 (archived)](https://webarchive.library.unt.edu/web/20080916052820/http://www.nist.gov/director/prog-ofc/report99-1.pdf)
- The largest component of that cost is repairing or re-entering data files unusable downstream; new-vehicle launch delays are almost 10%; other costs include buying multiple vendors' redundant CAD systems and paying for translation services. — [NIST update, April 1999 (archived)](https://webarchive.library.unt.edu/eot2008/20080916023601/http://www.nist.gov/public_affairs/update/upd990412.htm); [NISTIR 7339](https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir7339.pdf)
- The 2002 journal version adds that imperfect interoperability delays new model introduction by at least two months. — [Supply Chain Management (2002)](https://www.doi.org/10.1108/13598540210425821)
- NIST GCR 04-867 (Gallaher, O'Connor, Dettbarn, Gilday; August 2004): inadequate interoperability cost the US capital facilities industry $15.8 billion in 2002. Breakdown: architects and engineers $1.2B, general contractors $1.8B, specialty fabricators and suppliers $2.2B, owners and operators the remainder (about two-thirds, i.e. roughly $10.6B by subtraction), mostly during operations and maintenance. Authors call it likely conservative. — [NIST GCR 04-867](https://nvlpubs.nist.gov/nistpubs/gcr/2004/NIST.GCR.04-867.pdf); [NIST publication page](https://www.nist.gov/publications/cost-analysis-inadequate-interoperability-us-capital-facilities-industry)
- A NIST summary of planning studies also lists a 2004 estimate for business-data exchange (not CAD): $5 billion for the automotive supply chain and $3.9 billion for electronics. — [NIST Planning Report 02-5 summary](https://www.nist.gov/document/report02-5pdf)
- IFC in practice: users report Revit IFC exports with misplaced elements, missing properties and missing floors/walls (Revit 2025.3), and Revit exporting any non-simple-extrusion wall as a BREP that Archicad cannot edit parametrically. — [Autodesk Revit Ideas thread](https://forums.autodesk.com/t5/revit-ideas/fix-ifc-export-errors/idc-p/13075799); [Graphisoft community thread](https://community.graphisoft.com/t5/Collaboration-with-other/Revit-IFC-to-Archicad-is-fundamentally-flawed/td-p/589713)

### Inferences
- The loss hierarchy, from most to least reliably preserved, is roughly: exact B-rep geometry and assembly structure (good in STEP/JT/Parasolid) > semantic PMI and materials (specified in AP242 but translator-dependent) > feature history, sketches and constraints (specified in part on paper, essentially not exchanged in practice).
- The same pattern recurs in BIM: IFC round trips preserve shape and classification better than editability; non-trivial geometry degrades to BREP in the same way mechanical features degrade to dumb solids.
- The headline NIST numbers are 22 to 27 years old and are still the standard citations; that no comparable modern, global estimate surfaced suggests the cost is under-measured, not that it has gone away.
- The $15.8B breakdown implies owners/operators bear about $10.6B; this is my arithmetic from the three stated components, not a figure read directly from the report.

### Gaps
- No recent (post-2015) quantified study of CAD interoperability cost was found, and nothing outside the US.
- I did not find quantified translation failure rates (e.g. percentage of STEP imports needing repair).
- The forum complaints about Revit/Archicad are anecdotal; Archicad-forum posters use a competing product. The GeoBIM benchmark (arXiv 2007.10951) is a systematic source on IFC support but I did not read it.
- Current adoption status of ISO 10303-108-style parametric exchange in commercial translators was not verified.

## 3. Why some formats won and others stagnated; recent AOUSD and Khronos activity

### Takeaway
Winners matched one job well and came with tooling and coalitions: STL was trivially simple, glTF targeted runtime delivery with a binary container, validator and conformance material, and USD arrived as working production code before becoming a spec. Losers were broad "do everything" interchange formats with inconsistent exporters (COLLADA) or were superseded by a successor from the same community (IGES by STEP). In 2025-2026 AOUSD shipped Core Spec 1.0 and Khronos moved Gaussian splats into glTF, with the two bodies in formal liaison since late 2023.

### Cited Findings
- COLLADA: most exporters were broken (non-unique IDs, sections out of spec order) and its XML text made large files slow to load, per Godot's engine developers. — [Godot: glTF 2.0 article](https://godotengine.org/article/we-should-all-use-gltf-20-export-3d-assets-game-engines)
- COLLADA captured rich scene semantics for DCC exchange but was heavy for runtime; glTF's adoption was driven by a cross-industry coalition producing spec text, sample models, validators and conformance suites. — [Novedge: glTF and Khronos history](https://novedge.com/blogs/design-news/design-software-history-gltf-and-khronos-architecting-a-runtime-centric-web-native-format-for-portable-3d)
- A dissenting view (from the author of the competing OpenGEX format) notes glTF lacks some authoring-pipeline features, so it is not a full authoring format. — [OpenGEX comparison](https://opengex.org/comparison.html)
- IGES stagnated because its own community moved to STEP after 1994; 5.3 (1996) was the last version. — [Wikipedia: IGES](https://en.wikipedia.org/wiki/IGES)
- STL persists because nearly every 3D program reads it, despite lacking units, colour and materials. — [3D Mag](https://www.3dmag.com/3d-wikipedia/stl-vs-3mf-for-3d-printing/)
- AOUSD and Khronos announced a liaison at SIGGRAPH Asia 2023 (December 2023) to align OpenUSD (scene composition and authoring) with glTF (delivery), alongside AOUSD's core specification roadmap. — [Linux Foundation press release](https://www.linuxfoundation.org/press/alliance-for-openusd-unveils-roadmap-for-core-usd-specification); [Khronos forum announcement](https://community.khronos.org/t/khronos-and-aousd-agree-to-liaison/110339/1)
- AOUSD Core Specification 1.0: announced 17 December 2025 (details in section 1). — [Linux Foundation](https://www.linuxfoundation.org/press/alliance-for-openusd-announces-core-specification-1.0-the-universal-language-for-building-3d-worlds)
- Khronos published a release candidate of KHR_gaussian_splatting on 3 February 2026, seeking feedback before ratification. It extends the glTF 2.0 mesh primitive with splat position, orientation, scale, colour and opacity; viewers that do not understand it fall back to a point cloud. No compression scheme is part of the baseline; SPZ (Niantic) and Qualcomm L-GSC compression extensions are proposed separately. — [CG Channel](https://www.cgchannel.com/2026/02/3d-gaussian-splats-are-being-added-to-the-gltf-standard/); [Informed Infrastructure](https://informedinfrastructure.com/post/khronos-announces-gltf-gaussian-splatting-extension)
- Early adopters named: CesiumJS, Esri ArcGIS, Niantic Spatial Scaniverse, XGRIDS; the extension is expected to be a component of OGC 3D Tiles 2.0. OGC co-announced the work with Khronos. — [OGC announcement](https://www.ogc.org/ogc-khronos-and-geospatial-leaders-add-3d-gaussian-splats-to-the-gltf-asset-standard/); [Informed Infrastructure](https://informedinfrastructure.com/post/khronos-announces-gltf-gaussian-splatting-extension)
- OpenUSD 26.03 and later include a ParticleField3DGaussianSplat schema, and Khronos and AOUSD are coordinating so the glTF extension and the USD schema stay convertible. — [NVIDIA SimReady docs](https://nvidia.github.io/simready-foundation/latest/rules_and_reqs/visualization/gaussian_splat/capability-gaussian_splat.html); [Informed Infrastructure](https://informedinfrastructure.com/index.php/post/khronos-announces-gltf-gaussian-splatting-extension)

### Inferences
- A recurring pattern: formats win when scope is narrow and conformance is checkable (STL, glTF), or when a reference implementation is the standard (USD, Parasolid). Formats that specified broad semantics on paper without enforcing exporter conformance (COLLADA, IGES "flavours", parts of STEP and IFC) suffered from incompatible dialects.
- The glTF/USD relationship has settled into a division of labour (USD for authoring and composition, glTF for delivery), mirroring the earlier COLLADA/glTF split, but now backed by a formal liaison instead of one body.
- USD Core Spec 1.0 deliberately excludes geometry, materials and physics, so in 2026 "USD compliance" still does not guarantee two tools interpret the same asset identically.

### Gaps
- Whether KHR_gaussian_splatting was ratified after the February 2026 release candidate: not confirmed by any source found. Treat it as "release candidate as of Feb 2026, ratification status unverified".
- Whether AOUSD Core Spec 1.1 shipped in 2026 as planned: not found.
- VRML's decline (and X3D's limited uptake) was not sourced in this session.
- The "why it won" explanations rest largely on practitioner opinion (Godot developers, a vendor blog); no rigorous adoption study was found.
- FBX SDK licensing terms and Blender's reverse-engineered FBX support were not sourced.

## 4. Dominant geospatial formats, the cloud-native geospatial movement, and Shapefile limits

### Takeaway
The Shapefile still dominates vector exchange in practice despite well-documented limits (2 GB per component file, 10-character field names, multi-file structure, one geometry type per file). The "cloud-native geospatial" movement replaces download-whole-file workflows with formats readable in pieces over HTTP range requests from object storage: COG (an OGC standard since 2023), GeoParquet, FlatGeobuf, PMTiles, COPC and Zarr. As of 2026 the vector side is in transition as geometry types move into Apache Parquet itself.

### Cited Findings

Shapefile limits
- Each component file (.shp, .dbf) is capped at 2 GB, so the practical ceiling is about 4 GB per dataset. — [switchfromshapefile.org](https://switchfromshapefile.org/); [Mapshaper docs](https://mapshaper.org/docs/formats/shapefile.html)
- Field names are limited to 10 characters; longer names are silently truncated and can collide (Esri's example: population_density becomes populati_1). Text fields are capped at 254 characters. — [Esri: Geoprocessing considerations for shapefile output](https://pro.arcgis.com/en/pro-app/tool-reference/appendices/geoprocessing-considerations-for-shapefile-output.htm); [Mapshaper docs](https://mapshaper.org/docs/formats/shapefile.html)
- A shapefile is at least three files (.shp, .shx, .dbf), usually plus .prj (CRS) and .cpg (encoding); each layer holds a single geometry type. — [Atlas GIS course](https://atlas.co/courses/gis-basics/shapefiles/); [CARTO](https://carto.com/blog/fgdb-gpkg/)
- The campaign site promoting alternatives concedes that no alternative format has overthrown the Shapefile hegemony yet. — [switchfromshapefile.org](https://switchfromshapefile.org/)
- The Library of Congress maintains a format description for the ESRI Shapefile. — [LoC FDD000326](https://loc.gov/preservation/digital/formats/fdd/fdd000326.shtml)

Replacements and cloud-native formats
- GeoPackage: single file, multiple geometry types and layers, arbitrary field names, beyond 2 GB; recommended when the recipient will query or edit locally. FlatGeobuf: binary, streamable, random-access; recommended where performance and system-to-system integration matter. — [switchfromshapefile.org](https://switchfromshapefile.org/); [Atlas GIS course](https://atlas.co/courses/gis-basics/shapefiles/)
- Cloud Optimized GeoTIFF (COG) 1.0 is an OGC Standard: approved 8 May 2023, published 14 July 2023. It formalizes existing community practice and depends on TIFF and OGC GeoTIFF. (One NASA wiki page gives October 2023; the OGC document record is authoritative.) — [OGC 21-026](https://docs.ogc.org/is/21-026/21-026.html); [NASA Earthdata](https://www.earthdata.nasa.gov/learn/articles/new-cloud-optimized-geotiff-standard)
- GeoParquet 1.0.0 was released September 2023 and 1.1 on 19 June 2024; 1.1 added a per-row bounding-box "covering" struct column for spatial filtering and optional GeoArrow-style native encodings alongside WKB. — [Cloud-Native Geo: GeoParquet 1.0.0](https://www.cloudnativegeo.org/blog/2023/09/geoparquet-1.0.0-released/); [GeoParquet v1.1.0 spec](https://geoparquet.org/releases/v1.1.0); [Cloud-Native Geo: time of transition](https://cloudnativegeo.org/blog/2025/10/geoparquet-parquet-geospatial-types-a-time-of-transition/)
- GeoParquet is in an OGC Standards Working Group as a candidate Encoding Standard (draft 24-013); I found no confirmation of final OGC approval. — [OGC GeoParquet page](https://www.ogc.org/standard/geoparquet/)
- GEOMETRY and GEOGRAPHY logical types were added to Apache Parquet core in March 2025, with built-in bounding-box statistics per column chunk/row group. — [Apache Parquet blog, Feb 2026](https://parquet.apache.org/blog/2026/02/13/native-geospatial-types-in-apache-parquet/); [Cloud-Native Geo](https://cloudnativegeo.org/blog/2025/10/geoparquet-parquet-geospatial-types-a-time-of-transition/)
- GeoParquet 2.0 is planned to use only the native Parquet geometry type (a release candidate, v2.0.0-rc.1, exists); community guidance is to stay on GeoParquet 1.1 in production until tools fully support native types. Native statistics are currently coarser than 1.1's bbox column, which allows per-page pruning. — [Cloud-Native Geo: GeoParquet 2.0 Going Native](https://cloudnativegeo.org/blog/2025/02/geoparquet-2.0-going-native/); [GeoParquet v2.0.0-rc.1](https://geoparquet.org/releases/v2.0.0-rc.1/); [Apache Parquet blog](https://parquet.apache.org/blog/2026/02/13/native-geospatial-types-in-apache-parquet/)
- COPC (Cloud Optimized Point Cloud) is a valid LAZ file with an internal structure allowing subset reads; COPC and Entwine Point Tiles have no known OGC or NASA ESDIS standard. — [Cloud-Optimized Geospatial Formats Guide](https://guide.cloudnativegeo.org/overview.html); [Safe Software](https://fme.safe.com/blog/2024/05/getting-started-with-cloud-native-geospatial-data-formats)
- Zarr: Zarr-Python 3 reads and writes Zarr format v3 while supporting v2; an OGC GeoZarr Standards Working Group is defining conventions for geospatial data in Zarr stores; OGC/ESDIS standards for Zarr are in development. — [Cloud-Optimized Geospatial Formats Guide](https://guide.cloudnativegeo.org/overview.html)
- PMTiles is a single-file tile archive served as a static file over HTTP with no tile server. — [Safe Software](https://fme.safe.com/blog/2024/05/getting-started-with-cloud-native-geospatial-data-formats)
- Howard Butler (PDAL/COPC) argues "COG vs Zarr" is the wrong framing: these formats are best seen as conventions enabling spatially accelerated HTTP reads on top of existing formats. — [NASA NTRS: Cloud-Native Geospatial Data Formats (2024)](https://ntrs.nasa.gov/api/citations/20240012643/downloads/Cloud-Native%20Geospatial%20Data%20Formats.pdf)

### Inferences
- The cloud-native formats share one design idea: put an index or predictable layout at a known offset so a client can fetch only needed byte ranges. Several are strict subsets of older formats (COG is a valid GeoTIFF, COPC a valid LAZ), which lowered the adoption barrier because old readers still work.
- Standardization lags practice: COG was in wide use for years before OGC approval in 2023; GeoParquet, COPC, PMTiles, FlatGeobuf and GeoZarr are community specifications without finished OGC standards as far as I could confirm.
- The move of geometry types into Parquet core (2025) means GeoParquet's long-term role shrinks toward metadata conventions; 2026 is a dual-format transition period with real compatibility risk for early adopters.
- The Shapefile persists for the same reason STL does: universal reader support outweighs known defects.

### Gaps
- Not sourced this session (unverified background knowledge): the Shapefile dates to the early 1990s with Esri's technical description published in 1998; GeoJSON is IETF RFC 7946 (2016) and mandates WGS 84 longitude/latitude; KML came from Keyhole/Google and became an OGC standard in 2008; GeoPackage is an OGC standard (2014) built on SQLite; LAS is maintained by ASPRS (1.4 current) and LAZ is the open LASzip compression; the DBF component also lacks a true null and has weak date/time and Unicode support.
- No usage statistics were found comparing format share (e.g. percentage of open-data portals offering Shapefile versus GeoPackage or GeoParquet).
- OGC approval status of GeoParquet and GeoZarr as of late 2026 is unconfirmed.
- The search summary for PMTiles was thin (a secondary blog); the Protomaps specification was not consulted.

## 5. Unsolved gaps practitioners complain about

### Takeaway
The oldest gap is still open: no working neutral exchange of parametric feature history between CAD systems. Newer gaps are in standards that are partial by design (USD Core 1.0 without geometry/materials/physics; glTF as delivery-only), in BIM round-tripping, and in new representations: Gaussian splats were only at release-candidate stage in glTF in early 2026, with compression unsettled and files still circulating mainly as PLY and SPZ.

### Cited Findings
- Parametric exchange: STEP translators deliver dumb solids; standards for history/constraints exist on paper (ISO 10303-108) but are not implemented in practice. — [NISTIR 7433](https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir7433.pdf); [Springer chapter](https://link.springer.com/chapter/10.1007/978-3-030-01614-2_51)
- Supplier hand-off: users want feature trees and PMI to move between Fusion 360 and SolidWorks and cannot get it via STEP. — [Autodesk forum thread](https://forums.autodesk.com/t5/fusion-design-validate-document/translating-fusion-360-feature-trees-design-intent-to-other-cad/m-p/10263307)
- Game asset pipelines: FBX remains entrenched but has no published specification, and implementing it is difficult and ambiguous; Godot's developers argued the industry should move to glTF 2.0 for engine import. — [Godot](https://godotengine.org/article/we-should-all-use-gltf-20-export-3d-assets-game-engines)
- glTF is not a full authoring format (per a competing format's author), so it does not replace FBX or USD for round-tripping rigs and edit data. — [OpenGEX comparison](https://opengex.org/comparison.html)
- USD: the first normative spec (Dec 2025) omits geometry, materials and physics, deferring them to later domain standards. — [Linux Foundation](https://www.linuxfoundation.org/press/alliance-for-openusd-announces-core-specification-1.0-the-universal-language-for-building-3d-worlds)
- BIM: IFC round trips lose editability (complex walls arrive as BREPs) and exports show misplaced or missing elements and properties. — [Graphisoft community](https://community.graphisoft.com/t5/Collaboration-with-other/Revit-IFC-to-Archicad-is-fundamentally-flawed/td-p/589713); [Autodesk forum](https://forums.autodesk.com/t5/revit-ideas/fix-ifc-export-errors/idc-p/13075799)
- IFC5's move to pre-tessellated, USD-style geometry draws criticism: triangle meshes are fine "if we only want to support 3D coordination", and the change is large, not a small evolution. — [Hypothes.is annotations by Martin Cerny](https://hypothes.is/users/martin.cerny)
- Facility operations: the 2004 NIST study found about two-thirds of the $15.8B interoperability cost falls on owners and operators, mostly in operations and maintenance, i.e. the handover-to-operations problem that digital twins are meant to address. — [NIST GCR 04-867](https://nvlpubs.nist.gov/nistpubs/gcr/2004/NIST.GCR.04-867.pdf)
- 3D printing: STL carries no units, colour, material or print settings; 3MF does and became an ISO/IEC standard in 2025, yet STL remains the universal fallback. — [Snapmaker](https://www.snapmaker.com/blog/3mf-vs-stl/); [3DPrint.com](https://3dprint.com/319794/3mf-becomes-iso-standard/)
- Gaussian splats: as of February 2026 the glTF extension was a release candidate, not ratified, with no ratified compression scheme; SPZ (Niantic, MIT-licensed, up to 90% smaller than equivalent PLY) and Qualcomm L-GSC are competing compression proposals. Earlier (Sept 2025) glTF splat extensions were described as experimental. — [CG Channel](https://www.cgchannel.com/2026/02/3d-gaussian-splats-are-being-added-to-the-gltf-standard/); [Digital Production](https://digitalproduction.com/2025/09/02/3d-gaussian-splats-officially-added-to-gltf-standard.md)
- The baseline splat extension deliberately does not mandate a rendering technique or optimisation strategy, so identical files may render differently across viewers. — [Digital Production](https://digitalproduction.com/2026/02/04/gltf-learns-to-splat-without-losing-the-plot/)
- Parallel standardization tracks exist for splats: OpenUSD 26.03's ParticleField3DGaussianSplat schema, a UHD World Association spatial-imaging standard using glTF as storage, and 3GPP SA4 study work on 3DGS glTF formats. — [NVIDIA SimReady docs](https://nvidia.github.io/simready-foundation/latest/rules_and_reqs/visualization/gaussian_splat/capability-gaussian_splat.html); [Khronos news](https://www.khronos.org/news/tags/tag/gaussian+splats); [3GPP SA4 document](https://www.3gpp.org/ftp/Meetings_3GPP_SYNC/SA4/Inbox/Drafts/Video/S4-260119_3DGS_glTF_formats-IDC.docx)
- Geospatial: point-cloud cloud formats (COPC, EPT) have no formal standard, and the GeoParquet 1.1 to native-Parquet-geometry transition leaves producers choosing between two encodings. — [Cloud-Optimized Geospatial Formats Guide](https://guide.cloudnativegeo.org/overview.html); [Cloud-Native Geo](https://cloudnativegeo.org/blog/2025/10/geoparquet-parquet-geospatial-types-a-time-of-transition/)

### Inferences
- The common root across CAD, BIM and game pipelines: geometry is exchangeable, but the procedure that generates or edits it (feature tree, parametric wall, rig, material graph) is tied to one application's evaluator. Standards succeed at "baked" results and fail at "live" recipes; IFC5's shift to tessellation is the BIM community partly conceding this.
- Digital twins inherit every gap at once: they need CAD/BIM semantics (STEP, IFC), scene composition (USD), delivery (glTF, 3D Tiles) and geospatial context, and no single format or governed mapping covers all four. The AOUSD-Khronos and Khronos-OGC liaisons are attempts to bridge by coordination, not unification.
- Splats illustrate how new representations now standardize: a de facto research file layout (PLY) spreads first, vendors add compressed variants, then standards bodies wrap the result as extensions within about two to three years, faster than the decade-scale STEP/IFC cycle but with several bodies working in parallel.

### Gaps
- I found no source on standardized formats for neural representations other than Gaussian splats (e.g. NeRFs) or for implicit/SDF and lattice geometry; absence of results, not confirmed absence of standards.
- No sourced evidence on digital-twin-specific exchange standards (e.g. Asset Administration Shell, DTDL) was gathered; the digital-twin points above are inference from adjacent findings.
- Practitioner complaints about 3D-printing metadata beyond STL/3MF (e.g. slicer-specific 3MF dialects, machine parameters, G-code portability) were not sourced.
- Material/shader portability (MaterialX, glTF PBR, OpenPBR) and animation/rig exchange were not researched.
- Ratification of KHR_gaussian_splatting after February 2026 is unverified (same gap as section 3).
