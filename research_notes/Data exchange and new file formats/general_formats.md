# General-purpose data serialization and interchange formats, and how software exchanges data (state as of Dec 2026)

Source-marking convention: links marked **†** point to primary specs or project pages whose content is cited from the researcher's prior knowledge and was NOT re-fetched in this session (dates and details are believed accurate but were not re-verified). Unmarked links were retrieved via search or fetch in this session (Dec 2026).

## 1. Dominant text formats (JSON, XML, CSV, YAML, TOML) and binary formats (Protobuf, Avro, MessagePack, CBOR, FlatBuffers, Cap'n Proto), and the trade-offs between them

### Takeaway
The field splits along four axes: schema-required vs self-describing, human-readable vs compact, parse-then-use vs zero-copy, and how schema evolution is handled (field numbers in Protobuf, reader/writer schema resolution in Avro, nothing at all in CSV/JSON). JSON won the web and API layer, CSV remains the lowest common denominator for tables, YAML/TOML own configuration, and Protobuf/Avro dominate typed RPC and streaming respectively; no format wins on all axes.

### Cited Findings

Text formats
- JSON is standardized as RFC 8259 (Dec 2017, Internet Standard STD 90) and ECMA-404. It has six value kinds (object, array, string, number, true/false, null), requires UTF-8 for exchange between systems that are not part of a closed ecosystem, and has no date, binary, comment, or integer-vs-float distinction. — [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259) †
- XML 1.0 became a W3C Recommendation in Feb 1998; it supports mixed content, namespaces, attributes, and has a mature schema/validation stack (DTD, XSD, RELAX NG), which is why it persists in documents (OOXML, ODF, EPUB), SOAP, and regulated industry standards. — [W3C XML 1.0](https://www.w3.org/TR/xml/) †
- CSV has no single authoritative spec. RFC 4180 (Oct 2005) is an Informational RFC that registered `text/csv`, and its own IANA registration states "there is no single 'master' specification for this format." The Library of Congress describes CSV as a de facto format with many private specifications. — [Library of Congress FDD000323](https://www.loc.gov/preservation/digital/formats/fdd/fdd000323.shtml); [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180) †
- LoC holds over 840,000 CSV files (as of May 2024) and lists CSV as a preferred dataset format in its Recommended Formats Statement; it rates transparency high but self-documentation poor (no built-in metadata, recommends a separate codebook). — [Library of Congress FDD000323](https://www.loc.gov/preservation/digital/formats/fdd/fdd000323.shtml)
- YAML 1.2 (2009; revision 1.2.2 published Oct 2021) is a superset of JSON aimed at human-edited configuration (Kubernetes, GitHub Actions, Ansible, Docker Compose all use it). — [YAML 1.2.2 spec](https://yaml.org/spec/1.2.2/) †
- TOML 1.0.0 was released in Jan 2021; it is explicitly typed (including native date-time types), unambiguous, and used for `Cargo.toml` (Rust) and `pyproject.toml` (Python). — [TOML v1.0.0](https://toml.io/en/v1.0.0) †
- Line-delimited JSON (JSON Lines / NDJSON) is the common workaround for streaming and logs, because a single JSON document cannot be appended to or streamed record by record. — [jsonlines.org](https://jsonlines.org/) †; [RFC 7464 JSON Text Sequences](https://www.rfc-editor.org/rfc/rfc7464) †

Binary formats
- Protocol Buffers (Google; open-sourced 2008) requires a `.proto` schema; the wire format carries only field numbers and wire types, so messages are not self-describing and cannot be interpreted without the schema. Evolution relies on never reusing field numbers and on readers preserving/ignoring unknown fields. — [protobuf.dev overview](https://protobuf.dev/overview/) †
- Protobuf replaced the proto2/proto3 syntax split with "Editions" (first edition: 2023), where behaviours are controlled by per-feature flags rather than a syntax version. — [Protobuf Editions](https://protobuf.dev/programming-guides/editions/) †
- Apache Avro stores or ships the writer's schema with the data (in the file header of an Avro container file, or by ID via a schema registry) and resolves differences between writer and reader schemas at read time; fields are not tagged, so encoding is compact but the writer schema is mandatory for decoding. — [Avro specification](https://avro.apache.org/docs/++version++/specification/) †
- MessagePack is a schemaless binary encoding of the JSON data model plus binary strings and extension types (a timestamp extension type is defined). — [msgpack.org](https://msgpack.org/) †
- CBOR is the IETF's schemaless binary format: RFC 7049 (2013), replaced by RFC 8949 (Dec 2020, Internet Standard STD 94). It adds byte strings, integer/float distinction, and an extensible tag registry (tags 0/1 for date-times, bignums etc.); CDDL (RFC 8610) is its schema language. It underlies COSE and WebAuthn/CTAP. — [RFC 8949](https://www.rfc-editor.org/rfc/rfc8949) †; [RFC 8610](https://www.rfc-editor.org/rfc/rfc8610) †
- FlatBuffers (Google, 2014) allows access to serialized data without a parse/unpack step and with no per-object allocation; data is read in place through generated accessors. — [flatbuffers.dev](https://flatbuffers.dev/) †
- Cap'n Proto (Kenton Varda, 2013; Varda was the main author of Protobuf v2) uses the in-memory layout as the wire format ("no encoding/decoding step"), supports mmap and random access, and bundles a capability-based RPC system. — [capnproto.org](https://capnproto.org/) †
- Amazon Ion is a typed superset of JSON with paired text and binary encodings, decimals, timestamps, and annotations. — [Amazon Ion docs](https://amazon-ion.github.io/ion-docs/) †
- JSON Schema (current dialect: 2020-12) retrofits validation onto JSON; OpenAPI 3.1 (2021) aligned its schema object with JSON Schema 2020-12. — [JSON Schema specification](https://json-schema.org/specification) †; [OpenAPI 3.1.0](https://spec.openapis.org/oas/v3.1.0) †

### Inferences
- Trade-off summary derivable from the specs above:
  - Self-describing + human-readable: JSON, XML, YAML, TOML, CSV (CSV only weakly: names at most, no types).
  - Self-describing + binary: CBOR, MessagePack, BSON, Ion binary, Avro container files (schema embedded).
  - Schema-required + binary: Protobuf, Thrift, Avro (single messages), FlatBuffers, Cap'n Proto.
  - Zero-copy / random access: FlatBuffers, Cap'n Proto, Arrow (see section 2). Cost: larger messages (alignment/padding, offset tables) and more awkward mutation APIs.
  - Schema evolution: Protobuf/Thrift/FlatBuffers/Cap'n Proto use numbered or ordered fields with "append only" rules; Avro uses name-based resolution between two schemas plus defaults; JSON/CSV/YAML have no mechanism in the format itself and rely on convention or external schema.
- The binary schemaless formats (CBOR, MessagePack) fix JSON's size and missing binary/int types but not its lack of contract; the schema-first formats fix the contract but lose "open it in a text editor" debuggability. This is the central unresolved tension.
- CBOR has standards-body weight (IETF STD, used in security protocols and IoT), while MessagePack has broader casual adoption in application code; they are functionally near-equivalent.

### Gaps
- No reliable cross-format global usage share was found (e.g. "X% of APIs use JSON"). Developer surveys measure API styles (section 3), not serialization formats directly.
- TOML 1.1.0: the researcher's recollection is that it was released in late 2025 (adding e.g. multi-line inline tables with trailing commas), but the search in this session returned no confirmation; treat as unverified.
- Quantitative size/speed benchmarks between Protobuf, Avro, MessagePack, CBOR, FlatBuffers and Cap'n Proto vary heavily by library and payload; no authoritative neutral benchmark was retrieved.

## 2. Dominant columnar/analytics formats (Parquet, Arrow, ORC) and table formats (Iceberg, Delta Lake), and why they emerged

### Takeaway
Parquet is the de facto on-disk analytics format and Arrow the in-memory/IPC standard; ORC survives mainly in Hive-lineage stacks. Table formats (Iceberg, Delta Lake, and since 2025-26 DuckLake) emerged because a directory of immutable Parquet files has no transactions, no safe schema evolution, and no efficient row-level change; by 2026 Iceberg is the cross-vendor interop target while Parquet itself is being actively modernized (Variant, geospatial types, new footer).

### Cited Findings
- Parquet and ORC both date from 2013 in the Hadoop ecosystem (Parquet from Twitter/Cloudera, inspired by Google Dremel's nested encoding; ORC from Hortonworks/Facebook for Hive). — [Apache Parquet docs](https://parquet.apache.org/docs/) †; [Apache ORC](https://orc.apache.org/) †
- A VLDB evaluation (Zeng et al., PVLDB 17(2):148-161, 2023) benchmarked Parquet and ORC and found no clear overall winner; Parquet has a slight file-size advantage because of its aggressive dictionary encoding. The paper argues both formats were designed for early-2010s hardware and workloads. — [Zeng et al., PVLDB 2023](https://www.vldb.org/pvldb/vol17/p148-zeng.pdf)
- Apache Arrow (2016) defines a language-independent in-memory columnar layout so that systems can share data without serialization; it also defines an IPC stream/file format and Flight RPC. — [Arrow Columnar Format](https://arrow.apache.org/docs/format/Columnar.html) †
- Parquet gained a native Variant logical type for semi-structured data, announced by the Parquet community in Feb 2026; it is stored as a struct of two binary fields, with optional "shredding" into typed columns. — [Parquet blog, 27 Feb 2026](https://parquet.apache.org/blog/2026/02/27/variant-type-in-apache-parquet-for-semi-structured-data/)
- Parquet gained native GEOMETRY and GEOGRAPHY types (WKB-encoded payloads; planar vs explicit edge-interpolation semantics). — [Parquet blog, 13 Feb 2026](https://parquet.apache.org/blog/2026/02/13/native-geospatial-types-in-apache-parquet/)
- Known Parquet weakness: the Thrift-encoded footer (FileMetaData) must be substantially decoded even to read one column, which scales badly for very wide tables; the Parquet docs now describe a FlatBuffers-encoded variant of FileMetaData that "can scale to very wide tables." — [Parquet docs](https://parquet.apache.org/_print/docs/); commentary in [DEV Community, "State of Apache Parquet in 2026"](https://dev.to/alexmercedcoder/the-state-of-apache-parquet-in-2026-the-quiet-format-enters-its-loudest-decade-27je) (author works at Dremio; one perspective)
- Parquet is adding ALP (Adaptive Lossless floating-Point) encoding; a Parquet project page titled "ALP: Adaptive Lossless Floating-Point Encoding in Apache Parquet" exists. — [Parquet features category](https://parquet.apache.org/categories/features/) (title only seen; details not verified)
- Parquet's weak random access is documented academically: the Lance paper (2025) shows structural encoding choices force existing formats into trade-offs between random access and scan performance on NVMe. — [Lance paper, arXiv 2504.15247](https://arxiv.org/html/2504.15247)
- Apache Iceberg (originated at Netflix; Apache top-level project since 2020) defines a table as a tree of metadata files and manifests over data files, giving snapshot isolation, schema and partition evolution, and time travel. — [Iceberg spec](https://iceberg.apache.org/spec/) †
- Iceberg v3 adds: binary deletion vectors (Roaring bitmaps of deleted rows per data file), row lineage, default values, and new types (variant, nanosecond timestamps, geometry, geography, unknown). — [Google Open Source Blog, Aug 2025](https://opensource.googleblog.com/2025/08/whats-new-in-iceberg-v3.html); [AWS News Blog](https://aws.amazon.com/de/blogs/aws/amazon-s3-tables-now-support-all-apache-iceberg-v3-data-types/)
- Iceberg v3 engine support in 2026 is uneven: AWS says new v3 types need an engine built on Spark 4.0+; Databricks requires Runtime 18.0+ and enables deletion vectors by default on new v3 tables; Google's docs state BigQuery writes are not supported for v3 tables and its Lakehouse runtime catalog does not support the new v3 types. Upgrade v2 to v3 is one-way per the spec. — [AWS S3 docs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/working-with-apache-iceberg-v3.md); [Databricks docs](https://learn.microsoft.com/en-us/azure/databricks/iceberg/iceberg-v3); [Google Cloud docs](https://docs.cloud.google.com/lakehouse/docs/use-iceberg-v3-binary-deletion-vectors?authuser=1)
- Delta Lake (Databricks; open-sourced 2019) uses an ordered JSON transaction log plus Parquet checkpoints over Parquet data files. Delta tables can expose Iceberg v3-compatible reads via the table property `delta.enableIcebergCompatV3`. — [delta.io](https://delta.io/) †; [Databricks docs](https://learn.microsoft.com/en-us/azure/databricks/iceberg/iceberg-v3)
- Databricks agreed to acquire Tabular, the company founded by Iceberg's original creators, in June 2024, signalling convergence of the two formats. — [Databricks press release](https://www.databricks.com/company/newsroom/press-releases/databricks-agrees-acquire-tabular-company-founded-original-creators) †; convergence also reported by [The Register, Apr 2025](https://www.theregister.com/2025/04/15/iceberg_delta_lake_collab/) (headline only seen)
- Adoption surveys conflict by sample: Dremio's 2024 State of the Data Lakehouse survey (500 large-enterprise IT/data professionals) reported 39% using Delta Lake and 31% using Iceberg, with 29% vs 23% planning to adopt Iceberg vs Delta in the next three years. — [Dremio 2024 report](https://www.dremio.com/wp-content/uploads/2023/11/whitepaper-2024-state-of-the-data-lakehouse_report.pdf). A later self-selected practitioner survey ("2025 State of the Apache Iceberg Ecosystem") reported 78.6% using Iceberg exclusively and 39.3% Delta overlap. — [datalakehousehub.com](https://datalakehousehub.com/blog/2026-02-state-of-the-apache-iceberg-ecosystem/) (Iceberg-community sample; fieldwork dates stated as Jan 2026 despite the "2025" label; not comparable with Dremio's)
- Apache Hudi, the third table format, was described in mid-2024 trade press as "edging toward also-ran status." — [SiliconANGLE, Jul 2024](https://siliconangle.com/2024/07/05/betamax-blues-hudi-edging-toward-also-ran-status-data-platform-race/) (headline only seen)

### Inferences
- Why columnar formats emerged: analytics queries read few columns of many rows; column-wise layout enables per-column encoding/compression and skipping via min/max statistics, which row formats (CSV, JSON, Avro) cannot do.
- Why table formats emerged: object stores (S3 etc.) lack atomic rename/listing guarantees and Hive-style "table = directory" could not provide ACID commits, row-level deletes, or safe schema/partition changes. Table formats are essentially a metadata layer and commit protocol; the data files remain Parquet.
- The stack has stratified into layers that are each separately standardized: encoding (Parquet/ORC/Lance/Vortex) -> table metadata (Iceberg/Delta/DuckLake) -> catalog API (Iceberg REST catalog, Unity, Polaris) -> in-memory/wire (Arrow, Arrow Flight, ADBC).
- Parquet's response to challengers in 2025-26 (Variant, geo, new footer, new encodings) suggests incumbency plus incremental evolution is the most likely outcome rather than replacement.

### Gaps
- No neutral 2026 market-share figure for Iceberg vs Delta vs Hudi was found; all surveys located are vendor- or community-run.
- Status of the Parquet FlatBuffers footer and ALP in released implementations (as opposed to spec/docs) was not verified.
- ORC's current adoption trajectory was not measured; the claim that it persists mainly in Hive-lineage systems is the researcher's inference, not sourced.

## 3. How programs exchange data over networks (REST, GraphQL, gRPC, message queues, EDI, webhooks) and the relation to file formats

### Takeaway
REST-over-HTTP with JSON bodies is near-universal (93% of Postman's 2025 respondents), with webhooks (50%), WebSockets (35%) and GraphQL (33%) as complements; gRPC/Protobuf dominates internal service-to-service traffic and Kafka with Avro/Protobuf/JSON Schema dominates event streaming, while decades-old EDI (X12, EDIFACT) still runs much B2B commerce. Transport styles and serialization formats are largely paired by convention: the "API contract" (OpenAPI, .proto, GraphQL SDL, registry schema) plays the role that a file-format spec plays for files.

### Cited Findings
- Postman's 2025 State of the API report (7th annual, 5,700+ developers, architects and executives): REST 93%, webhooks 50%, WebSockets 35%, GraphQL 33%. — [Postman State of the API 2025](https://www.postman.com/state-of-api/2025/)
- Earlier Postman figures for trend: 2023 — REST 86%, webhooks 36%, GraphQL 29%, SOAP 26%, WebSockets 25%, gRPC 11%; 2022 — REST 89%, webhooks 35%, SOAP 34%, GraphQL 28%, gRPC 11%. — [Postman 2023](https://www.postman.com/state-of-api/2023/api-technologies); [Postman 2022](https://web.postman.com/state-of-api/2022/api-technologies)
- Same 2025 report on contract/versioning hygiene: 55% struggle with inconsistent documentation; 60% version their APIs; only 26% use semantic versioning; only 17% use contract testing. — [Postman State of the API 2025](https://www.postman.com/state-of-api/2025/)
- AI agents as new API consumers: 24% of respondents design APIs with AI agents in mind; 10% use the Model Context Protocol (MCP) regularly and 24% plan to explore it. — [Postman State of the API 2025](https://www.postman.com/state-of-api/2025/); [BusinessWire, 8 Oct 2025](https://www.businesswire.com/news/home/20251008162423/en)
- MCP is built on JSON-RPC 2.0 messages. — [MCP specification](https://modelcontextprotocol.io/specification) †
- gRPC (open-sourced by Google in 2015, a CNCF project) uses HTTP/2 transport and Protocol Buffers as its default IDL and message format, with generated client/server stubs and streaming. — [grpc.io](https://grpc.io/about/) †
- GraphQL (developed at Facebook from 2012, published 2015) has a typed schema language and lets clients select exactly the fields they want; responses are JSON by convention. — [GraphQL spec](https://spec.graphql.org/) †
- Apache Kafka states it is used by "thousands of companies including over 80% of the Fortune 100." — [kafka.apache.org Powered By](https://kafka.apache.org/powered-by/) (self-reported by the project)
- Kafka itself treats messages as opaque bytes; structure is imposed by a schema registry. Confluent Schema Registry supports Avro, Protobuf and JSON Schema; AWS Glue Schema Registry supports the same three. — [Confluent docs](https://docs.confluent.io/platform/8.2/schema-registry/fundamentals/serdes-develop/overview.html); [AWS Big Data Blog](https://aws.amazon.com/blogs/big-data/introducing-protocol-buffers-protobuf-schema-support-in-amazon-glue-schema-registry)
- Schema registries enforce compatibility modes (backward, forward, full, and transitive variants) at schema-registration time as the main defence against breaking consumers. — [Confluent schema evolution docs](https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html) †
- EDI predates the web: ASC X12 was chartered by ANSI in 1979 (dominant in North America, incl. HIPAA healthcare transactions); UN/EDIFACT was approved in 1987 (ISO 9735; dominant in Europe/international trade). Both are delimiter-based, positional text formats whose meaning depends on external implementation guides. — [X12 About](https://x12.org/about) †; [UNECE: Introducing UN/EDIFACT](https://unece.org/trade/uncefact/introducing-unedifact) †
- CloudEvents (CNCF) standardizes an event envelope (id, source, type, time, datacontenttype) across transports; AsyncAPI is the OpenAPI analogue for message-driven APIs. — [cloudevents.io](https://cloudevents.io/) †; [asyncapi.com](https://www.asyncapi.com/) †
- A third-party summary cites other 2025 figures (92% of organizations using REST per an Enterprise Strategy Group study; plus 70% GraphQL, 44% RPC/gRPC, 38% SOAP with unclear attribution). — [Nordic APIs](https://nordicapis.com/the-top-api-architectural-styles-of-2025/) (second set poorly attributed; treat with caution, and it conflicts with Postman's 33% GraphQL)

### Inferences
- Conventional pairings: REST <-> JSON (described by OpenAPI/JSON Schema); gRPC <-> Protobuf; GraphQL <-> JSON with SDL schema; Kafka <-> Avro/Protobuf/JSON Schema via registry; SOAP <-> XML/XSD/WSDL; EDI <-> X12/EDIFACT segments; analytics services <-> Arrow (Flight/ADBC) and Parquet files on object storage.
- Relation to files: a network message is a short-lived file. The same problems recur (versioning, typing, metadata), but APIs can negotiate (content types, versions, schema IDs) while files cannot, so files need self-description and magic numbers more. Conversely, "file exchange as integration" (dropping CSV/Parquet in a bucket or SFTP) remains a mainstream integration pattern, and table formats (section 2) are effectively an API over files.
- Webhooks rising from 35-36% (2022-23) to 50% (2025) in Postman's data indicates push-style event delivery over plain HTTP+JSON is growing faster than GraphQL or gRPC in the general developer population. Caveat: survey wording/sample may differ across years.
- gRPC is under-represented in Postman-style surveys because it is mostly internal; no 2025 gRPC percentage was reported in the page fetched.

### Gaps
- No reliable figure was found for EDI's share of B2B transaction volume or value; searches returned only vendor content.
- Postman 2025 percentages for gRPC and SOAP were not present in the fetched page.
- Kafka's "80% of Fortune 100" is a project self-claim with no published methodology.

## 4. Well-documented pain points (CSV ambiguity, JSON limits, YAML pitfalls, schema drift, versioning, missing provenance/units/metadata)

### Takeaway
The worst problems come from implicit typing and missing metadata rather than syntax: CSV has no types, encoding declaration or dialect marker; JSON under-specifies numbers and duplicate keys and lacks dates/binary/comments; YAML 1.1's implicit typing (still the behaviour of many libraries in 2026) silently changes values. These have caused measurable real-world damage (about 20-30% of genomics papers with Excel gene lists contain mangled gene names; 15,841 UK COVID cases dropped in 2020).

### Cited Findings

CSV
- Dialect variation documented by LoC: semicolon separators in locales using comma as decimal mark; bare CR or LF line breaks instead of CRLF; backslash escaping in some Unix tools vs doubled quotes; single quotes as text qualifiers; inconsistent whitespace handling; optional final line break; some tools infer type from quoting (unquoted = number, quoted = text). — [Library of Congress FDD000323](https://www.loc.gov/preservation/digital/formats/fdd/fdd000323.shtml)
- CSV cannot store metadata internally, cannot explicitly define row/column headers (the header row is optional and indistinguishable in-band), has no strong typing, and commonly assumes US-ASCII though other charsets are permitted with no in-file declaration. — [Library of Congress FDD000323](https://www.loc.gov/preservation/digital/formats/fdd/fdd000323.shtml)
- Gene-name corruption: a 2016 Genome Biology study found Excel-induced gene name errors (e.g. SEPT2 -> "2-Sep", MARCH1 -> "1-Mar") in 704 of 3,597 papers with supplementary Excel gene lists (about 19.6%). — [Ziemann et al., Genome Biology 2016](https://genomebiology.biomedcentral.com/track/pdf/10.1186/s13059-016-1044-7)
- A 2021 follow-up covering 2014-2020 found about 31% of papers with Excel gene lists contained errors, i.e. the problem got worse, not better. — [Abeysooriya et al., PLOS Comput Biol 2021 (PMC8357140)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8357140); [The Conversation](https://theconversation.com/excel-autocorrect-errors-still-plague-genetic-research-raising-concerns-over-scientific-rigour-166554)
- The HUGO Gene Nomenclature Committee renamed the affected human genes in 2020 (SEPT1 -> SEPTIN1, MARCH1 -> MARCHF1): a rare case of a scientific vocabulary being changed to work around a tool's type inference. — [The Register, Aug 2020](https://www.theregister.com/2020/08/06/excel_gene_names/); [PMC8357140](https://pmc.ncbi.nlm.nih.gov/articles/PMC8357140)
- Historical-but-partially-fixed: Excel's automatic conversion can now be disabled, but it remains the default and users must know the option exists. — [The Conversation](https://theconversation.com/excel-autocorrect-errors-still-plague-genetic-research-raising-concerns-over-scientific-rigour-166554)
- In Oct 2020 Public Health England lost 15,841 COVID-19 positive test results from its reporting pipeline because CSV lab data was loaded into the legacy XLS format, which caps a sheet at 65,536 rows. — [BBC News, 5 Oct 2020](https://www.bbc.com/news/technology-54423988) †

JSON
- RFC 8259 says object member names "SHOULD be unique" (not MUST), leaving duplicate-key behaviour implementation-defined; it sets no number range or precision, noting only that IEEE 754 double precision is widely interoperable, so integers outside [-(2^53)+1, (2^53)-1] may be silently altered (the classic 64-bit ID corruption in JavaScript). — [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259) †
- I-JSON (RFC 7493, 2015) is the IETF's restricted profile addressing this: no duplicate names, numbers within IEEE 754 double range, timestamps recommended as RFC 3339 strings, binary recommended as base64url strings. — [RFC 7493](https://www.rfc-editor.org/rfc/rfc7493) †
- Nicolas Seriot's "Parsing JSON is a Minefield" (Oct 2016) ran a test suite across many parsers and found none of them behaved identically; edge cases and malicious payloads caused bugs, crashes and denial of service. — [seriot.ch](https://seriot.ch/projects/parsing_json.html); [The Register, Nov 2016](https://www.theregister.co.uk/2016/11/01/json_parsers_tested/)
- JSON has no comment syntax, no date/time type, no binary type, no NaN/Infinity, and no trailing commas; these omissions are exactly the feature list of JSON5. — [RFC 8259](https://www.rfc-editor.org/rfc/rfc8259) †; [json5.org](https://json5.org/) †

YAML
- "Norway problem": under YAML 1.1, unquoted `NO` (and yes/no/on/off/y/n variants) parses as a boolean, so a list of country codes turns Norway into `false`. YAML 1.2 (2009) removed this, but a Jan 2026 article reports popular YAML libraries still implement 1.1 behaviour. — [bram.us summary](https://bram.us/2022/01/11/yaml-the-norway-problem); [lab174.com via reader, Jan 2026](https://hn.jakechampion.name/reader/https://lab174.com/blog/202601-yaml-norway/)
- Other implicit-typing traps: version numbers such as `1.10` or `3.0` parsed as floats; YAML 1.1 sexagesimal literals (e.g. `22:22` parsed as an integer); plus anchors/aliases, tags that can instantiate arbitrary objects in unsafe loaders, and significant indentation. — [StrictYAML: why implicit typing was removed](https://sources.debian.org/src/python-strictyaml/1.7.3-1/docs/public/why/implicit-typing-removed.md); [Ruud van Asseldonk, "The yaml document from hell" (2023)](https://ruudvanasseldonk.com/2023/01/11/the-yaml-document-from-hell) †
- The origin of the name "Norway problem" is disputed between sources (Heroku engineers circa 2006 vs the Ruby community). — [grokdevops wiki](https://grokdatum.github.io/grokdevops-wiki/library/lessons/why-yaml-keeps-breaking-your-deploys) (low-authority source)

XML
- XML's entity mechanism enables XXE (external entity) and entity-expansion ("billion laughs") attacks unless parsers are configured to disable DTDs/external entities. — [OWASP: XXE Processing](https://owasp.org/www-community/vulnerabilities/XML_External_Entity_(XXE)_Processing) †

Schema drift, versioning, metadata, units, provenance
- API practice lags: only 26% of Postman 2025 respondents use semantic versioning and only 17% contract testing, while 55% report inconsistent documentation. — [Postman State of the API 2025](https://www.postman.com/state-of-api/2025/)
- Protobuf's evolution model depends on discipline the format cannot enforce (never reuse or renumber fields; reserve deleted numbers), and a message without its schema is uninterpretable. — [protobuf.dev overview](https://protobuf.dev/overview/) †
- Units are absent from every mainstream general-purpose format. The canonical failure is NASA's Mars Climate Orbiter (lost 1999) where one team's software produced impulse in pound-force seconds and another expected newton-seconds. — [NASA: Mars Climate Orbiter](https://science.nasa.gov/mission/mars-climate-orbiter/) †
- Provenance has a standard (W3C PROV, Recommendation 2013) but it is a separate RDF/XML/JSON vocabulary, not a feature of data formats themselves; the FAIR principles (2016) made "rich metadata" and provenance explicit requirements for research data. — [W3C PROV overview](https://www.w3.org/TR/prov-overview/) †; [Wilkinson et al., Scientific Data 2016](https://www.nature.com/articles/sdata201618) †
- Iceberg v3's "row lineage" is one of the few cases of lineage tracking being built into a mainstream data format layer. — [AWS News Blog](https://aws.amazon.com/de/blogs/aws/amazon-s3-tables-now-support-all-apache-iceberg-v3-data-types/)

### Inferences
- A common root cause: formats that omit types push type inference onto every reader, and readers disagree (Excel vs pandas vs a database loader). The damage is silent because the file remains syntactically valid.
- Fixes exist but adoption is the bottleneck: YAML 1.2 fixed Norway in 2009 yet libraries still ship 1.1 semantics in 2026; I-JSON exists but is rarely cited; Excel's opt-out exists but is off by default. "Fixed in the spec" is not "fixed in practice."
- Metadata that travels separately (codebooks, README, sidecar JSON, schema registry) gets lost; metadata embedded in the file (Parquet key/value metadata, Arrow field metadata, Avro schema) survives but has no shared vocabulary for units or provenance. No mainstream format combines embedded schema + units + provenance + human readability.
- Schema drift in pipelines is now typically handled outside the format (registries with compatibility modes, table-format schema evolution, data contracts) rather than inside it.

### Gaps
- No quantified industry-wide cost of CSV/JSON/YAML misparsing was found beyond the genomics and PHE cases.
- No authoritative source was retrieved for the frequently cited Excel/UTF-8 BOM problem (Excel historically mis-decoding UTF-8 CSV without a BOM); omitted from findings for that reason.
- The YAML 1.1-vs-1.2 status of specific libraries (PyYAML, libyaml, Go yaml.v3, etc.) in 2026 was not verified library by library.

## 5. Recurring container patterns (ZIP-based, chunk-based, SQLite as application file format, magic numbers)

### Takeaway
Four container patterns recur: a ZIP archive of XML/JSON parts plus a manifest (OOXML, ODF, EPUB, JAR, APK), a sequence of typed length-prefixed chunks (IFF/RIFF, PNG), a footer-indexed columnar layout (Parquet, ORC, Arrow file), and an embedded database as the file (SQLite). Nearly all identify themselves with leading (and often trailing) magic bytes.

### Cited Findings
- SQLite's "Application File Format" essay classifies formats into: fully custom (DOC, DXF, PDF, XLS, PPT — "opaque blobs" to standard tools), pile-of-files (Git; breaks the single-document metaphor), and wrapped pile-of-files (EPUB, ODT, ODP — ZIP of a hierarchy; needs an unzip step, and changing any part usually means rewriting the whole file); it proposes an SQLite database as a fourth option. — [sqlite.org/appfileformat.html](https://www.sqlite.org/appfileformat.html)
- Claimed SQLite advantages: atomic transactions surviving crash/power loss; incremental updates writing only changed pages; concurrent readers; SQL access by third-party tools; cross-platform files (32/64-bit, either byte order); backward compatibility since 2004; a 4-byte Application ID in the header so `file(1)` can identify the document type; BLOBs under about 100 KB read/written faster than via the filesystem; SQLite Archive (SQLAR) within about ±1% of equivalent ZIP size. Source is the SQLite project itself (promotional). — [sqlite.org/appfileformat.html](https://www.sqlite.org/appfileformat.html)
- SQLite states the US Library of Congress recommends it for long-term preservation and that "tens of billions" of SQLite database files are in use. — [sqlite.org/appfileformat.html](https://www.sqlite.org/appfileformat.html)
- ZIP-based containers: Office Open XML (ECMA-376, 2006; ISO/IEC 29500, 2008) packages XML parts and relationships under the Open Packaging Conventions; EPUB 3.3 (W3C Recommendation, May 2023) uses the OCF ZIP container, which requires an uncompressed `mimetype` file as the first entry so the type can be sniffed at a fixed offset. — [ECMA-376](https://ecma-international.org/publications-and-standards/standards/ecma-376/) †; [EPUB 3.3](https://www.w3.org/TR/epub-33/) †
- Chunk-based containers: PNG begins with an 8-byte signature (89 50 4E 47 0D 0A 1A 0A) designed to detect transfer corruption, followed by chunks of length + 4-letter type + data + CRC-32; the case of the type letters encodes whether a chunk is critical or ancillary, so old decoders can safely skip unknown chunks. PNG Third Edition became a W3C Recommendation in June 2025 (adding HDR and APNG). — [PNG Specification (Third Edition)](https://www.w3.org/TR/png-3/) †
- RIFF (Microsoft/IBM, 1991; derived from Electronic Arts' IFF, 1985) uses FourCC-tagged, length-prefixed chunks and underlies WAV, AVI and WebP. — [Library of Congress FDD000025 (RIFF)](https://www.loc.gov/preservation/digital/formats/fdd/fdd000025.shtml) †
- Footer-indexed layout: a Parquet file starts and ends with the 4-byte magic `PAR1`, with file metadata written at the end so that writers can stream data in one pass and readers seek to the footer first. — [Parquet file format docs](https://parquet.apache.org/docs/file-format/) †
- An SQLite database begins with the 16-byte header string "SQLite format 3\000". — [SQLite file format](https://www.sqlite.org/fileformat.html) †
- DuckDB's single-file database format has been backward compatible since v0.10 (Feb 2024), with stability a headline of DuckDB 1.0 (June 2024); before that every release broke the format (historical issue, now fixed). — [DuckDB 1.0 announcement](https://duckdb.org/2024/06/03/announcing-duckdb-100.html) †
- DuckLake (v0.1 May 2025; v1.0 on 13 Apr 2026, shipping with DuckDB v1.5.2) applies the "database as container" idea to lakehouses: table metadata lives in an SQL catalog database (DuckDB, SQLite or PostgreSQL) while data stays in Parquet files. — [DuckLake 1.0 announcement](https://ducklake.select/2026/04/13/ducklake-10/); [DuckLake 0.1 manifesto](https://ducklake.select/2025/05/27/ducklake-01/)

### Inferences
- Design lessons that recur across successful containers: (1) magic number first, ideally one that also detects text-mode corruption; (2) forward-compatibility rule for unknown parts (PNG ancillary chunks, Protobuf unknown fields, ZIP extra entries); (3) an index/manifest so readers need not scan everything (ZIP central directory, Parquet footer, OPC relationships); (4) checksums per unit; (5) embed a format version.
- Trade-offs: ZIP containers are easy to inspect and build but poor at in-place update; chunk formats stream well but need an index for random access; footer formats suit write-once analytics but cannot be appended cheaply; SQLite gives transactions and partial update but is opaque without the library and diff-unfriendly in version control.
- A new general-purpose format would most plausibly reuse one of these patterns rather than invent a fifth; the gap is less in container mechanics than in shared semantics (types, units, provenance) inside the container.

### Gaps
- No quantitative data found on how many application formats use each pattern.
- LoC's own format description page for SQLite was not fetched; the LoC recommendation is reported via sqlite.org.

## 6. Recent formats and proposals (2020-2026) that try to fix these problems, and their adoption

### Takeaway
Two waves: (a) "post-Parquet" columnar formats driven by ML/AI workloads and fast NVMe/object storage (Lance, Vortex, Nimble, F3, plus research encodings), of which Lance and Vortex have real but niche adoption and stable specs as of 2025-26; and (b) incremental fixes to text formats and tabular metadata (JSON5, KDL 2.0, TOML, Data Package v2, CSVW), which are adopted in pockets but have not displaced JSON, YAML or bare CSV. The incumbents are absorbing the best ideas (Parquet Variant/geo/footer, Iceberg v3).

### Cited Findings

New columnar/data formats
- Lance (LanceDB): columnar format targeting fast random access for ML/multimodal data plus scans; described in a 2025 paper on "adaptive structural encodings." File format 2.1 was declared stable in Oct 2025 (cascading encoding/compression without hurting random access); 2.2 followed around March 2026 (Blob V2 redesign, nested field evolution, native Map type). — [Lance paper](https://arxiv.org/html/2504.15247); [LanceDB: Lance file 2.1 stable](https://www.lancedb.com/blog/lance-file-2-1-stable); [LanceDB: Lance 2.2](https://lancedb.com/blog/lance-file-format-2-2-taming-complex-data)
- Lance adoption signals in 2026: community meeting notes (12 Mar 2026) report a Lance 3.0 SDK release and LanceDB becoming a core DuckDB extension; these are second-hand meeting recaps, not release notes. — [lance.org dev list recap](https://groups.google.com/a/lance.org/g/dev/c/XNWcI06bZrA)
- Vortex (originated at SpiralDB): extensible columnar format for object storage; donated to LF AI & Data Foundation on 6 Aug 2025, with Wes McKinney and Andy Pavlo on its technical steering committee; the file format is declared stable with backward compatibility from release 0.36.0. — [Linux Foundation press release](https://www.linuxfoundation.org/press/lf-ai-data-foundation-hosts-vortex-project-to-power-high-performance-data-access-for-ai-and-analytics); [Vortex repo metadata](https://awesome.ecosyste.ms/api/v1/projects/github.com%2Fvortex-data%2Fvortex)
- Nimble (Meta, formerly "Alpha"; open-sourced 2024): intended as a replacement for Parquet/ORC for very wide ML feature tables; its codebase is "closely coupled with Velox" with decoupling planned; no evidence of production adoption outside Meta was found. — [Nimble GitHub](https://github.com/facebookexternal/nimble); [PrestoDB talk](https://prestodb.io/videos/nimble-a-new-file-format-for-large-datasets/)
- F3 ("Future-proof File Format", research from the CMU/Tsinghua lineage of the VLDB 2023 evaluation; published 2025): embeds WebAssembly decoders in each file (kilobytes of overhead) so that files remain readable on any platform even when a native decoder for a new encoding is unavailable. — [ACM DOI 10.1145/3749163](https://api.crossref.org/works/10.1145%2F3749163); cited in [Lance paper](https://arxiv.org/html/2504.15247)
- The Lance paper explicitly groups "Nimble, Vortex, and Lance" as new formats emerging to address Parquet/ORC weaknesses; a practitioner overview adds BtrBlocks and FastLanes as research encodings feeding these. — [Lance paper](https://arxiv.org/html/2504.15247); [DEV Community overview](https://dev.to/alexmercedcoder/the-file-format-renaissance-parquet-lance-vortex-nimble-btrblocks-and-the-new-physics-of-32oj) (Dremio-affiliated author)
- DuckLake reached 1.0 on 13 Apr 2026 with a stable spec and backward-compatibility guarantee; MotherDuck offers it in preview; DuckDB's own benchmark claims 926x faster queries and 105x faster ingestion than Iceberg on a small-changes workload. — [DuckLake 1.0](https://ducklake.select/2026/04/13/ducklake-10/); [MotherDuck](https://motherduck.com/blog/announcing-ducklake-1-0-on-motherduck); [The Register, 16 Apr 2026](https://www.theregister.com/2026/04/16/duckdb_uses_rdbms_lakehouse/) (vendor-run benchmark; treat with caution)
- Incumbent response: Parquet Variant and geospatial types (Feb 2026 announcements), FlatBuffers footer, ALP; Iceberg v3 (deletion vectors, variant, row lineage). — [Parquet Variant blog](https://parquet.apache.org/blog/2026/02/27/variant-type-in-apache-parquet-for-semi-structured-data/); [Google Open Source Blog](https://opensource.googleblog.com/2025/08/whats-new-in-iceberg-v3.html)

Text/config formats
- JSON5 (spec 1.0.0, 2018) adds comments, trailing commas, unquoted keys, single-quoted strings, hex numbers, Infinity/NaN; it is a config-file convenience and not an IETF/ECMA standard. — [json5.org](https://json5.org/) †
- KDL ("cuddle"), a node-based document/config language, published its 2.0.0 spec (a major revision fixing "a lot of tiny sharp corners"); implementations in Rust (supports v1 and v2), Dart, Ruby, OCaml and others have adopted it. — [KDL 2.0.0 announcement (mirror)](https://github.kxpsado.workers.dev/kdl-org/kdl/discussions/447) (third-party mirror of the GitHub discussion); [kdl-rs](https://github.com/kdl-org/kdl-rs)
- StrictYAML and YAML-1.2-only loaders exist specifically to remove implicit typing. — [StrictYAML docs](https://sources.debian.org/src/python-strictyaml/1.7.3-1/docs/public/why/implicit-typing-removed.md)

Tabular metadata / packaging
- CSV on the Web (CSVW): W3C Recommendations (Dec 2015) defining a JSON-LD metadata sidecar for CSV describing columns, datatypes, dialect, and links. — [W3C Model for Tabular Data and Metadata on the Web](https://www.w3.org/TR/2015/REC-tabular-data-model-20151217/) †
- Frictionless Data Package v2.0 was released 26 Jun 2024 by Open Knowledge Foundation (a `datapackage.json` descriptor with Table Schema, CSV dialect, licences, sources); intended to carry no breaking changes from v1. — [OKFN blog](https://blog.okfn.org/2024/06/26/data-package-version-2-0-release/); [Frictionless blog](https://frictionlessdata.io/blog/2024/06/26/datapackage-v2-release/)
- Data Package adoption: users cited include GBIF, Our World in Data, Dryad, the European Commission and GitHub; but at a Jan 2026 community call it was noted that the core Python tooling still only supported v1, described as a blocker for adoption. The rOpenSci `frictionless` R package 2.0 reads v1 and v2. — [Dublin Core MSI profile](https://msi.dublincore.org/standards/frictionless-data); [Frictionless community call, Jan 2026](https://frictionlessdata.io/blog/2026/01/23/monthly-community-call/); [rOpenSci frictionless news](https://docs.ropensci.org/frictionless/news/index.html)
- Croissant (MLCommons, 2024) is a JSON-LD metadata format for ML datasets layered over existing files, adopted by dataset hubs. — [MLCommons Croissant](https://mlcommons.org/working-groups/data/croissant/) †
- CloudEvents (envelope) and I-JSON (profile) are further examples of fixing interchange problems by profile/sidecar rather than new syntax. — [cloudevents.io](https://cloudevents.io/) †; [RFC 7493](https://www.rfc-editor.org/rfc/rfc7493) †

### Inferences
- Adoption pattern: challengers succeed where they (1) target a workload the incumbent serves badly (Lance for random access/blobs/vectors; Vortex for extensible encodings on object storage), (2) interoperate with Arrow and DuckDB/DataFusion/Spark on day one, and (3) get neutral governance (Vortex at LF AI & Data). Nimble, without (2) and (3), stays internal to Meta.
- Sidecar-metadata approaches (CSVW since 2015, Data Package since about 2007/2017) have stayed niche for over a decade, mostly in open-data and research communities. The likely reason is that the sidecar is optional and separable, so mainstream tools (Excel, pandas `read_csv`) ignore it. This is strong evidence that metadata must be in-band, or tool-enforced, to be adopted.
- Text-format "fixes" (JSON5, KDL, TOML) succeed only in configuration, where one tool owns both reader and writer; none has gained traction for interchange between independent parties, where the JSON/CSV network effect dominates.
- F3's embedded-decoder idea addresses the core ecosystem problem named in recent papers: new encodings cannot be adopted in Parquet because old readers would fail, so formats ossify. Extensibility-without-breaking-readers is the main architectural theme of 2023-2026 format research.
- Net state in late 2026: no new general-purpose format has displaced JSON, CSV or Parquet; change is happening by extension of incumbents and by layering (table formats, catalogs, metadata profiles).

### Gaps
- No usage numbers (downloads, production deployments, data volume) were found for Lance, Vortex, Nimble or DuckLake; adoption statements are qualitative or vendor-sourced.
- The Linux Foundation's 2026 newsletters found in search did not mention Vortex; its 2026 trajectory is unverified.
- The canonical KDL 2.0.0 release date was not confirmed from github.com directly (only a mirror was returned); the researcher's recollection is Dec 2024.
- CSVW adoption could not be quantified, and no source directly compares CSVW with Data Package uptake.
- JSON5 adoption figures (e.g. npm download counts) were not retrieved.
- F3's venue is believed to be SIGMOD 2025 (PACMMOD); only the Crossref DOI record was surfaced, not the paper text.
