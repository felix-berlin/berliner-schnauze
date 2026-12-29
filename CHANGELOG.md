# Changelog

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [7.12.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.11.0...v7.12.0) (2026-12-29)

### Bug Fixes

* **images:** refuse cut-off and parallel uploads over the MCP ([210187c](https://github.com/felix-berlin/berliner-schnauze/commit/210187cf64b1482b26c4958bccdf3b8dff7ca831))

### Features

* **images:** upload media and edit their texts over the MCP ([1dc2f46](https://github.com/felix-berlin/berliner-schnauze/commit/1dc2f46ef6122ad2a112fcedddef128ada117e09))

# [7.11.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.10.0...v7.11.0) (2026-12-29)

### Bug Fixes

* **search:** count a search once it is finished, not while typing ([88fd6b6](https://github.com/felix-berlin/berliner-schnauze/commit/88fd6b60db0df9206177047b2704e062eff51cfe))
* **search:** count cleared and clicked searches right and tidy up after review ([881f0d7](https://github.com/felix-berlin/berliner-schnauze/commit/881f0d77b8777b8020183f51b044057a8922980c))
* **search:** keep sound-alikes below real hits and tidy up after review ([be2ebe5](https://github.com/felix-berlin/berliner-schnauze/commit/be2ebe5889b6a639513cf2de53ab2370e2962f2b))
* **search:** shorten the start page placeholder on phones ([b2055b2](https://github.com/felix-berlin/berliner-schnauze/commit/b2055b2288182ea8044aa0ef12bd02e3648ba5a7))
* **word:** do not ask for a reload when only the loading placeholder fails ([3ada985](https://github.com/felix-berlin/berliner-schnauze/commit/3ada985776303c6ed720fa88a59d5acdd083e677))

### Features

* **search:** answer alike everywhere and lead sentences to their words ([ff77600](https://github.com/felix-berlin/berliner-schnauze/commit/ff77600aab207ce20af8b50199fc43384b5fcb3c))
* **search:** look up the words of a sentence one by one ([a53c150](https://github.com/felix-berlin/berliner-schnauze/commit/a53c150596df9b1b30d708e4207cc4c5ca6b51e2))
* **search:** say in the search fields that sentences work ([0f38a3a](https://github.com/felix-berlin/berliner-schnauze/commit/0f38a3aae668f6cbaac294a79287242bbb699009))

### Performance Improvements

* **search:** replace orama with minisearch ([c8c1f1c](https://github.com/felix-berlin/berliner-schnauze/commit/c8c1f1c308b3441b313fa771bae1b483db2d0c13))
* trace on the server only and drop noisy sentry spans ([2f6ee52](https://github.com/felix-berlin/berliner-schnauze/commit/2f6ee52fbd47adbe7260d71fdb01f35b9dce4ea8))

# [7.10.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.9.3...v7.10.0) (2026-12-28)

### Bug Fixes

* **images:** report a missing renderer and keep short words with their meaning ([0893060](https://github.com/felix-berlin/berliner-schnauze/commit/089306025069cbc758a2c9ad0657cd7cdce4c49c))

### Features

* **images:** redraw the share images with takumi ([57d9f0d](https://github.com/felix-berlin/berliner-schnauze/commit/57d9f0d1cdb065e2e6830f236d1b6d774df6f1d4))

## [7.9.3](https://github.com/felix-berlin/berliner-schnauze/compare/v7.9.2...v7.9.3) (2026-12-28)

### Bug Fixes

* **anki:** add the product image to the merchant markup ([74ce355](https://github.com/felix-berlin/berliner-schnauze/commit/74ce355633f4d7ba60c252c15cad6c03c6e498bd))
* drop links to unpublished posts and the repeated title in magazine posts ([50f9f13](https://github.com/felix-berlin/berliner-schnauze/commit/50f9f13d738e69137e9f0008f5ee445ec757f80a))
* give every page without its own share image the default one ([3cab1e2](https://github.com/felix-berlin/berliner-schnauze/commit/3cab1e2b6b40b3b5fb6e108ae4a915576127e406))
* keep the noindex legal pages out of the sitemap ([f4a1004](https://github.com/felix-berlin/berliner-schnauze/commit/f4a10041f0630804a42509ee5f5695d5718aeded))

## [7.9.2](https://github.com/felix-berlin/berliner-schnauze/compare/v7.9.1...v7.9.2) (2026-12-28)

### Bug Fixes

* **search:** serve the index uncompressed when brotli fails ([a45bae0](https://github.com/felix-berlin/berliner-schnauze/commit/a45bae01c23f10b871143205d6af89957363b7b7))

### Performance Improvements

* **search:** compress the search index once per data state ([62a1daf](https://github.com/felix-berlin/berliner-schnauze/commit/62a1daf8e3b9c366c9f8867e0345b65331db19b7))
* **search:** count the filter facets in one pass ([84ba524](https://github.com/felix-berlin/berliner-schnauze/commit/84ba5244ce98506e7b46f50d2c4da33a7dd04413))
* **word:** filter similar words by shared letters first ([a935517](https://github.com/felix-berlin/berliner-schnauze/commit/a9355170aade7aab38dfec1b18c42b38cb0ca641))
* **word:** skip the count query for the featured story ([b94f873](https://github.com/felix-berlin/berliner-schnauze/commit/b94f8730006f4a2a6e224588c426d1d1bfd7636e))

## [7.9.1](https://github.com/felix-berlin/berliner-schnauze/compare/v7.9.0...v7.9.1) (2026-12-26)

### Bug Fixes

* correct mobile browse label, copy icon and Kalle's position ([dbf7c5d](https://github.com/felix-berlin/berliner-schnauze/commit/dbf7c5db5b4a06915890ab24f44c0ba197bfd390))
* **word:** restore the scroll fade of the decorative initial ([1e99c9b](https://github.com/felix-berlin/berliner-schnauze/commit/1e99c9b1015ac942635537ec0b4412ff52d1bb6c))

# [7.9.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.8.4...v7.9.0) (2026-12-24)

### Bug Fixes

* **bon:** keep a newer status message when the copy timer ends ([d7ff3ed](https://github.com/felix-berlin/berliner-schnauze/commit/d7ff3ed8d9eb7fba5fda252e843470db47b1586f))
* **cms:** keep the errors of an MCP update by where ([d795edb](https://github.com/felix-berlin/berliner-schnauze/commit/d795edb5f9145c0718b330d960bf3a2f37e4bee0))
* **dev:** drop the e2e database with the worktree and lint SCSS edits in website ([c220c09](https://github.com/felix-berlin/berliner-schnauze/commit/c220c0955fe3467faad79aea7255f8c7522bfbe5))
* give the settings pages their meta description ([2b369a9](https://github.com/felix-berlin/berliner-schnauze/commit/2b369a9f4ae4b7493bdbeeee74c3790cd979a41b))
* **pwa:** PWA_DEBUG=false no longer switches the dev service worker on ([2d1cc2a](https://github.com/felix-berlin/berliner-schnauze/commit/2d1cc2acc7a0981a7cc081a4bb2ccb9728413fff))
* **word:** count a played example for its word ([c2a28e7](https://github.com/felix-berlin/berliner-schnauze/commit/c2a28e787addb0e03486d5f97b4912f68b4d12ba))
* **word:** keep the morse loop running while the duration is unknown ([5a0e7e9](https://github.com/felix-berlin/berliner-schnauze/commit/5a0e7e9774dfc43f3a0cb4989165a53143f2155f))
* **word:** load the styles of the visitor's own open suggestions ([b41f8e8](https://github.com/felix-berlin/berliner-schnauze/commit/b41f8e80143d18297db9118bd915ef983842ec2c))

### Features

* **cms:** add MCP tools to edit passages and read global drafts ([8b40cb3](https://github.com/felix-berlin/berliner-schnauze/commit/8b40cb32b56f73bb70e955a13f36bfb991656ebd))

### Performance Improvements

* **cms:** drop long fields from MCP lists read without select ([6aae22b](https://github.com/felix-berlin/berliner-schnauze/commit/6aae22bb5d315a1b352769822e090736da38c57e))

## [7.8.4](https://github.com/felix-berlin/berliner-schnauze/compare/v7.8.3...v7.8.4) (2026-12-24)

### Bug Fixes

* import zod's catch by name so the linter accepts it ([c92815d](https://github.com/felix-berlin/berliner-schnauze/commit/c92815d53818d705a4d8d2240bc72678d9628185))
* pass URL.canParse as a function so the shared lint passes ([4cd09da](https://github.com/felix-berlin/berliner-schnauze/commit/4cd09da01756e787171c2d054cc63e90e4580b16))
* pass URL.canParse as a function so the shared lint passes ([9adb3bf](https://github.com/felix-berlin/berliner-schnauze/commit/9adb3bf6a486ac4a29ce578c847466a1311d52b6))
* **search:** let the newest model probe win on /wort too ([a2a580b](https://github.com/felix-berlin/berliner-schnauze/commit/a2a580bdbd88ebb839986a7ae82b39abda7502f2))
* **word:** refuse ids that do not fit the database column ([33baa2b](https://github.com/felix-berlin/berliner-schnauze/commit/33baa2bfc7633dba6def29897fc31a0337db56b6))

### Performance Improvements

* **bon:** forget the cached rankings instead of registering new caches ([5e1e207](https://github.com/felix-berlin/berliner-schnauze/commit/5e1e2071a73b8a4f750bff9617c4c7411304bc7b))
* **cms:** answer large MCP writes with a receipt ([b363152](https://github.com/felix-berlin/berliner-schnauze/commit/b36315262d0a459a1eb9b0b4acb34ff886bdbc87))
* **cms:** filter trending words in SQL and share the raw query helper ([fc987d6](https://github.com/felix-berlin/berliner-schnauze/commit/fc987d69816aa8abd5a1296d531848d4eb0b5cee))
* **word:** count votes from one read instead of up to 15 queries ([fb5b0ec](https://github.com/felix-berlin/berliner-schnauze/commit/fb5b0ec8b2e4e1bb3bbb65bbcf7bd16d7cdde1c5))
* **word:** load only the weekly rank, not the unused daily bars ([2373b26](https://github.com/felix-berlin/berliner-schnauze/commit/2373b26cced0d3f80f0a7c039d51540586f1ccbf))
* **word:** share one weekly ranking between word page and search ([e38ee1d](https://github.com/felix-berlin/berliner-schnauze/commit/e38ee1d7751fec93973fedf1988d9e5ee1ebcfbf))

## [7.8.3](https://github.com/felix-berlin/berliner-schnauze/compare/v7.8.2...v7.8.3) (2026-12-24)

### Bug Fixes

* address the review of the form and offline data fixes ([2cb8419](https://github.com/felix-berlin/berliner-schnauze/commit/2cb8419133aa90391230b2bd2d31a16fc29d8543))
* **pwa:** do not call an outdated word of the day missing ([2d581b0](https://github.com/felix-berlin/berliner-schnauze/commit/2d581b0b76e4fb79fab24d0a89d73f99ea4cf9c5))
* **word:** keep emptied fields neutral after sending a suggestion ([d6cff5b](https://github.com/felix-berlin/berliner-schnauze/commit/d6cff5ba7105060da1b562afa058a4ce9355ca47))

## [7.8.2](https://github.com/felix-berlin/berliner-schnauze/compare/v7.8.1...v7.8.2) (2026-12-23)

### Bug Fixes

* release the start page after a client-side navigation ([6959698](https://github.com/felix-berlin/berliner-schnauze/commit/69596984a420bd690a40ef26505843b060fbac70))
* **search:** rate limit the server-side search ([8797098](https://github.com/felix-berlin/berliner-schnauze/commit/8797098bbb8f65a3b8c170b97a6838174e2799b6))

### Performance Improvements

* **search:** build the full-text index once per word list and in short slices ([7c6c12c](https://github.com/felix-berlin/berliner-schnauze/commit/7c6c12c602ded49c9f85463b7f326d4b5e864fea))
* **search:** list and filter before the full-text index is ready ([a497992](https://github.com/felix-berlin/berliner-schnauze/commit/a49799223f0c6c221dc3e4f0699ffff4703c6bca))
* **search:** prepare the ranking while the index loads, not on the first key ([d91a0f7](https://github.com/felix-berlin/berliner-schnauze/commit/d91a0f723bab2fd14477e45a3f5d7e231ec693ca))
* **word:** reserve the suggest form height and load Turnstile on first input ([0537340](https://github.com/felix-berlin/berliner-schnauze/commit/0537340a3b60530a5c85661ae60bce6febe8f745))

## [7.8.1](https://github.com/felix-berlin/berliner-schnauze/compare/v7.8.0...v7.8.1) (2026-12-22)

### Bug Fixes

* **dev:** follow the system scheme in Turnstile and selects ([26bf757](https://github.com/felix-berlin/berliner-schnauze/commit/26bf757c3d2e7a0b496435dc2ce3990b115484de))

# [7.8.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.7.0...v7.8.0) (2026-12-22)

### Bug Fixes

* **header:** add the header nav and scroll modules left out of the commit ([93c4a6a](https://github.com/felix-berlin/berliner-schnauze/commit/93c4a6a15324352e161dfffc27998cf663ddb396))
* **header:** address review findings of kopf v1 ([b96be57](https://github.com/felix-berlin/berliner-schnauze/commit/b96be571a90f5b2e0e0c5f3f79bc337a607f8884))
* **header:** keep the suggest button off the alphabet rule ([03eab7d](https://github.com/felix-berlin/berliner-schnauze/commit/03eab7d914568ad5ca39ea14dfbde61006bf4612))

### Features

* **header:** rebuild header and main menu (kopf v1) ([24d01f4](https://github.com/felix-berlin/berliner-schnauze/commit/24d01f4e210e88ea61754089875047ff635b208d))

# [7.7.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.6.0...v7.7.0) (2026-12-22)

### Bug Fixes

* **bon:** answer a repeated finish with the stored result ([729e348](https://github.com/felix-berlin/berliner-schnauze/commit/729e34812df1fdacb9330fb8de082c996f765eb2))
* **bon:** close the gaps the review of the rebuild found ([cc03cac](https://github.com/felix-berlin/berliner-schnauze/commit/cc03cacab19f466fa29eb238d4524a179fc352ce))
* **bon:** match the handoff design ([2beed7f](https://github.com/felix-berlin/berliner-schnauze/commit/2beed7f9b09d464d5571ed1a8261b7b69c026457))
* **bon:** show the breadcrumbs on a shared result ([262d716](https://github.com/felix-berlin/berliner-schnauze/commit/262d716f4a6c4e66e8c969c4d0cbf36b0c0c4242))
* **word:** drop the pending draft save when the form goes away ([3d47b29](https://github.com/felix-berlin/berliner-schnauze/commit/3d47b291daeadb725ca21450b4e263ef0cb2b2c6))

### Features

* **bon:** rebuild game, result, leaderboard and shared result ([17c0246](https://github.com/felix-berlin/berliner-schnauze/commit/17c02466ba42731378fade2067a63e4005b27de5))

# [7.6.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.5.0...v7.6.0) (2026-12-22)

### Bug Fixes

* **pwa:** address the review findings on settings and offline data ([ca02b8c](https://github.com/felix-berlin/berliner-schnauze/commit/ca02b8cb5b89e2d81e3741eab8e8113af54caab7))

### Features

* **pwa:** rebuild settings and offline data pages ([bbfaff6](https://github.com/felix-berlin/berliner-schnauze/commit/bbfaff63cfa63431a836d26af00bc211960ecf65))

# [7.5.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.4.0...v7.5.0) (2026-12-22)

### Features

* **word:** let updateWordsBulk change slugs in drafts ([540cf68](https://github.com/felix-berlin/berliner-schnauze/commit/540cf68d6fbb771fd610c95a8c847fe5d12b460f))

# [7.4.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.3.0...v7.4.0) (2026-12-22)

### Bug Fixes

* **anki:** address the review findings on /anki and /anki/danke ([71c99bd](https://github.com/felix-berlin/berliner-schnauze/commit/71c99bdcd9a733d459c9e0d8faf680bffc7afb20))
* **anki:** center the dictionary button on the thank-you page ([68ae9e8](https://github.com/felix-berlin/berliner-schnauze/commit/68ae9e8cee4063b05efb139c80bfd21c963c866b))

### Features

* **anki:** rebuild /anki with practice card, deck comparison and CMS texts ([1110343](https://github.com/felix-berlin/berliner-schnauze/commit/1110343ad1484d7c65fc3246e7cad36f96c87923))
* **anki:** rebuild /anki/danke around the Polar mail ([45c75f3](https://github.com/felix-berlin/berliner-schnauze/commit/45c75f340374ea2d23662a26edb8a7b701dba58f))

# [7.3.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.2.1...v7.3.0) (2026-12-22)

### Bug Fixes

* keep contributor credits and report skipped rows in the bulk tools ([3275ca6](https://github.com/felix-berlin/berliner-schnauze/commit/3275ca6e0c3ad1915a31fdd8bb3ac42a39d9f8ac))

### Features

* add bulk tools for redirects, words and merges to the Payload MCP ([fd78b17](https://github.com/felix-berlin/berliner-schnauze/commit/fd78b17b937e73368ae9daf317911808e4c6b8ca))

## [7.2.1](https://github.com/felix-berlin/berliner-schnauze/compare/v7.2.0...v7.2.1) (2026-12-22)

### Bug Fixes

* style the imprint headings and "Auch wichtig" like the design ([3a7b17e](https://github.com/felix-berlin/berliner-schnauze/commit/3a7b17e6f403f087b43f317526ee7dd339aa9083))

# [7.2.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.1.0...v7.2.0) (2026-12-22)

### Bug Fixes

* switch tracking on again in Safari ([2e38689](https://github.com/felix-berlin/berliner-schnauze/commit/2e38689d1df7c6559fed7630a3ef5d72997b3d65))

### Features

* redesign the legal pages, the 404 and the outage page ([ace328c](https://github.com/felix-berlin/berliner-schnauze/commit/ace328cf696e303eb6bd01df77d2c0d32a02aaa6))

# [7.1.0](https://github.com/felix-berlin/berliner-schnauze/compare/v7.0.0...v7.1.0) (2026-12-22)

### Features

* rebuild the support page as /unterstuetzen ([ab03aad](https://github.com/felix-berlin/berliner-schnauze/commit/ab03aad332ef9592c43f7b9676af1051f9babdaf))

# [7.0.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.20.1...v7.0.0) (2026-12-21)

* refactor(dev)!: drop the technical changelog from sitemap, e2e and legacy list ([ff24a58](https://github.com/felix-berlin/berliner-schnauze/commit/ff24a584a7f621e2abd4b6f32bd7aeae3b8bb962))

### Bug Fixes

* **word:** centre the label of the "Zur Wortseite" button ([3abfc32](https://github.com/felix-berlin/berliner-schnauze/commit/3abfc32c8a8c5269c7330b22d47f8d023fb6ab15))

### Features

* **dev:** show the commits of a version on its changelog page ([04af884](https://github.com/felix-berlin/berliner-schnauze/commit/04af884b1d30560f7003ef673ca32c29e9ecfa4f))

### BREAKING CHANGES

* /technischer-changelog is removed; retarget the footer link
  in the CMS navigation (or add a CMS redirect to /changelog).

## [6.20.1](https://github.com/felix-berlin/berliner-schnauze/compare/v6.20.0...v6.20.1) (2026-12-21)

### Bug Fixes

* **dev:** restore changelog deep links and address review findings ([ec6dd28](https://github.com/felix-berlin/berliner-schnauze/commit/ec6dd289a8221e445bfa055a5aeb3a5b7820da59))

# [6.20.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.19.4...v6.20.0) (2026-12-21)

### Bug Fixes

* **word:** bind the typed text of the extra meaning and example rows ([a7a2847](https://github.com/felix-berlin/berliner-schnauze/commit/a7a284739feee8e4c06e704f1cb6ff8b6a6e0849))
* **word:** keep form fields border-box inside details ([339b5dd](https://github.com/felix-berlin/berliner-schnauze/commit/339b5dd968f3f0bb172498fbb2629226cd091058))
* **word:** set the suggestion form headings in Fira 800 as in the handoff ([34516c6](https://github.com/felix-berlin/berliner-schnauze/commit/34516c624519b4d9b68aea5b8beab032235a697e))
* **word:** stop the suggestion page overflowing at 808px ([adec1f6](https://github.com/felix-berlin/berliner-schnauze/commit/adec1f65021c1aacb2d8ae128f0e9597dcbd556d))
* **word:** style the suggestion form sections as in the handoff ([98bf6e2](https://github.com/felix-berlin/berliner-schnauze/commit/98bf6e2c954178b87542d95ca98b3b0c849d5cd7))

### Features

* **word:** link the suggestion page from header, menu and footer ([4a31432](https://github.com/felix-berlin/berliner-schnauze/commit/4a3143258b360af14ff185532549245d72840c17))
* **word:** redesign the word suggestion form as modal and page ([0234e93](https://github.com/felix-berlin/berliner-schnauze/commit/0234e93811b7a682bfed25d536a656a767201fd1))

## [6.19.4](https://github.com/felix-berlin/berliner-schnauze/compare/v6.19.3...v6.19.4) (2026-12-21)

### Bug Fixes

* **anki:** read the CMS host from PAYLOAD_SERVER_URL ([ab7e7f7](https://github.com/felix-berlin/berliner-schnauze/commit/ab7e7f731b35fb29e77621d14c86b992789f0d0d))

## [6.19.3](https://github.com/felix-berlin/berliner-schnauze/compare/v6.19.2...v6.19.3) (2026-12-21)

### Bug Fixes

* **payload:** keep strict in tsconfig for next build ([180d493](https://github.com/felix-berlin/berliner-schnauze/commit/180d4934a2391b5bd2ec775ddfa5dc30d7e2dc6f))

## [6.19.2](https://github.com/felix-berlin/berliner-schnauze/compare/v6.19.1...v6.19.2) (2026-12-21)

### Bug Fixes

* **website:** enable noUncheckedIndexedAccess ([732914c](https://github.com/felix-berlin/berliner-schnauze/commit/732914c8017c72abc9e4561255778c7b8cd787be))
* **website:** guard indexed access in BON and PWA cache ([c2f7a1a](https://github.com/felix-berlin/berliner-schnauze/commit/c2f7a1a637468253386976ddde22e29638313f80))

## [6.19.1](https://github.com/felix-berlin/berliner-schnauze/compare/v6.19.0...v6.19.1) (2026-12-21)

### Bug Fixes

* **dev:** keep the Sentry plugin out of local builds and match page crashes in retries ([bdc4149](https://github.com/felix-berlin/berliner-schnauze/commit/bdc414907aed8342116cb29aaf80da02d1b67162))
* **dev:** lint hook uses the worktree of the edited file ([d1503fd](https://github.com/felix-berlin/berliner-schnauze/commit/d1503fd019f2fbae61176194fdbdf332f155fe81))
* **toast:** render the toast stack and word reaction counts only after mount ([4d5ad16](https://github.com/felix-berlin/berliner-schnauze/commit/4d5ad16f2d3c2fe91934139fc5b6757a1a59fef1))
* **word:** stop the history fallback from reloading the page on a same-page jump ([d9eafea](https://github.com/felix-berlin/berliner-schnauze/commit/d9eafeafce6a32c72fc2cdd8b2ba4818ec4897c7))

# [6.19.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.18.0...v6.19.0) (2026-12-20)

### Features

* **toast:** rebuild toasts as one popover stack with live regions ([bae95cf](https://github.com/felix-berlin/berliner-schnauze/commit/bae95cf81b5a152cc27b089f06b6e8b78b6421c6))

# [6.18.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.17.2...v6.18.0) (2026-12-20)

### Bug Fixes

* **themen:** give the sticky letter bar room and land jumps right below it ([6b898d1](https://github.com/felix-berlin/berliner-schnauze/commit/6b898d13b3b80cdaffedc7f7c6f7d6145e4cc24c))

### Features

* **themen:** rebuild Thema page and overview after Themen v1 ([f11fadb](https://github.com/felix-berlin/berliner-schnauze/commit/f11fadb9095268fb1aa11f8c39cd61abd52086ad))
* **themen:** track Thema search, filters, jumps and internal links in Matomo ([06fb63e](https://github.com/felix-berlin/berliner-schnauze/commit/06fb63ec2a116fb67b2b783bc562ff0ae4c377cf))

## [6.17.2](https://github.com/felix-berlin/berliner-schnauze/compare/v6.17.1...v6.17.2) (2026-12-20)

### Bug Fixes

* **kalle:** bind the visibility fallback as a style string ([ec84a16](https://github.com/felix-berlin/berliner-schnauze/commit/ec84a165b198686ecff091347035177fc300ac39))
* **kalle:** cache hashed mood stylesheets and report done on load errors ([e6137bd](https://github.com/felix-berlin/berliner-schnauze/commit/e6137bdde0c4b1532a54b3e56be2d91c8a51b861))

### Performance Improvements

* **kalle:** load every mood stylesheet on demand ([a3ee883](https://github.com/felix-berlin/berliner-schnauze/commit/a3ee8836da3e7c9bb82a2418da484a5be87ed031))
* **kalle:** ship only used moods and load styles beside the bear ([2495b52](https://github.com/felix-berlin/berliner-schnauze/commit/2495b52bf4db184c9737fa73a5fbc1c92de93d99))

## [6.17.1](https://github.com/felix-berlin/berliner-schnauze/compare/v6.17.0...v6.17.1) (2026-12-20)

### Performance Improvements

* cut idle restyles, font preloads and a render-blocking stylesheet ([b9ff8b2](https://github.com/felix-berlin/berliner-schnauze/commit/b9ff8b25db036d82fb1c3f588cf733d8ed032aea))
* **word:** keep hyphenation dictionary out of the WordActions bundle ([797ec81](https://github.com/felix-berlin/berliner-schnauze/commit/797ec817693879279ee43555ea89fef5a5c61f2f))

# [6.17.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.16.0...v6.17.0) (2026-12-16)

### Features

* **word:** track sent stories with their own action ([45bd60c](https://github.com/felix-berlin/berliner-schnauze/commit/45bd60c948f0df5f862ee95e9b1e8f47e5e79983))

# [6.16.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.15.2...v6.16.0) (2026-12-16)

### Bug Fixes

* **analytics:** 404 referrer after client navigation, arm read-to-end on user input ([0107d35](https://github.com/felix-berlin/berliner-schnauze/commit/0107d353d4719d40fe69eea77d02e249e66e1a44))
* **analytics:** count mobile filter resets, arm read-to-end on scroll, name search audio plays ([2870783](https://github.com/felix-berlin/berliner-schnauze/commit/2870783def34ed4fee2d6c793338b9ca4971ca06))

### Features

* **analytics:** track 404s and document all events ([92cc683](https://github.com/felix-berlin/berliner-schnauze/commit/92cc68358b2b13cc086c87bd8ef1ec254f1ae54c))
* **analytics:** track home search and home modules ([70405c6](https://github.com/felix-berlin/berliner-schnauze/commit/70405c65ae2bcec0ac56f19dfe5b5ecb5660fae1))
* **analytics:** track internal links on word pages ([8035b03](https://github.com/felix-berlin/berliner-schnauze/commit/8035b03405884d55105eb1251e7dccf42272f65c))
* **analytics:** track magazin list expansion and read to end ([63b7f4e](https://github.com/felix-berlin/berliner-schnauze/commit/63b7f4eea16bd73985c4f053c3bb80198245927f))
* **analytics:** track search result clicks, filters and sort ([9773666](https://github.com/felix-berlin/berliner-schnauze/commit/9773666dd8b15ff5e43d976b4d171681d87e3db3))
* **analytics:** track word page interactions ([df7860b](https://github.com/felix-berlin/berliner-schnauze/commit/df7860b04455bf94c07e7af841f0b55db128f74d))

## [6.15.2](https://github.com/felix-berlin/berliner-schnauze/compare/v6.15.1...v6.15.2) (2026-12-16)

### Bug Fixes

* **home:** keep newest-word meanings on one line ([2e4ce7b](https://github.com/felix-berlin/berliner-schnauze/commit/2e4ce7b3bfb658f77eb5b673b995cef093aa58fc))

## [6.15.1](https://github.com/felix-berlin/berliner-schnauze/compare/v6.15.0...v6.15.1) (2026-12-16)

### Bug Fixes

* **word:** stamp publishedAt when a word is first published ([e7aa550](https://github.com/felix-berlin/berliner-schnauze/commit/e7aa5505c2aa8dd41f837ec2d6fc16adf59080da))

# [6.15.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.14.0...v6.15.0) (2026-12-16)

### Features

* **changelog:** title image via getImage with alt text and w-srcsets ([23869cd](https://github.com/felix-berlin/berliner-schnauze/commit/23869cd38a5b4adb33132aa77942ff8ede496ba5))

### Performance Improvements

* **images:** magazin plates as w-srcsets with sizes instead of 1x/2x ([b270e69](https://github.com/felix-berlin/berliner-schnauze/commit/b270e69161852563819a35453db2d9e60f5d8cb9))

# [6.14.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.13.0...v6.14.0) (2026-12-16)

### Features

* **changelog:** title image field for major versions ([afa336b](https://github.com/felix-berlin/berliner-schnauze/commit/afa336bde16fdbc9cc390975073e6f65672e25dc))

# [6.13.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.12.0...v6.13.0) (2026-12-16)

### Bug Fixes

* **changelog:** leave year jumps to the router, harden hash and content split ([6bc0cad](https://github.com/felix-berlin/berliner-schnauze/commit/6bc0cade9f464482ba0c656ea14fdcca17dfb8f1))

### Features

* **changelog:** was ist neu v1 overview and version page ([f177552](https://github.com/felix-berlin/berliner-schnauze/commit/f177552b335e257f5366b72be6ed9ec9f5ed5459))

# [6.12.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.11.0...v6.12.0) (2026-12-16)

### Bug Fixes

* **changelog:** skills page findChangelogs at 100, test public list access ([7a9153c](https://github.com/felix-berlin/berliner-schnauze/commit/7a9153c570f472f42ab20124231b797a09bd4760))

### Features

* **changelog:** read user changelogs from payload ([f1a2444](https://github.com/felix-berlin/berliner-schnauze/commit/f1a24449f45693e00df1a9bca53a4650cbd780ab))

# [6.11.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.10.0...v6.11.0) (2026-12-16)

### Bug Fixes

* **changelog:** enforce version format on drafts, name trashed versions, sturdier import ([cdb32c6](https://github.com/felix-berlin/berliner-schnauze/commit/cdb32c65aae88fa40be9ef7ae5a572806982b602))
* **changelog:** refuse writes under a scheduled publish, keep 2-space nested lists ([9a0d257](https://github.com/felix-berlin/berliner-schnauze/commit/9a0d2577f2e29b65b1278215b87f7d8c579a7534))

### Features

* **changelog:** changelogs collection with mcp tools to write and read markdown ([b1df6bb](https://github.com/felix-berlin/berliner-schnauze/commit/b1df6bb7d4e8d44a6f6cde24ad4c363e17c631e9))
* **changelog:** import script for user changelog files ([7258cc8](https://github.com/felix-berlin/berliner-schnauze/commit/7258cc8893cc49543b7942e16cf67bef82c730bb))

# [6.10.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.9.0...v6.10.0) (2026-12-16)

### Bug Fixes

* **mcp:** escape the refusal reason in the addPostImages log line ([4113d7d](https://github.com/felix-berlin/berliner-schnauze/commit/4113d7d15f8c45441fea3960c25c28ac290de850))
* **mcp:** name a missing post or medium in addPostImages ([875d870](https://github.com/felix-berlin/berliner-schnauze/commit/875d8704e9496237041006f4877fc46567d8e7a1))

### Features

* **mcp:** find media and add images to posts ([3ee3117](https://github.com/felix-berlin/berliner-schnauze/commit/3ee311762db10b033d1d69e46708ed97f16af5c1))

# [6.9.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.8.0...v6.9.0) (2026-12-15)

### Bug Fixes

* **dev:** emulate prefers-color-scheme in prod-browser instead of the dark class ([89539c5](https://github.com/felix-berlin/berliner-schnauze/commit/89539c5078cd36c02bf7e3cd061bdd128136e52e))
* **magazin:** address review findings and simplify ([05c707e](https://github.com/felix-berlin/berliner-schnauze/commit/05c707ed6cc519150446952514f004e1f503da5e))
* **magazin:** keep the contents column below the sticky header ([66f00f8](https://github.com/felix-berlin/berliner-schnauze/commit/66f00f83c929a79a2449b8d5ecfd308cb52b1e92))

### Features

* **magazin:** redesign overview and article page (magazin v1) ([f96de0f](https://github.com/felix-berlin/berliner-schnauze/commit/f96de0f439f33c0472adb8ac023f10b2fa2d97ff))

# [6.8.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.7.0...v6.8.0) (2026-12-09)

### Features

* **word:** add sources to word and fact suggestions ([#2018](https://github.com/felix-berlin/berliner-schnauze/issues/2018)) ([d0bafeb](https://github.com/felix-berlin/berliner-schnauze/commit/d0bafeb7050f7d096309c75299d671d44f15cf05)), closes [#2017](https://github.com/felix-berlin/berliner-schnauze/issues/2017) [#2009](https://github.com/felix-berlin/berliner-schnauze/issues/2009)

# [6.7.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.6.0...v6.7.0) (2026-12-09)

### Bug Fixes

* **mcp:** redirect guard fails closed, plus review follow-ups (tests, docs, comments) ([d9f67e5](https://github.com/felix-berlin/berliner-schnauze/commit/d9f67e536b53f72509ba5e607235859ff39c2ef8))
* **mcp:** refuse whitespace and control characters in redirect targets ([a29663f](https://github.com/felix-berlin/berliner-schnauze/commit/a29663fd3428fa41457152eca19854a22db43510))
* **search:** 301 for /wort/<slug>.html, redirect rows for the two retired theme pages ([17ca10a](https://github.com/felix-berlin/berliner-schnauze/commit/17ca10a8dd755322f4e003fa6e1c688d1f3a395a))
* **search:** noindex for settings and the Anki thank-you page, robots test for the single tag ([765d254](https://github.com/felix-berlin/berliner-schnauze/commit/765d254d6e3d211e283e2d93c358541502449688))
* **search:** one robots tag, missing meta descriptions and h1, speakable selector ([e05a302](https://github.com/felix-berlin/berliner-schnauze/commit/e05a302dad26d2879400907c49218965ca3ccd43))

### Features

* **mcp:** create redirects over MCP, replacing the theme-redirect data migration ([9aa3b57](https://github.com/felix-berlin/berliner-schnauze/commit/9aa3b57f622de1d17a38a820f6b6c3675ac97bbc))

# [6.6.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.5.0...v6.6.0) (2026-12-06)

### Bug Fixes

* **word:** close the review findings of the v23 word page ([ce85c4a](https://github.com/felix-berlin/berliner-schnauze/commit/ce85c4a6a01740e1bd868fe85c073ecb7b2387d7))
* **word:** make the Jeschichten hash link and the Linienplan work in the browser ([86c0e21](https://github.com/felix-berlin/berliner-schnauze/commit/86c0e2196ed587d9b1184f9fb167a540aca0b2b8))

### Features

* **payload:** keep comment replies and add the operator flag ([4bb3868](https://github.com/felix-berlin/berliner-schnauze/commit/4bb3868997fb0a793e2e47fcc2a892b02bcc8e0a))
* **word:** add replies and own edit and delete to the Jeschichten ([7c51cf2](https://github.com/felix-berlin/berliner-schnauze/commit/7c51cf29159b778588c243d8a7f291df4bc86c58))
* **word:** add the Jeschichten menu, report form and link ([19b1183](https://github.com/felix-berlin/berliner-schnauze/commit/19b1183f07e1cb9b7e4aca85e6c728edeea439a1))
* **word:** add the kind of an alternative word ([1e177ee](https://github.com/felix-berlin/berliner-schnauze/commit/1e177ee739106c821d99aacf6b131017bced198c))
* **word:** draw the related words as a Linienplan ([f3f13b3](https://github.com/felix-berlin/berliner-schnauze/commit/f3f13b3b6a896f272257542d9ff636488c551a96))
* **word:** fill the kind of existing alternative words in a data migration ([0f17d01](https://github.com/felix-berlin/berliner-schnauze/commit/0f17d017668ce069e65821034f9ada6a73c991fa))
* **word:** lay out long lemmas ([b358eab](https://github.com/felix-berlin/berliner-schnauze/commit/b358eabace9f83df0e6fcc43d67ebc1d1507e9e4))
* **word:** open a linked Jeschichte from the hash ([2e060bc](https://github.com/felix-berlin/berliner-schnauze/commit/2e060bc4eef8f3c8258abd1d73e1499af2368e25))
* **word:** restore comment replies and own edit and delete ([2de9a47](https://github.com/felix-berlin/berliner-schnauze/commit/2de9a47016e13b94c0c15b41f06da9d0bdde3025))
* **word:** show alternative words in the word head ([7410ca5](https://github.com/felix-berlin/berliner-schnauze/commit/7410ca5a84615244e60a6999a53591860aba6853))
* **word:** show many translations on page, hit and card ([ba1d8b7](https://github.com/felix-berlin/berliner-schnauze/commit/ba1d8b7833f19f54c4193e55986e05bd7947861f))
* **word:** show the word decomposition ([b34bc85](https://github.com/felix-berlin/berliner-schnauze/commit/b34bc8599bb3fa0ef29830a1bf7a13b516beac21))

# [6.5.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.4.1...v6.5.0) (2026-12-05)

### Bug Fixes

* **word:** lock relatedWords and cover the search and the copy migration ([4a27859](https://github.com/felix-berlin/berliner-schnauze/commit/4a27859f2e98209911f62be9aa5ef8a0e7169bb5))

### Features

* **search:** find words by alternative spelling ([939e842](https://github.com/felix-berlin/berliner-schnauze/commit/939e8421c06a783c018855562eafc725f5bf9088))

## [6.4.1](https://github.com/felix-berlin/berliner-schnauze/compare/v6.4.0...v6.4.1) (2026-12-03)

### Bug Fixes

* **word:** clip long Morse underline on the start page ([6b260ef](https://github.com/felix-berlin/berliner-schnauze/commit/6b260ef82499baed3aca00d88b0b1ea9013f7e89))

# [6.4.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.3.0...v6.4.0) (2026-12-03)

### Bug Fixes

* **skeleton:** review fixes for the placeholder framework ([6318567](https://github.com/felix-berlin/berliner-schnauze/commit/6318567ec092b6003cb71835c3473e95b2e58707))

### Features

* **skeleton:** add sk placeholder framework and replace the old skeletons ([d1fe3d5](https://github.com/felix-berlin/berliner-schnauze/commit/d1fe3d592a12d6305a54ae4e70ca1a6f5621a7e6))
* **skeleton:** word page layer on the v22 shell, SkMorse from lib/morse ([e1bc7c9](https://github.com/felix-berlin/berliner-schnauze/commit/e1bc7c9b0c7391ef2a4444b3fbffc23c89c9c9ff))

# [6.3.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.2.2...v6.3.0) (2026-12-03)

### Bug Fixes

* **search:** give the sort select list a themed background ([1930a62](https://github.com/felix-berlin/berliner-schnauze/commit/1930a62c53d1e70537e343da6f0aea4ff2358f3d))
* **word:** address PR review findings ([aca6b53](https://github.com/felix-berlin/berliner-schnauze/commit/aca6b53e2980be7831cd9fdd3ab0103a6281cbaa))
* **word:** render the morse tooltip and loop state only after mount ([85072bf](https://github.com/felix-berlin/berliner-schnauze/commit/85072bfe5de32e7d342baff8ac1794c27503fea8))
* **word:** restore the desktop Mehr menu and keep the sidebar scrollable ([1ee0063](https://github.com/felix-berlin/berliner-schnauze/commit/1ee0063fd72d3e898d480d78d0e69a928bb4ca17))
* **word:** show the sidebar scrollbar only on hover or focus ([9df78a6](https://github.com/felix-berlin/berliner-schnauze/commit/9df78a690d178c1340934e1c85027f22f6fb142c))
* **word:** start the tablet layout and tab bar at 768px ([39a6066](https://github.com/felix-berlin/berliner-schnauze/commit/39a6066eda933ab2257c60b03e000d267e3e181c))
* **word:** tidy the Spickzettel sidebar ([01b3494](https://github.com/felix-berlin/berliner-schnauze/commit/01b349426eb12b511eaefcc7ee5e700b7c01447b))

### Features

* **dev:** add word page v22 tokens and middle dot font ([a9bbe30](https://github.com/felix-berlin/berliner-schnauze/commit/a9bbe307e0a11f9fdfa9e3cc7576dcf41b515705)), closes [#4a545e](https://github.com/felix-berlin/berliner-schnauze/issues/4a545e) [#a8b2bc](https://github.com/felix-berlin/berliner-schnauze/issues/a8b2bc) [#2f5a80](https://github.com/felix-berlin/berliner-schnauze/issues/2f5a80)
* **search:** apply the pill rule to the start page, search and quick search ([3a2ee98](https://github.com/felix-berlin/berliner-schnauze/commit/3a2ee982694d7549d92168748f981e25a4ea6f7c))
* **word:** add Form und Klang, the page end, the Spickzettel sidebar and tablet tabs ([5f8873f](https://github.com/felix-berlin/berliner-schnauze/commit/5f8873fe369a03e6aaafd3858a15d2f90a2a7c00))
* **word:** apply the pill rule to the word page ([65f5340](https://github.com/felix-berlin/berliner-schnauze/commit/65f53402810921aa332a3a7453c4608f23e61f82))
* **word:** rebuild the word page as dictionary sections with a new head ([dad6b34](https://github.com/felix-berlin/berliner-schnauze/commit/dad6b34f40a3aa4fe75da970af4df9745ac92f83))
* **word:** replace the morse ring with a morse underline under the word ([fab8492](https://github.com/felix-berlin/berliner-schnauze/commit/fab8492f2b08fabf48d046691e1f0eb99752e2c5))

## [6.2.2](https://github.com/felix-berlin/berliner-schnauze/compare/v6.2.1...v6.2.2) (2026-12-02)

### Bug Fixes

* **deps:** remove obsolete de-compromise patch ([840f1e3](https://github.com/felix-berlin/berliner-schnauze/commit/840f1e3f813ebf557fdae1f986db4eaf60e90caa))
* **docker:** drop obsolete patches copy ([174d47a](https://github.com/felix-berlin/berliner-schnauze/commit/174d47ad3064eee8127eafbb9ef5b2f90c6d13ae))

## [6.2.1](https://github.com/felix-berlin/berliner-schnauze/compare/v6.2.0...v6.2.1) (2026-12-02)

### Bug Fixes

* **payload:** handle invalid chart colors ([7eb3448](https://github.com/felix-berlin/berliner-schnauze/commit/7eb3448480e6f9f3e789ccdf90626a0c909b118f))

# [6.2.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.1.0...v6.2.0) (2026-12-01)

### Bug Fixes

* **cms:** backfill latest versions for new drafts and keep fresh migrations working ([def7b8c](https://github.com/felix-berlin/berliner-schnauze/commit/def7b8c3f35b1c1709b294a8a42046eda80445d4))
* **mcp:** review fixes for drafts everywhere ([ff3e9b6](https://github.com/felix-berlin/berliner-schnauze/commit/ff3e9b65e5f871c7a28e8422e95ae4197cf6153d))

### Features

* **cms:** drafts for the editable globals, MCP writes them as drafts ([168f135](https://github.com/felix-berlin/berliner-schnauze/commit/168f13590b21511b3b2c4deb71cb3844f9361b56))
* **cms:** drafts for themen, word types and legal pages ([652bbd2](https://github.com/felix-berlin/berliner-schnauze/commit/652bbd2e6879a1075a8183df0bf1cfc12cf8b835))
* **mcp:** publish themen, word types and globals on approval ([6bf8fb6](https://github.com/felix-berlin/berliner-schnauze/commit/6bf8fb670b03b11f14cd0a42db097b5a8f9ca7b4))
* **mcp:** write themen, word types, pages and posts as drafts ([4056dc2](https://github.com/felix-berlin/berliner-schnauze/commit/4056dc265194b0d5a60ed67106e9508e5426eb22))

# [6.1.0](https://github.com/felix-berlin/berliner-schnauze/compare/v6.0.1...v6.1.0) (2026-12-01)

### Bug Fixes

* **mcp:** harden batch tools, audit and stats after review ([778b1ce](https://github.com/felix-berlin/berliner-schnauze/commit/778b1ce7dc4a7f404cdcaab2dbdd8d360950ce04))
* **mcp:** keep a trashed doc's live state and respect scheduled publishing ([2e4bfb2](https://github.com/felix-berlin/berliner-schnauze/commit/2e4bfb23d5ab10bab3bcc2629ffe4c11c83bce4e))

### Features

* **mcp:** publish and unpublish words and posts on approval ([de2f79f](https://github.com/felix-berlin/berliner-schnauze/commit/de2f79f868a6f7ae9f39029b298dab033acca2da))
* **mcp:** read content, inbox and BON games over MCP ([b4f11ee](https://github.com/felix-berlin/berliner-schnauze/commit/b4f11eeca0b32d68d50d0c36a604d0133c5dcebb))
* **mcp:** stats tool with trends, feedback and BON analysis ([3737513](https://github.com/felix-berlin/berliner-schnauze/commit/37375135c25f45dc8ea6fe709051197632a0d723))
* **mcp:** trash and restore words and posts on approval ([8a419ab](https://github.com/felix-berlin/berliner-schnauze/commit/8a419abc630ba275544bffe80ea03bb358350792))

### Performance Improvements

* **mcp:** skip the cache stamp for draft-only saves ([bc3594c](https://github.com/felix-berlin/berliner-schnauze/commit/bc3594c95ade92872b8ebacceb8249e6c5b01ca3))

## [6.0.1](https://github.com/felix-berlin/berliner-schnauze/compare/v6.0.0...v6.0.1) (2026-12-01)

### Bug Fixes

* **images:** load book covers through Imagor and drop Amazon size suffix ([87da645](https://github.com/felix-berlin/berliner-schnauze/commit/87da645c1c3687dfc28d08cbfe143ecde5615d02))

# [6.0.0](https://github.com/felix-berlin/berliner-schnauze/compare/v5.2.1...v6.0.0) (2026-11-30)

* refactor(search)!: remove the old search page and word index ([2ed08f6](https://github.com/felix-berlin/berliner-schnauze/commit/2ed08f6885189e4c8cd94742be5d88dcddca29a9))

### Bug Fixes

* **search:** act on the current input in the quick search ([d8635b3](https://github.com/felix-berlin/berliner-schnauze/commit/d8635b341ffb1df08d5839eccaf09153d2098853))
* **search:** align search island with the boards ([a9d626f](https://github.com/felix-berlin/berliner-schnauze/commit/a9d626f72c9552b0d84c464b8cb02c16118b2b8a))
* **search:** cap the query at 100 chars and skip far words in did-you-mean ([896b889](https://github.com/felix-berlin/berliner-schnauze/commit/896b88971e9b939cd0c74e558e3dada5bacd9b28))
* **search:** count a site search only when the query changes ([b8af89c](https://github.com/felix-berlin/berliner-schnauze/commit/b8af89c178bc9b3f92d846c9308844950b949d82))
* **search:** do not cache failed survey stats ([bf52000](https://github.com/felix-berlin/berliner-schnauze/commit/bf52000766b0d9aef344f769ca68adf5c01a53e9))
* **search:** drop a pending url write when the search island goes away ([19e90fb](https://github.com/felix-berlin/berliner-schnauze/commit/19e90fbed85151c00613be609e9c2ae340e9973d))
* **search:** finish the scroll to top with a jump when the smooth scroll ends short ([7c32b79](https://github.com/felix-berlin/berliner-schnauze/commit/7c32b79744132e72cd9517d698b21b873f247a2a))
* **search:** flush the pending url write before the search page navigates to a word ([c544a10](https://github.com/felix-berlin/berliner-schnauze/commit/c544a100fef447f354c1125e01edf8c82ae92cfe))
* **search:** harden the quick search meaning search and its error states ([bd081ac](https://github.com/felix-berlin/berliner-schnauze/commit/bd081ac2ecf52a779673b6db56b1ef0a2c903c23))
* **search:** highlight ß and ss as the same letter ([e0ef872](https://github.com/felix-berlin/berliner-schnauze/commit/e0ef8725548281915746b00d38dd14d5be711c6c))
* **search:** jump to a filtered-out letter in place, singular letter count ([8a9ad85](https://github.com/felix-berlin/berliner-schnauze/commit/8a9ad85fea2dbdf00558f4d837cb0da057c756dd))
* **search:** jump to the top instead of a smooth scroll over a long hit list ([648fd0c](https://github.com/felix-berlin/berliner-schnauze/commit/648fd0c9377d38f79bb4503b5ae0cc62e7740018))
* **search:** keep a-z letter groups together, treat letterless queries as none ([18c8099](https://github.com/felix-berlin/berliner-schnauze/commit/18c809966c03c695a82a6c4247e1424c5e941ffe))
* **search:** keep accordion hover text at full contrast ([b98c949](https://github.com/felix-berlin/berliner-schnauze/commit/b98c9499a862ca4a1e1720f2f2c9e721bf910e5c))
* **search:** keep focused popover options clear of the sticky foot ([702d45d](https://github.com/felix-berlin/berliner-schnauze/commit/702d45d6c5f19ceab6c72be13fb66acabf26695a))
* **search:** keep the hit list setup off the window global so the server render works ([eab31c9](https://github.com/felix-berlin/berliner-schnauze/commit/eab31c9e100ef1bc1bc63de678850b33b2c12bec))
* **search:** let the server-rendered hit list take its rows' height ([322a3cf](https://github.com/felix-berlin/berliner-schnauze/commit/322a3cfb25a4f817ada6b5eada81323c95f0c336))
* **search:** make the hit row the option itself so nothing interactive sits inside it ([efe96c0](https://github.com/felix-berlin/berliner-schnauze/commit/efe96c0a9846dd48ccdce4b74c1841e8bb6133e3))
* **search:** normalize NFC and compute query soundex once ([37167f6](https://github.com/felix-berlin/berliner-schnauze/commit/37167f659c0918924042ae75ac61b3cc0a736a91))
* **search:** point the start page browse links at /wort filter urls ([8584fa9](https://github.com/felix-berlin/berliner-schnauze/commit/8584fa9b1e33a046c76be90ddb002ef6a7d00678))
* **search:** polish the quick search panel after the final re-review ([7a3aee5](https://github.com/felix-berlin/berliner-schnauze/commit/7a3aee5fc7277b8c194a34db298aa9d3e1a37933))
* **search:** redirect /suche/ and test canonical on noindex ([fa6fc8a](https://github.com/felix-berlin/berliner-schnauze/commit/fa6fc8a79855d2225f42f1f52c93f4b5fff58460))
* **search:** remount the hit list virtualizer for each new result set ([b448ad9](https://github.com/felix-berlin/berliner-schnauze/commit/b448ad969757df7fe687207b48720d96d7102bac))
* **search:** review fixes for the filter bar ([feefa41](https://github.com/felix-berlin/berliner-schnauze/commit/feefa41c6cd8b8d2970a5e7f10c7ed61ee214d23))
* **search:** review fixes for the filter sheet ([a594966](https://github.com/felix-berlin/berliner-schnauze/commit/a594966496c9bdd5ee9340686a510e18c1bc3b8d))
* **search:** review fixes for the header search ([c6d7e90](https://github.com/felix-berlin/berliner-schnauze/commit/c6d7e90606931d0c5c081898308d500a0de2e5d4))
* **search:** review fixes for the meaning search ([5051a03](https://github.com/felix-berlin/berliner-schnauze/commit/5051a03345671186677859d0027dde5dcf39e303))
* **search:** review fixes for the search island ([66208e9](https://github.com/felix-berlin/berliner-schnauze/commit/66208e91e40feb7783901d58482589e833496094))
* **search:** review fixes for the tablet layout ([8f8e3be](https://github.com/felix-berlin/berliner-schnauze/commit/8f8e3be72cd0419850b20279a48eabbd80bc3208))
* **search:** show nothing-found for an empty KI answer and re-detect the model on bfcache restore ([9869c86](https://github.com/felix-berlin/berliner-schnauze/commit/9869c864c0aeb29cc93824d86e55132edaec725e))
* **search:** treat best-match sort without query as a-z ([8a5f3f1](https://github.com/felix-berlin/berliner-schnauze/commit/8a5f3f19e09f487b348a0607cc60c09426ff0ad9))
* **search:** type the scroll-to-top listener target of the hit list ([79c5ed0](https://github.com/felix-berlin/berliner-schnauze/commit/79c5ed0025acab792dfdee4659b0a1d6d38127bc))
* **search:** version the index url so an old service worker cannot serve it ([464cfad](https://github.com/felix-berlin/berliner-schnauze/commit/464cfad6821a3ed0551249b84b8cc481111f0997))

### Features

* **search:** add filters, usage thresholds and facets ([da84de5](https://github.com/felix-berlin/berliner-schnauze/commit/da84de59ca763625b8459f5aa945d734034d8258))
* **search:** add shared ranking core ([bfc798c](https://github.com/felix-berlin/berliner-schnauze/commit/bfc798c36e09558e1eb6f3922c5c9f15f0f33103))
* **search:** add shared search run ([a4638a9](https://github.com/felix-berlin/berliner-schnauze/commit/a4638a9a633a8950e811389d37f0dc37bbbe6910))
* **search:** add the filter bar and popovers ([37bee31](https://github.com/felix-berlin/berliner-schnauze/commit/37bee3126ffeefa5faf318aa7cd6bd31491aa162))
* **search:** add the mobile filter sheet ([cc427fc](https://github.com/felix-berlin/berliner-schnauze/commit/cc427fc4aa4c502392899a5a29cec6e45d54bea8))
* **search:** add the on-device meaning search ([1fb16cc](https://github.com/felix-berlin/berliner-schnauze/commit/1fb16cc6f3c7911fd0d74bb389914e64ec9d906a))
* **search:** add the quick search dialog ([8668c3e](https://github.com/felix-berlin/berliner-schnauze/commit/8668c3ed851702fcb018524cf2a8a63bf468e8dc))
* **search:** add the quick search model ([15dfa7b](https://github.com/felix-berlin/berliner-schnauze/commit/15dfa7b6e6c3aad14f066f47dca1194d9a1eb6c6))
* **search:** add the search island ([aa04cb2](https://github.com/felix-berlin/berliner-schnauze/commit/aa04cb28aff8b4db554440c14699791b1bbaa5a6))
* **search:** add the tablet layout ([bd07cc2](https://github.com/felix-berlin/berliner-schnauze/commit/bd07cc22e6506f5d9488ccd9469f45ee95533ee0))
* **search:** add url state and highlighting ([555bcde](https://github.com/felix-berlin/berliner-schnauze/commit/555bcde4b960e3c92d70ada7d7cc59d1c8098fbd))
* **search:** add usage and content flags to the search index ([2fd3c17](https://github.com/felix-berlin/berliner-schnauze/commit/2fd3c1725a31d27b965d17b557eac33490b27168))
* **search:** aggregate survey shares for the search index ([23781c0](https://github.com/felix-berlin/berliner-schnauze/commit/23781c0a8255062969b71f3c5fcc74bfe3283637))
* **search:** lay the meaning search over the quick search model ([0028e82](https://github.com/felix-berlin/berliner-schnauze/commit/0028e82a378d44ea32bf989d787554a49c346de9))
* **search:** lock the page scroll and mount quick search on the start page ([2277c03](https://github.com/felix-berlin/berliner-schnauze/commit/2277c037f3b4505bd028708d9d2774360c759793))
* **search:** serve the new search at /wort ([a67e255](https://github.com/felix-berlin/berliner-schnauze/commit/a67e255a3b62cce5d5003c12b56a62608e7fcd94))
* **search:** show the meaning search as rows in the quick search dialog ([a41af30](https://github.com/felix-berlin/berliner-schnauze/commit/a41af30ca40afa0410c52fcafdd6546f62215c8a))

### Performance Improvements

* **search:** normalise the word only for word-form filters ([a2fc319](https://github.com/felix-berlin/berliner-schnauze/commit/a2fc3194e437f7415d95c74a1f639d5ebbabc1d9))
* **search:** remount the hit list virtualizer only when an overlapping row key changes ([1400a8d](https://github.com/felix-berlin/berliner-schnauze/commit/1400a8df093ff5d0f638142881b5ed1e2b01fa69))
* **search:** round usage shares in the search index to 3 decimals ([00b04c0](https://github.com/felix-berlin/berliner-schnauze/commit/00b04c004f5ff0990510ea2117fa1058d512f60e))

### BREAKING CHANGES

* /suche redirects to /wort

## [5.2.1](https://github.com/felix-berlin/berliner-schnauze/compare/v5.2.0...v5.2.1) (2026-11-28)

### Bug Fixes

* **home:** show trends and timestamp adopted words ([1f4898a](https://github.com/felix-berlin/berliner-schnauze/commit/1f4898ad149a38043c72d2f670c2456d43474538))
* **tests:** satisfy map spread lint ([cd52fcb](https://github.com/felix-berlin/berliner-schnauze/commit/cd52fcbf620904de1fe60190226216843fc2d96b))

# [5.2.0](https://github.com/felix-berlin/berliner-schnauze/compare/v5.1.0...v5.2.0) (2026-11-27)

### Bug Fixes

* **word:** accepting suggestions in bulk is refused and a toggled status adds no duplicate ([01c44e5](https://github.com/felix-berlin/berliner-schnauze/commit/01c44e5dbd86b6d6ff778a0eb1d4883229cdbfda))
* **word:** keep example credits when an MCP update rewrites the examples ([c3bea6f](https://github.com/felix-berlin/berliner-schnauze/commit/c3bea6fd5df8223f8c71970a448a039e5e6ef7d9))
* **word:** own submission chip disappears once the text is public ([a2d4aa2](https://github.com/felix-berlin/berliner-schnauze/commit/a2d4aa2198eb1a747c8a351a98adc6b88c2ceaa5))
* **word:** review fixes for suggestion adoption ([61e9f1d](https://github.com/felix-berlin/berliner-schnauze/commit/61e9f1d3f3154ac1af4809af08fba8d5e1658ce2))

### Features

* **word:** accepting a new word suggestion publishes the word ([924658e](https://github.com/felix-berlin/berliner-schnauze/commit/924658e2474ca866d954331793f446fcbd4aeeff))
* **word:** accepting an example, fact or relation writes it into the word ([d90661f](https://github.com/felix-berlin/berliner-schnauze/commit/d90661faf5a01702b99ec64e7d740704ab7f23d4))
* **word:** build word rows from suggestions ([634bfd4](https://github.com/felix-berlin/berliner-schnauze/commit/634bfd4427dbd31d8151667e126edb32fc9e054f))
* **word:** credit fields on word examples ([230e086](https://github.com/felix-berlin/berliner-schnauze/commit/230e0860a740b34aa334ab34ae06e01eb18e1587))
* **word:** show the contributor under an example ([a03b1e9](https://github.com/felix-berlin/berliner-schnauze/commit/a03b1e93dd0063098069a482521468b12abfccc8))

# [5.1.0](https://github.com/felix-berlin/berliner-schnauze/compare/v5.0.4...v5.1.0) (2026-11-27)

### Bug Fixes

* **dev:** every html page sends max-age=30 without stale-while-revalidate ([b6e2f65](https://github.com/felix-berlin/berliner-schnauze/commit/b6e2f65ab8ba4027f2e2cc0bcc49cbbc642e2044))
* **dev:** harden the cache stamp after review ([452fa9a](https://github.com/felix-berlin/berliner-schnauze/commit/452fa9a98489617f22e1a9ab360217b055e82fdd))
* **dev:** let the request that sees a CMS change wait for the cache clear ([814a037](https://github.com/felix-berlin/berliner-schnauze/commit/814a0375c622f33d788ce827b59fda73cd0d55b6))
* **dev:** migrations that seed before cache_stamp exists skip the stamp ([637e255](https://github.com/felix-berlin/berliner-schnauze/commit/637e255c7c99fbf0863e1e185dbb6c14db72115d))
* **dev:** stamp poller gives up on hung checks, names failures; external memos survive a clear ([a443fa6](https://github.com/felix-berlin/berliner-schnauze/commit/a443fa6012f34f1f3b92599d9a1bcd7110aee9e6))
* **dev:** votes and held comments no longer clear the site cache ([d926e8b](https://github.com/felix-berlin/berliner-schnauze/commit/d926e8baa80e8a0039eb9c4b7290af3a3c524005))
* **pwa:** word page no longer revalidates in the browser after 30 s ([a47cca8](https://github.com/felix-berlin/berliner-schnauze/commit/a47cca8d092cffc35e3d135858dfa0ea33de6d19))

### Features

* **dev:** add cache-stamp global ([56a739c](https://github.com/felix-berlin/berliner-schnauze/commit/56a739c4d07e7383cfac4c0caf1ca3b0b47d4359))
* **dev:** clear all ttl memos with one call ([a8ca574](https://github.com/felix-berlin/berliner-schnauze/commit/a8ca57439ca9aef7788bdc660c89f413e8cf484e))
* **dev:** clear page cache and memos when the CMS stamp changes ([393f25e](https://github.com/felix-berlin/berliner-schnauze/commit/393f25e6fa7e0acd9cf0fddb5797314f0b98a54b))
* **dev:** poll a change stamp to detect CMS edits ([df0890c](https://github.com/felix-berlin/berliner-schnauze/commit/df0890c571ccda179adee26369520948f2dd1f13))
* **dev:** stamp the cache on every public change ([bdfcde4](https://github.com/felix-berlin/berliner-schnauze/commit/bdfcde439a11a6254a517f6f7844c0ba5339667d))

## [5.0.4](https://github.com/felix-berlin/berliner-schnauze/compare/v5.0.3...v5.0.4) (2026-11-24)

### Performance Improvements

* **home:** draw the district dot map as 12 paths with one wave mask ([ed6080c](https://github.com/felix-berlin/berliner-schnauze/commit/ed6080cba8fec9b9c343759c39c1b8f59c1bf7c1))
* **word:** load the district map only for the area step, shorten its paths ([0b4e068](https://github.com/felix-berlin/berliner-schnauze/commit/0b4e068ab4baaed9cf503e886ece033750494983))

## [5.0.3](https://github.com/felix-berlin/berliner-schnauze/compare/v5.0.2...v5.0.3) (2026-11-24)

### Bug Fixes

* keep the magazine outline from widening the start page on mobile ([0769db9](https://github.com/felix-berlin/berliner-schnauze/commit/0769db935a140c614e3ab632989fdc916048d3a9))

## [5.0.2](https://github.com/felix-berlin/berliner-schnauze/compare/v5.0.1...v5.0.2) (2026-11-23)

### Bug Fixes

* **pages:** tolerate a missing Astro.cache in container tests ([4e45d50](https://github.com/felix-berlin/berliner-schnauze/commit/4e45d508deec3a83efb9ee5155c72eed695b4e5f))

### Performance Improvements

* **pages:** cache more pages in memory ([3713ab1](https://github.com/felix-berlin/berliner-schnauze/commit/3713ab1443510fb21b45ce696f73cda6e0fac961))
* **pages:** lower the page cache to 500 entries ([af1cc46](https://github.com/felix-berlin/berliner-schnauze/commit/af1cc46108e81b86898577d926b61a698086aac7))
* **pwa:** prefetch pages on hover, word pages browser-cacheable for 30 s ([7b8434e](https://github.com/felix-berlin/berliner-schnauze/commit/7b8434ef4ba6cbc3a53d2ed427e1d3d12f79d6b0))
* **word:** cache word pages in memory for a minute ([210ebb7](https://github.com/felix-berlin/berliner-schnauze/commit/210ebb7aa8ba8dfe9aacb57c498461b4a3375677))

## [5.0.1](https://github.com/felix-berlin/berliner-schnauze/compare/v5.0.0...v5.0.1) (2026-11-23)


### Bug Fixes

* **ci:** restore the hasLexicalText import, skip the upgrade rollback without a new migration ([b1f850a](https://github.com/felix-berlin/berliner-schnauze/commit/b1f850a5efce906ef74f2c572352a0d870f618eb))
* **word:** keep the contribute buttons after a client navigation ([a7cc902](https://github.com/felix-berlin/berliner-schnauze/commit/a7cc902e3f905418a5f23c9e43e1880c10e1246f))

# [5.0.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.15.1...v5.0.0) (2026-11-23)


* feat(word)!: replace the word page with v18 ([3b8215b](https://github.com/felix-berlin/berliner-schnauze/commit/3b8215b054a3e807947bfb2ce2d7ca7fcb608e41))
* refactor(word)!: remove the old comment endpoints and the v3 design files ([89c3cdd](https://github.com/felix-berlin/berliner-schnauze/commit/89c3cdd1beb788bf8c96fe6c69227af090a7a477))


### Bug Fixes

* **api:** log failed routes without the query values ([d227c90](https://github.com/felix-berlin/berliner-schnauze/commit/d227c909c8bb0b04afe932be33540cfc721cad40))
* **payload:** rename the contributor FKs of the word versions to the Payload 3.94 names ([114e669](https://github.com/felix-berlin/berliner-schnauze/commit/114e669db894e572d6eeb6a7c5273cade824ae0e))
* **payload:** review findings (draft-safe infoTextToFacts, related labels, idempotent down, retention steps, MCP credits) ([b770f2b](https://github.com/felix-berlin/berliner-schnauze/commit/b770f2b75650890c236995d49f3e7290d847ca0d))
* **payload:** roll the infoText copy back by removing the unedited facts ([4f27f0b](https://github.com/felix-berlin/berliner-schnauze/commit/4f27f0be795a6565ac48cf4ddcba45d6177f4682))
* **word:** align the card gaps with the mock and fix touch targets and voice order ([14f5ae7](https://github.com/felix-berlin/berliner-schnauze/commit/14f5ae78cd36fceb4da61f19e4aaf23ebd39f8cc))
* **word:** align the card gaps with the mock and fix touch targets and voice order ([911413e](https://github.com/felix-berlin/berliner-schnauze/commit/911413e99f8d2a809219a27def62136cfbd4a847))
* **word:** align the card shell and gaps with the design ([c6412c8](https://github.com/felix-berlin/berliner-schnauze/commit/c6412c801371ebb6e4d8c2006117a7efa14587f4))
* **word:** align the controls with the design ([cfae99b](https://github.com/felix-berlin/berliner-schnauze/commit/cfae99bdbd2e01e948ac8acd14ea92c2d46b258d))
* **word:** apply the design feedback of the v18 word page (head, forms, net, poll map, footer books) ([c6565e9](https://github.com/felix-berlin/berliner-schnauze/commit/c6565e95bcfc1e412862eceffe68ed3d37b80dab))
* **word:** apply the design palette to the word page ([bf6c428](https://github.com/felix-berlin/berliner-schnauze/commit/bf6c428093274fb0d1c37bc8a56701ea6cbf96f2))
* **word:** break poll matrix ties with exact remainders ([e1b03ca](https://github.com/felix-berlin/berliner-schnauze/commit/e1b03ca67161604610844142201c155d315ebad6))
* **word:** check featured uniqueness on the resulting state ([9a7a80d](https://github.com/felix-berlin/berliner-schnauze/commit/9a7a80d315595d33d1a21c9831906f046ee01aa4))
* **word:** clean the contribute name and log the word of a failed delete ([ba2256f](https://github.com/felix-berlin/berliner-schnauze/commit/ba2256f4d7500848cc38ac9086155ed56735d2eb))
* **word:** clear report mails on the resulting state and by age ([266de7f](https://github.com/felix-berlin/berliner-schnauze/commit/266de7f7d71b3d30e39da4926315705c2a85468e))
* **word:** clear reports on word delete and relax the example target check ([cc1dbb7](https://github.com/felix-berlin/berliner-schnauze/commit/cc1dbb78966b3de9a40701c471b38388f69cb02a))
* **word:** clear the remembered poll profile on delete and reset the store on navigation ([4ffebcd](https://github.com/felix-berlin/berliner-schnauze/commit/4ffebcd4c22a8d52a91010fff72ccda1d89a10e2))
* **word:** count plays from the mobile bar and tidy the analysis row ([78c7ccb](https://github.com/felix-berlin/berliner-schnauze/commit/78c7ccbfa5dfd3c7e6352c4ab83dc56b5fcd57c5))
* **word:** count plays from the mobile bar and tidy the analysis row ([26d922e](https://github.com/felix-berlin/berliner-schnauze/commit/26d922e4c8e520b1c44ec5717aad88739e0870e2))
* **word:** enforce the 13px minimum and clean up listeners ([928149e](https://github.com/felix-berlin/berliner-schnauze/commit/928149efcac3b45054508841f6393f3156ebc76c))
* **word:** enforce the 13px minimum and clean up listeners ([536e06b](https://github.com/felix-berlin/berliner-schnauze/commit/536e06bacb53857d63dff431520a15a14471ab33))
* **word:** fill the image column like the design ([3beb1fa](https://github.com/felix-berlin/berliner-schnauze/commit/3beb1faa1531a94c90ad3efc46d491ea37d59d19))
* **word:** finish the page chrome and details of the design ([4114006](https://github.com/felix-berlin/berliner-schnauze/commit/4114006efde7aba6492826fb7e4fe927f946dc52))
* **word:** give the share fallback real feedback and harden the actions menu ([6a6b999](https://github.com/felix-berlin/berliner-schnauze/commit/6a6b999c587162870cc5201b6718fe8284cdb5d3))
* **word:** harden the v18 data layer after review ([a802eb8](https://github.com/felix-berlin/berliner-schnauze/commit/a802eb83651c722f538adb1ac9b2c4519bf62fd1))
* **word:** hide poll, trend and stories on draft previews ([1d9d1d4](https://github.com/felix-berlin/berliner-schnauze/commit/1d9d1d40023868d73b46ee1994a6069471dba637)), closes [#jeschichten](https://github.com/felix-berlin/berliner-schnauze/issues/jeschichten)
* **word:** keep empty live regions out of the grid flow ([1170780](https://github.com/felix-berlin/berliner-schnauze/commit/11707805f7d0a9b94c05f24aedb682c6618ef9c5))
* **word:** keep the live regions in the DOM ([40f4873](https://github.com/felix-berlin/berliner-schnauze/commit/40f4873cbef5332f0d777b4c22e8c5be431b5c8b))
* **word:** keep the page initial off the word seal's own initial ([8454b96](https://github.com/felix-berlin/berliner-schnauze/commit/8454b96b927a2af73e808b7aaedb76302d83e573))
* **word:** keep the story count stable during hydration ([9f7179e](https://github.com/felix-berlin/berliner-schnauze/commit/9f7179e2d3981bbd753f010d5d56b8a3a967e064))
* **word:** lift scroll-to-top above the sticky bar, accept singular result count ([ced2480](https://github.com/felix-berlin/berliner-schnauze/commit/ced2480eb2ca2c4d0f22857d6f536581daeec1a9))
* **word:** lighter outline rim and a visible IPA outline in the word head ([d674788](https://github.com/felix-berlin/berliner-schnauze/commit/d67478810b4e22e4bdee7bda463a1e4722be08ed))
* **word:** list the Bezirke in one column on a phone ([6efc8f6](https://github.com/felix-berlin/berliner-schnauze/commit/6efc8f62dea2d5ff19690b33ddaada9afd7a8b76))
* **word:** log failed routes without the query values ([0b8a532](https://github.com/felix-berlin/berliner-schnauze/commit/0b8a5329fd34727bd48e17c3b0027750d3766998))
* **word:** make the badge tooltip dismissible and keep the badge wash orange ([fa4c439](https://github.com/felix-berlin/berliner-schnauze/commit/fa4c4398f7561034b36e5bfadf227bec42efcc20))
* **word:** make the badge tooltip dismissible and keep the badge wash orange ([9bde226](https://github.com/felix-berlin/berliner-schnauze/commit/9bde2262911fc807cfdb44bab86d867a7c311992))
* **word:** make the share fallback selection robust ([74b0505](https://github.com/felix-berlin/berliner-schnauze/commit/74b050583f76e0970fbee2b9cdc03541735e191f))
* **word:** match the citing panel and the text links to the design ([44ff2a7](https://github.com/felix-berlin/berliner-schnauze/commit/44ff2a7882fc43fa2ec2b83e5cec0eb6574574e5))
* **word:** match the poll states to the board ([b88af16](https://github.com/felix-berlin/berliner-schnauze/commit/b88af16c573752ce03973962cca1453664d5c052))
* **word:** outline buttons keep the dark orange rim and get an orange icon ([9d6faae](https://github.com/felix-berlin/berliner-schnauze/commit/9d6faae1c96fe175c14f241cb9967ce00f8149bb))
* **word:** raise the theme and image captions to the 13px minimum ([8a1f96e](https://github.com/felix-berlin/berliner-schnauze/commit/8a1f96ed092c8f299b1633f0091ce2e87522006f))
* **word:** raise the theme and image captions to the 13px minimum ([6e5173b](https://github.com/felix-berlin/berliner-schnauze/commit/6e5173b146615b31382b0de31f8059e995dd77f8))
* **word:** re-attach the record tooltips on every navigation and keep the tooltip inside the viewport ([0672bb6](https://github.com/felix-berlin/berliner-schnauze/commit/0672bb6b7db59a9dfb8f12c67db266e5b5e436c3))
* **word:** re-init the contribute wiring on every navigation and align the breakpoint ([ce6e0b4](https://github.com/felix-berlin/berliner-schnauze/commit/ce6e0b408f9a39b8ebef33d2a6aa025a2f88cc12))
* **word:** rename the v18 label class so the old forms keep theirs ([282d13e](https://github.com/felix-berlin/berliner-schnauze/commit/282d13e6f29ef952db273a15fe3d33c5339c3857))
* **word:** rename the v18 label class so the old forms keep theirs ([475dba1](https://github.com/felix-berlin/berliner-schnauze/commit/475dba163e81f996df53528fa7767089f919a594))
* **word:** report shares for the trending lists again ([4fb7bbd](https://github.com/felix-berlin/berliner-schnauze/commit/4fb7bbd463569630ae7c7993bf268f85114ad9e8))
* **word:** reset the dismissed badge tooltip on focus and hover ([dec6172](https://github.com/felix-berlin/berliner-schnauze/commit/dec6172ba757af77c7d7d104e69e1796b4ba0982))
* **word:** reset the dismissed badge tooltip on focus and hover ([9492f08](https://github.com/felix-berlin/berliner-schnauze/commit/9492f08bcefcd3ba3692d2fa490b7770d559a673))
* **word:** reset the pending send on close, show server errors, drop the map geometry from the form ([cdba557](https://github.com/felix-berlin/berliner-schnauze/commit/cdba557d8649c2d7ae5b0c569afc7152c990d0dd))
* **word:** restore the book link guard and disclosures ([a643e96](https://github.com/felix-berlin/berliner-schnauze/commit/a643e96bba76ebe8e375cbca48a2d5a317766994))
* **word:** review findings (lost comment reports, dead edit key, soft page degrade, unsynced votes, a11y and sizes) ([9976111](https://github.com/felix-berlin/berliner-schnauze/commit/997611133833c0dcc11c0ed798b12e2587348e00))
* **word:** show the poll result after the last question ([8cd2c4e](https://github.com/felix-berlin/berliner-schnauze/commit/8cd2c4edd925c6a10af14b1085291e3b6aebac83))
* **word:** type the suggestion validators without explicit any ([227768d](https://github.com/felix-berlin/berliner-schnauze/commit/227768d0c88265b6a7ba7c5f85cc37b58f0c91fe))
* **word:** use the dashed focus ring on the v18 page ([3ba5f9e](https://github.com/felix-berlin/berliner-schnauze/commit/3ba5f9e6443f417ce4227835b687bf697f65f8ec))
* **word:** wrap a long headword and keep the seal button clickable ([0fa70ee](https://github.com/felix-berlin/berliner-schnauze/commit/0fa70eefd7fa48d2ebe0080ca117315266a6064f))


### Features

* **payload:** copy infoText into facts on deploy ([7f88a77](https://github.com/felix-berlin/berliner-schnauze/commit/7f88a77ee67b664657bc8df315089079ea557b02))
* **payload:** delete the old comment replies on deploy ([780cf11](https://github.com/felix-berlin/berliner-schnauze/commit/780cf11307494cf948f644f360eaf89999f8dbb8))
* **word:** add analysis, numbers, mobile bar and links ([0c35377](https://github.com/felix-berlin/berliner-schnauze/commit/0c35377a2098e3a5ea4de2f9985cb65bd338fd72))
* **word:** add analysis, numbers, mobile bar and links ([94fec51](https://github.com/felix-berlin/berliner-schnauze/commit/94fec517bc4c499df7871164227b3cdbb39651e2))
* **word:** add district and featured flag to comments ([d41b770](https://github.com/felix-berlin/berliner-schnauze/commit/d41b77059d04c94eeb8bcf972d75480b667ec4b7))
* **word:** add example, fact and related suggestion types ([71be6c9](https://github.com/felix-berlin/berliner-schnauze/commit/71be6c95336eaeb4407af6886e21eefc14d377bb))
* **word:** add Jeschichten and reactions ([ff84b7e](https://github.com/felix-berlin/berliner-schnauze/commit/ff84b7e9cb142838fe90cc84748e8f648f0e5647))
* **word:** add the actions menu and citing ([be9ee46](https://github.com/felix-berlin/berliner-schnauze/commit/be9ee46c770ff4813853f2eb5b6cb6b70d565386))
* **word:** add the citation formats ([56c0acc](https://github.com/felix-berlin/berliner-schnauze/commit/56c0accc340dc247340d7ea37908f8c132379e48))
* **word:** add the contribute and report endpoints ([4c1b2b8](https://github.com/felix-berlin/berliner-schnauze/commit/4c1b2b830ec46d2323e19292048b751747b6fef7))
* **word:** add the contribute store and online state ([fd8085d](https://github.com/felix-berlin/berliner-schnauze/commit/fd8085d6542faf9208697c40e5c94a1c03556dd5))
* **word:** add the example, knowledge and related cards with gaps ([0d96152](https://github.com/felix-berlin/berliner-schnauze/commit/0d961522e929a54f2af13bf36b748e043dd68a5e))
* **word:** add the example, knowledge and related cards with gaps ([f4bf08a](https://github.com/felix-berlin/berliner-schnauze/commit/f4bf08a10ad16b5960270c1a364eca33a82d9664))
* **word:** add the reports collection ([6df3268](https://github.com/felix-berlin/berliner-schnauze/commit/6df32689c67315fe4656db306517ac87dc665c1f))
* **word:** add the shared contribute form ([56bfdc3](https://github.com/felix-berlin/berliner-schnauze/commit/56bfdc369a57331091b70b32eb7fb0a630b4c152))
* **word:** add the v18 page shell and table of contents ([5d14bd9](https://github.com/felix-berlin/berliner-schnauze/commit/5d14bd954fe884154ee16f50ec8267805fd98561))
* **word:** add the v18 page shell and table of contents ([e8454be](https://github.com/felix-berlin/berliner-schnauze/commit/e8454be962d7ac051721bb2f7296d6dbecf304c2))
* **word:** add the v18 word head, badges and O-Ton ([d1bf513](https://github.com/felix-berlin/berliner-schnauze/commit/d1bf513325161786a76b857679c1b570bea8c7f4))
* **word:** add the v18 word head, badges and O-Ton ([3d8794b](https://github.com/felix-berlin/berliner-schnauze/commit/3d8794bd4c5203947104e0ecb32e9b09033f4e27))
* **word:** add v18 word fields, book themes and the story prompt global ([eb797bb](https://github.com/felix-berlin/berliner-schnauze/commit/eb797bbad389d663f27acaa863c0244f33528110))
* **word:** assemble the v18 word page model ([ff410e5](https://github.com/felix-berlin/berliner-schnauze/commit/ff410e5adf122a4574d47e1269274da8ebdc270c))
* **word:** build the poll result with the group threshold ([4a4dbeb](https://github.com/felix-berlin/berliner-schnauze/commit/4a4dbeb1ab3a0e80440689af39236179c2055a76))
* **word:** let a book show on all themen ([79d88b0](https://github.com/felix-berlin/berliner-schnauze/commit/79d88b0ccc4af1f058ff71bffad9271a38804dbd))
* **word:** mail and list new suggestion types in the admin ([e164e4d](https://github.com/felix-berlin/berliner-schnauze/commit/e164e4d4390f4e007064275572ee7ce6816e9861))
* **word:** page the Jeschichten ([618b9fa](https://github.com/felix-berlin/berliner-schnauze/commit/618b9fac8a7b6495704777f88b8d5fb17e340500))
* **word:** rebuild the poll with the result and delete ([31a06d8](https://github.com/felix-berlin/berliner-schnauze/commit/31a06d8be3e45904bf3839465659ccf7465369b8))
* **word:** return the Jeschichte id so the edit key can be used ([59f63e1](https://github.com/felix-berlin/berliner-schnauze/commit/59f63e1be004f8992d20922873a8eb0eed693d63))
* **word:** return the poll result and delete a single word vote ([ef5a7a4](https://github.com/felix-berlin/berliner-schnauze/commit/ef5a7a42344d8a86ac45135de321b7bd053360a4))
* **word:** return the visitor's own open submissions ([29bf128](https://github.com/felix-berlin/berliner-schnauze/commit/29bf1288f202f585ca397459c6385dc74fb584e9))
* **word:** return the visitor's own reactions on Jeschichten ([d9d89f4](https://github.com/felix-berlin/berliner-schnauze/commit/d9d89f4cccdf5ef15495582cd27783b344be46c6))
* **word:** rich-text facts with their own source, and copy infoText into them ([a02cefd](https://github.com/felix-berlin/berliner-schnauze/commit/a02cefdec81160e860afacf52687ba58f708a7d6))
* **word:** serve Jeschichten from comments ([361fe9a](https://github.com/felix-berlin/berliner-schnauze/commit/361fe9a9d655a9d476dbf88b477898ecab390cf2))
* **word:** show the word images in the head ([6b90c59](https://github.com/felix-berlin/berliner-schnauze/commit/6b90c5940b4378589be339393f4b1df7ccd908aa))
* **word:** wire the contribute forms and the report ([c401d7c](https://github.com/felix-berlin/berliner-schnauze/commit/c401d7cf0333d401b0362c3848a7e22ed693785a))
* **word:** Wissenswertes card shows rich text, then source, then credit ([342215f](https://github.com/felix-berlin/berliner-schnauze/commit/342215fa49c5ea73ec8c3df0ad265da0ee987da6))
* **word:** Wissenswertes card shows rich text, then source, then credit ([8b411d9](https://github.com/felix-berlin/berliner-schnauze/commit/8b411d97e72b57fdf55b22df6090462cfe3bcfb6))
* **word:** word page model carries the rich text and source of a fact ([82ccbb8](https://github.com/felix-berlin/berliner-schnauze/commit/82ccbb826c9bebe74da65f97c7e7943aaad8c2a3))


### Performance Improvements

* **word:** cache the poll result and Jeschichten per word ([c6285cb](https://github.com/felix-berlin/berliner-schnauze/commit/c6285cb99888b89341878b44ffe1dc43209d39a5))


### BREAKING CHANGES

* /api/comments no longer exists; clients with cached old JS get 404

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
* the word page markup and the comment UI are replaced

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>

## [4.15.1](https://github.com/felix-berlin/berliner-schnauze/compare/v4.15.0...v4.15.1) (2026-11-22)


### Bug Fixes

* **dev:** keep footer farewell row inside 300px screens ([942cd2b](https://github.com/felix-berlin/berliner-schnauze/commit/942cd2b37ab703b093263661f0ad04bf02994bf2))

# [4.15.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.14.2...v4.15.0) (2026-11-22)


### Bug Fixes

* **footer:** clip horizontal overflow of the sign, update the old footer e2e, parse HTML in the test helper ([6d74e28](https://github.com/felix-berlin/berliner-schnauze/commit/6d74e2884b383acf936c31a83410db647e2d1f22))
* **footer:** review fixes for hydration, error reporting and naming ([b94ddfe](https://github.com/felix-berlin/berliner-schnauze/commit/b94ddfea7d057fdffa4da75db9cc6be4c0dd0aba))


### Features

* **footer:** add app callout store ([83a6839](https://github.com/felix-berlin/berliner-schnauze/commit/83a683991a4064b36453c9361efa613fa8bf7350))
* **footer:** add band and sign tokens ([ad7172d](https://github.com/felix-berlin/berliner-schnauze/commit/ad7172dee45d7780d5d835320c3b0477f4a5755d))
* **footer:** add farewell and closing callouts ([782f870](https://github.com/felix-berlin/berliner-schnauze/commit/782f8706b7de5920bd6e09c1e7a1937f0b3f6481))
* **footer:** add footer words service ([119bf75](https://github.com/felix-berlin/berliner-schnauze/commit/119bf756da11b026e2500c49e71dd789f205ace5))
* **footer:** add word pick and cycle logic ([5cf994c](https://github.com/felix-berlin/berliner-schnauze/commit/5cf994c666f9fd26d48ef68075ccf78dfe911ce3))
* **footer:** add word sign ([4290b01](https://github.com/felix-berlin/berliner-schnauze/commit/4290b01c02e586c78a88f2f08e642924b079c3ef))
* **footer:** replace the footer with v21 ([da197cb](https://github.com/felix-berlin/berliner-schnauze/commit/da197cbb24490873874818360431fed6ce013eb5))
* **footer:** take the page and legal links from the CMS menus, steady the reduced-motion e2e ([31fb61e](https://github.com/felix-berlin/berliner-schnauze/commit/31fb61ee33132fad04f06f67abc608f5145d8b08))


### Performance Improvements

* **footer:** pick sign words without copying the list and skip the pick on callout pages ([10e1d7f](https://github.com/felix-berlin/berliner-schnauze/commit/10e1d7fcf84138f1c3f5458c3230f9858fb023c3))

## [4.14.2](https://github.com/felix-berlin/berliner-schnauze/compare/v4.14.1...v4.14.2) (2026-11-21)


### Bug Fixes

* **home:** never leave the BON trial card column empty ([ca77909](https://github.com/felix-berlin/berliner-schnauze/commit/ca77909bfaeed4561ecf7453f7fc77195401c067))

## [4.14.1](https://github.com/felix-berlin/berliner-schnauze/compare/v4.14.0...v4.14.1) (2026-11-21)


### Bug Fixes

* **home:** keep the search list above the band below the stage ([6bb506c](https://github.com/felix-berlin/berliner-schnauze/commit/6bb506cd1cdf7f834989b86669f9f2e59f647372))

# [4.14.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.13.0...v4.14.0) (2026-11-21)


### Bug Fixes

* **cms:** link seeded home texts and seed browse links ([d3e9f48](https://github.com/felix-berlin/berliner-schnauze/commit/d3e9f48edb3a544e0d678065786534fe9e617764))
* **cms:** stop seed:home from running the dev seed instead of itself ([d276889](https://github.com/felix-berlin/berliner-schnauze/commit/d27688989af0de857d153b8b3fe8eedec8883aa1))
* **cms:** use real chip icons for home browse links ([8a64390](https://github.com/felix-berlin/berliner-schnauze/commit/8a64390760bf441dbbd8b4c83e95f739126d3475))
* **dev:** declare light dark color scheme in head and on root ([cdfd341](https://github.com/felix-berlin/berliner-schnauze/commit/cdfd34192323d6ea93d624fb7a91cc561d876448))
* **dev:** follow system scheme changes and share theme-color values ([041fbb5](https://github.com/felix-berlin/berliner-schnauze/commit/041fbb54f768a1a7da196f91f61fb16b736ec8b6))
* **dev:** include css and fonts in the sonda client report ([1a5ce89](https://github.com/felix-berlin/berliner-schnauze/commit/1a5ce89c253845ec2ab851ce39a0f069f7c8adb0))
* **dev:** keep the light root default, cover aria-current in forced colors ([1ae882d](https://github.com/felix-berlin/berliner-schnauze/commit/1ae882d3e75dd41cfc5f6975a407622989bb6be1))
* **dev:** keep the stats seed within the payload tsconfig lib ([a0bf20d](https://github.com/felix-berlin/berliner-schnauze/commit/a0bf20da9d4465c61b4b2917cfc6b7a948cb132d))
* **dev:** opt into OS text scale and drop the last px font size ([cff1240](https://github.com/felix-berlin/berliner-schnauze/commit/cff1240d3af5f025717e1172daeb92fda934112e))
* **dev:** scope spatial motion to no-preference in migrated components ([4097878](https://github.com/felix-berlin/berliner-schnauze/commit/40978786bf2f7c0ef2cd2797db52d69fe0f3bf36))
* **dev:** seed votes for the most viewed words so the popular list shows shares ([e7def3d](https://github.com/felix-berlin/berliner-schnauze/commit/e7def3d58fda4c0a7baecc3d5c0aa0086dcfb4fc))
* **dev:** skip empty sonda reports from the image-service build ([e4635b3](https://github.com/felix-berlin/berliner-schnauze/commit/e4635b348c256a223dded741b4808616f391e83e))
* **dev:** stop thinning the global scrollbar ([1a33b6b](https://github.com/felix-berlin/berliner-schnauze/commit/1a33b6bbf898c672ff920aa036078c004941c3ce))
* **dev:** write the placeholder IPA to published words directly so the seed repeats cleanly ([ba840df](https://github.com/felix-berlin/berliner-schnauze/commit/ba840df822d955623bd9dcfa1baf15ce722687fc))
* **e2e:** compare the animation duration as a number ([f0093cd](https://github.com/felix-berlin/berliner-schnauze/commit/f0093cd095ebbbe377855e97b4fbc247dd58890b))
* **home:** anchor the magazine outline to the screen edge, add NO_TTL_CACHE for dev ([f3f3c16](https://github.com/felix-berlin/berliner-schnauze/commit/f3f3c163d4d0e843c78532dc3ed0541a2824daa5))
* **home:** button variants secondary and soft, faq font, gap box, band actions ([591886a](https://github.com/felix-berlin/berliner-schnauze/commit/591886a3bb116424f6a40469ba5a543fa159fa89))
* **home:** compare typical words against their own Berlin average ([1e65f49](https://github.com/felix-berlin/berliner-schnauze/commit/1e65f494d9871c03aa854faf67617caeb541deb2))
* **home:** degrade the start page per source and tighten its types and tests ([c1225e4](https://github.com/felix-berlin/berliner-schnauze/commit/c1225e4978435c5d8e63c1fc6ca939a156d1f602))
* **home:** drop the topic register below three topics ([4fd7445](https://github.com/felix-berlin/berliner-schnauze/commit/4fd7445d491bf78227f727df89d15547d303f956))
* **home:** give the dot map districts an explicit group role ([99f715b](https://github.com/felix-berlin/berliner-schnauze/commit/99f715be316483b8182923ac5f438f9cca060a49))
* **home:** hide trashed words from the start-page stats and harden the seeds ([a4b97db](https://github.com/felix-berlin/berliner-schnauze/commit/a4b97dba019f3ef26517232fc363187c803ffb18))
* **home:** keep the sticky rules box below the site header ([723d4cc](https://github.com/felix-berlin/berliner-schnauze/commit/723d4cc9a1c2be3e97e3959f60cc9e325dc12a4a))
* **home:** keep the trial card swipeable ([9edfa63](https://github.com/felix-berlin/berliner-schnauze/commit/9edfa6301095988986d46d301c92fd70bc7451b8))
* **home:** make inline search render on the server ([831c8a8](https://github.com/felix-berlin/berliner-schnauze/commit/831c8a824823ad4d51d6d6417ec9760aada0e5fb))
* **home:** make the tag-stripping regex linear (CodeQL polynomial-redos) ([f6c444b](https://github.com/felix-berlin/berliner-schnauze/commit/f6c444b817e516d8e36fdebc7cff072f2c708adb))
* **home:** poll result card uses the body font and the ok-bg tint ([6e890f9](https://github.com/felix-berlin/berliner-schnauze/commit/6e890f981bc873b3d874073f3581e89d511e5434))
* **home:** read the standard form in sound rules aloud ([80942a8](https://github.com/felix-berlin/berliner-schnauze/commit/80942a8179c47849445b9e0b25bdb8ba8460a46a))
* **home:** require a typical word to exceed its Berlin average ([12cc389](https://github.com/felix-berlin/berliner-schnauze/commit/12cc3892d9ddc96048cdee36a2243d1d0e64dd7e))
* **home:** show age word meanings and exact band colours ([0f693ed](https://github.com/felix-berlin/berliner-schnauze/commit/0f693ed6784f62e29c9c3d221ebacc5a008b349e))
* **home:** show rising meanings and let the result card grow ([d853bcc](https://github.com/felix-berlin/berliner-schnauze/commit/d853bcc342164d6fca72f2f8cfdad7a5cc68f6e6))
* **home:** show the stage outline uncut at the bottom ([240b120](https://github.com/felix-berlin/berliner-schnauze/commit/240b120dd4536d44004a3d111244ec6aa861b7db))
* **home:** space the morse marks by their real length so dots and dashes read apart ([8849091](https://github.com/felix-berlin/berliner-schnauze/commit/8849091ffe261fbb8a188afc1e79592df4a3e932))
* **home:** strip html through one shared helper (CodeQL) ([ebda520](https://github.com/felix-berlin/berliner-schnauze/commit/ebda520ca8f8bdcbdbd5a048403640baa6a51738))
* **home:** sync seal marks with audio playback start ([f29aadd](https://github.com/felix-berlin/berliner-schnauze/commit/f29aadd351553dcb1a5ef443148cf1b2bad0caa6))
* **home:** the disabled install button keeps the primary look via button knobs ([0f2378d](https://github.com/felix-berlin/berliner-schnauze/commit/0f2378de52244753401b006fcc2c356ee1c2bdab))
* **home:** the knowledge text shows on desktop whatever the details state ([08911e0](https://github.com/felix-berlin/berliner-schnauze/commit/08911e04ed383219250a49bbcdd44541ff949e4c))
* **home:** the magazine teaser skips posts without a quote instead of dropping ([b9dd4b1](https://github.com/felix-berlin/berliner-schnauze/commit/b9dd4b188b0e96a70be5dda30ca27adba2649b45))
* **home:** the magazine teaser spans the full width and the dev outline is short ([897903d](https://github.com/felix-berlin/berliner-schnauze/commit/897903db5d425350d064e509452cc6a32de62a62))
* **home:** the play button keeps dark text on white in dark mode ([09f0d49](https://github.com/felix-berlin/berliner-schnauze/commit/09f0d49cced16e4063f438accd8ada5e13d7c3b0))
* **home:** the recording button is a coming-soon tooltip button ([410adef](https://github.com/felix-berlin/berliner-schnauze/commit/410adef56feb468fe984e6113da0fedc20599007))
* **home:** the stage outline sits at the bottom of the whole band, not of the word block ([65d7467](https://github.com/felix-berlin/berliner-schnauze/commit/65d746707ee86264a99ed20f726b27f439f7dfa6))
* **home:** the stage outline spans the whole screen instead of the centred column ([fc586f3](https://github.com/felix-berlin/berliner-schnauze/commit/fc586f3f500d9775a28d027ff975adf6fff08663))
* **home:** the whole district area is the dot map hover and tap target ([b17dc45](https://github.com/felix-berlin/berliner-schnauze/commit/b17dc4555a84b0f64427c991d3a7063958706ca7))
* **home:** tooltips for the morse ring and the missing recording, stage spacing ([00ce35e](https://github.com/felix-berlin/berliner-schnauze/commit/00ce35edf7a9d018033c99438886c1b39e6ce795))
* **search:** redirect old /?q= page loads to /suche ([8ca6243](https://github.com/felix-berlin/berliner-schnauze/commit/8ca62431f9aabd3f71aa05e63ddba40b21fe65bb))


### Features

* **cms:** add home page fields and word ipa ([58be1f4](https://github.com/felix-berlin/berliner-schnauze/commit/58be1f410b176db06617fc485163d35842bfa8ef))
* **cms:** seed home page texts ([4e952ac](https://github.com/felix-berlin/berliner-schnauze/commit/4e952ac93085eb3661e602674118e9e40289b93b))
* **dev:** add seed:home-stats for invented votes in the worktree database ([44f3b8e](https://github.com/felix-berlin/berliner-schnauze/commit/44f3b8e5a647534fa6db06021e60db67b7aec3fc))
* **dev:** keep hover and selected states visible in forced colors ([f53ba7c](https://github.com/felix-berlin/berliner-schnauze/commit/f53ba7c06b9d6e1d0d6dc464eeb333fa7068739b))
* **dev:** seed placeholder IPA for the next 30 words of the day ([eb194d4](https://github.com/felix-berlin/berliner-schnauze/commit/eb194d4f8a883d27037d43f3e3f35d011de4511b))
* **dev:** seed topic speech bubbles for the start page ([af60d89](https://github.com/felix-berlin/berliner-schnauze/commit/af60d89c229082f3220770802a158f7b90548f1d))
* **dev:** tint native form controls with the accent token ([ba34ac2](https://github.com/felix-berlin/berliner-schnauze/commit/ba34ac2e1d45c643089a2155edff55221a183681))
* **home:** add fetchHome service ([4b73b68](https://github.com/felix-berlin/berliner-schnauze/commit/4b73b68fc8d0fe979667eac60f38a4a981bf5bde))
* **home:** add game teaser and fresh lists ([71a42f4](https://github.com/felix-berlin/berliner-schnauze/commit/71a42f4bba9b59e3d66204a9dab0dfd99bea5bb4))
* **home:** add home stats helpers ([951ea6f](https://github.com/felix-berlin/berliner-schnauze/commit/951ea6f2e97c70bb244cc7ed5ff813caa70d83c1))
* **home:** add home stats loader and endpoint ([c296044](https://github.com/felix-berlin/berliner-schnauze/commit/c296044b62e4a6654e45c687b8b3d337617f4e5e))
* **home:** add inline search ([9c8fd12](https://github.com/felix-berlin/berliner-schnauze/commit/9c8fd12d112dd33989a998e3b5090b671ed8b34a))
* **home:** add knowledge, faq, magazine, gap and to-go sections ([ab0460d](https://github.com/felix-berlin/berliner-schnauze/commit/ab0460d289177a0a202ea64252c3d01077ac3c76))
* **home:** add palette v13 tokens and condensed font ([7a4bd3d](https://github.com/felix-berlin/berliner-schnauze/commit/7a4bd3db5f7fb9a151aa3ffb9da47722830ec9b0))
* **home:** add poll and topic register ([51feff1](https://github.com/felix-berlin/berliner-schnauze/commit/51feff1d3c74e46dfc375455613c59cea2546442))
* **home:** add results band with dot map and age profile ([7075ecd](https://github.com/felix-berlin/berliner-schnauze/commit/7075ecd445911587db96585eda9df891f83273f1))
* **home:** add stage, word seal and browse chips ([41b8d7c](https://github.com/felix-berlin/berliner-schnauze/commit/41b8d7cc0c31fbb57c9f9bd2599478f70837fde5))
* **home:** assemble start page, seo and reveal motion ([659dd62](https://github.com/felix-berlin/berliner-schnauze/commit/659dd626b047df51cebaf336c99d23ef69924995))
* **kalle:** add BerlinerBaer component, tokens and generator ([b25d455](https://github.com/felix-berlin/berliner-schnauze/commit/b25d455318db3ffb8287eab49575560aba0a8715))
* **search:** add /suche page with the word search ([9a68cb1](https://github.com/felix-berlin/berliner-schnauze/commit/9a68cb11f83ee2a848e60fc58d1eee6682452d6e))
* **search:** move the word search off the home page ([32b5eb3](https://github.com/felix-berlin/berliner-schnauze/commit/32b5eb3e4affb0dbebac57eaac2c4fc91b0fdd1e))

# [4.13.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.12.8...v4.13.0) (2026-11-19)


### Bug Fixes

* **dev:** a month 13 in the stats URL no longer throws; share day helpers, keep lastmod on trash via the existing flag ([6097184](https://github.com/felix-berlin/berliner-schnauze/commit/6097184f1d1056cea8d45feb6a2b8da53a074299))
* **dev:** stats page tells about changed ranges, survives a failed comparison, rejects bad numbers ([f8d4281](https://github.com/felix-berlin/berliner-schnauze/commit/f8d4281c5e92b5d9c4971f6a1e6d6a1f12e08d28))
* **dev:** trash keeps lastmod, names the holder of a taken slug, live link follows the published page ([bddf092](https://github.com/felix-berlin/berliner-schnauze/commit/bddf092dca1c5b575fd33740af51a556f3e916b8))
* **dev:** valid translucent chart colors for admin rgb variables ([2af4bad](https://github.com/felix-berlin/berliner-schnauze/commit/2af4bad566c81fed2598fe2e644ffd1e2873a7d9))


### Features

* **dev:** admin stats page ([c82e635](https://github.com/felix-berlin/berliner-schnauze/commit/c82e635fd4258f0e761dffc89539d2c88056ef76))
* **dev:** admin stats page, trash and live link for the CMS ([#1903](https://github.com/felix-berlin/berliner-schnauze/issues/1903)) ([24528f6](https://github.com/felix-berlin/berliner-schnauze/commit/24528f6ff6fda652423928b8f9c29c1197cc70c7))
* **dev:** stats charts with chart.js ([835164e](https://github.com/felix-berlin/berliner-schnauze/commit/835164e244ffc5cb25809dea4126612e39286a83))
* **dev:** stats queries ([3a75039](https://github.com/felix-berlin/berliner-schnauze/commit/3a75039f07fce6825005baf3a18fa4dc77f0cf5b))
* **dev:** stats range helpers ([7333ffc](https://github.com/felix-berlin/berliner-schnauze/commit/7333ffc18dcb67551c3bd7234e0b0aae707ef968))
* **dev:** trash for words, live link and admin groups ([48d957c](https://github.com/felix-berlin/berliner-schnauze/commit/48d957cc3d38075e4fd3b960d0cfde822ebe651a))


### Performance Improvements

* **dev:** stats read word_feedback twice instead of four times ([3f8a0b1](https://github.com/felix-berlin/berliner-schnauze/commit/3f8a0b1b3919b4f554cb119e28e04666cd0afe70))

## [4.12.8](https://github.com/felix-berlin/berliner-schnauze/compare/v4.12.7...v4.12.8) (2026-11-19)


### Bug Fixes

* **deps:** repair lockfile entry for @rolldown/pluginutils ([#1904](https://github.com/felix-berlin/berliner-schnauze/issues/1904)) ([c731bc3](https://github.com/felix-berlin/berliner-schnauze/commit/c731bc3d9881ef253d74957adc24b950e47f6bdb))

## [4.12.7](https://github.com/felix-berlin/berliner-schnauze/compare/v4.12.6...v4.12.7) (2026-11-15)


### Bug Fixes

* **ci:** skip codecov without a token when the infisical step fails ([f1a4442](https://github.com/felix-berlin/berliner-schnauze/commit/f1a444205b375bf279635808b0fa8a205d78b19c))
* **dev:** apply review findings for trending sql, feedback delete and docs ([6b21394](https://github.com/felix-berlin/berliner-schnauze/commit/6b21394a5730b57cf5364d4c1b62f21970966271))
* **dev:** audit part 2 (advisories, CI secrets, trending SQL, feedback card, modals) ([#1884](https://github.com/felix-berlin/berliner-schnauze/issues/1884)) ([c0d2c0f](https://github.com/felix-berlin/berliner-schnauze/commit/c0d2c0f8120f2644be13f1838e782d7f33161c69))
* **dev:** size modals to their content unless they set a block size ([1b4c25d](https://github.com/felix-berlin/berliner-schnauze/commit/1b4c25da9c90afc248e07299d753e630e1cc80bc))


### Performance Improvements

* **word:** aggregate trending counts in SQL instead of loading every daily row ([2e43a60](https://github.com/felix-berlin/berliner-schnauze/commit/2e43a60028e7b6c90909150c916d8fc21fbbca5e))

## [4.12.6](https://github.com/felix-berlin/berliner-schnauze/compare/v4.12.5...v4.12.6) (2026-11-14)


### Bug Fixes

* **dev:** absolute word-of-the-day expiry, clean modal reopen, one Escape per flyout ([0eaad83](https://github.com/felix-berlin/berliner-schnauze/commit/0eaad83cb9216093e646c6ae44ba293ca3ce4d26))
* **dev:** answer 400 to an unparsable request URL instead of crashing ([549ef85](https://github.com/felix-berlin/berliner-schnauze/commit/549ef857832b49f9c4b8f273de5e2b54073c8555))
* **dev:** harden the modal reset, storage access and word-of-the-day expiry ([e992fdc](https://github.com/felix-berlin/berliner-schnauze/commit/e992fdc9876498c36ba5a32cb30d586ead94d937))
* **dev:** name the modal, announce result counts and manage filter focus ([7675346](https://github.com/felix-berlin/berliner-schnauze/commit/767534644949cf9a8ba47e919b7bde044c2574b1))
* **dev:** one client IP for Turnstile and limits, no bidi characters in comments ([7e67742](https://github.com/felix-berlin/berliner-schnauze/commit/7e67742dc90e2cdab3ca4647a00a093e997156c8))
* **search:** keep the / shortcut and list arrow keys out of form fields ([c840d89](https://github.com/felix-berlin/berliner-schnauze/commit/c840d894315bf6ced0042e67c6eaf9ed32ff5468))


### Performance Improvements

* **bon:** index bon_games by visitor and by status plus finish time ([725f1ae](https://github.com/felix-berlin/berliner-schnauze/commit/725f1aeefbde45dd6c5fa6565157c69d256e1a6e))

## [4.12.5](https://github.com/felix-berlin/berliner-schnauze/compare/v4.12.4...v4.12.5) (2026-11-14)


### Bug Fixes

* **anki:** restore the hover glow on the Lite/Full toggle ([05705d6](https://github.com/felix-berlin/berliner-schnauze/commit/05705d6b4e6a17942a5df1e535a1fa7b7bb82338))
* **bon:** ranking cells use .metric, the section card's .num hid them ([9e1581b](https://github.com/felix-berlin/berliner-schnauze/commit/9e1581b2b45a1ab462094edb66014352bdc5e703))
* **bon:** swallow the AbortError of a skipped view transition ([c265765](https://github.com/felix-berlin/berliner-schnauze/commit/c26576554442b3085cdab52307169f14a1f090a9))
* **bon:** textlink alignment sits on wrapper parts, not on the card and intro roots ([17974c0](https://github.com/felix-berlin/berliner-schnauze/commit/17974c02bc9c6665fd6fde05db3c4f5426e406be))
* **bon:** the card's feedback slot gets a data-slot wrapper ([0e8eac8](https://github.com/felix-berlin/berliner-schnauze/commit/0e8eac8a5759b00eed8351f8ce16a40d2b46da2e))
* **bon:** the intro name label is a bon-intro part so (optional) stays regular ([90a6d31](https://github.com/felix-berlin/berliner-schnauze/commit/90a6d311c3e3d29e1841b0c3a76b3ff8812b90f3))
* **bon:** the leaderboard motion object gets its own module name; confetti rule spacing ([e7caa81](https://github.com/felix-berlin/berliner-schnauze/commit/e7caa81944a88f9e59018d0367a5935d141abccf))
* **bon:** the leaderboard retry keeps its 0.5rem top margin ([e1ee60a](https://github.com/felix-berlin/berliner-schnauze/commit/e1ee60a9991c1a119e51c260226ec7fb73dcff0a))
* **bon:** word of the day clips its card again ([23c8da1](https://github.com/felix-berlin/berliner-schnauze/commit/23c8da1b7f5f45f7e0bbd3dc6a4152b61fbfa137))
* **ci:** generate the browser regex before the unit tests ([b6f91e3](https://github.com/felix-berlin/berliner-schnauze/commit/b6f91e3cd6f7b94ac9862b10bbdfcd3c9fb6b6a8))
* **dev:** button reads --button-font-size on every variant ([a072956](https://github.com/felix-berlin/berliner-schnauze/commit/a0729567c101e27b60ef7113ce1e20f1bcd02c70))
* **dev:** close layer gaps found in review ([7cc779d](https://github.com/felix-berlin/berliner-schnauze/commit/7cc779d57c76a3d3d29ff246a1a561c74f89b88f))
* **dev:** close stylelint gate bypasses ([3111258](https://github.com/felix-berlin/berliner-schnauze/commit/31112589a3cc630a43a5bd645f07900fd518bfb4))
* **dev:** fail the token build on malformed tokens ([66ea625](https://github.com/felix-berlin/berliner-schnauze/commit/66ea625c2bb6170bf797d61d72a968e00d7a72f7))
* **dev:** form fields follow the word page's dashed ring ([f82c097](https://github.com/felix-berlin/berliner-schnauze/commit/f82c0976e3722deba482ecda43c047b6900d8d9e))
* **dev:** give the skeleton shimmer its merge lead's colour (R13) ([7805c81](https://github.com/felix-berlin/berliner-schnauze/commit/7805c8186a82c155592f2b7194b7d8e102fc1ead))
* **dev:** keep generated tokens out of stylelint ([1374092](https://github.com/felix-berlin/berliner-schnauze/commit/1374092bfd4357332ffd3af18edcd23ef4f84686))
* **dev:** keep the BON CTA height and the toast button fill after the button move ([c3493fa](https://github.com/felix-berlin/berliner-schnauze/commit/c3493fa58d41fe8bb60536d96d7ffd3fc33b9f97))
* **dev:** keep the old 1rem small print and trim the section card (review 8a) ([cc0c59e](https://github.com/felix-berlin/berliner-schnauze/commit/cc0c59e2fe2bdb6236afda8cbaea53e5623ee31c))
* **dev:** keep the vote count in the feedback card header at 0.8rem ([11af51e](https://github.com/felix-berlin/berliner-schnauze/commit/11af51e355eaba83fc30ff3af34ee74022f997b8))
* **dev:** let the dropdown offset prop reach the panel ([3246893](https://github.com/felix-berlin/berliner-schnauze/commit/32468932cd9d0b8cdd72ada32d2e85b0179a1fbc))
* **dev:** main menu drops the top rule of its second column on wide panels ([936fea1](https://github.com/felix-berlin/berliner-schnauze/commit/936fea13d19444aaacae41d83a8a6aa6ea24df6b))
* **dev:** mark the ButtonWithStates slot wrapper and keep disabled filters disabled ([eb24694](https://github.com/felix-berlin/berliner-schnauze/commit/eb24694c3d5d931a4cafb95f2f85e8555ad7e8a8))
* **dev:** move the main menu hairline gap and modal backdrop timing into private properties ([9d209f7](https://github.com/felix-berlin/berliner-schnauze/commit/9d209f7f61f2f1f6e6b356716c8a5660c0dbe3d4))
* **dev:** remove remaining dark-mode shim from base styles ([6601823](https://github.com/felix-berlin/berliner-schnauze/commit/66018236975058c543b9f1fe05fd7b40770f22ab))
* **dev:** reseed e2e media under its own file names ([7881050](https://github.com/felix-berlin/berliner-schnauze/commit/788105051c171555799a44755d0e28552a15d776))
* **dev:** restore the 0.25rem gap of the search-modal close button ([4325ec0](https://github.com/felix-berlin/berliner-schnauze/commit/4325ec0103b0eeacb69e50233b1a311e9631b02d))
* **dev:** stop stylelint when the token ban list scrapes empty ([fd1c265](https://github.com/felix-berlin/berliner-schnauze/commit/fd1c2652842b3ac6470362faf3b701649c28c7ac))
* **dev:** stop the skeleton shimmer under reduced motion again ([2174b9f](https://github.com/felix-berlin/berliner-schnauze/commit/2174b9fa52ddfd9d3b8bcf9ad7bba2621875a914))
* **dev:** wrap the BadgeTag slot in its own data-slot element ([9366375](https://github.com/felix-berlin/berliner-schnauze/commit/93663751d51c712d06a0e6cab59dee788c56efa0))
* **search:** show the filter reset check only after a click ([a7317bd](https://github.com/felix-berlin/berliner-schnauze/commit/a7317bdadf0928b41c45b5a66b03361577d158a7))
* **toast:** keep toasts below the word tab bar on narrow screens ([59a42e1](https://github.com/felix-berlin/berliner-schnauze/commit/59a42e186343be4394353195794a0902e75eae25))
* **word:** a locked pressed choice keeps AA contrast ([4aa8db2](https://github.com/felix-berlin/berliner-schnauze/commit/4aa8db2287f1065af3c029b578bbe16ea60a842f))
* **word:** analysis card bodies get their layout back ([56d9ddb](https://github.com/felix-berlin/berliner-schnauze/commit/56d9ddb604a66894a7b87786fae5e8a4a3cba38e))
* **word:** drop content-visibility from the lower word page sections ([0acde37](https://github.com/felix-berlin/berliner-schnauze/commit/0acde3712e2c05ead1c16e361ed3d4e879cc9128))
* **word:** keep the 44px rows of the analysis links after the textlink move ([b54b478](https://github.com/felix-berlin/berliner-schnauze/commit/b54b47852f309edc2eb168fc5e487e02faffc1c0))
* **word:** keep the comment form's privacy link at 1rem ([c1bf81c](https://github.com/felix-berlin/berliner-schnauze/commit/c1bf81c4a5c8cdb6abf221d9e3f1e3a6375ff000))
* **word:** keep the comment list's button settings off the nested form ([d61ea69](https://github.com/felix-berlin/berliner-schnauze/commit/d61ea699362e38cdaa7641743d6cd8b5aa8db999))
* **word:** keep the scrollbar gutter on word pages ([3c2ba1d](https://github.com/felix-berlin/berliner-schnauze/commit/3c2ba1d848c45d193dbbcad9f33b91d904106c47))
* **word:** land section-card anchors below the tab bar again ([da6437b](https://github.com/felix-berlin/berliner-schnauze/commit/da6437b4668de7a38523c873fcd1531774ef16da))
* **word:** lower word page cards keep their shadows ([f600711](https://github.com/felix-berlin/berliner-schnauze/commit/f6007114b84be3c16af2e70c2c070043d73eeed0))
* **word:** restore the 3rem comment submit button ([289db70](https://github.com/felix-berlin/berliner-schnauze/commit/289db700400015a92be20d59efae5eedf2e0d4f7))
* **word:** textlink keeps a legacy gap when --textlink-gap is unset ([1f1d285](https://github.com/felix-berlin/berliner-schnauze/commit/1f1d285a0a4d169a6cbc8e4ab14390f0eff2f434))
* **word:** wash the Berolinismus badge in the word hero ([39cb7b0](https://github.com/felix-berlin/berliner-schnauze/commit/39cb7b0c090ec3c03ea5b892d16dde404d85b1a1))


### Performance Improvements

* **word:** skip rendering the lower word page sections until they come near ([c81b426](https://github.com/felix-berlin/berliner-schnauze/commit/c81b4267f36b8030305306c4a2459e345e1e87fe))

## [4.12.4](https://github.com/felix-berlin/berliner-schnauze/compare/v4.12.3...v4.12.4) (2026-11-13)


### Bug Fixes

* close audit findings in MCP, word list, JSON-LD and BON ([f4e4591](https://github.com/felix-berlin/berliner-schnauze/commit/f4e4591849bc9361af37754cbc168b3fa6a19e8f))

## [4.12.3](https://github.com/felix-berlin/berliner-schnauze/compare/v4.12.2...v4.12.3) (2026-11-13)


### Bug Fixes

* **api:** harden trending, BON finish and the rate limiter ([d41cf50](https://github.com/felix-berlin/berliner-schnauze/commit/d41cf50ba1e3b13694f4ddde60d180edd01301f7))
* **cms:** retention counters, slug redirects, catch-up hashing and readable comment mails ([dba584f](https://github.com/felix-berlin/berliner-schnauze/commit/dba584ff73308945002cba8898cc5d4e1b3bacf9))
* **images:** serve the OG image even when its cache dir is broken ([a614a45](https://github.com/felix-berlin/berliner-schnauze/commit/a614a455cb7c579f6ec7c754cbda54792c964615))

## [4.12.2](https://github.com/felix-berlin/berliner-schnauze/compare/v4.12.1...v4.12.2) (2026-11-12)


### Bug Fixes

* **search:** keep the clear button clickable while its icon swaps ([23d6b52](https://github.com/felix-berlin/berliner-schnauze/commit/23d6b5260304ecc6073d517087a3081910801ef0))
* **search:** migrate the old default sort and repair persisted filters ([a930c9b](https://github.com/felix-berlin/berliner-schnauze/commit/a930c9bb96454e6395e00cf5cdd6913630e4aaab))
* **search:** rank exact matches first and stop filters from dropping words ([9169938](https://github.com/felix-berlin/berliner-schnauze/commit/9169938d4d2d5041460c256bfbeddab157534f8b))

## [4.12.1](https://github.com/felix-berlin/berliner-schnauze/compare/v4.12.0...v4.12.1) (2026-11-12)


### Bug Fixes

* **bon:** keep the redeemed player name when starting a run ([9bece95](https://github.com/felix-berlin/berliner-schnauze/commit/9bece95ee011be2dc7e5a1ee7c0ebeb7fef7232c))

# [4.12.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.11.0...v4.12.0) (2026-11-12)


### Bug Fixes

* **bon:** block zyklon as a name ([167d67c](https://github.com/felix-berlin/berliner-schnauze/commit/167d67c6880649429a6005dad861a7348b5c1330))
* **bon:** bound the leaderboard morph wait, stop the fly-out widening the page, cut e2e games ([57e23b6](https://github.com/felix-berlin/berliner-schnauze/commit/57e23b6e7f95b54be6da5d4c4a2ba1bc5b896d9d))
* **bon:** break a full ranking tie by id, describe the stored card fields ([efa4969](https://github.com/felix-berlin/berliner-schnauze/commit/efa4969d251f418c98fb022e54c6d8d0bc3e9213))
* **bon:** catch Heil before any separator, fillers as spaces, AfDlerin, non-ASCII digits ([c1f91b7](https://github.com/felix-berlin/berliner-schnauze/commit/c1f91b7d0ab809fb73cf03a0154e52a1778f06ca))
* **bon:** catch spaced, article and variant Heil salutes ([d4b8511](https://github.com/felix-berlin/berliner-schnauze/commit/d4b851164f9f7df346be421d142fff61b2bb3c20))
* **bon:** close name filter bypasses and spare real names ([60bb1cc](https://github.com/felix-berlin/berliner-schnauze/commit/60bb1cc074e9f88dbfcecf0a41cef9104ddc0338))
* **bon:** close the last name filter gaps, count reports per IPv6 network ([81986d8](https://github.com/felix-berlin/berliner-schnauze/commit/81986d8ab420ec27352b05a8b34704e2c1f17beb))
* **bon:** count name reports once per client IP, not per cookie ([03725b0](https://github.com/felix-berlin/berliner-schnauze/commit/03725b0ff7901beb86fccec9ed1c5c283f9fb052))
* **bon:** crossfade only the rows on a period switch ([d4a9bca](https://github.com/felix-berlin/berliner-schnauze/commit/d4a9bca2d72655ddf8f1529a7d1d8b9183d57dce))
* **bon:** drop the confetti from the game result ([0bb04ef](https://github.com/felix-berlin/berliner-schnauze/commit/0bb04efd683e4558ecfa938cf0488ec052c7d46b))
* **bon:** filter the name in the result heading and the share view ([ed4c244](https://github.com/felix-berlin/berliner-schnauze/commit/ed4c244217843d49c101782157492a700d2e356c))
* **bon:** harden migration down, name check and batch cap ([7c2e444](https://github.com/felix-berlin/berliner-schnauze/commit/7c2e44495180a79483f94dfd58c176e728e4c379))
* **bon:** Heil only alone or before a far-right target ([58f44f3](https://github.com/felix-berlin/berliner-schnauze/commit/58f44f39881c087ba1f6c7542a2c76e52eaded97))
* **bon:** hide the card solution in public ids and serialize finish ([a56db93](https://github.com/felix-berlin/berliner-schnauze/commit/a56db93f1ae9d6792697aa2949e198e7f1f6eaa5))
* **bon:** hide the name editor on a result without rank ([6de8f8f](https://github.com/felix-berlin/berliner-schnauze/commit/6de8f8ff106583ae82f71979e81528c1208824ba))
* **bon:** ignore whitespace-only words and translations ([dd4b4d5](https://github.com/felix-berlin/berliner-schnauze/commit/dd4b4d54e31083b1a6c4ccddc60db53a8929c061))
* **bon:** keep a code player's name on a failed lookup, rename only finished games ([90e88c8](https://github.com/felix-berlin/berliner-schnauze/commit/90e88c882a79e4c1bbb51682963714923406bf9d))
* **bon:** keep a stored player name over Anonym and select only needed stats ([b375ade](https://github.com/felix-berlin/berliner-schnauze/commit/b375adea3d5b9ed0c77397be757c09526c047b47))
* **bon:** keep feedback advancing after an early tap ([15fa075](https://github.com/felix-berlin/berliner-schnauze/commit/15fa075c9f67d55f7fc68914d8f32276020ea604))
* **bon:** keep the 1488 and 444 catches across separators, clear the report set per test ([71d1f30](https://github.com/felix-berlin/berliner-schnauze/commit/71d1f300dd691d77a75a0fd2d96aa0777ae16b51))
* **bon:** keep the code on a failed link redeem and announce state changes ([f2090f0](https://github.com/felix-berlin/berliner-schnauze/commit/f2090f0c3fffe28ffb58ac46ff427d3774d46322))
* **bon:** label the result rank as all-time, keep one morph timing rule ([1ed5747](https://github.com/felix-berlin/berliner-schnauze/commit/1ed574725a7bce13b1b8d17ffd80f8db0a6c5aac))
* **bon:** make the player claim fail clean ([5f52681](https://github.com/felix-berlin/berliner-schnauze/commit/5f52681050fe86d56a04605d748959e91a05975e))
* **bon:** match blocked names as substrings with an allow list ([3426d66](https://github.com/felix-berlin/berliner-schnauze/commit/3426d66113fcd5b0f5b7137a9b05b66fb911d9a4))
* **bon:** match risky blocked words only as whole words ([b7ac5d0](https://github.com/felix-berlin/berliner-schnauze/commit/b7ac5d0b1f2f3682e61252410e61bbdb5a8640bd))
* **bon:** name a new code player after the latest claimed game ([0d33736](https://github.com/felix-berlin/berliner-schnauze/commit/0d33736ed733fab723bce2df6a01fa90586fde34))
* **bon:** point far-right names to exit help when renaming ([45bb6ab](https://github.com/felix-berlin/berliner-schnauze/commit/45bb6abac009b45ddd146eb6954fefa981eeac81))
* **bon:** polish leaderboard meta, report errors and labels ([58a7fd5](https://github.com/felix-berlin/berliner-schnauze/commit/58a7fd5aea419d3dea0ad43a2a0d2658daeeea2f))
* **bon:** rank a finished run like the week's leaderboard ([7b31bbe](https://github.com/felix-berlin/berliner-schnauze/commit/7b31bbead00a5e4f8996c338ff57d3b1af00481d))
* **bon:** recover from an empty stack ([4beb4be](https://github.com/felix-berlin/berliner-schnauze/commit/4beb4be01f7a5bc7662deed2f662117cf9d7107b))
* **bon:** replay a lost next or answer reply instead of locking the game ([0e9a428](https://github.com/felix-berlin/berliner-schnauze/commit/0e9a42897c4bc3bbe7b22e934bf1cb15e8212c35))
* **bon:** resume feedback after a locked swipe ([729b12e](https://github.com/felix-berlin/berliner-schnauze/commit/729b12efc46c7d19cd0dd3aeca640eee1bc19b9c))
* **bon:** serialize finish and guard stale replies ([9e271de](https://github.com/felix-berlin/berliner-schnauze/commit/9e271def897db8389bd9f4867049fbf92e873cdc))
* **bon:** serialize next and answer per game ([ab9bbf5](https://github.com/felix-berlin/berliner-schnauze/commit/ab9bbf598a669e2f5a0c85c1224eee7cf0e8a419))
* **bon:** share names outside Latin-1, store a link-like name as Anonym ([04d7ab8](https://github.com/felix-berlin/berliner-schnauze/commit/04d7ab8d8a3c8fa38c10d2e3b7a01e8fc21430bc))
* **bon:** share the game lock with finish ([8d82d54](https://github.com/felix-berlin/berliner-schnauze/commit/8d82d54e5c332045f9dcd9eacbd9ecade3aef722))
* **bon:** show no share-link name that holds bidi controls ([9cce128](https://github.com/felix-berlin/berliner-schnauze/commit/9cce12857401132d94f541abf5369693207fc38c))
* **bon:** show the full name, wrap "Namen ändern" to the next line ([1bc2988](https://github.com/felix-berlin/berliner-schnauze/commit/1bc2988895700a8f48c24af2961ccf2786721325))
* **bon:** show why a run was not saved and stop retrying refused calls ([77b81a7](https://github.com/felix-berlin/berliner-schnauze/commit/77b81a7287dd067762207258ff4764f5122468d7))
* **bon:** stop real-name exceptions and a trailing Heil from shielding far-right names ([86ed41f](https://github.com/felix-berlin/berliner-schnauze/commit/86ed41f906287dffb6d35465b9bb85138ba00fbe))
* **bon:** strip bidi controls from names, keep Anonym on the player, rename games one by one ([c32571b](https://github.com/felix-berlin/berliner-schnauze/commit/c32571baed38a511828291239afe818dbce66f78))
* **bon:** strip bidi controls from stored names on the way out ([baf8767](https://github.com/felix-berlin/berliner-schnauze/commit/baf87676729755fd06a9c87644731e2c61965a15))
* **bon:** strip the code fragment before validating it ([637296e](https://github.com/felix-berlin/berliner-schnauze/commit/637296e48dcc96e566926be14c52344cb3cf3ffd))
* **bon:** surface finish and cleanup errors, keep result without rank ([bb2cee5](https://github.com/felix-berlin/berliner-schnauze/commit/bb2cee59c2522b6d6206cecf882f6e6aeceb226a))
* **bon:** use the singular for one game in the leaderboard header ([062b3c2](https://github.com/felix-berlin/berliner-schnauze/commit/062b3c25c2afb46e69cf4c967ba0ad58e97d0fdd))
* **bon:** welcome a player named Anonym as Spieler ([5630dbf](https://github.com/felix-berlin/berliner-schnauze/commit/5630dbfc4476531f5a2f8ec97b74b75c7cb5692c))
* **bon:** word the loading state differently while finishing a run ([c95185a](https://github.com/felix-berlin/berliner-schnauze/commit/c95185aff209bb3f8d6fe29484bada945bd489e7))


### Features

* **bon:** add answer feedback with pausable timer ([89a0a34](https://github.com/felix-berlin/berliner-schnauze/commit/89a0a34b8b2c82c6677f47ce6df676742c99505b))
* **bon:** add motion with view transitions and animation-long input locks ([4ab2a58](https://github.com/felix-berlin/berliner-schnauze/commit/4ab2a58bbf1f29c1ecdead185f5ee3635e5fdef3))
* **bon:** add player code routes ([0136ea6](https://github.com/felix-berlin/berliner-schnauze/commit/0136ea6f92a8e41963ff970b79eb7fb4c41b60d3))
* **bon:** add server-side game rules ([0c02ce1](https://github.com/felix-berlin/berliner-schnauze/commit/0c02ce17ae2c12641d27c3e767d41868f26a4579))
* **bon:** add start, next and finish endpoints ([bfd8854](https://github.com/felix-berlin/berliner-schnauze/commit/bfd885497c5baeeca8e2f7dff5c952b4b133a08d))
* **bon:** add the bon-games collection ([fc9b585](https://github.com/felix-berlin/berliner-schnauze/commit/fc9b5857fc020ed1e5289f096b00bb946ed4377e))
* **bon:** add the bon-players collection ([a13a1cd](https://github.com/felix-berlin/berliner-schnauze/commit/a13a1cd9b426d5339a46da90083aebee2674f41c))
* **bon:** add the leaderboard endpoint ([9597b28](https://github.com/felix-berlin/berliner-schnauze/commit/9597b2857abaf102377108f8d6c5a971bca35973))
* **bon:** add the leaderboard page ([0287c26](https://github.com/felix-berlin/berliner-schnauze/commit/0287c265235d00b3674379f79830d7f48459e677))
* **bon:** add the name display and editor ([397e8e5](https://github.com/felix-berlin/berliner-schnauze/commit/397e8e50831d005ee2d93ae7fafad6ecb68d2033))
* **bon:** add the player code component ([347e70d](https://github.com/felix-berlin/berliner-schnauze/commit/347e70d29cab069b0074b2ca81e2376e35b53162))
* **bon:** add the player code format ([d222826](https://github.com/felix-berlin/berliner-schnauze/commit/d22282618fe130e0aef4ebb39c0d71fa6de89c24))
* **bon:** change the name on start, result and leaderboard ([22c86af](https://github.com/felix-berlin/berliner-schnauze/commit/22c86af9cf39cb6ba05af9d70f8d5b5e5739309b))
* **bon:** deal card batches on the server ([13d4f17](https://github.com/felix-berlin/berliner-schnauze/commit/13d4f179bacb71a931578cdb67a4d3571046bc03))
* **bon:** filter and report player names ([2627cf3](https://github.com/felix-berlin/berliner-schnauze/commit/2627cf358e2992645bf3c3e460167e59fc162a16))
* **bon:** play on server-dealt cards ([136399f](https://github.com/felix-berlin/berliner-schnauze/commit/136399f0b1e9a8fb1821342aba8c3896daf4e595))
* **bon:** point far-right names to exit help ([8b2607a](https://github.com/felix-berlin/berliner-schnauze/commit/8b2607a93b6aecedf1fd1ef77cca845c4f085789))
* **bon:** redesign the game card and HUD ([78e9cbd](https://github.com/felix-berlin/berliner-schnauze/commit/78e9cbd6e7a92c703643014aa606c2b239742ffe))
* **bon:** redesign the result screen ([769c7aa](https://github.com/felix-berlin/berliner-schnauze/commit/769c7aae7833eb456ab0e780e673a5463810897c))
* **bon:** redesign the start screen ([afee468](https://github.com/felix-berlin/berliner-schnauze/commit/afee468d4c21057862e011cb44e425bd5a2469d9))
* **bon:** rename a player through PATCH /api/bon/player ([d45f9cb](https://github.com/felix-berlin/berliner-schnauze/commit/d45f9cb9772e4fca765214045bfbcc0f4455dcd4))
* **bon:** restyle the player code card ([a79a905](https://github.com/felix-berlin/berliner-schnauze/commit/a79a90531495bb222c32749e24a311690789a508))
* **bon:** reveal each answer from the server ([c77c1d9](https://github.com/felix-berlin/berliner-schnauze/commit/c77c1d9f54b82ef2c294d9f1eb0b525572e747da))
* **bon:** show the placement on the result ([321fd90](https://github.com/felix-berlin/berliner-schnauze/commit/321fd90ec766388d59607bd03a307ce2986085c6))
* **dev:** seed a testwort with every detail-page section ([6ce2cc1](https://github.com/felix-berlin/berliner-schnauze/commit/6ce2cc1cc661c83fc053f7a8f8d10ee8940a6254))
* **dev:** seed audio and images for the testwort ([dcc9b91](https://github.com/felix-berlin/berliner-schnauze/commit/dcc9b91d305f8db95d7f7f17423f9c1a611d0a6c))


### Performance Improvements

* **bon:** send the result's leaderboard neighbours with the finish reply ([b0071a1](https://github.com/felix-berlin/berliner-schnauze/commit/b0071a10bbb0596245e208c960b2aa3a10c41fb0))

# [4.11.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.10.0...v4.11.0) (2026-11-09)


### Bug Fixes

* **dev:** decode the db name in the seed guard, derive seeded media and refresh the word page docs ([92e1ee8](https://github.com/felix-berlin/berliner-schnauze/commit/92e1ee843b5414f1f2a4f7b51dd036d9fe7d6030))
* **dev:** set all word-stats counters in the dev and e2e seeds ([e53df93](https://github.com/felix-berlin/berliner-schnauze/commit/e53df9302b35b2ebe25182c7bb673d7488d397e2))
* **seo:** longer word descriptions, a descriptive og image alt and no h2 for footer link lists ([884c7a7](https://github.com/felix-berlin/berliner-schnauze/commit/884c7a7d29666ff735ab4f7f37f5cbe440b97501))
* **seo:** quote the first example in word descriptions, trim meanings, describe the publisher and drop dead speakable and wrong audio type ([1582474](https://github.com/felix-berlin/berliner-schnauze/commit/1582474b29b017d84ea67136e3c55bc0dfb556e8))
* **word:** 44px hit area for theme links and scope the meanings label in e2e ([b97a224](https://github.com/felix-berlin/berliner-schnauze/commit/b97a2248a31468f2f7091a37f1195a1001d9dc30))
* **word:** 44px retry buttons in state boxes, test the voice, menu and comment error paths ([02db9cf](https://github.com/felix-berlin/berliner-schnauze/commit/02db9cf84fb182653ff393ed71097f68c526519b))
* **word:** 44px source links, stricter 44px sweep, document tab-order deviation ([dc5a747](https://github.com/felix-berlin/berliner-schnauze/commit/dc5a747ef40596f90d67755f231bacfcd4f8c7e1))
* **word:** 44px touch targets for sidebar, category and learn-more links ([15a0e23](https://github.com/felix-berlin/berliner-schnauze/commit/15a0e23937cda4a494ee05414c4705ec2d431a2b))
* **word:** amazon host check and shelf spacing ([b4b7245](https://github.com/felix-berlin/berliner-schnauze/commit/b4b7245e5511bc705d636eace66d025ecb16a9f6))
* **word:** comment captcha channel, error reasons and touch targets ([1003bd7](https://github.com/felix-berlin/berliner-schnauze/commit/1003bd7308d66db1b8a695b98e5207c9acaf5eca))
* **word:** comment sort chip stacking and wait status ([9867a83](https://github.com/felix-berlin/berliner-schnauze/commit/9867a836774f580d53f8039d97e0828b6125c44a))
* **word:** full-bleed mobile tab bar and pulse click target ([cdb9847](https://github.com/felix-berlin/berliner-schnauze/commit/cdb98471f08dfcace6d780cda104387cdaecfafd))
* **word:** keep poll focus on failed votes and drop the half with Woanders ([af26016](https://github.com/felix-berlin/berliner-schnauze/commit/af26016547a543816f66f1a77aca90c18c15864c))
* **word:** keep retry focus, show server reason inline, ask the half again after Woanders ([89c04fd](https://github.com/felix-berlin/berliner-schnauze/commit/89c04fd2abda741f826d53046bc22869ed1c7cec))
* **word:** keep the dashed outline on the guessed word type badge ([383acf4](https://github.com/felix-berlin/berliner-schnauze/commit/383acf40b538d0d297b1ea53ac2f51eae16ea9f8))
* **word:** keep the scroll-spy band non-empty on short viewports and re-init on resize ([9ceb6d1](https://github.com/felix-berlin/berliner-schnauze/commit/9ceb6d16cc356796439e2dbdf1fad5ff323fee24))
* **word:** letter tiles target always exists, four frequency labels, drop dead helper ([f77ef7f](https://github.com/felix-berlin/berliner-schnauze/commit/f77ef7fdf695825ca6d18f0cdd2127f74d983626))
* **word:** lightbox overlay token and focus rings ([a538dfd](https://github.com/felix-berlin/berliner-schnauze/commit/a538dfd1c9d967a78acb580f237db8cf0ec60043))
* **word:** lightbox tokens, breakpoints and tracking ([05cde04](https://github.com/felix-berlin/berliner-schnauze/commit/05cde0471d6405620565d676fc852037d70ef1a1))
* **word:** lock style for aria-disabled text links, wait for island hydration in e2e ([828ba71](https://github.com/felix-berlin/berliner-schnauze/commit/828ba719b1d154ec57a1d90c752779a131e57447))
* **word:** next-links copy, book note, focus ring and section visibility ([936537c](https://github.com/felix-berlin/berliner-schnauze/commit/936537ccdcd9739b9cb045f28180f5fe76bab8b2))
* **word:** no hover glow on aria-disabled controls ([92e90cc](https://github.com/felix-berlin/berliner-schnauze/commit/92e90cc2d30da3f36c184acde45461c740bae955))
* **word:** put the hero actions under the headword in narrow containers ([86f2f8f](https://github.com/felix-berlin/berliner-schnauze/commit/86f2f8f966d174d971f23b3960de05d4f8aae464))
* **word:** render the lightbox on the server, preload only the visible first image and size book covers ([9b7291e](https://github.com/felix-berlin/berliner-schnauze/commit/9b7291e5c6df7a70b9a55aab6660848f45aaeced))
* **word:** reset pulse stats in the e2e seed ([20d70cc](https://github.com/felix-berlin/berliner-schnauze/commit/20d70ccff2811b4db23aad35e1a7e134546edf27))
* **word:** scroll-spy below the sticky header, word breakpoint key, amazon.cn ([5e10ffd](https://github.com/felix-berlin/berliner-schnauze/commit/5e10ffdab622de90fee182fcd54c958502c3b98e))
* **word:** speakable selectors, SectionCard test and cleanup ([d650b93](https://github.com/felix-berlin/berliner-schnauze/commit/d650b936ce67ff2998ab8e325720f59dece62809))
* **word:** surface share, copy, audio and comment errors, keep focus in comment panels and type trends ([4ca3cff](https://github.com/felix-berlin/berliner-schnauze/commit/4ca3cffcfa30cb97f1e2fac5c9e8741a6d82bd07))
* **word:** trend badge order, touch targets and robust e2e ([54cc0b3](https://github.com/felix-berlin/berliner-schnauze/commit/54cc0b3d3f2f8cd4d4433cebaa5a2a8a275f4851))


### Features

* **dev:** add dev-only testwort seed with every word field ([a619d78](https://github.com/felix-berlin/berliner-schnauze/commit/a619d78ac0981b0644c4b13c92a19c2cce1305ae))
* **word:** compact horizontal book cards from 808px ([b80dd8e](https://github.com/felix-berlin/berliner-schnauze/commit/b80dd8e653ada5e557ceffd68eedadbd907249d9))
* **word:** hint Strg+Enter in the comment form with .c-kbd ([2f3820c](https://github.com/felix-berlin/berliner-schnauze/commit/2f3820c8d1fed4f6fedec13ed7f6ee54899e95aa))
* **word:** move dislike from hover into the actions menu ([c78baa8](https://github.com/felix-berlin/berliner-schnauze/commit/c78baa899f649ffd91c525a7cda791c0dd430560))
* **word:** rate comments up and down and add the comment menu ([018c339](https://github.com/felix-berlin/berliner-schnauze/commit/018c339c7749648cfa12dc79bc86d7d711e8b187))
* **word:** show like and dislike side by side again ([761c13c](https://github.com/felix-berlin/berliner-schnauze/commit/761c13c236212136d334461d472f97cdc83f0cf5))
* **word:** show themes in their own row below the hero badges ([12b3f1f](https://github.com/felix-berlin/berliner-schnauze/commit/12b3f1f8204694546242673c38a31e1db8c66354))
* **word:** start the poll directly after the vote ([4c12042](https://github.com/felix-berlin/berliner-schnauze/commit/4c120421d0a8d55f5fdecd34a4d8ff5ed7f26ab9))
* **word:** trend box and badge ([7a5c6d4](https://github.com/felix-berlin/berliner-schnauze/commit/7a5c6d440495014b761adc2ad435e623e48cf7b6))
* **word:** v3 audio buttons ([a70e4a3](https://github.com/felix-berlin/berliner-schnauze/commit/a70e4a350f8a93cd217c4213423714da3d673ade))
* **word:** v3 books, neighbourhood and next links ([49a215c](https://github.com/felix-berlin/berliner-schnauze/commit/49a215ceb967b33b498bfeedbcc0e3e6fd5a07dc))
* **word:** v3 comments and page states ([26ff7c4](https://github.com/felix-berlin/berliner-schnauze/commit/26ff7c4c7f5a880d476b9be0003e1ccc821b4fcb))
* **word:** v3 etymology and examples cards ([9dc57a2](https://github.com/felix-berlin/berliner-schnauze/commit/9dc57a28240aa4b4db8d8aa2e208e996796c7e0f))
* **word:** v3 hero with meanings, badges and reactions ([6464702](https://github.com/felix-berlin/berliner-schnauze/commit/6464702549ae3f2775443a72e5294cd6045be04a))
* **word:** v3 image strip and lightbox ([a58196d](https://github.com/felix-berlin/berliner-schnauze/commit/a58196d2f151578d5a9d5c32617c8f9bd85fef36))
* **word:** v3 language analysis band ([7d5e13a](https://github.com/felix-berlin/berliner-schnauze/commit/7d5e13acc1362b01b35a0da3b26ec781a13a9b18))
* **word:** v3 page shell with tab bar and anchors ([9c01c46](https://github.com/felix-berlin/berliner-schnauze/commit/9c01c467acc5e811e312361ebfdb814cfe37a9f1))
* **word:** v3 poll ([6f915a5](https://github.com/felix-berlin/berliner-schnauze/commit/6f915a54b4b11452279912b3ac8d7d42a56d884c))

# [4.10.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.9.1...v4.10.0) (2026-11-07)


### Bug Fixes

* **dev:** import the sentry integration as default export ([c51b48c](https://github.com/felix-berlin/berliner-schnauze/commit/c51b48cdba3f100888e6dcd81db6b9dda80f84fa))


### Features

* **dev:** add @sentry/astro server SDK and drop direct @sentry/browser ([23e0f3d](https://github.com/felix-berlin/berliner-schnauze/commit/23e0f3dc2f07db19cb430147d06836c3a5014c64))

## [4.9.1](https://github.com/felix-berlin/berliner-schnauze/compare/v4.9.0...v4.9.1) (2026-11-06)


### Bug Fixes

* **dev:** use matomo's own opt-out cookie again ([a80957b](https://github.com/felix-berlin/berliner-schnauze/commit/a80957b89b9a11b4dec596c21c6098f0a0bc5581))

# [4.9.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.8.0...v4.9.0) (2026-11-06)


### Bug Fixes

* **deps:** harden privacy changes after review ([e011431](https://github.com/felix-berlin/berliner-schnauze/commit/e0114314b984832adace28d19c9cc70d15270d72))
* **dev:** surface failed bulk deletes and share cleanup helpers ([4f88e2a](https://github.com/felix-berlin/berliner-schnauze/commit/4f88e2a92ec5c7f8d976dfb42209c1007a9333e3))
* **word:** dedupe word pulses on the server ([5bafd3f](https://github.com/felix-berlin/berliner-schnauze/commit/5bafd3fb5e682379ad01f53bb15f5e66629e1180))
* **word:** hash voter ids and load Turnstile on first form focus ([abc6ddf](https://github.com/felix-berlin/berliner-schnauze/commit/abc6ddf7061d76db3d033f4fe81b344655c94a30))
* **word:** point privacy links at numbered section anchors ([e2d50d2](https://github.com/felix-berlin/berliner-schnauze/commit/e2d50d235068aa765ff5103e9ff42aa10f0d17c6))


### Features

* add Matomo opt-out and stop reading browser features ([90470c1](https://github.com/felix-berlin/berliner-schnauze/commit/90470c18382671c20a8b17066eb6657010493700))
* add retention job for suggestions and comments ([598f4f7](https://github.com/felix-berlin/berliner-schnauze/commit/598f4f7f6185b482bd4c43c3c6cd71dd12fcc664))
* **word:** harden word feedback privacy ([ad96da3](https://github.com/felix-berlin/berliner-schnauze/commit/ad96da3fbc863b9b98d625e38f23122ff6efb99c))

# [4.8.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.7.0...v4.8.0) (2026-11-05)


### Bug Fixes

* **word:** cache trending per type and days, log dropped pulses ([e3a9f55](https://github.com/felix-berlin/berliner-schnauze/commit/e3a9f55d2eaf1d64b5207f9acbc4f417a8d76261))
* **word:** correct the trending route in the docs and cover the pulse fallbacks ([b70d2f9](https://github.com/felix-berlin/berliner-schnauze/commit/b70d2f925f52c4bf34df44fb7d2b63e59d99ad66))
* **word:** delete a word's stats with the word ([e40f172](https://github.com/felix-berlin/berliner-schnauze/commit/e40f1729398a74704f8d72610ef300aad67dc12a))
* **word:** index the stats day and drop its timestamps ([c2964c6](https://github.com/felix-berlin/berliner-schnauze/commit/c2964c611a25d920968e773d11f92b980635a61b))
* **word:** rank only viewed words as engaged ([57dc731](https://github.com/felix-berlin/berliner-schnauze/commit/57dc731659a143edcceb30f9f6ed23419e6758a5))
* **word:** sort the pulse test keys and bound the word id ([de7049e](https://github.com/felix-berlin/berliner-schnauze/commit/de7049ebae51de44ac6548126c91a56d37be9b5e))


### Features

* **word:** add the berlin day and trending rank functions ([b7983f2](https://github.com/felix-berlin/berliner-schnauze/commit/b7983f22fa59c974c1ed0a157a043753c0905db6))
* **word:** add the daily word stats collection ([b380959](https://github.com/felix-berlin/berliner-schnauze/commit/b3809590a951fdfc63f337afb4665dd1f7295cb1))
* **word:** add the trending words endpoint ([ad1de5a](https://github.com/felix-berlin/berliner-schnauze/commit/ad1de5afc049c559bd1fe5d06dbd945b2d929ef8))
* **word:** add the word pulse reporting endpoint ([7a99718](https://github.com/felix-berlin/berliner-schnauze/commit/7a997184d207c4e56ad62a5e4c607d66c13b2716))
* **word:** aggregate the trending lists ([4c14cfd](https://github.com/felix-berlin/berliner-schnauze/commit/4c14cfd9ebf39529d8374e973d8bfa6c4eae40fa))
* **word:** report word views and interactions from the browser ([6b70cda](https://github.com/felix-berlin/berliner-schnauze/commit/6b70cda1f0171a02e92c1ad9e91858448dce236e))

# [4.7.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.6.0...v4.7.0) (2026-11-03)


### Bug Fixes

* **word:** attach the stored profile to the usage vote ([dd34da3](https://github.com/felix-berlin/berliner-schnauze/commit/dd34da3f26c453714f2fbce7a01c2ec8d3fcd7ab))
* **word:** clear half whenever origin is not grewUp ([e8a5cc7](https://github.com/felix-berlin/berliner-schnauze/commit/e8a5cc79a3dff852097f69fe765ee57cae8767c6))
* **word:** cover locality dots, drop stale locality highlight, rename --kiez modifier ([ac4ced7](https://github.com/felix-berlin/berliner-schnauze/commit/ac4ced77dfbb686890d63056a524ac4e3a76727a))
* **word:** delete a word's feedback with the word ([c5ebabb](https://github.com/felix-berlin/berliner-schnauze/commit/c5ebabb3029513723d3b6362d8feffff07e20fc6))
* **word:** fit full district names on the Berlin map and list first on narrow screens ([4d7be93](https://github.com/felix-berlin/berliner-schnauze/commit/4d7be93e589fc5158f8545f5aacd598b2fd75a06))
* **word:** harden word feedback after branch review ([0827673](https://github.com/felix-berlin/berliner-schnauze/commit/0827673f4a23c177188a129c3da934a4deaeb5a9))
* **word:** harden word feedback profile parsing ([2c65c51](https://github.com/felix-berlin/berliner-schnauze/commit/2c65c51e5380d65d47ff3f9b887b15862df3a280))
* **word:** keep focus on the thumb buttons while a vote is pending ([07ce97c](https://github.com/felix-berlin/berliner-schnauze/commit/07ce97c76eec59ce178c377ab3b62560c7abe5fd))
* **word:** make Berlin area map accessible ([0df2a09](https://github.com/felix-berlin/berliner-schnauze/commit/0df2a0942b89f2ee14950863c79a8e4076ad8d35))
* **word:** make Brandenburg label readable when selected ([346d170](https://github.com/felix-berlin/berliner-schnauze/commit/346d1704e475e1016e64336cb3df1cf81f468c0d))
* **word:** make the feedback down migration idempotent and the e2e pick work on narrow cards ([176aa22](https://github.com/felix-berlin/berliner-schnauze/commit/176aa22791f0a8a87c5e949e841618464e2d61ee))
* **word:** make word-feedback migration down re-runnable ([47f845e](https://github.com/felix-berlin/berliner-schnauze/commit/47f845e71cce1d09273d8fdbc712c05bc9138e99))
* **word:** manage focus in the feedback card ([aefe833](https://github.com/felix-berlin/berliner-schnauze/commit/aefe833afe283a29ea1f1b27879acdf3c3634e8e))
* **word:** only apply feedback responses for the loaded word ([cb17dca](https://github.com/felix-berlin/berliner-schnauze/commit/cb17dcaae267289021512a0430486841cbe9bd4e))
* **word:** rate-limit GET word-feedback and run its queries concurrently ([e83db50](https://github.com/felix-berlin/berliner-schnauze/commit/e83db508be4dc9a42374a95a2d54c29f4f0b66bb))
* **word:** satisfy vue-tsc in the feedback components ([fb28235](https://github.com/felix-berlin/berliner-schnauze/commit/fb2823541ba9786303858215158abb106c30c344))
* **word:** share the in-flight feedback load and keep newer vote state ([24585a2](https://github.com/felix-berlin/berliner-schnauze/commit/24585a225f862e15c3177bf998611eba05dc9a5a))
* **word:** show the daily-cap message instead of a generic save error ([f3a0310](https://github.com/felix-berlin/berliner-schnauze/commit/f3a031064ead107d2ae651759b3f1a034b7b2397))


### Features

* **cms:** show word feedback counts in the word sidebar ([6d73775](https://github.com/felix-berlin/berliner-schnauze/commit/6d737757f26b038a3c1d346a2500fa6fd2bbc9f4))
* **word:** add an optional Kiez step with the Ortsteile ([ca23323](https://github.com/felix-berlin/berliner-schnauze/commit/ca2332364ca3f9d18d0ab35f005b0ed94bd71f41))
* **word:** add Berlin area map with east/west split districts ([9e5ef83](https://github.com/felix-berlin/berliner-schnauze/commit/9e5ef83f47724ca1ba43476d443ba56fd30020fa))
* **word:** add like/dislike to the word hero ([8d69aaa](https://github.com/felix-berlin/berliner-schnauze/commit/8d69aaace43e7b2de74a9cbcd2a708164cf485e6))
* **word:** add Sagste det noch? card to word pages ([c511de5](https://github.com/felix-berlin/berliner-schnauze/commit/c511de5ba2d6136bc0b55bc8dd1b22650c6ce795))
* **word:** add word feedback API ([8ee88cc](https://github.com/felix-berlin/berliner-schnauze/commit/8ee88ccfb102ce1826f716c1ddfd2c12866370a9))
* **word:** add word feedback store and profile ([73aeba1](https://github.com/felix-berlin/berliner-schnauze/commit/73aeba1ea33c84f67e328803831560451186b153))
* **word:** add word-feedback collection and shared options ([777f105](https://github.com/felix-berlin/berliner-schnauze/commit/777f1054dd87e13bddb55e01763e895dd8d654ad))
* **word:** clickable step dots while editing, uppercase question headings, step enter animation ([0fcf864](https://github.com/felix-berlin/berliner-schnauze/commit/0fcf86487ea701352f4508e403bcc0842a824a9d))
* **word:** unify word page controls and redesign poll, voting and comments ([5fc5a65](https://github.com/felix-berlin/berliner-schnauze/commit/5fc5a65e4211881ecf631ed999690657713e90d9))
* **word:** use the 12 current Bezirke on the area map ([ff9de32](https://github.com/felix-berlin/berliner-schnauze/commit/ff9de329124ef7cfa227a5c103bb2edd1bb77de2))

# [4.6.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.5.0...v4.6.0) (2026-11-03)


### Bug Fixes

* **word:** derive the suggestion lock from the word and harden the hooks ([6d5166f](https://github.com/felix-berlin/berliner-schnauze/commit/6d5166f2fe9642b953d6feb008b33b5cbacd0584))


### Features

* **word:** adopt suggestions as draft words and lock them once published ([00c331d](https://github.com/felix-berlin/berliner-schnauze/commit/00c331da4fb7937d18bf93aa82e5ae2ae48f6a9a))

# [4.5.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.4.1...v4.5.0) (2026-11-03)


### Bug Fixes

* **ci:** keep agent and e2e runs out of the production Matomo ([81c5bee](https://github.com/felix-berlin/berliner-schnauze/commit/81c5bee4a35d5dc869e33250bc1e7541bc28e17f))
* **cms:** hide suggestion senders from MCP by field access, log the real tool name ([17c7023](https://github.com/felix-berlin/berliner-schnauze/commit/17c70235ecefeef03bcfe405b043091221cf91e2))
* **dev:** harden the worktree scripts and correct the setup docs ([510ca80](https://github.com/felix-berlin/berliner-schnauze/commit/510ca80373f18a6f97e0521057338e4d65098d3a))
* **dev:** skip migrate in the worktree setup once cms:dev pushed the schema ([ea2f61e](https://github.com/felix-berlin/berliner-schnauze/commit/ea2f61ec80b0017d6725a9342c639be248628c1c))


### Features

* **cms:** harden the MCP endpoint and add the payload client config ([ef369a4](https://github.com/felix-berlin/berliner-schnauze/commit/ef369a45f6fc9b88936885066bc7efa7e82607e0))
* **dev:** set up every Orca worktree with its own database from a template ([70fc466](https://github.com/felix-berlin/berliner-schnauze/commit/70fc466c8c470d7ad79349f42bb2a37eb69da13e))

## [4.4.1](https://github.com/felix-berlin/berliner-schnauze/compare/v4.4.0...v4.4.1) (2026-11-03)


### Bug Fixes

* **seo:** give words without meanings a plain description ([516d9d5](https://github.com/felix-berlin/berliner-schnauze/commit/516d9d58e4ac34d8cf038e172f271ab4d6313b78))

# [4.4.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.3.0...v4.4.0) (2026-11-02)


### Bug Fixes

* **analytics:** exclude the Anubis host as Matomo referrer ([7c3c893](https://github.com/felix-berlin/berliner-schnauze/commit/7c3c893b2a50962485fec4ded887b75d7789e911))
* **cms:** list the word meta migration before the later MCP one ([cb0cdb8](https://github.com/felix-berlin/berliner-schnauze/commit/cb0cdb8f562e86ccf9901e586c9119d8845dab74))
* **seo:** batch IndexNow pings, share the etymology check between CMS and site ([cc8cd5f](https://github.com/felix-berlin/berliner-schnauze/commit/cc8cd5fd3932354ebc82000dfdf1aaedb3f6f83e))
* **seo:** satisfy typecheck and lint, cover llms.txt, indexnow.txt and the charset fix ([6b1c807](https://github.com/felix-berlin/berliner-schnauze/commit/6b1c8077407116ca97df1e986838342ccfae1991))


### Features

* **seo:** block AI training and unverified crawlers in robots.txt ([52840cf](https://github.com/felix-berlin/berliner-schnauze/commit/52840cfcf42e0b8b688a8a2eac8cfa61d775bb10))
* **seo:** build word title and description from what the entry has ([84b9b5e](https://github.com/felix-berlin/berliner-schnauze/commit/84b9b5e3c33d079a7c330f4be6b9c1be211bb265))
* **seo:** declare Content-Signal search=yes, ai-input=yes, ai-train=no ([300ba1d](https://github.com/felix-berlin/berliner-schnauze/commit/300ba1da68c76a02179649cb7765c60c8ba0d43c))
* **seo:** ping IndexNow when public content is published, changed or removed ([1375dc6](https://github.com/felix-berlin/berliner-schnauze/commit/1375dc64e8abbb1b31d625ab9b57c09bd73e98fa))
* **seo:** serve llms.txt dynamically, add security.txt and tdmrep ([81129e3](https://github.com/felix-berlin/berliner-schnauze/commit/81129e36910110be2baa62c4f9673dec98678382))
* **word:** prefer the editorial word type, mark the automatic one ([19caf98](https://github.com/felix-berlin/berliner-schnauze/commit/19caf988dabe637d83a966be08fef3c649624ca3))

# [4.3.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.2.1...v4.3.0) (2026-11-02)


### Bug Fixes

* **cms:** keep the MCP plugin out of the site bundle ([b5e973f](https://github.com/felix-berlin/berliner-schnauze/commit/b5e973f21f90ed4324593ecf5a1cf51c5ec84d33))


### Features

* **cms:** add MCP endpoint for words and suggestions ([08900d0](https://github.com/felix-berlin/berliner-schnauze/commit/08900d0eff0ff808af03ab114a0bd1bf2459990d))

## [4.2.1](https://github.com/felix-berlin/berliner-schnauze/compare/v4.2.0...v4.2.1) (2026-11-01)


### Bug Fixes

* **ci:** drop the age gate for the upgrade test's base install via pnpm config instead of script logic ([18f34c0](https://github.com/felix-berlin/berliner-schnauze/commit/18f34c05e1a7ba43c70d039a49e01c94cd98eb76))
* **ci:** install corepack in the CMS image, Node 25+ no longer bundles it ([d638f5c](https://github.com/felix-berlin/berliner-schnauze/commit/d638f5c5f905ca3f72926b56c7513e1810f5fe3a))
* **ci:** patch-only automerge, grouped Renovate updates, weekday night schedule ([9dc9d17](https://github.com/felix-berlin/berliner-schnauze/commit/9dc9d17b359178ff493f068c156ec26c56bb79ad))
* **ci:** Renovate review fixes, no automerge for actions/docker, react/next with payload ([f5bc452](https://github.com/felix-berlin/berliner-schnauze/commit/f5bc45231520c9c63b2fecb60a789ffbd22bc016))
* **ci:** repair lockfile that broke the release, hold Renovate back until packages pass pnpm's age gate ([602ce35](https://github.com/felix-berlin/berliner-schnauze/commit/602ce352fa94f65d911f87a498ae78a9d5ec1de3))
* **ci:** shorter Renovate release age for minor/major updates ([9a360f7](https://github.com/felix-berlin/berliner-schnauze/commit/9a360f77e386f4968191e78f2cc1dc928db5273b))
* **ci:** skip migration upgrade test when the base lockfile violates the age gate, document Renovate rules ([ec33ff1](https://github.com/felix-berlin/berliner-schnauze/commit/ec33ff192e70d5250cfd2739df6411addda8b9be))

# [4.2.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.1.4...v4.2.0) (2026-10-31)


### Bug Fixes

* **cms:** restore importMap.js, it was committed by accident ([efb1e93](https://github.com/felix-berlin/berliner-schnauze/commit/efb1e9367a6acfe9fab577fcff1b79e65721304d))
* **cms:** type verifyDb so the CMS image builds, and keep the formatter off importMap.js ([bbde436](https://github.com/felix-berlin/berliner-schnauze/commit/bbde436ccf0aff2eecc02f6545ceb5759c30e6e6))
* **dropdown:** don't pull focus back to the trigger after a click outside ([deaa26d](https://github.com/felix-berlin/berliner-schnauze/commit/deaa26dbefe9a133b97ae5495c783a8442011fd3))
* **toast:** show top toasts below the sticky header ([6ad71d7](https://github.com/felix-berlin/berliner-schnauze/commit/6ad71d7a420246a505812ba8796224cb36f54ae8))
* **word:** announce comment counter only near the limit ([0125ee3](https://github.com/felix-berlin/berliner-schnauze/commit/0125ee31f40495de9e82729bf9cdc9d655c34d2b))
* **word:** bound the comment edit key and correct comment notes ([a07cc14](https://github.com/felix-berlin/berliner-schnauze/commit/a07cc14dfc8569e71accdca1babfb40841a72b9a))
* **word:** cap vote changes per comment and the auto-hide threshold ([663903f](https://github.com/felix-berlin/berliner-schnauze/commit/663903f54602789758a712389cb5d66062f476cc))
* **word:** count concurrent comment votes and mail editors in the background ([a3b21d0](https://github.com/felix-berlin/berliner-schnauze/commit/a3b21d07006c30650ccba1b82451072dfc425e85))
* **word:** dedupe paged comments and share toast/token logic ([ff76de7](https://github.com/felix-berlin/berliner-schnauze/commit/ff76de75bba77cf3b1608e83dea45173d0c2dac7))
* **word:** delete comments with their word and cover mail counts ([f9b0df1](https://github.com/felix-berlin/berliner-schnauze/commit/f9b0df18d929425bcf68221048df93fb9c1ab1cc))
* **word:** flag domains followed by any non-domain character ([a0f5aa1](https://github.com/felix-berlin/berliner-schnauze/commit/a0f5aa1791cd918960257156fcc5e6ec597442e7))
* **word:** harden comment reports, votes and editor mails against abuse ([6b13bfd](https://github.com/felix-berlin/berliner-schnauze/commit/6b13bfd1a662bbb2535e3be981078f033656bd3d))
* **word:** hide report button on the visitor's own comments ([3c7620a](https://github.com/felix-berlin/berliner-schnauze/commit/3c7620aec2e21601ef77869b0dd7ada04ce63644))
* **word:** highlight a comment when its timestamp link is clicked ([effb535](https://github.com/felix-berlin/berliner-schnauze/commit/effb535055ebed84faf0176ebc90d85ae079dfdf))
* **word:** hold comments with a link in the name, anchor ids on headings ([4c25acc](https://github.com/felix-berlin/berliner-schnauze/commit/4c25acc62073828006c80b2d0fe741371a240be2))
* **word:** keep self-deleted comments out of the review queue ([89654af](https://github.com/felix-berlin/berliner-schnauze/commit/89654af758524232b47d6b8d68eea107b97fa913))
* **word:** keep the comment link check linear ([41f1314](https://github.com/felix-berlin/berliner-schnauze/commit/41f1314807c6bce795af39558ebf6be093668171))
* **word:** listen for hashchange without touching window during ssr ([f7a24df](https://github.com/felix-berlin/berliner-schnauze/commit/f7a24df255f0dcb1795db30847bc757dbbae1ca0))
* **word:** lower the comment minimum to 5 characters ([fc999a3](https://github.com/felix-berlin/berliner-schnauze/commit/fc999a33286b2058f7ce694f71dc45a97fa58f31))
* **word:** match only the real unique violation in comment votes and reports ([5f9da5b](https://github.com/felix-berlin/berliner-schnauze/commit/5f9da5b735f208df617abbdc5a4d56c0cc9b171c))
* **word:** recover from failed comment loads and captcha errors ([a857d86](https://github.com/felix-berlin/berliner-schnauze/commit/a857d86129e0d077927961cedcbf6df97c7c85e4))
* **word:** require 10 characters per comment and drop the number from the hint ([d71828c](https://github.com/felix-berlin/berliner-schnauze/commit/d71828c507ebeebf8e06534b98b2dd18e9e1ca6e))
* **word:** reword the empty comments state ([ecd86bd](https://github.com/felix-berlin/berliner-schnauze/commit/ecd86bddaf62add7aee199e0fa8773c2162e89dd))
* **word:** stop comment cards overlapping and align the section with the design system ([96fb7f0](https://github.com/felix-berlin/berliner-schnauze/commit/96fb7f0e1d1d1675fced17d162a2845ace8ccf79))
* **word:** surface db errors and check the word in comment get ([27a94b9](https://github.com/felix-berlin/berliner-schnauze/commit/27a94b9cf43fcd8ebbadc560b2ae5cf2d2618454))
* **word:** tick comment edit window with useIntervalFn ([e755ca3](https://github.com/felix-berlin/berliner-schnauze/commit/e755ca39049b7a412f0c79f61d378b8fa5389d5f))
* **word:** type comment status in recount ([efd353c](https://github.com/felix-berlin/berliner-schnauze/commit/efd353c3af604e562d8292acc368587d458c9155))
* **word:** wipe deleted comments, anonymous placeholders, report double-submit, reply guard ([176e8e9](https://github.com/felix-berlin/berliner-schnauze/commit/176e8e9a090261ae00eae1550e8883e435571efc))


### Features

* **word:** add comment collections in payload ([22644e7](https://github.com/felix-berlin/berliner-schnauze/commit/22644e7a192f042d37c4607b7b286290f9976bd9))
* **word:** add comment list and create api ([2701085](https://github.com/felix-berlin/berliner-schnauze/commit/270108519de13d28a850c4eb096005c6784065eb))
* **word:** add comment rules ([14a264a](https://github.com/felix-berlin/berliner-schnauze/commit/14a264a2ad82dbeb2e12e92c35e1f52a919f7905))
* **word:** add comment section to word pages ([718ff82](https://github.com/felix-berlin/berliner-schnauze/commit/718ff820b6952199bd17fa007c56f778dbfee158))
* **word:** add comment votes and reports api ([624b5be](https://github.com/felix-berlin/berliner-schnauze/commit/624b5be489e3e389ac5cd4ad56645a813f810d2f))
* **word:** explain refused comment submits and rework the report form ([bef0bc9](https://github.com/felix-berlin/berliner-schnauze/commit/bef0bc9b840c08ec9e691005a428ca9fe9276bf5))
* **word:** give anonymous commenters berlin pseudonyms ([bfb7847](https://github.com/felix-berlin/berliner-schnauze/commit/bfb7847d3baf51f042f67673914d4989b874e285))
* **word:** let authors edit or delete comments for 5 minutes ([a6ce524](https://github.com/felix-berlin/berliner-schnauze/commit/a6ce5249d12f4d41784779c4ff8025316e27adea))
* **word:** let turnstile reset per action ([af70098](https://github.com/felix-berlin/berliner-schnauze/commit/af70098e4188cef250b0f5b803923d71fbd1f22e))
* **word:** link to single comments and highlight the target ([0f0adc6](https://github.com/felix-berlin/berliner-schnauze/commit/0f0adc602824b740a7dd3b0f3c2bf7319084e7dc))
* **word:** move secondary comment actions behind a „…“ menu ([91e8fd3](https://github.com/felix-berlin/berliner-schnauze/commit/91e8fd3aadf68e6bd154a9f0c1312ca33272f71d))
* **word:** rate-limit comment routes ([ef542b3](https://github.com/felix-berlin/berliner-schnauze/commit/ef542b3a389f53431c91d30ddb6dbec685d8b0a2))

## [4.1.4](https://github.com/felix-berlin/berliner-schnauze/compare/v4.1.3...v4.1.4) (2026-10-30)


### Bug Fixes

* **ci:** build the docker image from the release commit, not the branch head ([9880f19](https://github.com/felix-berlin/berliner-schnauze/commit/9880f19a2d13d04d654e881632051bcb8ee67ac0))

## [4.1.3](https://github.com/felix-berlin/berliner-schnauze/compare/v4.1.2...v4.1.3) (2026-10-30)


### Performance Improvements

* **dev:** drop on-the-fly compression from the container entrypoint ([fe770ad](https://github.com/felix-berlin/berliner-schnauze/commit/fe770ad35d4d3fb165c4a0b123cdfef60555967a))

## [4.1.2](https://github.com/felix-berlin/berliner-schnauze/compare/v4.1.1...v4.1.2) (2026-10-20)


### Performance Improvements

* **word:** page all words by id and skip the count queries ([56bc856](https://github.com/felix-berlin/berliner-schnauze/commit/56bc856d8649399b65b51e854dc5122693d7f55a))

## [4.1.1](https://github.com/felix-berlin/berliner-schnauze/compare/v4.1.0...v4.1.1) (2026-10-20)


### Performance Improvements

* **cms:** buffer uploads in temp files instead of memory ([5772df7](https://github.com/felix-berlin/berliner-schnauze/commit/5772df7aaed9fc28e21026aecbe71287871165f8))
* **word:** skip the count queries the change checks never read ([b968b08](https://github.com/felix-berlin/berliner-schnauze/commit/b968b0807805803a559e98583ba48b023b68e852))

# [4.1.0](https://github.com/felix-berlin/berliner-schnauze/compare/v4.0.5...v4.1.0) (2026-10-20)


### Features

* **server:** rate limit the expensive routes per client ([2cc2c55](https://github.com/felix-berlin/berliner-schnauze/commit/2cc2c55a4191a684074a0a3f4b5ff2c447a03493))


### Performance Improvements

* **cms:** send media files with a cache header ([0d61756](https://github.com/felix-berlin/berliner-schnauze/commit/0d6175644e30be5fef8dc233e11147e63a9578f3))
* **docker:** give the cms container a 512 MB memory limit ([63becc4](https://github.com/felix-berlin/berliner-schnauze/commit/63becc4cab4748766bca5065690f08c995e487c1))
* **docker:** give the web container a 512 MB memory limit ([f7326d6](https://github.com/felix-berlin/berliner-schnauze/commit/f7326d61046827e6e86ac496d2fdb0c3f8a5f709))
* **docker:** replace the entrypoint process with the app instead of spawning it ([c14e14f](https://github.com/felix-berlin/berliner-schnauze/commit/c14e14f9315eb3d1e02851e616aff3b964ec483c))
* **og:** render og images in a worker thread that exits when idle ([17b00f0](https://github.com/felix-berlin/berliner-schnauze/commit/17b00f073715fa8c257a9e276cfc15dbc45ecbad))
* **search:** answer an unchanged search index with 304 ([23d743c](https://github.com/felix-berlin/berliner-schnauze/commit/23d743c4b264aaa7e2e999f657224acfa9c0a726))
* **search:** keep meta.json while the index and themen are unchanged ([e428faf](https://github.com/felix-berlin/berliner-schnauze/commit/e428faf63d538beab19c620e1fd5bccc4fc8adbf))
* **server:** compress text responses and preload the words on start ([0e56172](https://github.com/felix-berlin/berliner-schnauze/commit/0e56172c4569fec61030502dfab66fa298940fd6))
* **server:** render the homepage once on start ([f40a9cd](https://github.com/felix-berlin/berliner-schnauze/commit/f40a9cd3d362174099faf2a564903f08ff0ee94e))
* **server:** serve build assets as max-quality brotli, compressed once ([20fc683](https://github.com/felix-berlin/berliner-schnauze/commit/20fc683ec6b191af80945a21b6eda95fbdd7036e))
* **word:** reload only the words an edit touched ([2b0047b](https://github.com/felix-berlin/berliner-schnauze/commit/2b0047b05278ec0b7ea58a37fe968060b63c4c84))

## [4.0.5](https://github.com/felix-berlin/berliner-schnauze/compare/v4.0.4...v4.0.5) (2026-10-20)


### Bug Fixes

* **ci:** read the release version in the docker job instead of a job output ([8d63a06](https://github.com/felix-berlin/berliner-schnauze/commit/8d63a062800fa688d49f34d5681aa8cd154e4d4b))

## [4.0.4](https://github.com/felix-berlin/berliner-schnauze/compare/v4.0.3...v4.0.4) (2026-10-20)


### Bug Fixes

* **anki:** give payload-keyed cards their own guid namespace ([bcbb53e](https://github.com/felix-berlin/berliner-schnauze/commit/bcbb53ecd6dd09ea5e0542aa22bfb055f246f5bc))

## [4.0.3](https://github.com/felix-berlin/berliner-schnauze/compare/v4.0.2...v4.0.3) (2026-10-20)


### Bug Fixes

* **ci:** rebuild release images on demand and survive a sentry outage ([db6d048](https://github.com/felix-berlin/berliner-schnauze/commit/db6d0489f751664418a001f8db105c91d4d7d64c))

## [4.0.2](https://github.com/felix-berlin/berliner-schnauze/compare/v4.0.1...v4.0.2) (2026-10-20)


### Bug Fixes

* **pwa:** enable the install button on android and register all sw routes ([ca3356c](https://github.com/felix-berlin/berliner-schnauze/commit/ca3356c918f4154119f9b82f049d11e0545dc5ad))

## [4.0.1](https://github.com/felix-berlin/berliner-schnauze/compare/v4.0.0...v4.0.1) (2026-10-18)


### Bug Fixes

* **ci:** start the docker job again after a release ([716d2e6](https://github.com/felix-berlin/berliner-schnauze/commit/716d2e6971af8546af68b3184971946036b09df5))

# [4.0.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.56.2...v4.0.0) (2026-10-18)


* fix(pwa)!: wait for the user or the next navigation before updating ([79e9b62](https://github.com/felix-berlin/berliner-schnauze/commit/79e9b621bfd570deba4bbf2406a14ff5191d26e0))


### Bug Fixes

* **ci:** start only web in the docker smoke test ([ac63b63](https://github.com/felix-berlin/berliner-schnauze/commit/ac63b63e8473775609b52f1adc71a17174a7015b))
* **cms:** final review fixes for sw navigation, draft relations, body limit and seed guard ([650ff74](https://github.com/felix-berlin/berliner-schnauze/commit/650ff7430398ef61a4537e4686ff672d3dc60c04))
* **cms:** harden the wordpress import ([fdef0c8](https://github.com/felix-berlin/berliner-schnauze/commit/fdef0c815c9a0a314c0d566265fe651c34173ef7))
* **cms:** hide links to unpublished docs and keep sponsored links ([eabeca3](https://github.com/felix-berlin/berliner-schnauze/commit/eabeca3b716a9f6058c6a5753679833a8cf91dcf))
* **cms:** keep payload package out of root typecheck and stylelint ([1633bf3](https://github.com/felix-berlin/berliner-schnauze/commit/1633bf31bffe6634ede2e4b0e0e86810a1930980))
* **cms:** load the site content seed lazily in its migration ([0e38125](https://github.com/felix-berlin/berliner-schnauze/commit/0e381257907305f1a3a81a6f916c53bb9ae71e81))
* **cms:** map wordpress html images to media in the import ([d25d6f2](https://github.com/felix-berlin/berliner-schnauze/commit/d25d6f287ac6b4c04ab670e5a57496a43bebf6f6))
* **cms:** preserve contentModifiedAt via explicit context flag and add media description ([0d98c2a](https://github.com/felix-berlin/berliner-schnauze/commit/0d98c2acd7a3760c17ac0a699936b27b531524a7))
* **cms:** render internal rich text links to the linked doc's page ([01e6d75](https://github.com/felix-berlin/berliner-schnauze/commit/01e6d75156bbaa0afd07c8aab4b3bc2ae030569d))
* **cms:** report references the wp import drops and match the old cms host exactly ([9dbbb13](https://github.com/felix-berlin/berliner-schnauze/commit/9dbbb1358cb7cf013ae58423a3807c2908eaf088))
* **cms:** require login to list media and gate the first user in production ([297a917](https://github.com/felix-berlin/berliner-schnauze/commit/297a9179d5fded6249f16d3737545df462226f84))
* **cms:** type the draft-aware converters and the schedule test input ([7ec5079](https://github.com/felix-berlin/berliner-schnauze/commit/7ec5079de363b761b41fb547047794cc17763e13))
* **cms:** warn when SUGGEST_MAIL_TO is unset ([e76ad95](https://github.com/felix-berlin/berliner-schnauze/commit/e76ad95ddfa2b9fff9fbea4cfb04d5175251d992))
* **dev:** export the payload secrets for the smoke test's host-side migrate ([7cd1d31](https://github.com/felix-berlin/berliner-schnauze/commit/7cd1d315fe7f525782ed279b1d9b829a02f22682))
* **dev:** harden the docker images and the infisical entrypoint ([6dfab2b](https://github.com/felix-berlin/berliner-schnauze/commit/6dfab2bb6cd5ae26f286b6371d8ff3da2daab3b8))
* **dev:** keep ssr deps external in the dev server ([64bf06c](https://github.com/felix-berlin/berliner-schnauze/commit/64bf06c248c9c5223d0f38f143358737b5363ea9))
* **dev:** log a broken turnstile check and answer 503 instead of a captcha failure ([71c3dc7](https://github.com/felix-berlin/berliner-schnauze/commit/71c3dc7ed92f95ffbc01671b2c678709be7f8ac9))
* **dev:** move the astro middleware out of src/middleware.ts ([d4a3514](https://github.com/felix-berlin/berliner-schnauze/commit/d4a3514bd71e4148081d8756930564347d948d14))
* **dev:** strip caption tags until stable in the seo diff ([99801a9](https://github.com/felix-berlin/berliner-schnauze/commit/99801a95eaebd3678827c64cf1379795900c2033))
* **docker:** avoid silent smoke-test exit on SIGPIPE ([53b1524](https://github.com/felix-berlin/berliner-schnauze/commit/53b15244ff6351b36f171e8fe71b89a6a6d5c3f1))
* **docker:** patch node adapter for file-format pages next to folders ([6f2af56](https://github.com/felix-berlin/berliner-schnauze/commit/6f2af5637eb4b098a6f8f8049190ed3e80487f6f))
* **images:** load the bear artwork from payload media through imagor ([4e67161](https://github.com/felix-berlin/berliner-schnauze/commit/4e67161705c0f2589433ce70157ebf66de6749b5))
* **images:** sign imagor urls only for hosts in image.domains ([6bd0cb3](https://github.com/felix-berlin/berliner-schnauze/commit/6bd0cb30fe75a73871e74aa3d45a348f19d72bee))
* **search:** compute derived fields when the stored group is unset ([fc1e5c2](https://github.com/felix-berlin/berliner-schnauze/commit/fc1e5c21b376e021ac94a859f874d07b4e862678))
* **word:** cache og images for a day, not immutable ([ccbaf56](https://github.com/felix-berlin/berliner-schnauze/commit/ccbaf56437be3af623a94828c8005dc3cf6022ed))
* **word:** render turnstile in the right theme and drop expired tokens ([a6ac352](https://github.com/felix-berlin/berliner-schnauze/commit/a6ac352bbb24f50326b69ff5d740b2accdf42ea5))
* **word:** share the preview gate, show published related words in a preview ([cc4e1ad](https://github.com/felix-berlin/berliner-schnauze/commit/cc4e1ade0ac0f24d4e6df9697cb73da83d4700b8))


### Features

* **cms:** add idempotent wordpress import ([5c1e310](https://github.com/felix-berlin/berliner-schnauze/commit/5c1e3101ec4374d1b3125f9b1bad1cdd82afc82f))
* **cms:** add initial migration and run it on production start ([9ff5d6b](https://github.com/felix-berlin/berliner-schnauze/commit/9ff5d6bca5630fd13bd624b3ae2e9f45c2f146c5))
* **cms:** add payload workspace package with postgres ([16001b5](https://github.com/felix-berlin/berliner-schnauze/commit/16001b5b2abf00a27ed6684463d67a70b4b45a15))
* **cms:** add posts, pages and site globals ([31f0697](https://github.com/felix-berlin/berliner-schnauze/commit/31f0697e94881e0ac03d9f16a0ad1782434d9d3d))
* **cms:** add seo diff script, cutover checklist and the fixes it found ([c1ce507](https://github.com/felix-berlin/berliner-schnauze/commit/c1ce5070b4ffd22c9d89ad4464eb6602c6aa19c9))
* **cms:** add words, themen and word types collections ([adfb14b](https://github.com/felix-berlin/berliner-schnauze/commit/adfb14ba6739a369f93c9d9e8c24d90108c8ebe3))
* **cms:** compute derived word fields on save ([4ce8b03](https://github.com/felix-berlin/berliner-schnauze/commit/4ce8b03c6aa5f363edde226764abf6dc5a95fea6))
* **cms:** edit the anki, home and donation texts in payload ([0bc2cc4](https://github.com/felix-berlin/berliner-schnauze/commit/0bc2cc48f6e7dfad824dea0794edeb39214e1207))
* **cms:** import media descriptions as rich text and skip words without headword ([52e1ebb](https://github.com/felix-berlin/berliner-schnauze/commit/52e1ebbd5da4970356b64a628af5982732a9c547))
* **cms:** keep a version history of pages ([db42f8d](https://github.com/felix-berlin/berliner-schnauze/commit/db42f8d8f0953a3368617ced31204f1db0cc79c0))
* **cms:** lock api reads behind auth and redirect old media urls ([f86a744](https://github.com/felix-berlin/berliner-schnauze/commit/f86a7445885047d079c2244798b5145d25705637))
* **cms:** manage redirects in payload and add one on every slug change ([b58398d](https://github.com/felix-berlin/berliner-schnauze/commit/b58398d58f54e505cec7fd4f7e6526ce483dd5cf))
* **cms:** preview drafts of words and posts from the admin ([46050f0](https://github.com/felix-berlin/berliner-schnauze/commit/46050f0859360856ced21338678584912b71ae6b))
* **cms:** read payload through the local api in the astro server ([ac47c31](https://github.com/felix-berlin/berliner-schnauze/commit/ac47c31116c902fd7f492f88fd5483d928d2e18c))
* **cms:** read themen, posts, pages and site globals from payload ([db46cea](https://github.com/felix-berlin/berliner-schnauze/commit/db46cea7c620fd05febe0f9b0e0823f87924a19a))
* **cms:** read words from payload behind the existing fetchers ([d942832](https://github.com/felix-berlin/berliner-schnauze/commit/d942832cee6e0b65e877c4328ef5e09d4bd8a85a))
* **cms:** schedule publishing of posts ([b8b7830](https://github.com/felix-berlin/berliner-schnauze/commit/b8b78308487c37c371c6db1caaf43f3a08da2b4f))
* **cms:** store the wordpress modified date on posts ([d52d956](https://github.com/felix-berlin/berliner-schnauze/commit/d52d95670e7e639baa895a1710091bdec71e52f2))
* **cms:** store word suggestions in payload and mail them from a hook ([c6130b1](https://github.com/felix-berlin/berliner-schnauze/commit/c6130b14ba07d96c7d731c0060653b560d2cafd6))
* **cms:** use the payload seo plugin for meta tags ([0f72398](https://github.com/felix-berlin/berliner-schnauze/commit/0f7239847cf59248168205cb44c2979abcf39020))
* **dev:** load runtime secrets from infisical when the containers start ([4fa0f24](https://github.com/felix-berlin/berliner-schnauze/commit/4fa0f24fcd94847166067afd0ffe34f987a264d3))
* **dev:** redirect www.berliner-schnauze.wtf to the canonical host ([07ff12b](https://github.com/felix-berlin/berliner-schnauze/commit/07ff12b7f634b03089ec8fd5413c247bfd295b9d))
* **search:** serve search index, meta and sitemap on demand ([d61b3cb](https://github.com/felix-berlin/berliner-schnauze/commit/d61b3cb8dfb37015746435d9ec08e6418e78e0cf))
* **word:** render og images and word of the day on demand ([ed412e8](https://github.com/felix-berlin/berliner-schnauze/commit/ed412e8c7428ea6633c3e18da684a6170ae7affe))
* **word:** render word, themen and magazine pages on demand ([63e620b](https://github.com/felix-berlin/berliner-schnauze/commit/63e620b0477920b70d55e64a82f785acc6a946b4))
* **word:** verify turnstile and send suggestions server-side ([2efe097](https://github.com/felix-berlin/berliner-schnauze/commit/2efe097138276891ae1334b9d80019b441b5dcea))


### BREAKING CHANGES

* the PWA no longer updates itself. A new version is applied only when the
user accepts the update toast or on the next navigation; open tabs are never reloaded in the
background.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

## [3.56.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.56.1...v3.56.2) (2026-10-16)


### Bug Fixes

* **build:** fail the build when the words fetch is incomplete ([dbd65b7](https://github.com/felix-berlin/berliner-schnauze/commit/dbd65b7e1778660e778fa9983e3f74a48c9f3a10))
* **build:** write words cache atomically ([d2f99bf](https://github.com/felix-berlin/berliner-schnauze/commit/d2f99bf14dc293414592670872d8cf3496a00097))


### Performance Improvements

* **build:** speed up cold builds with parallel prerender and word fetch ([a8db126](https://github.com/felix-berlin/berliner-schnauze/commit/a8db126b4cc4e781fe348de82e41f1482b6446fb))

## [3.56.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.56.0...v3.56.1) (2026-10-11)


### Bug Fixes

* **perf:** address final review (e2e lint, anki og size, lazy sentry hardening) ([7283205](https://github.com/felix-berlin/berliner-schnauze/commit/7283205960c369396ab7575c7c99f6e84ac51bb0))


### Performance Improvements

* **cache:** serve hashed assets as immutable ([405fd7d](https://github.com/felix-berlin/berliner-schnauze/commit/405fd7dda89fe288fe0883793fe1efeebe153ab1))
* **images:** add smaller footer image candidate for mobile ([0725356](https://github.com/felix-berlin/berliner-schnauze/commit/0725356183586915391f9f5a7ae7bb4bd64ce55b))
* **images:** match footer image sizes to rendered width ([c246f61](https://github.com/felix-berlin/berliner-schnauze/commit/c246f61cebf9da54e98eb66b6cae0fcf60da699e))
* **index:** fix swapped hero image dimensions causing layout shift ([1df979d](https://github.com/felix-berlin/berliner-schnauze/commit/1df979d8365aca15fe1f8fe3fe4b1c9c7fdfc0ec))
* **sentry:** initialize Sentry after load and idle ([b128bfd](https://github.com/felix-berlin/berliner-schnauze/commit/b128bfd0087c8daff9c63893495a7db9428ab152))

# [3.56.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.55.0...v3.56.0) (2026-10-04)


### Features

* **anki:** send purchase event with price from thank-you page ([07fdd4b](https://github.com/felix-berlin/berliner-schnauze/commit/07fdd4bd895b52872deac231a4170bf39ff17e8c))

# [3.55.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.54.0...v3.55.0) (2026-10-04)


### Bug Fixes

* **anki:** keep flashcard hint above the paper stack ([57ac9d4](https://github.com/felix-berlin/berliner-schnauze/commit/57ac9d4f5490cc32f953c63cef113e04f0482b2c))


### Features

* **anki:** add noindex thank-you page for checkout tracking ([9068585](https://github.com/felix-berlin/berliner-schnauze/commit/9068585c490c2d897c257434c53c6eda8f72d1ba))
* **anki:** link demo flashcard to its word page ([e566cab](https://github.com/felix-berlin/berliner-schnauze/commit/e566cab19e52b31186ef814b9ca972a6ed27705e))
* **anki:** track buy, download, demo and FAQ interactions in matomo ([0e47afa](https://github.com/felix-berlin/berliner-schnauze/commit/0e47afafa1e2b03f548bad2c50137b123ede877f))
* **seo:** add og image, product schema and word links to anki page ([95bb4d6](https://github.com/felix-berlin/berliner-schnauze/commit/95bb4d6f85771068e5b838fb6cee254d0a8298bc))

# [3.54.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.53.1...v3.54.0) (2026-10-02)


### Bug Fixes

* **a11y:** darken white-text CTA fills to meet WCAG AA ([af8df90](https://github.com/felix-berlin/berliner-schnauze/commit/af8df90cbd247b2dbc69aa8d569d4db68bd8103a))
* **bon:** readable muted text in the game ([2676f50](https://github.com/felix-berlin/berliner-schnauze/commit/2676f50dfa1341483fa77471d26e3da16f46ed7e)), closes [#999](https://github.com/felix-berlin/berliner-schnauze/issues/999)
* **css:** configure breakpoints via argument instead of forward-with ([90291a4](https://github.com/felix-berlin/berliner-schnauze/commit/90291a42c43e03d2b57fad9659e717b4a0e1d768))
* **css:** drop footer nav background revived by red-500 token ([43ef859](https://github.com/felix-berlin/berliner-schnauze/commit/43ef8594be0f967558df144e44476e2470310d2f))
* **css:** give quote icon and floating label defined values ([27c18ec](https://github.com/felix-berlin/berliner-schnauze/commit/27c18eca314a7516ace93c2d66aaa9283562aaf9))
* **css:** repair broken focus ring, checkmark, alerts, fades and dark tokens ([2fee915](https://github.com/felix-berlin/berliner-schnauze/commit/2fee915d275f9e5dd89b7c7576d8f9311749aac9))
* **css:** respect prefers-reduced-motion globally ([c3a9945](https://github.com/felix-berlin/berliner-schnauze/commit/c3a994582aa1ae77f0f4ec82da9c67efddd87886))


### Features

* **a11y:** add keyboard focus ring, color-scheme and accent text token ([6de10e1](https://github.com/felix-berlin/berliner-schnauze/commit/6de10e10de3c2650e10d0bd81dd5050e28ea5411))
* **css:** add shared eyebrow, hover-focus and surface mixins plus shadow/radius tokens ([99095d7](https://github.com/felix-berlin/berliner-schnauze/commit/99095d710b35fe14a8ea36bf61983b6ce244db3c))


### Performance Improvements

* **search:** load word filter styles once globally ([86b0a4d](https://github.com/felix-berlin/berliner-schnauze/commit/86b0a4dca6703ba32e3d91aea524bcafc40f0df3))

## [3.53.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.53.0...v3.53.1) (2026-09-28)


### Bug Fixes

* **word:** stop ClientRouter's synthetic hash popstate from force-reloading ([e3a442a](https://github.com/felix-berlin/berliner-schnauze/commit/e3a442a80c145672fb0ac928d138af457cc220d0))

# [3.53.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.52.0...v3.53.0) (2026-09-27)


### Features

* **header:** animate header controls and the main menu panel ([8910a01](https://github.com/felix-berlin/berliner-schnauze/commit/8910a01a3884ed0b4b8ee562070a532f74d15509))
* **header:** regroup main nav and dropdown menu (design 5a) ([b40ed7f](https://github.com/felix-berlin/berliner-schnauze/commit/b40ed7fc98c26fb2712a60e4a3d15eb95aacaa0e))
* **header:** stagger the main menu items in on open ([9e85757](https://github.com/felix-berlin/berliner-schnauze/commit/9e85757eadfd8506c83db22cfa5150798b9fe507))


### Performance Improvements

* **header:** load SearchModalTrigger on idle ([1f335db](https://github.com/felix-berlin/berliner-schnauze/commit/1f335db3c23a967be9f9cfbefc7f9f1442327c08))

# [3.52.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.51.0...v3.52.0) (2026-09-26)


### Bug Fixes

* **accordion:** animate the native details content slot ([313b72e](https://github.com/felix-berlin/berliner-schnauze/commit/313b72ec965a68a16c3d4fe491f007577a50b069))
* **anki:** apply final review fixes ([b308012](https://github.com/felix-berlin/berliner-schnauze/commit/b30801280d0d9a2ceaf531b537ac74c496dd268e))
* **anki:** count only deck-eligible words on the anki page ([4e4dff2](https://github.com/felix-berlin/berliner-schnauze/commit/4e4dff2a86d36f29c9c5e33e032e8e8434200286))
* **anki:** fix live-verified Polar upload bugs (User-Agent, checksum) ([c5d3308](https://github.com/felix-berlin/berliner-schnauze/commit/c5d3308af2b3e82dbe2a418d450d7872496ba5b4))
* **anki:** force the polar sandbox in anki:push:sandbox ([4c58988](https://github.com/felix-berlin/berliner-schnauze/commit/4c589888e919b39c8cf4b29cd93457bd2e8fe7a7))
* **anki:** harden release automation per final review ([9b40cab](https://github.com/felix-berlin/berliner-schnauze/commit/9b40cabee1c83a0c3f900bbf90a04aa3d24e1ed2))
* **anki:** keep Ä, Ö, Ü as their own letter groups ([606678f](https://github.com/felix-berlin/berliner-schnauze/commit/606678fee821939e0f8c31ae616aa54cfa29e14b))
* **anki:** size and weight the secondary CTA buttons per handoff ([643f5f3](https://github.com/felix-berlin/berliner-schnauze/commit/643f5f3aed2adb12d4e2cca8076cf39594c0bf2e))
* **dev:** prompt for words refetch only on initial dev-server start ([6cb30c1](https://github.com/felix-berlin/berliner-schnauze/commit/6cb30c13694cfc307857aa387b4d12868981c4e9))


### Features

* **anki:** add --version flag to deck build script ([1fb4c02](https://github.com/felix-berlin/berliner-schnauze/commit/1fb4c024ea87bf5d11daecab84465775741d9cbb))
* **anki:** add deck landing page components and styles ([cdeb15e](https://github.com/felix-berlin/berliner-schnauze/commit/cdeb15e903a73d7f1159557120cbab7a7e9f56c2))
* **anki:** add download page and lite deck ([757bc81](https://github.com/felix-berlin/berliner-schnauze/commit/757bc8159e603267d2c36f2bfae1b5b4b55564b3))
* **anki:** add githubRelease service for the live Lite download link ([374bfb0](https://github.com/felix-berlin/berliner-schnauze/commit/374bfb02659ae0e8e2cd3b6fb984b596b6cc50e2))
* **anki:** add note model, deck building and consistency checks ([8466f72](https://github.com/felix-berlin/berliner-schnauze/commit/8466f7242ea3b073634aef525985ab3d86381590))
* **anki:** add pnpm scripts for local deck build and sandbox upload ([2ab8a09](https://github.com/felix-berlin/berliner-schnauze/commit/2ab8a090549479de07016cfd57bf4ab56071b72a))
* **anki:** add Polar full-deck upload script ([1b37948](https://github.com/felix-berlin/berliner-schnauze/commit/1b37948dfe3e7e7b424f0f9e8195d43599444b6b))
* **anki:** add wakapi coding-hours fetch utility ([e5780cd](https://github.com/felix-berlin/berliner-schnauze/commit/e5780cd323f0f252adc1f193c19bcc2d24f3e1b6))
* **anki:** add word normalisation and lite selection ([71406c1](https://github.com/felix-berlin/berliner-schnauze/commit/71406c1794e82ac3f78731a71c12444a05fe2f55))
* **anki:** apply v3 design handoff changes ([a0a8858](https://github.com/felix-berlin/berliner-schnauze/commit/a0a88583dc7af6ac24cc728eb81b2a4d20bf2e39))
* **anki:** feed the flashcard demo from live word data ([30a6daf](https://github.com/felix-berlin/berliner-schnauze/commit/30a6dafb87fcd9721b1170730b1d1330e75e4784))
* **anki:** fetch published words and write lite and full apkg files ([a05de8c](https://github.com/felix-berlin/berliner-schnauze/commit/a05de8c22f796284bfd8ff617818b61c996ddf37))
* **anki:** implement deck landing page ([56ea753](https://github.com/felix-berlin/berliner-schnauze/commit/56ea7538e369fe3136d204ad385dc664f5340aff))
* **anki:** link the Lite download to the latest GitHub Release asset ([ac92670](https://github.com/felix-berlin/berliner-schnauze/commit/ac92670b1c84ec8346b5add9709413738bf56823))
* **anki:** live word data, per-letter coverage, and dynamic Full-deck price ([ac12492](https://github.com/felix-berlin/berliner-schnauze/commit/ac124922c6e7cfef61cb022710b22286f6431048))
* **footer:** support a page-specific farewell slot ([36e2b7f](https://github.com/felix-berlin/berliner-schnauze/commit/36e2b7f2615d95da7c9842682964e1211b518199))

# [3.51.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.50.0...v3.51.0) (2026-09-25)


### Bug Fixes

* **ci:** run the Playwright container with --init so the job exits after the tests ([6c87b2b](https://github.com/felix-berlin/berliner-schnauze/commit/6c87b2bdd076265e7d4461653b92601977485234))
* **ci:** set HOME=/root so Firefox and WebKit start in the Playwright container ([2f26861](https://github.com/felix-berlin/berliner-schnauze/commit/2f26861f1ebd5bcaf57fd31c038c20c078c0d10e))
* **ci:** start astro preview outside Playwright and add hang diagnostics ([7c3e059](https://github.com/felix-berlin/berliner-schnauze/commit/7c3e05983a22d69c8b8893b8ea05fb05f41e43ad))
* **form:** send the suggester's email as replyTo instead of from ([01b5ea4](https://github.com/felix-berlin/berliner-schnauze/commit/01b5ea41575f11d5dc0347b15d0263ad78195488))
* **form:** send the suggestion via a plain urql core client ([d85ea0a](https://github.com/felix-berlin/berliner-schnauze/commit/d85ea0ad40464562b5e06dab1dc49881be2bdfa4))
* **word:** stop fetching word of the day during the build ([7b1f004](https://github.com/felix-berlin/berliner-schnauze/commit/7b1f004b04d013fa3e1c672073223cfa9516059f))


### Features

* optimize similar sound and word comparison with caching mechanisms ([e2269e2](https://github.com/felix-berlin/berliner-schnauze/commit/e2269e224591d96ecd42f32160530d41e2939591))
* simplify post fetching by introducing fetchAllPosts utility ([8b14bfd](https://github.com/felix-berlin/berliner-schnauze/commit/8b14bfdd53e543d2e0f0be7ed18321c44b6a67ca))


### Performance Improvements

* **ci:** run Playwright in container image, cache words, skip doc-only runs ([cf23f19](https://github.com/felix-berlin/berliner-schnauze/commit/cf23f1997dc0cfe2f8d3b27b1d836ae92797c0b5))
* **ci:** shard Playwright tests across 4 jobs with a shared build ([351d7cd](https://github.com/felix-berlin/berliner-schnauze/commit/351d7cd165c86d290b2268fcc34aa30d50cafb47))
* **search:** debounce search input and slim the search index ([b868f8a](https://github.com/felix-berlin/berliner-schnauze/commit/b868f8aa56bb10eb9ba53f870c2ee084bc0b2682))

# [3.50.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.49.5...v3.50.0) (2026-09-20)


### Bug Fixes

* **scripts:** strip HTML and check joined fields in Schlobinski scan ([bfdef9a](https://github.com/felix-berlin/berliner-schnauze/commit/bfdef9ae204f8ce50ed315286305815132637995))


### Features

* add meyer word a - d ([cd0fe82](https://github.com/felix-berlin/berliner-schnauze/commit/cd0fe82f39b645cbad9f43138cd4bebdcae20be3))
* add script to publish draft berlinerisch posts via WP REST API ([33f3aba](https://github.com/felix-berlin/berliner-schnauze/commit/33f3aba0b040c75c587be3e597f86cb37ed37525))
* add scripts for appending Meyer supplements and fetching words for audit ([f64f960](https://github.com/felix-berlin/berliner-schnauze/commit/f64f960cdb839193d2d3e521ddcd6b640f04499e))

## [3.49.5](https://github.com/felix-berlin/berliner-schnauze/compare/v3.49.4...v3.49.5) (2026-09-20)


### Performance Improvements

* **word:** cache sorted words and anagram index across word pages ([69f0ea4](https://github.com/felix-berlin/berliner-schnauze/commit/69f0ea421365bd947101ae1ffb5eff9446e8a151))

## [3.49.4](https://github.com/felix-berlin/berliner-schnauze/compare/v3.49.3...v3.49.4) (2026-09-19)


### Bug Fixes

* **e2e:** change ScrollToTop component to use client:idle for improved performance ([950b332](https://github.com/felix-berlin/berliner-schnauze/commit/950b33236f86a743bbd21a0d7c4142c7423bf79e))
* **e2e:** update settings and documentation for Playwright integration ([c173b89](https://github.com/felix-berlin/berliner-schnauze/commit/c173b89c2efae7f15c9641183423b6cc5a86bae0))
* improve code readability and maintainability in [...wordSlug].astro ([cac541d](https://github.com/felix-berlin/berliner-schnauze/commit/cac541d12b9fbd55074247007dc0fac33438efdb))
* **search:** focus active result on arrow keys and let Enter reach buttons and links ([0a3d534](https://github.com/felix-berlin/berliner-schnauze/commit/0a3d534cd4735b3131960574b41052a221e83f55))
* **ui:** avoid hydration mismatch on donation wallets and routeToWord error before word of the day loads ([ab1ae88](https://github.com/felix-berlin/berliner-schnauze/commit/ab1ae88f36c7fd2892259f4d82501d3eb4527b16))
* **ui:** keep scroll-to-top button visible over the footer on desktop ([1990858](https://github.com/felix-berlin/berliner-schnauze/commit/199085864d0b4c0a23f40a23177305b7fa76b943))


### Performance Improvements

* **build:** fetch all words once and reuse them for the word index ([944cbb0](https://github.com/felix-berlin/berliner-schnauze/commit/944cbb0f9cfdff4445a9f309af1acd6562287a79))
* **build:** fetch words in pages of 500 ([d657e1f](https://github.com/felix-berlin/berliner-schnauze/commit/d657e1f99fc9403fb1fcc7ce149e00eb3d413ffc))
* **dev:** cache fetched words on disk and ask before refetching ([7d34169](https://github.com/felix-berlin/berliner-schnauze/commit/7d34169fa82f3133743d91cc7b19fe8fcae8c8b3))
* **word:** derive neighbor/sound/anagram results per page instead of in getStaticPaths ([a6138c5](https://github.com/felix-berlin/berliner-schnauze/commit/a6138c5eb77a55d8031c5e400884f407c32dcd29))

## [3.49.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.49.2...v3.49.3) (2026-09-18)


### Bug Fixes

* **e2e:** build+preview instead of astro dev for CI Playwright runs ([1445005](https://github.com/felix-berlin/berliner-schnauze/commit/14450058fc4962f044a8d71ed7660adc1da47528))
* **e2e:** cap generated pages instead of fetched words in Playwright build ([09798a2](https://github.com/felix-berlin/berliner-schnauze/commit/09798a2fa3f96efb4f86cf38736e5f695098c89b))
* **e2e:** decouple site build from Playwright's webServer wait ([fb76815](https://github.com/felix-berlin/berliner-schnauze/commit/fb768150885c006f701aedf01dc2b811e6dfaad1))
* **e2e:** narrow E2E_WORD_LIMIT before use in page-limit filter ([4d9458a](https://github.com/felix-berlin/berliner-schnauze/commit/4d9458adf433f0030a8948cb2d1f5249218e01b6))
* **search:** narrow filter(Boolean) result to string[] for locale sort ([c4b2fcf](https://github.com/felix-berlin/berliner-schnauze/commit/c4b2fcf0e3bcc7788fe80516e8c78f1c3eb5efe0))
* **test:** mock the wordList.ts exports SearchWords.vue actually needs ([e431bde](https://github.com/felix-berlin/berliner-schnauze/commit/e431bde56cb245e5fd89dec040e61eb8f9c4d499))
* **test:** type all remaining any casts and fix broken SearchModal test ([4b29924](https://github.com/felix-berlin/berliner-schnauze/commit/4b2992492593cf1c02f87bea019396820d1f0641))


### Performance Improvements

* **e2e:** limit words and skip upload plugins in the Playwright build ([d9abb50](https://github.com/felix-berlin/berliner-schnauze/commit/d9abb5035ed55fa73c7be8aa1e673e02453ea8e1))
* **e2e:** skip OG image generation in the Playwright build ([a07a693](https://github.com/felix-berlin/berliner-schnauze/commit/a07a6938fe7f7ae2eaa71a21a0af0057bed4f08e))
* **e2e:** skip the sitemap integration in the Playwright build ([c289efb](https://github.com/felix-berlin/berliner-schnauze/commit/c289efb7e5559d2d654a2d6492ea395d86e89f85))

## [3.49.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.49.1...v3.49.2) (2026-08-26)


### Bug Fixes

* **perf:** disable Astro prefetch, Cloudflare Workers refuses it with 503 ([45460e0](https://github.com/felix-berlin/berliner-schnauze/commit/45460e044c88b109b243c2856167ae98d9bbca31))

## [3.49.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.49.0...v3.49.1) (2026-08-26)


### Bug Fixes

* **security:** allow Cloudflare's own Web Analytics beacon in CSP ([5a6c8cc](https://github.com/felix-berlin/berliner-schnauze/commit/5a6c8cc6e489ab3e82227536bce05991c45a0f99))

# [3.49.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.48.2...v3.49.0) (2026-08-26)


### Bug Fixes

* **seo:** allow real-time AI bots, keep only training crawlers blocked ([9628b65](https://github.com/felix-berlin/berliner-schnauze/commit/9628b656685cb9b4a4ed79e247c621f34055032c))
* **seo:** stop canonical tags pointing at unreachable WP backend domain ([58745a7](https://github.com/felix-berlin/berliner-schnauze/commit/58745a72447bd7e553dabafe5c94aa4041adc9db))


### Features

* **security:** add CSP and security response headers via Cloudflare Workers ([61013f8](https://github.com/felix-berlin/berliner-schnauze/commit/61013f83177fea3d964b63005eb5b5830722a726))

## [3.48.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.48.1...v3.48.2) (2026-08-15)


### Bug Fixes

* **docs:** correct entry count in llms.txt from 900 to 2400 ([df062b2](https://github.com/felix-berlin/berliner-schnauze/commit/df062b2d5d4561b5f20658610a4087f3e4fa2271))

## [3.48.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.48.0...v3.48.1) (2026-08-15)


### Bug Fixes

* **docs:** update llms.txt with additional context and structure improvements ([fc414ff](https://github.com/felix-berlin/berliner-schnauze/commit/fc414ff9cdc7f33a80cd61d6d15dbd2df986c09a))

# [3.48.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.47.0...v3.48.0) (2026-08-15)


### Bug Fixes

* **config:** add TODO to deactivate codecovplugin for local development builds ([2159572](https://github.com/felix-berlin/berliner-schnauze/commit/21595728c613c10dcab81fc1faffa239ef4280cf))
* **config:** skip codecovplugin for local dev builds ([a69c67b](https://github.com/felix-berlin/berliner-schnauze/commit/a69c67b74cf1ed2dd4974857d5bed0c799232c19))
* **config:** tighten workbox runtime-caching rules ([c52cfeb](https://github.com/felix-berlin/berliner-schnauze/commit/c52cfeb90f8fb929b495948ef18542a9fde1fb4b))
* **dependencies:** remove sharp dependency from package.json and pnpm-lock.yaml ([0b74073](https://github.com/felix-berlin/berliner-schnauze/commit/0b74073997ae667870d87a1716a881f77b11cd4a))
* **images:** honor responsive widths and drop broken unsafe imagor mode ([ce7f63d](https://github.com/felix-berlin/berliner-schnauze/commit/ce7f63d966cba997e4ca6172ac2275d201224b72))
* **images:** remove unused image assets from the project ([8a87e83](https://github.com/felix-berlin/berliner-schnauze/commit/8a87e836158f03a1b8b62755260c4ff221d89d00))
* **images:** remove unused ImagorAlign type definition ([aa7d63a](https://github.com/felix-berlin/berliner-schnauze/commit/aa7d63af02bdd8808d31198e5aa8fea120dd694b))
* **images:** route local ESM image sources through Astro's Sharp service ([6612fbb](https://github.com/felix-berlin/berliner-schnauze/commit/6612fbba3da41078212cb54d532c266ed8d847ee))
* **images:** route local ESM image sources through their original asset URL ([274e471](https://github.com/felix-berlin/berliner-schnauze/commit/274e47187c86749a28d96471131bef8f33ebc084))
* **images:** specify dimensions for Open Graph image ([12c22fa](https://github.com/felix-berlin/berliner-schnauze/commit/12c22fae5d221d8b25eeff0ec925c99680c3e077))
* **images:** update attributes type in UnresolvedSrcSetValue to use unknown ([d68659f](https://github.com/felix-berlin/berliner-schnauze/commit/d68659fa2c8494a5d6ca87b31043dbd3c4f80c9a))
* **images:** update image sources to use external URLs and adjust attributes ([a4446e9](https://github.com/felix-berlin/berliner-schnauze/commit/a4446e9a23f4668d276a85b81c24e38ff98a3c7c))
* **images:** update Open Graph image source to use a direct URL ([702033a](https://github.com/felix-berlin/berliner-schnauze/commit/702033abe7637ec00540a1d7dab49f35efd058e1))


### Features

* **images:** add custom Astro image service backed by Imagor ([90facb2](https://github.com/felix-berlin/berliner-schnauze/commit/90facb227f13387818184391e476042afa012620))
* **images:** add fallback format for images and enhance Imagor image processing capabilities ([a859823](https://github.com/felix-berlin/berliner-schnauze/commit/a859823a2dc18f35dd23776ebdc86e881712419b))
* **images:** add Imagor HMAC-SHA256 URL signing utility ([ba1e078](https://github.com/felix-berlin/berliner-schnauze/commit/ba1e078464554618c2eb2437991aecf26935d4c9))
* **images:** wire Imagor service into Astro image pipeline and PWA cache ([fcbfebc](https://github.com/felix-berlin/berliner-schnauze/commit/fcbfebcc163cefb774186d0c6bdd310eb247f3d5))
* **pwa:** add cache cleanup, navigate fallback, and manifest polish ([c66ca70](https://github.com/felix-berlin/berliner-schnauze/commit/c66ca7096dbc862cf81c6626dbf418606adbe720))
* **pwa:** add icons for app shortcuts in site configuration ([cdf6563](https://github.com/felix-berlin/berliner-schnauze/commit/cdf6563b6a79817f7b5e240afe99a4c3f9c3ee23))
* **seo:** enhance SEO types with additional fields and configurations ([c078102](https://github.com/felix-berlin/berliner-schnauze/commit/c0781025b5fe02cd5c619226c3b118669fcce0be))


### Performance Improvements

* **images:** preconnect to the Imagor host ([965b817](https://github.com/felix-berlin/berliner-schnauze/commit/965b817f3c3281255cad5a785bf7be0664ae8268))

# [3.47.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.46.0...v3.47.0) (2026-08-14)


### Bug Fixes

* **build:** generate supportedBrowsers.mjs via Node instead of shell echo ([305b78c](https://github.com/felix-berlin/berliner-schnauze/commit/305b78cb7ef9291f4ca328369b79d7fbbec05aca))
* **ci:** encrypt Playwright HTML report before artifact upload ([a9b99ee](https://github.com/felix-berlin/berliner-schnauze/commit/a9b99ee20456fcab9c6ced8bf1368c599cdc1de9))
* **ci:** generate Astro types before lint/typecheck ([ade6d06](https://github.com/felix-berlin/berliner-schnauze/commit/ade6d06aa4a62a49b794da1dc16b2498b5dc7d97))
* **e2e:** generate supportedBrowsers.mjs before dev server, disable devToolbar in CI ([bb8a893](https://github.com/felix-berlin/berliner-schnauze/commit/bb8a893a8c32a24ad60cc414d33fef8ed11476a6))
* **lint:** exclude generated src/gql/ from oxlint ([846bbea](https://github.com/felix-berlin/berliner-schnauze/commit/846bbea5c6d7fd69c36162a4bd93a16442a32b9e))
* **types:** exclude coverage/dev-dist artifacts from type checking ([14da976](https://github.com/felix-berlin/berliner-schnauze/commit/14da9762ad904ed6646e4664a20f64fa2b254f96))
* **types:** resolve remaining vue-tsc/astro check errors ([dfdb00b](https://github.com/felix-berlin/berliner-schnauze/commit/dfdb00be24b8b24a6d98e4b14fa302865e38c483))


### Features

* **build:** upgrade to Astro 7.2, enable session:false and incrementalBuild ([744dea0](https://github.com/felix-berlin/berliner-schnauze/commit/744dea0919662310a08475b71f747e633981dc1c))

# [3.46.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.45.0...v3.46.0) (2026-07-24)


### Bug Fixes

* dropdown hydration bug ([329d2b6](https://github.com/felix-berlin/berliner-schnauze/commit/329d2b660839cca98756ad08083d5f8709c19e4b))
* history fallback (test) ([06347f5](https://github.com/felix-berlin/berliner-schnauze/commit/06347f5a4e7292beafe71cc57c2bfdbd373f7688))
* remove headers cf settings (for now --> testing) ([5836c97](https://github.com/felix-berlin/berliner-schnauze/commit/5836c974f4c185d77eea783758cf0d6f2bed3798))


### Features

* **bon:** reveal word meaning on wrong answers, add idiom hint ([194a1f1](https://github.com/felix-berlin/berliner-schnauze/commit/194a1f1021527c0d9188c8f4e3894694eaa47c23))
* hide search shortcuts on touch ([abeeb73](https://github.com/felix-berlin/berliner-schnauze/commit/abeeb7376d7d64f887a86eea4f15c3081fe1ec96))

# [3.45.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.44.1...v3.45.0) (2026-07-22)


### Features

* **seo:** add lastmod to magazine articles in sitemap ([ad955cf](https://github.com/felix-berlin/berliner-schnauze/commit/ad955cfa851fb57f90bdba63fb543afd9e575a71))

## [3.44.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.44.0...v3.44.1) (2026-07-21)


### Bug Fixes

* switch Wakapi to cached all-time endpoint to stop stats timeout ([a220974](https://github.com/felix-berlin/berliner-schnauze/commit/a22097434d292005fa8898cdb2ebe92180420028))

# [3.44.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.43.1...v3.44.0) (2026-07-20)


### Bug Fixes

* **blog:** rewrite CMS-absolute internal links to relative paths ([edd7568](https://github.com/felix-berlin/berliner-schnauze/commit/edd7568056d65c1dfbbf5a3500464b298c2b02a9))
* **gitattributes:** specify merge strategy for graph.json in knowledge-graph artifacts ([8dc0c81](https://github.com/felix-berlin/berliner-schnauze/commit/8dc0c811b01acbb180e5ae2ba4f1a1aecdd61a4c))
* **gql:** bypass schema validation for codegen ([b89504f](https://github.com/felix-berlin/berliner-schnauze/commit/b89504fdc3fa53acba0e1c6b6bb789e267037743))
* **magazin:** cast block attributes internally in image/quote components ([1c66e48](https://github.com/felix-berlin/berliner-schnauze/commit/1c66e483a592408815d95abe833b98651c17fbfd))
* **magazin:** complete tag stripping in stripTags (CodeQL) ([d93a9c7](https://github.com/felix-berlin/berliner-schnauze/commit/d93a9c7fc5b99525b613bdbcc1a614a5d3c09522))
* **magazin:** polish TOC card and footer buttons ([1f55f8a](https://github.com/felix-berlin/berliner-schnauze/commit/1f55f8a076aa2859c18e3b6a56ccec587b7fc356))
* **magazin:** resolve final-review findings (nested <p>, dead CSS hook, unused query field) ([4270456](https://github.com/felix-berlin/berliner-schnauze/commit/42704569457a56943ba150d4607662cea77a2da3))
* **magazin:** strip tags in a fixpoint loop (CodeQL) ([6a885df](https://github.com/felix-berlin/berliner-schnauze/commit/6a885df47d93fd9af67f63de1376a29bb26ad4b5))


### Features

* **blog:** add Amazon affiliate disclosure and per-link labels ([e670723](https://github.com/felix-berlin/berliner-schnauze/commit/e670723c7f04dd3896d61f7bbae737c95e435342))
* **magazin:** add block-by-block article renderer with saveContent fallback ([775c1f9](https://github.com/felix-berlin/berliner-schnauze/commit/775c1f9e125daa232d924b7de8ebd3a39ee20a85))
* **magazin:** add GetAllPosts query with cached fetchAllPosts() ([c9bdc98](https://github.com/felix-berlin/berliner-schnauze/commit/c9bdc980280aa9bd2a53e0f7260927a08a10c645))
* **magazin:** add magazine article detail page ([f1374a7](https://github.com/felix-berlin/berliner-schnauze/commit/f1374a7d8ae792982f72e27e301802670cf785a1))
* **magazin:** add magazine listing page ([c980c53](https://github.com/felix-berlin/berliner-schnauze/commit/c980c5308d80e838217aecc17f758624392c5a38))
* **magazin:** editorial reading experience for article detail page ([77de72d](https://github.com/felix-berlin/berliner-schnauze/commit/77de72d3f44934ef73e937e066d3af027889ce2d))
* **nav:** drive main menu from CMS "Main Menu" location ([fecffa3](https://github.com/felix-berlin/berliner-schnauze/commit/fecffa33fdc7db222c81d5ae91156189b7dc2125))
* **utils:** add shared scroll-spy helper for TOC-style nav ([4941e04](https://github.com/felix-berlin/berliner-schnauze/commit/4941e049d336197a5a83f42c4c33cbcee6baf416))

## [3.43.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.43.0...v3.43.1) (2026-07-19)


### Bug Fixes

* **word:** remove unwanted space before article comma in word hero title ([528d3ca](https://github.com/felix-berlin/berliner-schnauze/commit/528d3cad496761a5776510c150618702491f5a76))

# [3.43.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.42.1...v3.43.0) (2026-07-15)


### Bug Fixes

* **footer:** clarify donation link label wording ([34ea949](https://github.com/felix-berlin/berliner-schnauze/commit/34ea949949ad18634cb9eb74a905a3f6bf3ecb46))
* **footer:** fail build on WP fetch errors instead of silently swallowing them ([6a8ed29](https://github.com/felix-berlin/berliner-schnauze/commit/6a8ed29cafe64c06fb99ca1a2098946d67978fcb))
* update environment variable imports for server context ([1aea679](https://github.com/felix-berlin/berliner-schnauze/commit/1aea679b68e5c199d3039a7e6463be061ad7f907))


### Features

* Add Berliner Schnauze logo in JPG, PNG, and SVG formats ([713e564](https://github.com/felix-berlin/berliner-schnauze/commit/713e5647cfdb82059e99bb4cea26f486919d0cfc))
* **donation:** add hero eyebrow, reassurance chips, and icon platform cards ([276a802](https://github.com/felix-berlin/berliner-schnauze/commit/276a80205646fda70552d4ee281ed8d88ea56972))
* **donation:** fetch funding data from WordPress with wallet grouping ([f84cdf8](https://github.com/felix-berlin/berliner-schnauze/commit/f84cdf827c8bf63898f094ec29b6f51275af6740))
* **donation:** implement DonationWallets component for displaying funding wallets ([6973ecd](https://github.com/felix-berlin/berliner-schnauze/commit/6973ecd11c089221864fcf51a9f6c498cadd308f))
* **donation:** improve crypto wallet copy UX and responsive addresses ([1565f93](https://github.com/felix-berlin/berliner-schnauze/commit/1565f932af9d97d42323626ed3d5fea16cb684fe))
* **footer:** fetch social links and nav menus from WordPress ([a327911](https://github.com/felix-berlin/berliner-schnauze/commit/a327911201baa93e35b91da4f93365d419015b6c))
* **footer:** source funding menu from CMS and link donation page ([50a68dd](https://github.com/felix-berlin/berliner-schnauze/commit/50a68dd15b43a5c93d92b2bc5598cde0d20993be))
* **seo:** add SEO audit implementation plan and initial fixes ([5b5c4f8](https://github.com/felix-berlin/berliner-schnauze/commit/5b5c4f803efbfef93df1c78b25a4a5f73a057910))

## [3.42.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.42.0...v3.42.1) (2026-07-12)


### Bug Fixes

* include Firefox ESR in supported browser detection ([b635b3a](https://github.com/felix-berlin/berliner-schnauze/commit/b635b3acbc887589c1de92560e635b689a5a721c))

# [3.42.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.41.0...v3.42.0) (2026-07-07)


### Bug Fixes

* **build:** time-box Wakapi stats fetch and cache failures ([94005f1](https://github.com/felix-berlin/berliner-schnauze/commit/94005f1498f883d775aab2f01031afe9ae84193b))
* **search:** gate no-results and result count on search readiness ([ed47774](https://github.com/felix-berlin/berliner-schnauze/commit/ed4777443a42a4f9232c046cda1e52d804b2992f))
* **search:** wait for match-highlight positions before first search ([d4bac64](https://github.com/felix-berlin/berliner-schnauze/commit/d4bac64fa13c12a9154b7d595c5b52b304086683))
* **word:** title-based dedupe for word import, allow case-variant pairs ([5fd36f0](https://github.com/felix-berlin/berliner-schnauze/commit/5fd36f0474df5d085600877e29a0ecde5c1bb69f))


### Features

* add berlinerisch field to ACF updates in SDLS migration script ([e763078](https://github.com/felix-berlin/berliner-schnauze/commit/e763078438d87fd10270c4f1b4b1863087f9dbd2))
* add heuristic categorization script for uncategorized lexikon entries ([2c384f9](https://github.com/felix-berlin/berliner-schnauze/commit/2c384f90674c52cc6f3dd4b25247f9958bf68f50))
* **search:** implement stale-while-revalidate caching strategy for search API ([a4960fa](https://github.com/felix-berlin/berliner-schnauze/commit/a4960fa9e5327f2aef610242829ae6b4f480408c))
* **search:** migrate highlighting to @orama/highlight ([9c9ade7](https://github.com/felix-berlin/berliner-schnauze/commit/9c9ade76e734ca5ff9f14b2137052b325946e633))
* **search:** show skeleton rows while search index loads ([9490878](https://github.com/felix-berlin/berliner-schnauze/commit/9490878ab6a0c930fdd65c8310c9e578e5a3dcb0))
* update import script and add migration for SDLS sources ([8b0b443](https://github.com/felix-berlin/berliner-schnauze/commit/8b0b443923fbbb47f029251feab17c7f56cddd53))
* **word:** add lexikon word import script and data format ([cae9eaf](https://github.com/felix-berlin/berliner-schnauze/commit/cae9eaf81a9931f3178a1a0c8c045d8b352a68dc))
* **word:** curate lexikon entries D-F for WP import ([9ef0fd8](https://github.com/felix-berlin/berliner-schnauze/commit/9ef0fd8ea83e10e6f6a7d97533fc668797b70c8f))
* **word:** curate lexikon entries G-J for WP import ([cb18b2b](https://github.com/felix-berlin/berliner-schnauze/commit/cb18b2b3c06f1e78e21571e2d2af8ba2433aca50))
* **word:** curate lexikon entries K for WP import ([72d063f](https://github.com/felix-berlin/berliner-schnauze/commit/72d063fbc4df3453c8cb41883bbf3150ccda4fad))
* **word:** curate lexikon entries L-O for WP import ([2d94a29](https://github.com/felix-berlin/berliner-schnauze/commit/2d94a29b5a6941f6cfbfc30c0bb36cdc5c0248cd))
* **word:** curate lexikon entries P-Q for WP import ([e986061](https://github.com/felix-berlin/berliner-schnauze/commit/e986061a8365ccc2ec5517f145e503df4bad7195))
* **word:** curate lexikon entries R for WP import ([a01bab7](https://github.com/felix-berlin/berliner-schnauze/commit/a01bab724e9643064217ed837382c5b18b01448e))
* **word:** curate lexikon entries S-Z, complete import dataset ([159ae49](https://github.com/felix-berlin/berliner-schnauze/commit/159ae49fee37fe01e51134357aea00ec07a46521))
* **word:** show sources in etymology section ([8717167](https://github.com/felix-berlin/berliner-schnauze/commit/87171672530f94729fbb9c927fec4e76df6663e1))

# [3.41.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.40.0...v3.41.0) (2026-07-06)


### Bug Fixes

* **pwa:** remove dead InstallApp props and fix icon-only selector leak ([cf36248](https://github.com/felix-berlin/berliner-schnauze/commit/cf36248891399c1d250697550031298612ad3b95))
* update pnpm workspace configuration ([f3ce30b](https://github.com/felix-berlin/berliner-schnauze/commit/f3ce30b3ec5fe771f9be714460ed74ed80361b74))


### Features

* **pwa:** add settings access to footer app install section ([6360338](https://github.com/felix-berlin/berliner-schnauze/commit/6360338e5b86ccde79a7d55b32808388582e3fe9))

# [3.40.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.39.5...v3.40.0) (2026-07-02)


### Bug Fixes

* **scripts:** harden WP category import, dedupe WordCategory type ([d80bf51](https://github.com/felix-berlin/berliner-schnauze/commit/d80bf51a4b216ad703b55d75e6813bd20667dbaf))
* **search:** drop unnecessary type cast for berlinerischThemen ([09bb31d](https://github.com/felix-berlin/berliner-schnauze/commit/09bb31d262d21252005c2b317b24d55e56962fa1))
* **services:** use [@services](https://github.com/services) alias for getThemen export ([a574ecb](https://github.com/felix-berlin/berliner-schnauze/commit/a574ecb36f10a312e1988f2862e4d2f864ad90b4))
* **themen:** evict cache on GraphQL error in fetchAllThemen ([50c8fdc](https://github.com/felix-berlin/berliner-schnauze/commit/50c8fdcde7391234c5520e7ab01947e3e4f3461e))
* update dependency version constraints in pnpm-workspace.yaml and clean up unused parameter in OG image route ([44bdb55](https://github.com/felix-berlin/berliner-schnauze/commit/44bdb5589d78266a84d4005db0b0f0da942b6904))
* **word:** authenticate build-time WPGraphQL requests via Basic Auth ([0df14d1](https://github.com/felix-berlin/berliner-schnauze/commit/0df14d1be00224920c5c1cc2e9c7b9487a4e4402))
* **word:** show German text for multiselect selection count ([3f813c6](https://github.com/felix-berlin/berliner-schnauze/commit/3f813c6e88a86426d54ff89068dcdbcd08eb7e17))


### Features

* add Themen support and related API enhancements ([0ae0c15](https://github.com/felix-berlin/berliner-schnauze/commit/0ae0c155a71c2a397a98247cd232e8ffa2ebc138))
* **thema:** enhance SEO and add structured data for thema pages ([8adcd71](https://github.com/felix-berlin/berliner-schnauze/commit/8adcd71e6195fdb1e36cfea3c48f37f1690bd6c8))
* **themen:** add category taxonomy pages for berlinerischThemen ([a3c4a9a](https://github.com/felix-berlin/berliner-schnauze/commit/a3c4a9acf3a62dbcd0fc10840361e6b2df61ef5d))
* **themen:** enhance themen overview with SEO improvements and structured data ([f6084ac](https://github.com/felix-berlin/berliner-schnauze/commit/f6084acf55331b38181a2653b702d7c8efbe7b00))
* **word:** add ThemenFilter multiselect component ([f89f15f](https://github.com/felix-berlin/berliner-schnauze/commit/f89f15f3bd4437cee9ad1b972c7c2274ec129b39))
* **word:** add WordPropertiesSources field group to schema ([5b31945](https://github.com/felix-berlin/berliner-schnauze/commit/5b3194527dbba9f0f79f8d2342b2a88d828c76f2))
* **word:** show topic badges on word hero ([57c3630](https://github.com/felix-berlin/berliner-schnauze/commit/57c363097ec3efbf2102c539759fe15a8f9279a3))
* **word:** wire themen into search meta, store, and Orama filter ([80601de](https://github.com/felix-berlin/berliner-schnauze/commit/80601de58596b8a843c28049d538dbd233ee981b))
* **word:** wire ThemenFilter into the filter flyout ([fe6d087](https://github.com/felix-berlin/berliner-schnauze/commit/fe6d0871e335cbf2c02b76bf607ed81927d5f744))

## [3.39.5](https://github.com/felix-berlin/berliner-schnauze/compare/v3.39.4...v3.39.5) (2026-06-30)


### Bug Fixes

* **cache:** remove all Cache-Control headers, let Cloudflare Pages decide ([fff5cfb](https://github.com/felix-berlin/berliner-schnauze/commit/fff5cfbe80d35f742c8daa60f059b90f5a23c931))

## [3.39.4](https://github.com/felix-berlin/berliner-schnauze/compare/v3.39.3...v3.39.4) (2026-06-30)


### Performance Improvements

* **pwa:** exclude OG images and screenshots from precache ([4cb34c0](https://github.com/felix-berlin/berliner-schnauze/commit/4cb34c056928bedd17c4ef6a6a3873d69574f752))

## [3.39.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.39.2...v3.39.3) (2026-06-30)


### Bug Fixes

* **csp:** allow Cloudflare Turnstile script and frame origins ([978a524](https://github.com/felix-berlin/berliner-schnauze/commit/978a524a6f732dfefe3a854be6a0f524c0556c19))

## [3.39.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.39.1...v3.39.2) (2026-06-30)


### Bug Fixes

* **cache:** replace stale-while-revalidate with no-cache on HTML routes ([be53568](https://github.com/felix-berlin/berliner-schnauze/commit/be535685b9c73ecea7f831b7438572055cdf2c40))

## [3.39.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.39.0...v3.39.1) (2026-06-30)


### Bug Fixes

* update content structure and licensing information in llms.txt ([4d12401](https://github.com/felix-berlin/berliner-schnauze/commit/4d124019523558155a9288754c0fb0bc97d251b4))

# [3.39.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.38.0...v3.39.0) (2026-06-30)


### Bug Fixes

* **dependencies:** add zod to dependencies and update pnpm-lock.yaml ([46869c0](https://github.com/felix-berlin/berliner-schnauze/commit/46869c05552b2f3bc3c18500acaaa4ed86b1ec14))
* **search:** never clear \$searchQuery when URL has no ?q= ([af733cd](https://github.com/felix-berlin/berliner-schnauze/commit/af733cd84b35c1eacd96ac22cde7b7034186d900))
* **search:** preserve search when navigating to pages without ?q= ([47764bd](https://github.com/felix-berlin/berliner-schnauze/commit/47764bd5d105bf809053b91802150c0537081640))
* **search:** update URL handling for active search during navigation ([2971ec7](https://github.com/felix-berlin/berliner-schnauze/commit/2971ec732328099939839c2919fe62eed7eaf8c9))
* **security:** update Content-Security-Policy for improved resource handling ([110186e](https://github.com/felix-berlin/berliner-schnauze/commit/110186e4284f8535e4b84271291860b0fef5f9eb))
* **seo:** add WP API origin to CSP connect-src ([984705f](https://github.com/felix-berlin/berliner-schnauze/commit/984705ffe4b5fffd8e59ac7dc587baaac5a0b8c2))
* **seo:** correct sitemap lastmod type and restore settings filter ([6a72a3a](https://github.com/felix-berlin/berliner-schnauze/commit/6a72a3a1827e9046144e83f6f93c34f9bde4fabd))
* **seo:** remove inaccurate global sitemap lastmod ([12dc0dc](https://github.com/felix-berlin/berliner-schnauze/commit/12dc0dcb7bab440485907fccf9c226e6c1912744))
* **seo:** reorder parameters in OGImageRoute for clarity ([b85f2e6](https://github.com/felix-berlin/berliner-schnauze/commit/b85f2e670d7b4959e9f7255c9abf65dbb1c20876))
* **seo:** restructure SEO properties for clarity and consistency ([4e6ada9](https://github.com/felix-berlin/berliner-schnauze/commit/4e6ada985ba0171a121a2d3fda96ce1f6f1e5d01))
* **seo:** update robots.txt and BaseHead.astro for AI training opt-out ([4a9c124](https://github.com/felix-berlin/berliner-schnauze/commit/4a9c12436206668a667e349521e76c347bd2864d))
* **sitemap:** exclude specific share page from sitemap generation ([6cb6099](https://github.com/felix-berlin/berliner-schnauze/commit/6cb609913fa8ac108d037b1d93e9b28b8d26fcba))


### Features

* **search:** add useSearchQuerySync composable for URL ↔ \$searchQuery sync ([60c2921](https://github.com/felix-berlin/berliner-schnauze/commit/60c2921c74051999d5d3129b7d53f6c8db7a1fc7))
* **search:** wire SearchWords.vue to \$searchQuery via useSearchQuerySync ([f132701](https://github.com/felix-berlin/berliner-schnauze/commit/f132701196f1cca9519c334f25209fe2120fd5bd))
* **seo:** add /public/llms.txt for AI search discoverability ([f5f150b](https://github.com/felix-berlin/berliner-schnauze/commit/f5f150ba6b128cf41efbf201191248b1cdbe7c34))
* **seo:** add Cloudflare Pages _headers for security and caching ([ee1c7b2](https://github.com/felix-berlin/berliner-schnauze/commit/ee1c7b26fcfb1f13e6fac6fe06ab62a77d4b8945))
* **seo:** add per-URL sitemap lastmod from WordPress modifiedGmt ([ca0aa18](https://github.com/felix-berlin/berliner-schnauze/commit/ca0aa18ec63a59d489d1f47c7a0dfbc54eb501eb))
* **seo:** allow AI search bots in robots.txt ([f738429](https://github.com/felix-berlin/berliner-schnauze/commit/f73842951f4921bf929ff0461c1d610b9575425d))
* **seo:** enhance JSON-LD schema across site ([efe0ce9](https://github.com/felix-berlin/berliner-schnauze/commit/efe0ce91a246d5657caabe89a5507ccad1879a67)), closes [#organization](https://github.com/felix-berlin/berliner-schnauze/issues/organization) [wort#termset](https://github.com/wort/issues/termset) [wort#termset](https://github.com/wort/issues/termset)
* **seo:** fix games page — add H1, meta description, VideoGame schema ([1fb29e2](https://github.com/felix-berlin/berliner-schnauze/commit/1fb29e24431895769a73d38926c28fd024fbe166))
* **seo:** improve word page title and meta description templates ([d2e4364](https://github.com/felix-berlin/berliner-schnauze/commit/d2e43647ab46669f12d01de7dc424f85251e6bce))


### Performance Improvements

* **images:** add accurate sizes attributes to hero and footer images ([0ddb754](https://github.com/felix-berlin/berliner-schnauze/commit/0ddb754fe6799f8614a023b82cff5aac5bb617dd))

# [3.38.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.37.0...v3.38.0) (2026-06-29)


### Bug Fixes

* **app:** update environment check to enable devtools only in development mode ([6249838](https://github.com/felix-berlin/berliner-schnauze/commit/6249838f44e4d3805849c5eca393e6ceb0d40bdd))
* **seo:** update canonical URL handling and improve Open Graph image settings ([4666f4f](https://github.com/felix-berlin/berliner-schnauze/commit/4666f4fa9d3b2ee4377ce5ff22f28ced2d299cbb))
* **seo:** update share URLs to use the new domain and improve formatting in documentation ([5dc9a54](https://github.com/felix-berlin/berliner-schnauze/commit/5dc9a5453b654878acf62153359677460e093e1c))


### Features

* **seo:** enhance SEO metadata handling and add Open Graph image generation ([225a622](https://github.com/felix-berlin/berliner-schnauze/commit/225a622dcb50ab6ea3a9b2cb1c82834f987903da))

# [3.37.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.36.0...v3.37.0) (2026-06-28)


### Features

* **tooltip:** enhance tooltip and dropdown popovers with lazy rendering and improved event handling ([e7e37ed](https://github.com/felix-berlin/berliner-schnauze/commit/e7e37eddbbbe21a6f68e46151a4686db987c5c92))

# [3.36.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.35.3...v3.36.0) (2026-06-28)


### Features

* **changelog:** implement user and technical changelogs with new pages and styles ([44b6430](https://github.com/felix-berlin/berliner-schnauze/commit/44b64309ccb8182e2588addbf160876a8fe64395))
* **tests:** add unit tests for changelog and technical changelog pages ([e8da053](https://github.com/felix-berlin/berliner-schnauze/commit/e8da053484f3dcb20f3208d058d47c6828c0f2a1))

## [3.35.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.35.2...v3.35.3) (2026-06-28)


### Performance Improvements

* **cls:** inline critical fact-card CSS via beasties:include comment ([b7a2293](https://github.com/felix-berlin/berliner-schnauze/commit/b7a2293f7e4b88b098af0bdcb512fd0339cdea84))

## [3.35.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.35.1...v3.35.2) (2026-06-28)


### Bug Fixes

* **routing:** filter words without slug in getStaticPaths ([ae88f9e](https://github.com/felix-berlin/berliner-schnauze/commit/ae88f9ecc86d326f1ef8c13fad44da27d9473d11))
* **routing:** log word id and name when slug is missing ([a525cbb](https://github.com/felix-berlin/berliner-schnauze/commit/a525cbbc0386bea75e46a0a69a81da31168e5066))
* **word:** exclude slug-less words from wordRefs to prevent null routing errors ([e01d017](https://github.com/felix-berlin/berliner-schnauze/commit/e01d017ede931c8d29ef5201cc4bbaa0f1ec8cb3))


### Performance Improvements

* change font-display to fallback for Berliner and Berlin fonts ([fa6131b](https://github.com/felix-berlin/berliner-schnauze/commit/fa6131b3b841d4e14800cdd0f86b7e0d9e9b6461))
* **cls:** add min-height to fact cards to prevent font-swap layout collapse ([922e31d](https://github.com/felix-berlin/berliner-schnauze/commit/922e31dfab6f41560b6bae2b5bb95a413a376520))
* **cls:** inline critical min-height for fact cards in page head ([c5b3c64](https://github.com/felix-berlin/berliner-schnauze/commit/c5b3c64e755c6a3ca1cfc8dda89e8088807a8e10))
* **cls:** use is:inline to prevent Astro from bundling critical min-height style ([1e1ab55](https://github.com/felix-berlin/berliner-schnauze/commit/1e1ab557897c71918d49987023f8a6d20d5fa058))
* comment out replay integration in Sentry initialization for future SSR support ([6b265ea](https://github.com/felix-berlin/berliner-schnauze/commit/6b265ead023c56dd71faa388bd290ccf3e0a2a9f))
* integrate custom fonts and optimize font loading in the configuration ([e81c6ff](https://github.com/felix-berlin/berliner-schnauze/commit/e81c6ffe6fc29c92b35e5b41c802722b6fdf4bac))
* isolate Sentry SDK into a separate JS chunk ([cbc2864](https://github.com/felix-berlin/berliner-schnauze/commit/cbc2864e2524601c7c24403629ba6211b5d20c7c))
* remove unused preconnect to cms.berliner-schnauze.wtf ([9d14043](https://github.com/felix-berlin/berliner-schnauze/commit/9d1404372da129287c93b5ed26a0a5711652ea5f))
* reserve min-height for WordOfTheDay fallback slot to prevent grid reflow CLS ([10c4276](https://github.com/felix-berlin/berliner-schnauze/commit/10c42761b7ac5afa0f2bbf8151e4147ce44c88b6))


### Reverts

* **cls:** remove min-height fact-card attempts ([e28a3ab](https://github.com/felix-berlin/berliner-schnauze/commit/e28a3ab07f190ae45790da8b12279c0b34491270))

## [3.35.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.35.0...v3.35.1) (2026-06-27)


### Performance Improvements

* change default prefetch strategy to hover in astro.config.mjs ([5521f78](https://github.com/felix-berlin/berliner-schnauze/commit/5521f788869fbe598a4a82ee3de545736615e266))

# [3.35.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.34.0...v3.35.0) (2026-06-27)


### Bug Fixes

* **a11y:** add rel=noopener noreferrer to external links ([40e7d26](https://github.com/felix-berlin/berliner-schnauze/commit/40e7d26c2d6adf27bd11f11b43df82a66aacca45))
* adjust border-radius for section card and update gap in word hero component ([d8be988](https://github.com/felix-berlin/berliner-schnauze/commit/d8be988d3f1e8e4320eb654cb9d3e6243df8b54c))
* **bon:** defer correct-answer toast one rAF to avoid mobile compositor flash ([10954e5](https://github.com/felix-berlin/berliner-schnauze/commit/10954e5eb0e2abd32fe9a14dc032cb9794fd005a))
* **bon:** prevent answer spamming with isAnswering lock ([e51abd8](https://github.com/felix-berlin/berliner-schnauze/commit/e51abd89711cd949ec79bd94b0f70bcece6f48f7))
* **bon:** reset dd margin and fix stat visual order in all stat grids ([364590f](https://github.com/felix-berlin/berliner-schnauze/commit/364590f49ec839c962744bb34380d6e11873ee0c))
* **bon:** validate decoded share payload instead of blind type cast ([0609dea](https://github.com/felix-berlin/berliner-schnauze/commit/0609dead75be93a3b2f70ee5a5c8da5a15a4c788))
* center Bon ([e955a92](https://github.com/felix-berlin/berliner-schnauze/commit/e955a92255520935e3b4ea20709ad82616f04d71))
* correct spelling of 'highlighted' in GameCtaCard component and styles ([d0bee35](https://github.com/felix-berlin/berliner-schnauze/commit/d0bee358e4091d268bbd0085c375016cfdea9aff))
* downgrade astro from 6.4.6 to 6.4.5 ([eae7cc7](https://github.com/felix-berlin/berliner-schnauze/commit/eae7cc7dc7c824e97aa35280fc4bb84cf538bb33))
* downgrade sharp and wrangler dependencies to resolve compatibility issues ([61a5e0c](https://github.com/felix-berlin/berliner-schnauze/commit/61a5e0cd071c38057c8b0d6fdab33129989df27f))
* **dropdown:** add aria-label to WordOptionDropdown trigger button ([944f4da](https://github.com/felix-berlin/berliner-schnauze/commit/944f4daf891e0be6a262b87dffeef1f22179efa8))
* **dropdown:** clean up panel content on close, fix arrow edge clearance ([50e9f4e](https://github.com/felix-berlin/berliner-schnauze/commit/50e9f4ed07536d4d3e8940213eec4bfbd0852ace))
* **dropdown:** compute arrow position from DOM rects, fix position-try-fallback regression ([4311f58](https://github.com/felix-berlin/berliner-schnauze/commit/4311f580515ec0a33963f071e5d6f4d84750ed5c))
* **dropdown:** conditionally render arrow based on lazy prop and open state ([ee7cd84](https://github.com/felix-berlin/berliner-schnauze/commit/ee7cd8482f6c6a796f42ed785bc3d8f29f339d93))
* **dropdown:** delay lazy content removal until after close animation ([c683762](https://github.com/felix-berlin/berliner-schnauze/commit/c6837621e09305a3af8fd38bf355734a4e7e9e3f))
* **dropdown:** per-placement arrow alignment, fix lazy guard on arrow, default arrow=true ([251faef](https://github.com/felix-berlin/berliner-schnauze/commit/251faeff3d2e9e47f0f1fec31ef33b466bbfbf5f))
* **dropdown:** replace box-shadow with drop-shadow filter for unified panel+arrow shadow ([bcc4f4b](https://github.com/felix-berlin/berliner-schnauze/commit/bcc4f4b7c6f6b7d085ac72094e8c753f882ac535))
* **dropdown:** restore c-button class, fix redundant span, add panel focusin cancel ([179be97](https://github.com/felix-berlin/berliner-schnauze/commit/179be97484bd441f60eb204cbdfcafde71d553b2))
* ensure relatedWords prop is non-nullable and update useContentTracking types ([35c8699](https://github.com/felix-berlin/berliner-schnauze/commit/35c869901b4e77d867c36be91b3e47547bf5deb1))
* **FactCard:** refine link styling to exclude specific class ([7b30ab3](https://github.com/felix-berlin/berliner-schnauze/commit/7b30ab3fcd6a9d7559fbd41d778fd86897792d91))
* formatting ([8365aba](https://github.com/felix-berlin/berliner-schnauze/commit/8365aba5ecf5ccdc522e342e73592bb11e533e13))
* gallery small width ([9b36ae4](https://github.com/felix-berlin/berliner-schnauze/commit/9b36ae468f12c4c8b3a85ce27223af9cdd0f5960))
* **game:** add focus-visible style to share page CTA ([ae2a834](https://github.com/felix-berlin/berliner-schnauze/commit/ae2a8348b39d5aa09945c8c3eb6099074e90d3e6))
* **game:** add missing dragStyle computed for pointer drag feedback ([194abf4](https://github.com/felix-berlin/berliner-schnauze/commit/194abf4f383ebbc220cc8eaf83cccc71aed6c8fd))
* **game:** card body moves on swipe, buttons stay fixed ([3b100ba](https://github.com/felix-berlin/berliner-schnauze/commit/3b100bade8529b551e54d56ffdb96e8d756630de))
* **game:** correct base64url padding formula and use dynamic origin in share URL ([d96950b](https://github.com/felix-berlin/berliner-schnauze/commit/d96950bb683bd575892fce4e9b93a2e09932ae76))
* **game:** delete localStorage key on clear, warn on decode error ([5df2f63](https://github.com/felix-berlin/berliner-schnauze/commit/5df2f632040769ab0a896baa186145a20a19c625))
* **game:** fix real word extraction and add no-repeat queue rotation ([39cb39e](https://github.com/felix-berlin/berliner-schnauze/commit/39cb39e9f02f4fef648664ba67038a5953b991ca))
* **game:** fix wrong-answer overlay — solid background, contained to card ([2b18f74](https://github.com/felix-berlin/berliner-schnauze/commit/2b18f7449199f8a84a71a7cca66410295fff1827))
* **game:** handle share dialog cancellation gracefully ([6e8ce85](https://github.com/felix-berlin/berliner-schnauze/commit/6e8ce858549d78e24270a044f13a6a0d118bfc33))
* **game:** move hasSavedGame to component, fix save-on-endgame, add init guard ([5c5349a](https://github.com/felix-berlin/berliner-schnauze/commit/5c5349a1d30c6a14537313b8cc5a66e450cb13a0))
* **game:** remove dead ternary in GameHUD life icon binding ([d6faa5b](https://github.com/felix-berlin/berliner-schnauze/commit/d6faa5bc74e9252054284f3329ebd9b51402000d))
* **game:** replace any with unknown in Orama index access, apply oxlint auto-fixes ([895f945](https://github.com/felix-berlin/berliner-schnauze/commit/895f9451127ee137065d62cd3fe7e3686d2522e0))
* **game:** smooth card transitions using Vue Transition with keyed swaps ([93931e7](https://github.com/felix-berlin/berliner-schnauze/commit/93931e79309d5777843a58883c53be4a81e85bb3))
* **game:** switch to client:only to eliminate SSR hydration mismatch ([27a7f26](https://github.com/felix-berlin/berliner-schnauze/commit/27a7f26eee9c806bb076c71b3724996c91a53049))
* **game:** use design token for game card error overlay background ([fb11a30](https://github.com/felix-berlin/berliner-schnauze/commit/fb11a30048e60092f0bb930fe40c9f1349e79aa9))
* **game:** use usePointerSwipe for mouse + touch + pen swipe support ([3804364](https://github.com/felix-berlin/berliner-schnauze/commit/380436413e1792b69fd031704dbf3754a75bcfe0))
* **game:** whole card drags together, soften color tint, fix dark/light mode colors ([93bf711](https://github.com/felix-berlin/berliner-schnauze/commit/93bf7116ef6013ba18f36623bf00917ee7a858c3))
* graphQL errors ([d739519](https://github.com/felix-berlin/berliner-schnauze/commit/d7395193bcc267089389bed05ce30ad4322b6c7c))
* guard startGame against uninitialized state; fresh pool per game ([df30d5f](https://github.com/felix-berlin/berliner-schnauze/commit/df30d5f9df0c20101a471876e11df8af496a358e))
* **image-gallery:** make id prop optional ([5633303](https://github.com/felix-berlin/berliner-schnauze/commit/5633303b69a22aac9e999b3d3f73af8d100a4faf))
* **ImageGallery:** rename loading prop to priority; use all-the-german-words in word page ([71957dd](https://github.com/felix-berlin/berliner-schnauze/commit/71957dded7d1031aecccbb5261200e0ca6660726))
* improve error handling in stores, Wiktionary API, and word utilities ([02acfd7](https://github.com/felix-berlin/berliner-schnauze/commit/02acfd77ff62619d34be788d78d14f8877d04246))
* improve error logging in routeToWord and standardize URL formatting ([ce89d6e](https://github.com/felix-berlin/berliner-schnauze/commit/ce89d6eee538bfee4fd7946b99fb6a0cd6b0be8e))
* **pwa:** adjust service worker configuration for development mode and suppress source map 404s ([a7831f9](https://github.com/felix-berlin/berliner-schnauze/commit/a7831f9879ccfb7b1bcd92de58178c1e5817011d))
* **pwa:** notify user before silent reload and on SW failure ([174d61e](https://github.com/felix-berlin/berliner-schnauze/commit/174d61ecc7dd63c2356c5b179549f196b48734b7))
* remove bear emoji from book recommendations title ([7ebb2a3](https://github.com/felix-berlin/berliner-schnauze/commit/7ebb2a3f16c3809ba36a5734ba208edfcaa811cd))
* remove section numbers from various components and update styles for unnumbered sections ([7d9f59e](https://github.com/felix-berlin/berliner-schnauze/commit/7d9f59e210919a4b1365bf647c40284034c5eaf5))
* resolve type-aware lint errors blocking CI ([f58c6fe](https://github.com/felix-berlin/berliner-schnauze/commit/f58c6feb9fdbbf572f034610306b513a1b93c8f0))
* **sidebar:** scroll active nav tab into view on mobile ([e3d9cf1](https://github.com/felix-berlin/berliner-schnauze/commit/e3d9cf19541fb916da4cccb14bcded183c347aea))
* simplify article rendering and improve text formatting in WordHero component ([9b592e8](https://github.com/felix-berlin/berliner-schnauze/commit/9b592e8957fdac3f550bde27a59bcba8ffc8af83))
* standardize quote style for content and enhance dark mode border color in section card ([01660d0](https://github.com/felix-berlin/berliner-schnauze/commit/01660d09543098f0cbc5b10b8d4fa8d94dd65657))
* **stores:** surface silent failures in notification/push stores ([078ec35](https://github.com/felix-berlin/berliner-schnauze/commit/078ec3528a5115da59a176755651cb40fdb78d6f))
* **styles:** account for site header in section card scroll-margin and sidebar sticky top ([13b91e9](https://github.com/felix-berlin/berliner-schnauze/commit/13b91e9fe28ab6368214bd890b0161263ed2e0a2))
* **test:** register Vue renderer in createAstroRender helper ([760a1c5](https://github.com/felix-berlin/berliner-schnauze/commit/760a1c59681e521fd02113a914713e9bb1912053))
* **test:** remove no-stubs tests causing EnvironmentTeardownError on CI ([d957495](https://github.com/felix-berlin/berliner-schnauze/commit/d95749537648b11c3b5bfd9037313f47c2557327))
* **toast:** decouple exit animation, fix restack jank ([d044757](https://github.com/felix-berlin/berliner-schnauze/commit/d04475720c68a8df27c5cd9bcce432eeee5101f0))
* **toast:** fix invisible toasts and jerky restack animation ([47d0bd9](https://github.com/felix-berlin/berliner-schnauze/commit/47d0bd93ba18553895900be48710a424704a392d))
* **toast:** play exit animation while popover is open and harden dismiss pipeline ([2be59cc](https://github.com/felix-berlin/berliner-schnauze/commit/2be59cc1abe1b739690e84eba00aa35b800dda1d))
* **tooltip:** migrate VDropdown/VMenu to DropdownPopover, fix tooltip SCSS UA reset ([a0f2781](https://github.com/felix-berlin/berliner-schnauze/commit/a0f2781e0586e5d947ce245b9c224c4393ed19b3))
* **tooltip:** update background and text color variables for consistency ([6dc5386](https://github.com/felix-berlin/berliner-schnauze/commit/6dc5386cfc5961a71de977b126cea911711a7a1b))
* update color of section card number to improve visibility ([7a1aa23](https://github.com/felix-berlin/berliner-schnauze/commit/7a1aa23f70dbe680669d4001989d1060dfe55e54))
* update media query to use function for responsive design ([61f37e9](https://github.com/felix-berlin/berliner-schnauze/commit/61f37e9155145f99c611a61a12b3d00b9e8d7106))
* **wiktionaryApi:** add types, timeout, and error logging ([0e90bb5](https://github.com/felix-berlin/berliner-schnauze/commit/0e90bb5f567b5d43b0666ca89c0919a322fe8210))
* word sidebar light theme; layout ([2b65ed2](https://github.com/felix-berlin/berliner-schnauze/commit/2b65ed22a551f8a34f29fcfdf2d7215de72a22bc))
* **word-page:** gate Anagramme sidebar link on hasAnagrams ([65700b2](https://github.com/felix-berlin/berliner-schnauze/commit/65700b2828e9f4b46cdeaa37eea2d0e579a5d2ec))
* **word-page:** restore main landmark on c-word-main element ([549d00e](https://github.com/felix-berlin/berliner-schnauze/commit/549d00ebb1185c3b4972961eff0d2ab32d18d495))
* **wordOfTheDay:** handle loading state and add caching logic ([794c88b](https://github.com/felix-berlin/berliner-schnauze/commit/794c88b8b2571cde44dd3de505b80bda6f0cb764))
* **word:** restore hasImages, hasAnagrams, wortartLabel variables dropped in refactor ([6a2b67f](https://github.com/felix-berlin/berliner-schnauze/commit/6a2b67f261c871b0cb6741801bd1c51949a4316b))
* **WordSidebar:** move sidebar navigation initialization into a dedicated function ([1a5d008](https://github.com/felix-berlin/berliner-schnauze/commit/1a5d0081a681d3326f7065866c526e612d727833))
* **wordSlug:** enhance header height sync logic ([125e3d7](https://github.com/felix-berlin/berliner-schnauze/commit/125e3d79469154e41ac5c242a9af205a40f33303))
* wrong card limit ([0cd5598](https://github.com/felix-berlin/berliner-schnauze/commit/0cd5598786508626733724f46bf25b0b6eaac7cb))


### Features

* **a11y:** add aria-labels to global navigation and color mode toggle ([5b57a4f](https://github.com/felix-berlin/berliner-schnauze/commit/5b57a4f7c1aa49046a1e120128835dd2ae5b2342))
* **a11y:** improve semantic HTML and accessibility on word page ([8d9f470](https://github.com/felix-berlin/berliner-schnauze/commit/8d9f470f0e6b27d8ee6353fc1097c94f00f812ed))
* add affiliate tracking for book clicks in BookRecommendations component ([c4fed8a](https://github.com/felix-berlin/berliner-schnauze/commit/c4fed8a619c88059dba740782121e940e1d48df4))
* add badge variant for IsWordOfTheDay component with styling and tests ([52f9331](https://github.com/felix-berlin/berliner-schnauze/commit/52f93318dfa2ec3c137f594aab07784e62b6784a))
* add LightbulbIcon to BonResult and style adjustments ([c1f8aba](https://github.com/felix-berlin/berliner-schnauze/commit/c1f8aba3492324cfb34edd8f58a74e9ae8ea6321))
* add player name functionality and UI enhancements across game components ([310a5fa](https://github.com/felix-berlin/berliner-schnauze/commit/310a5fa428ec0446283b8f420784c441af0b3dd9))
* add swipe hint animation and first card indication to BonCard ([9280911](https://github.com/felix-berlin/berliner-schnauze/commit/92809111b92b1c641d2fc66047616ae8ba4a1b9d))
* add unit tests for fetchAPI, wikimediaAPI, modal store, wordOfTheDay store, analytics, and device detection ([1b18762](https://github.com/felix-berlin/berliner-schnauze/commit/1b1876260c0b155c27abfdc58932e1767eaf26e8))
* **analytics:** extend Matomo content tracking to all key components ([8d9e88b](https://github.com/felix-berlin/berliner-schnauze/commit/8d9e88b9decfbdf263314b8a66990481875618ac))
* **analytics:** implement Matomo content tracking across all key components ([1bfca00](https://github.com/felix-berlin/berliner-schnauze/commit/1bfca00c3603f0b2a38c181c72a17f0894f7a7fb))
* **BerlinerOderNicht:** update player name handling to use local state and save on input events ([9e14f26](https://github.com/felix-berlin/berliner-schnauze/commit/9e14f2650fdb56edc3da79678ae6701c15d0d5a8))
* **bon:** add haptic vibration feedback via useVibrate ([e4951a3](https://github.com/felix-berlin/berliner-schnauze/commit/e4951a36f7f1168a5e8f484f3ddbea6f598406a9))
* **bon:** add persistent hasSeenIntro flag to bonStats ([81dc91a](https://github.com/felix-berlin/berliner-schnauze/commit/81dc91ab3bbeef03e09ecfe6ba95d5507fcbd2e2))
* **bon:** comprehensive a11y improvements across BON game components ([d5a74be](https://github.com/felix-berlin/berliner-schnauze/commit/d5a74bedaedbfe4f6edb6f0b7d8c1db5a91decee))
* **bon:** implement tracking improvements for game events and update naming conventions ([472bcdb](https://github.com/felix-berlin/berliner-schnauze/commit/472bcdb5a93e8d051c19fe7c6576fa5b1d2c22d2))
* **bon:** improve Matomo tracking coverage and fix naming convention ([bb0c07f](https://github.com/felix-berlin/berliner-schnauze/commit/bb0c07f403c2567f7409ac72aa5bfa03c849a175))
* **bon:** show swipe intro hint only on first ever game ([d085bee](https://github.com/felix-berlin/berliner-schnauze/commit/d085bee1a15c3ddd83c29d1bd40e065d102fc373))
* **BookRecommendations:** add book recommendations component with styles and data ([154d61b](https://github.com/felix-berlin/berliner-schnauze/commit/154d61b92f0fedc31d22415bc2f70fafb8550011))
* **CLAUDE.md:** enhance documentation for View Transitions and update environment variable list ([ae5aa51](https://github.com/felix-berlin/berliner-schnauze/commit/ae5aa51dcc54874196897125d983e13d94af1dc9))
* **component:** add WordAlphabetNav Astro component ([44dce50](https://github.com/felix-berlin/berliner-schnauze/commit/44dce5032e721c265c56313302aaa5a5c6828e69))
* **component:** add WordAnagrams Astro component ([78c4a3a](https://github.com/felix-berlin/berliner-schnauze/commit/78c4a3a53b8fb82644b55bb6485e1b1c3fdc38bf))
* **component:** add WordCuriosities Astro component ([ecdba79](https://github.com/felix-berlin/berliner-schnauze/commit/ecdba79da6bc6dd4f63c248f3338dd4492f1676d))
* **component:** add WordDecomposition Astro component ([001b592](https://github.com/felix-berlin/berliner-schnauze/commit/001b592eeb3f11706bae5f7ed662fc0adff366f5))
* **component:** add WordLetterFrequency Astro component ([65514ad](https://github.com/felix-berlin/berliner-schnauze/commit/65514adaafdf2d74cc0b470d28c2c17c178433b9))
* **component:** add WordSimilarSpelling Astro component ([da8293c](https://github.com/felix-berlin/berliner-schnauze/commit/da8293c1e3b9f2228727459915ba8d0b0eaed7db))
* **dropdown:** native DropdownPopover — Popover API + CSS Anchor Positioning ([11955a2](https://github.com/felix-berlin/berliner-schnauze/commit/11955a2e9473ed4801a011c9b39955a87d660937))
* enhance DropdownPopover with theme support and improve related words styling ([f775c28](https://github.com/felix-berlin/berliner-schnauze/commit/f775c28c235ab60f97e7a70268bc0b4dd5807652))
* enhance tooltip functionality with dynamic arrow positioning and styling ([2e6e57e](https://github.com/felix-berlin/berliner-schnauze/commit/2e6e57ec68a8ad683af88ff3546861ec58950b21))
* enhance WordCuriosities component with umlaut detection, improved stat labels, and tooltip support ([e5629a1](https://github.com/felix-berlin/berliner-schnauze/commit/e5629a14eb3487c7d18117fa81b00dece8b1c235))
* expand fake word pool from 80 to 800 entries ([480033a](https://github.com/felix-berlin/berliner-schnauze/commit/480033a8f00d51b4e855bcd4f461a689fca541ac))
* extend DateInput type with hour, minute, and second fields ([83af491](https://github.com/felix-berlin/berliner-schnauze/commit/83af491efad71c6ed07ad049558d27a4d301a419))
* **game:** add /games/berliner-oder-nicht route ([857e7e1](https://github.com/felix-berlin/berliner-schnauze/commit/857e7e19a5b6d01de115c1453043679d87c4c356))
* **game:** add BerlinerOderNicht root component with phase switching and animation ([9a73956](https://github.com/felix-berlin/berliner-schnauze/commit/9a73956664a56900e4c55f540702d87fdeefc444))
* **game:** add fake words dataset for Berliner oder nicht game ([d565a3e](https://github.com/felix-berlin/berliner-schnauze/commit/d565a3ec63e80e9681dd5e46f8f8105eefafd103))
* **game:** add GameCard component with swipe, keyboard, and animation support ([47abba5](https://github.com/felix-berlin/berliner-schnauze/commit/47abba59e341a42016f2971d4a7d4201bda907d5))
* **game:** add GameHUD component with lives, score, streak display ([7f3886a](https://github.com/felix-berlin/berliner-schnauze/commit/7f3886a53eb643508bd3b579caef780b13567415))
* **game:** add GameResult component with stats, share, and word link ([46313e6](https://github.com/felix-berlin/berliner-schnauze/commit/46313e654189b3163b12dad4e7f30eb61dbb2aa5))
* **game:** add persistent game stats store ([f86af11](https://github.com/felix-berlin/berliner-schnauze/commit/f86af1124e9b1f8c92dc29215d0cb36831ab470d))
* **game:** add savedGame persistentAtom for session persistence ([3c2f448](https://github.com/felix-berlin/berliner-schnauze/commit/3c2f4481a1bd8ee2d0a4e350e5e417db17502388))
* **game:** add SCSS for Berliner oder nicht game components ([718e4e3](https://github.com/felix-berlin/berliner-schnauze/commit/718e4e3c05325342632ebc319b1123afc176b203))
* **game:** add share results page /games/berliner-oder-nicht/share ([a221c76](https://github.com/felix-berlin/berliner-schnauze/commit/a221c7637c5d3a738e1031e639b5de8e6cb8b5ee))
* **game:** add share URL encode/decode utility ([c68e98e](https://github.com/felix-berlin/berliner-schnauze/commit/c68e98eae043aeff7785c9c08de422ed3e696d0a))
* **game:** add useGame composable with deck building and scoring logic ([923135a](https://github.com/felix-berlin/berliner-schnauze/commit/923135aed7fb26959ed985deb9848ccc5a9ed6bf))
* **game:** clamp drag distance and tint card green/red by direction ([e29839b](https://github.com/felix-berlin/berliner-schnauze/commit/e29839b24fd5fa3a41617932c286a4791773da13))
* **GameCtaCard:** add new game call-to-action component with styles ([ed0c618](https://github.com/felix-berlin/berliner-schnauze/commit/ed0c6182fb846f58d23c8fdd792b943384a7e374))
* **game:** drag card follows pointer with rotation feedback ([5ad5574](https://github.com/felix-berlin/berliner-schnauze/commit/5ad5574f31c1b859c4a3f278c5ce69f19e2e79e2))
* **game:** persist session to localStorage with save/restore/resume ([28b9004](https://github.com/felix-berlin/berliner-schnauze/commit/28b9004a3e56dbc8c869aaee1c1afd3d842d477e))
* **game:** show Weiterspielen button in idle screen when saved session exists ([6a43091](https://github.com/felix-berlin/berliner-schnauze/commit/6a43091554d82bf0e873ad3083c0783687d47909))
* **game:** wire share URL generation into GameResult.vue ([c9743b9](https://github.com/felix-berlin/berliner-schnauze/commit/c9743b927856e54bb3bb3a943e350f219c496449))
* **getWords:** add dev auth token fetching for draft access ([6c73303](https://github.com/felix-berlin/berliner-schnauze/commit/6c733032acd1df1fbfb0fbe70742f47dd74233d2))
* improve save guards ([85c4c90](https://github.com/felix-berlin/berliner-schnauze/commit/85c4c907d08a684ec73300c468eadcc72162a3fa))
* integrate affiliate data fetching and display in book recommendations ([9d2ef1b](https://github.com/felix-berlin/berliner-schnauze/commit/9d2ef1bee05cf90efe99a18866c5bbbe83cb7050))
* make nav active change more smooth ([c93a2e3](https://github.com/felix-berlin/berliner-schnauze/commit/c93a2e3c163b30a4b945f7e9d4d3995b40ef2728))
* **page:** integrate six new word detail sections into word page ([6f349c8](https://github.com/felix-berlin/berliner-schnauze/commit/6f349c815f0090194b7b038891762fd57799be24))
* refactor WordGalleryCol props to include responsive sizes and lightbox settings ([5e19881](https://github.com/felix-berlin/berliner-schnauze/commit/5e19881a4d08e3aa5ab0b5ad927a3a59d7d11629))
* **schema:** add detailed JSON-LD schema markup plan for word pages ([dda2057](https://github.com/felix-berlin/berliner-schnauze/commit/dda205729a7cf4c1d5c155d4016fc87407f37a9e))
* simplify image breakpoints in astro.config.mjs ([1aefc9e](https://github.com/felix-berlin/berliner-schnauze/commit/1aefc9ead80a8b71d84384ed7a57012579b5ffe2))
* **single-word:** remove flex display and alignment from topbar styles ([61d3fbf](https://github.com/felix-berlin/berliner-schnauze/commit/61d3fbf967bf342f6cd3e040e8679a05e9b95c60))
* **styles:** add letter-bar, alpha-nav, word-parts styles to single-word ([6c314ef](https://github.com/felix-berlin/berliner-schnauze/commit/6c314ef636efdd26fffbcf36b3365f52234394a6))
* **styles:** add section card component styles ([736bf54](https://github.com/felix-berlin/berliner-schnauze/commit/736bf544d0a1f4289a532c67814b54f980cd019a))
* **styles:** add word hero card component styles ([74b4318](https://github.com/felix-berlin/berliner-schnauze/commit/74b43189b267bccaa567423ed067c8cacae473fd))
* **styles:** add word sidebar component styles ([afad16d](https://github.com/felix-berlin/berliner-schnauze/commit/afad16daec260328ec50ae49d06269cb20331403))
* **toast:** anchor-positioned stacking, persistent toasts, directional transitions ([cfd4c7c](https://github.com/felix-berlin/berliner-schnauze/commit/cfd4c7cb221b5d3b4182c32d7375792a30b31f90))
* **ToastContainer:** enhance transition performance by adding will-change property ([a8467bf](https://github.com/felix-berlin/berliner-schnauze/commit/a8467bf69f2c6995a22c98af0ff16ae192b1ceb2))
* **tooltip:** add hover delay, panel hover cancel and Escape dismiss (WCAG 1.4.13) ([6e44d01](https://github.com/felix-berlin/berliner-schnauze/commit/6e44d01aea992172f27e060eb258e3b92aa225be))
* **tooltip:** implement Teleport for tooltip panel and refactor tests for consistency ([cd20d58](https://github.com/felix-berlin/berliner-schnauze/commit/cd20d58c17f886ee3dae59f8497460f008416f39))
* **tooltip:** register vTooltip directive in app; update test setup ([e6538bf](https://github.com/felix-berlin/berliner-schnauze/commit/e6538bf50b0b813b02e55036e90c2a58042d83f2))
* **tooltip:** TooltipPopover component with Popover API and CSS Anchor Positioning ([4008a8a](https://github.com/felix-berlin/berliner-schnauze/commit/4008a8a43424bbb64b64c0f9a00b8176308cb58e))
* **tooltip:** vTooltip directive with Popover API and CSS Anchor Positioning ([19cdb51](https://github.com/felix-berlin/berliner-schnauze/commit/19cdb51868033bca1384ca2351fa021ad6cb16a5))
* update _word-decomposition styles for dark mode support and color variables ([2004322](https://github.com/felix-berlin/berliner-schnauze/commit/200432217f9bce85a3fa52af63fe5ec0a66f019d))
* **WakapiStats:** add component to display coding time statistics and integrate WAKAPI API ([042620d](https://github.com/felix-berlin/berliner-schnauze/commit/042620dd1f90d970476942736b7cd1e04afdcd06))
* **WakapiStats:** implement caching for coding time statistics and improve data fetching logic ([edffc1d](https://github.com/felix-berlin/berliner-schnauze/commit/edffc1ddd0306090888766641699f00779115db0))
* **wiktionaryApi:** add German article lookup via Wiktionary API ([564b6fe](https://github.com/felix-berlin/berliner-schnauze/commit/564b6feb82d2d9860621815f6c99203e35458bfa))
* **word-alphabet-nav:** improve navigation rendering with filtered word properties ([7b1e8ec](https://github.com/felix-berlin/berliner-schnauze/commit/7b1e8eccd328320097d9559e17977e5de521879d))
* **word-anagrams:** add aria-labelledby attribute for accessibility ([359922b](https://github.com/felix-berlin/berliner-schnauze/commit/359922b459b76132d99c2b02c7b231760495ef96))
* **word-details:** add new components for word gallery, footer, examples, neighbors, and related words with corresponding tests ([2f2f292](https://github.com/felix-berlin/berliner-schnauze/commit/2f2f29266c5f0d476bf09c2413ef8368b4435354))
* **word-gallery:** make images prop optional and set default value to null ([0ec6357](https://github.com/felix-berlin/berliner-schnauze/commit/0ec63573fb4a16b497311ca212c5bec07a2c037f))
* **word-page:** redesign single word page — sidebar nav, section cards, editorial layout ([c7519fe](https://github.com/felix-berlin/berliner-schnauze/commit/c7519fe4b173bd67c62b37cf92e50b85500011a5))
* **word-section:** enhance translation display with conditional rendering and styling ([bc72cca](https://github.com/felix-berlin/berliner-schnauze/commit/bc72ccadcb0f04b1603e7041be687e1e01010bd3))
* **word-sidebar:** add support for related words in sidebar and update tests ([29bc075](https://github.com/felix-berlin/berliner-schnauze/commit/29bc07530aa066f6542f66c8faa54bf5ca00b24b))
* **WordAnagrams:** use section-card BEM for redesigned layout ([83a197e](https://github.com/felix-berlin/berliner-schnauze/commit/83a197e85cab3c7d9e6aceac771a32d6ba036a60))
* **WordCuriosities:** redesign with stat boxes and richer fact list ([2982f36](https://github.com/felix-berlin/berliner-schnauze/commit/2982f360841c4ed6a23fc8ef1211f4892b552695))
* **wordHelper:** add decomposeCompoundWord utility ([bec6436](https://github.com/felix-berlin/berliner-schnauze/commit/bec64360bbe87998b6b83c5b6b2252b0da69a4dd))
* **wordHelper:** add isogram, alternating, vowel-run, double-letter, letter-count facts to wordCuriosities ([f6efeff](https://github.com/felix-berlin/berliner-schnauze/commit/f6efeffde4e5624c4ddbbbf05796e2e04b2ae721))
* **wordHelper:** add letterFrequency, wordCuriosities, findAnagrams, alphabeticNeighbors utilities ([f4be607](https://github.com/felix-berlin/berliner-schnauze/commit/f4be607908a95e31b74fe220989cd5fdc26b023c))
* **WordLetterFrequency:** add Wikipedia source attribution ([d80d7ca](https://github.com/felix-berlin/berliner-schnauze/commit/d80d7cacc8faeed9490bb08569783b088ddcba3e))
* **WordLetterFrequency:** dynamic OKLCH gradient colors and spacing ([bbe1375](https://github.com/felix-berlin/berliner-schnauze/commit/bbe1375ae5c6a128de9617db4572db1008852b5d))
* **word:** refine hero, badge and definition list styling ([3ed1b6a](https://github.com/felix-berlin/berliner-schnauze/commit/3ed1b6a6871aa868603c9ab01199ff6cdca84e47))


### Performance Improvements

* improve build performance ([d81cb72](https://github.com/felix-berlin/berliner-schnauze/commit/d81cb7225b7c998a5d96e3dab9a32cd3b1981cac))

# [3.34.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.33.0...v3.34.0) (2026-06-23)


### Bug Fixes

* **docs:** simplify pnpm supply-chain policy instructions and remove outdated minimumReleaseAgeExclude entries ([82095b3](https://github.com/felix-berlin/berliner-schnauze/commit/82095b397aa3c536be35f66d159ee415854ae6b9))
* **docs:** update Astro v7 / Vite 8 notes for CSS minification issues ([04a7a39](https://github.com/felix-berlin/berliner-schnauze/commit/04a7a39e4bc522046a422135a3305523d3233685))
* **pnpm:** standardize quotes and ensure minimumReleaseAgeExclude includes Astro packages ([f4477db](https://github.com/felix-berlin/berliner-schnauze/commit/f4477dbe9c3b697d2a4c6e621f08db73938100d9))


### Features

* upgrade to Astro v7 ([0923240](https://github.com/felix-berlin/berliner-schnauze/commit/0923240a86a8d5123a17ab2763b868f819a7e024))

# [3.33.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.32.0...v3.33.0) (2026-06-18)


### Bug Fixes

* **build:** enhance build scripts — add local build command with infisical ([cbea4cd](https://github.com/felix-berlin/berliner-schnauze/commit/cbea4cd08b88f93ad37928c22c3ff499fc68e272))
* **build:** remove unnecessary infisical run from build scripts ([7c27eae](https://github.com/felix-berlin/berliner-schnauze/commit/7c27eaefc94371e4467561c0a2fb72c702af75d3))
* **tests:** refactor icon mocks in ToastNotify tests — use svgStub for consistency ([6272e48](https://github.com/felix-berlin/berliner-schnauze/commit/6272e48e8b7d899038cf9ef4341ed7ae33e9e178))
* **toast:** address PR review findings — error handling, analytics, timer guards ([e38e784](https://github.com/felix-berlin/berliner-schnauze/commit/e38e7842661793fb8db82d4338ae56ee509282cf))
* **toast:** correct import path for $toastNotify and remove unused style block ([cc79426](https://github.com/felix-berlin/berliner-schnauze/commit/cc79426a9cfd1f3af02c45563a655b122cf0ded4))
* **toast:** double-open guard, reduced-motion SCSS, non-null dismiss, swipe test coverage ([992ddf5](https://github.com/felix-berlin/berliner-schnauze/commit/992ddf5873e844e5c5b6350332d9952fa25d85e3))
* **toast:** fix leave animation — anchor position before absolute, add base opacity ([c4e5394](https://github.com/felix-berlin/berliner-schnauze/commit/c4e5394fd84cbdbb56858d7698c2ebfa69b4b0b0))
* **toast:** reset UA popover inset to fix position groups landing top-left ([66e28a1](https://github.com/felix-berlin/berliner-schnauze/commit/66e28a15892654a8bfff33a557f2b36f52558136))


### Features

* **toast:** add ToastPositionGroup — popover container with FLIP stacking ([3b2c73a](https://github.com/felix-berlin/berliner-schnauze/commit/3b2c73ac7c6a5a86677a0230768fc398721e9a1e))
* **toast:** extend store — 6 positions, UUID id, MAX_PER_POSITION=3 ([41cafd2](https://github.com/felix-berlin/berliner-schnauze/commit/41cafd20f12d7d08a2bc7df39715b560e03e6b68))
* **toast:** pause auto-dismiss on hover/focus, resume on leave ([e5934d3](https://github.com/felix-berlin/berliner-schnauze/commit/e5934d3f063353d7bbaa1a799962da817918b76f))

# [3.32.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.31.0...v3.32.0) (2026-06-18)


### Bug Fixes

* **toast:** forward actionLabel and onAction props in ToastNotifyContainer ([7b631d8](https://github.com/felix-berlin/berliner-schnauze/commit/7b631d87b1b3772a3b6e87d322e98c231e68e205))


### Features

* **pwa:** implement update behavior based on tab visibility with action button ([83d4da5](https://github.com/felix-berlin/berliner-schnauze/commit/83d4da57c6e79064b5004c8cf9e7b14b50a42f74))
* **pwa:** show success toast after update with app version ([696cf1a](https://github.com/felix-berlin/berliner-schnauze/commit/696cf1a35150c86366ac3ca305c334e86c39e98e))
* **pwa:** show update toast on active tab, auto-reload in background ([68b8cff](https://github.com/felix-berlin/berliner-schnauze/commit/68b8cffe1b3987683f24ee8870b3d1b8b4d5081c))
* **toast:** add optional action button to toast notifications ([115dd4a](https://github.com/felix-berlin/berliner-schnauze/commit/115dd4ad3d734e4d2e41795730979373c391d016))
* **toast:** layout body wrapper, a11y role/aria-live, fix icon flex ([d807eda](https://github.com/felix-berlin/berliner-schnauze/commit/d807edadacda25ec0ae1ab302c93eade91edd5a8))

# [3.31.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.30.0...v3.31.0) (2026-06-15)


### Bug Fixes

* font sizes für section label and sub label ([a224f85](https://github.com/felix-berlin/berliner-schnauze/commit/a224f85a214ea7da0d89b47d08173bdb36bc3a1c))
* **seo:** correct canonical and og:url on all pages ([b39992f](https://github.com/felix-berlin/berliner-schnauze/commit/b39992f131d4f03e206954cf1ba1df4053f27540))


### Features

* improve json ld schemas ([7fb90d6](https://github.com/felix-berlin/berliner-schnauze/commit/7fb90d6fd2ba4d0ebf68e6131bb2f47d09831203))
* **seo:** complete og:image metadata and fix homepage canonical ([c00c85f](https://github.com/felix-berlin/berliner-schnauze/commit/c00c85ff45773709b5ca69cb5fc9cea92e5a0d3c))
* **seo:** enrich DefinedTerm JSON-LD on word pages with all available data ([e35ab26](https://github.com/felix-berlin/berliner-schnauze/commit/e35ab264418e2aad948fb44f6417606235df506e))
* **seo:** improve DefinedTerm JSON-LD schema on word detail pages ([d1f8b80](https://github.com/felix-berlin/berliner-schnauze/commit/d1f8b80d4a2a81d8756a2e2e7ed40bf71ac62f5d))
* **seo:** improve homepage meta, schema, and filter a11y ([73b23b7](https://github.com/felix-berlin/berliner-schnauze/commit/73b23b73f958c3a5ccdc0a15b1e2483bd82dc72d))
* **seo:** improve og:image fallback, alt text generation, and meta description wording ([583ac8f](https://github.com/felix-berlin/berliner-schnauze/commit/583ac8f512fa9bdc8bfce47d80b7163068a509f7))
* **seo:** individualize meta descriptions on word detail pages ([805ee29](https://github.com/felix-berlin/berliner-schnauze/commit/805ee29f2d302b745647f96233cb255e92f44677))

# [3.30.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.29.5...v3.30.0) (2026-06-02)


### Bug Fixes

* **analytics:** prevent lost and stale Matomo events ([4d3b63d](https://github.com/felix-berlin/berliner-schnauze/commit/4d3b63dd69aef44b64e487cd9a98da86a576cfc1))
* **darkMode:** restore cc--darkmode class toggling ([8097843](https://github.com/felix-berlin/berliner-schnauze/commit/8097843e5c5feb3844ddb00058d7ccb4df541ae8))
* double mobile menu trigger ([edbd3ba](https://github.com/felix-berlin/berliner-schnauze/commit/edbd3ba21118bf88a2cbd6ad13a9b81aacc047d1))
* duplicated import ([02331df](https://github.com/felix-berlin/berliner-schnauze/commit/02331dfffc6c9545865fb158c0305c73ace820f4))
* icon path ([51899d5](https://github.com/felix-berlin/berliner-schnauze/commit/51899d50ceec4095f7c51907847ca5ee3910b62d))
* **notifications:** harden permission store and composable ([08f8805](https://github.com/felix-berlin/berliner-schnauze/commit/08f88057f4e9927d549e19b90c398e94213be953))
* **pushSubscription:** add error handling and concurrent-call guard ([6d12cfa](https://github.com/felix-berlin/berliner-schnauze/commit/6d12cfad3cb312a7ca199fafac6a5410f88554b6))
* **pwa:** guard Notification constructor, add onRegisterError ([0bb10f7](https://github.com/felix-berlin/berliner-schnauze/commit/0bb10f78c6db887ff20f81e18fdc0be8194f7c35))


### Features

* add --> theme, push and install options zu settings page ([9152a44](https://github.com/felix-berlin/berliner-schnauze/commit/9152a443a46834b51554842f31d249a53f4d5bb8))
* optimize pwa settings design ([e31c138](https://github.com/felix-berlin/berliner-schnauze/commit/e31c138943667b67bf728d07fe11d045ec66e820))
* **pwa:** add update notifications and app settings page ([86a57cd](https://github.com/felix-berlin/berliner-schnauze/commit/86a57cdc34b56b952dc2c235fb437a7b683db41e))
* **search:** index compound word suffixes for substring matching ([1fa132f](https://github.com/felix-berlin/berliner-schnauze/commit/1fa132f14174d1b5b21d321e9e17868ef0511299))

## [3.29.5](https://github.com/felix-berlin/berliner-schnauze/compare/v3.29.4...v3.29.5) (2026-06-01)


### Bug Fixes

* **a11y:** remove invalid ARIA attrs from multiselect combobox ([e301916](https://github.com/felix-berlin/berliner-schnauze/commit/e301916c65cf2568eb9ead647e67bd48fe139a3c))
* **header:** correct isIndex detection for trailingSlash:never ([e0ef588](https://github.com/felix-berlin/berliner-schnauze/commit/e0ef588a34198b159fb50bfcb55a1a1613210763))
* **header:** fix isIndex detection — Astro.url.pathname is /index.html ([dc9637a](https://github.com/felix-berlin/berliner-schnauze/commit/dc9637a0f37bd82151f8f75b07477072ef20fc6d))
* **perf:** add font-display:swap to fallback [@font-face](https://github.com/font-face) declarations ([be93ade](https://github.com/felix-berlin/berliner-schnauze/commit/be93ade36eab707c30f2db413fe5d42e05825908))
* **perf:** pre-position toast before showPopover to eliminate CLS ([b7b868c](https://github.com/felix-berlin/berliner-schnauze/commit/b7b868cb87c81dc0fabdb0206272bfd21933389a))
* **perf:** remove incorrect min-height from WordOfTheDay slot ([c30a5b2](https://github.com/felix-berlin/berliner-schnauze/commit/c30a5b2f1a07aaafc6232e8839d0cc8066a8f2a7))
* **perf:** remove min-height from image placeholder to fix mobile CLS ([6eebf7a](https://github.com/felix-berlin/berliner-schnauze/commit/6eebf7a90d827d1a930e835c9c875493329f05a9))


### Performance Improvements

* fix CLS 0.69 via font metric overrides and island placeholders ([4334f2b](https://github.com/felix-berlin/berliner-schnauze/commit/4334f2b0fd2df3ab14b187019aff9c57ef742d20))
* remove png und jpeg img gen ([ff8d6a0](https://github.com/felix-berlin/berliner-schnauze/commit/ff8d6a0740939c23c8d43196d73f8f932ca1192f))


### Reverts

* remove font metric override [@font-face](https://github.com/font-face) declarations ([aefc65d](https://github.com/felix-berlin/berliner-schnauze/commit/aefc65d493836e1122d21a1a5bb95a10c2757fea))
* to orig orama cache ([c217eef](https://github.com/felix-berlin/berliner-schnauze/commit/c217eeff099f08781fd386dda608cec053d018b2))

## [3.29.4](https://github.com/felix-berlin/berliner-schnauze/compare/v3.29.3...v3.29.4) (2026-05-30)


### Bug Fixes

* empty word list ([d3de7cd](https://github.com/felix-berlin/berliner-schnauze/commit/d3de7cdbc86fc8b4966ee5344e2bda923df1c5a6))

## [3.29.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.29.2...v3.29.3) (2026-05-30)


### Performance Improvements

* manualChunks for stores ([06d4c66](https://github.com/felix-berlin/berliner-schnauze/commit/06d4c6617885838c860805c2c5350baeb26c6625))
* Race Condition fix ([8cb46b9](https://github.com/felix-berlin/berliner-schnauze/commit/8cb46b9cf0bb8288d0f0d7b13a8e1ad9133333bb))
* remove barrel imports ([71b0391](https://github.com/felix-berlin/berliner-schnauze/commit/71b039160c111a8e126b93938a1195e81dd4da59))

## [3.29.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.29.1...v3.29.2) (2026-05-30)


### Bug Fixes

* import createToastNotify directly from toastNotify store ([8cec1fd](https://github.com/felix-berlin/berliner-schnauze/commit/8cec1fd9d66e4a7896c00788be69396299d2453d))
* import stores directly from source modules ([d101309](https://github.com/felix-berlin/berliner-schnauze/commit/d101309c6321bc694b4ddaf46732383c436de2ff))


### Performance Improvements

* fix import errors ([8da112c](https://github.com/felix-berlin/berliner-schnauze/commit/8da112ceb1ba85b0fa89a930240965ac509cd751))
* lazy-load store barrel in devtools setup ([2b62596](https://github.com/felix-berlin/berliner-schnauze/commit/2b625965967b1a575f13b5ae49206551183c91e7))
* optimize skeleton loader ([de34a63](https://github.com/felix-berlin/berliner-schnauze/commit/de34a63a89ee106d12c6ba00add2c8cc578c0dcf))
* render system icon per default in color mode ([dc17daa](https://github.com/felix-berlin/berliner-schnauze/commit/dc17daaa5b6e8610ea1b04ff25312e864568a486))
* some perf improvements ([bbb898a](https://github.com/felix-berlin/berliner-schnauze/commit/bbb898a5ee209320bcd8ad9268b3fb63248bec1f))

## [3.29.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.29.0...v3.29.1) (2026-05-29)


### Bug Fixes

* mobile url display ([73fc00e](https://github.com/felix-berlin/berliner-schnauze/commit/73fc00eccfdbaeeb2b38dda62373ae31a21d362d))

# [3.29.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.28.0...v3.29.0) (2026-05-29)


### Bug Fixes

* **pwa:** address race condition, type safety, and test gaps in cache UI ([79263cf](https://github.com/felix-berlin/berliner-schnauze/commit/79263cf10307e2b8f97c54aed3aad47d05ba6f9e))


### Features

* **pwa:** add per-entry metadata and file-type breakdown to cache UI ([5df4872](https://github.com/felix-berlin/berliner-schnauze/commit/5df4872fac8fd4a257056ded19f98c12155098a1))

# [3.28.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.27.0...v3.28.0) (2026-05-29)


### Bug Fixes

* app entry point ([0475f2f](https://github.com/felix-berlin/berliner-schnauze/commit/0475f2f0df58e092c5fa597314028ad5b84f7d3d))
* clearAll uses caches.keys() directly instead of stale buckets state ([a118729](https://github.com/felix-berlin/berliner-schnauze/commit/a118729507cfa764c9a43e994ac6ae4aa01309e1))
* **modal:** css width var was never used ([28cdb29](https://github.com/felix-berlin/berliner-schnauze/commit/28cdb29c3f504e7eaaeb7e568ec8e963e59c882d))
* pwa cache page styles ([52cf456](https://github.com/felix-berlin/berliner-schnauze/commit/52cf456caef32efb797f42becc0de2e4db103d70))
* **pwa:** address code review findings and migrate to nanostores/async ([f20bc97](https://github.com/felix-berlin/berliner-schnauze/commit/f20bc973bc00497b1cb3f467d9158a9488df7b1b))
* **pwa:** improve verifyConnectivity reliability ([ae97823](https://github.com/felix-berlin/berliner-schnauze/commit/ae9782355de11b52c1de2c679f4b9d347b1ddebd))
* remove double loadCaches call and simplify reSync to avoid misleading SW message ([1bd08bb](https://github.com/felix-berlin/berliner-schnauze/commit/1bd08bb3e52958d3436043177db81c2dae10fe9d))
* resolve all TypeScript 6 type errors across the codebase ([0491a5e](https://github.com/felix-berlin/berliner-schnauze/commit/0491a5e68d053e246b7b7a8f59e17d4183bf2da1))
* resolve linter errors in PwaCacheOverview component ([9b6e51f](https://github.com/felix-berlin/berliner-schnauze/commit/9b6e51f0728c90c9d92f26b8041957f42f7fd7c1))
* **seo:** fix title rendering as [object Object] on index page ([f0006d3](https://github.com/felix-berlin/berliner-schnauze/commit/f0006d3c89665a3a937031a119e96c57a9a86daf))
* some type errors ([cdbdc36](https://github.com/felix-berlin/berliner-schnauze/commit/cdbdc3614cb04b5562ac3f38b05f76e31ec60476))
* **style:** errors and deprecations ([8497d8d](https://github.com/felix-berlin/berliner-schnauze/commit/8497d8db8e6ee313308ad81f147a9c02185fcc58))
* **types:** resolve all 25 typechecking errors after fragment refactor ([d412934](https://github.com/felix-berlin/berliner-schnauze/commit/d4129343e65dca1ea302afdc81f599d296bc160e))


### Features

* add /pwa page and footer link for offline cache overview ([64b7c30](https://github.com/felix-berlin/berliner-schnauze/commit/64b7c30a5abccf51c11831c2206c6493e5a9ad6f))
* add CacheBucket type and cache helper functions ([6e9caff](https://github.com/felix-berlin/berliner-schnauze/commit/6e9caff91a8a0724fe4a2db7d4b08791f7848aba))
* add clearBucket, clearAll, reSync and onlineStatus to useCacheStorage ([d96c8b2](https://github.com/felix-berlin/berliner-schnauze/commit/d96c8b2afe2ab8477cd2ec9c0394daa919010cff))
* add initial project configuration and memory maintenance documentation ([3d7deaf](https://github.com/felix-berlin/berliner-schnauze/commit/3d7deaf08854fde17a1f5539a97d26234973dbf1))
* add new accordion components ([a0e6ad4](https://github.com/felix-berlin/berliner-schnauze/commit/a0e6ad4c82180841d94527354aa73db67ef255f1))
* add PwaCacheOverview Vue component and SCSS ([1b800d2](https://github.com/felix-berlin/berliner-schnauze/commit/1b800d272d359957e32e7643241b6448bc64783b))
* enhance PWA cache overview with storage quota and service worker details ([16dc052](https://github.com/felix-berlin/berliner-schnauze/commit/16dc052864602e01e495df6824a3a784c15de5ba))
* polish /pwa page UI and improve offline detection ([9feee8e](https://github.com/felix-berlin/berliner-schnauze/commit/9feee8ea1ac9a9a7a914d8a49def1f19335adc8e))
* **pwa:** split PwaCacheOverview into focused sub-components ([38642a2](https://github.com/felix-berlin/berliner-schnauze/commit/38642a238ca46433d6660ad43ed7972edae9caee))
* **useCacheStorage:** implement loadCaches and reactive state ([506fee4](https://github.com/felix-berlin/berliner-schnauze/commit/506fee492a07e8b01d3b0ac23e6accd705396870))


### Performance Improvements

* **api:** deduplicate concurrent fetchAllWords/fetchAllWordsLinks calls ([059ed9d](https://github.com/felix-berlin/berliner-schnauze/commit/059ed9d4f1617c75fbfa3fa50e8ba9d736ab0e4b))

# [3.27.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.26.2...v3.27.0) (2026-03-13)


### Features

* **deps:** upgrade to astro v6 ([3d70014](https://github.com/felix-berlin/berliner-schnauze/commit/3d70014e4017c28af03da7ca213e283974edf4c6))
* test queuedRendering ([5a4a749](https://github.com/felix-berlin/berliner-schnauze/commit/5a4a749b01bdf355bf644c3aa1eb31b42c546959))

## [3.26.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.26.1...v3.26.2) (2026-03-06)


### Bug Fixes

* **theme toggle:** prevent flickering when using darkmode; remove capo ([ebce1ca](https://github.com/felix-berlin/berliner-schnauze/commit/ebce1ca5b7b6b9c3a20767eaf4d70c4421760624))

## [3.26.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.26.0...v3.26.1) (2026-03-06)


### Performance Improvements

* remove unused setSearch import from SearchWords component ([72aac3f](https://github.com/felix-berlin/berliner-schnauze/commit/72aac3f0d2d6d9c0778bba92934a05e2c73316bf))

# [3.26.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.25.0...v3.26.0) (2026-02-15)


### Bug Fixes

* improve error message consistency in refreshToken script ([1a0c9af](https://github.com/felix-berlin/berliner-schnauze/commit/1a0c9afa3a7fcce6f344b869ae89f6e6e4cc0224))


### Features

* add env var validation to refreshToken script ([c18c8c4](https://github.com/felix-berlin/berliner-schnauze/commit/c18c8c4a458462c2afb1e759572de2bdc8f1f6bf))

# [3.25.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.24.1...v3.25.0) (2026-02-15)


### Features

* add Node.js engines constraint for --env-file compatibility ([548bd74](https://github.com/felix-berlin/berliner-schnauze/commit/548bd74b33aded7516efb85b43a7992ff8656643))

## [3.24.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.24.0...v3.24.1) (2026-02-15)


### Bug Fixes

* remove dotenv dep ([cb6e5d6](https://github.com/felix-berlin/berliner-schnauze/commit/cb6e5d6c02313a9b54934b7392604d9f343c4536))

# [3.24.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.23.0...v3.24.0) (2025-12-20)


### Features

* add selection tracking to WordTypeFilter dropdown ([c48f0e9](https://github.com/felix-berlin/berliner-schnauze/commit/c48f0e9d706d2caf84d7b5157ad6d9b48d9874c0))
* replace WordTypeFilter list with dropdown using @vueform/multiselect ([09312df](https://github.com/felix-berlin/berliner-schnauze/commit/09312df1ae4939cb0798e401c12ed5c41311e3ca))
* update onSelect function to handle multiple word types in WordTypeFilter ([e6c743d](https://github.com/felix-berlin/berliner-schnauze/commit/e6c743d80b01eb47ad11cb53915db5719d886165))

# [3.23.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.22.0...v3.23.0) (2025-11-09)


### Features

* prefill SuggestWordForm ([910ef70](https://github.com/felix-berlin/berliner-schnauze/commit/910ef7050617a27e5a2e5d9bd01ee88073358291))

# [3.22.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.21.4...v3.22.0) (2025-11-09)


### Features

* boost berlinerisch and add tolerance to 1 ([5a039bd](https://github.com/felix-berlin/berliner-schnauze/commit/5a039bdaf9878ba3a8ed40bca3677d973474674b))

## [3.21.4](https://github.com/felix-berlin/berliner-schnauze/compare/v3.21.3...v3.21.4) (2025-10-03)


### Bug Fixes

* workbox max file size ([5593142](https://github.com/felix-berlin/berliner-schnauze/commit/55931423076c1b760e6c2c5de2d7d2f9e62aa691))

## [3.21.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.21.2...v3.21.3) (2025-09-23)


### Bug Fixes

* **pwa:** build error ([f3f1e39](https://github.com/felix-berlin/berliner-schnauze/commit/f3f1e39d90d029592f4d16d836cb871cb0ff02ee))

## [3.21.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.21.1...v3.21.2) (2025-07-28)


### Bug Fixes

* remove file extentions from urls ([5022995](https://github.com/felix-berlin/berliner-schnauze/commit/502299500fece47a81bec610d5cb1864879906f5))

## [3.21.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.21.0...v3.21.1) (2025-07-25)


### Performance Improvements

* use prefetch; build in file mode; disable enableNativePlugin ([cf16bb7](https://github.com/felix-berlin/berliner-schnauze/commit/cf16bb72287cc45b64e37101f11e4abe231df601))

# [3.21.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.20.4...v3.21.0) (2025-06-21)


### Bug Fixes

* **astro images:** responsive image config ([4f24538](https://github.com/felix-berlin/berliner-schnauze/commit/4f245386ddc2b32b5bd5a0b8c14b0039d1e0e179))
* **breadcrumbs:** add global spacing styles ([dad339d](https://github.com/felix-berlin/berliner-schnauze/commit/dad339d2e6cf78e6d84f305ed25d47d4efe685ed))
* **button with states:** make class naming more clear ([1f4767a](https://github.com/felix-berlin/berliner-schnauze/commit/1f4767affd7c1aff8f3ad90722b47c924de4df5b))
* **filter search:** style <i> general; center span inside button ([a2bbc8a](https://github.com/felix-berlin/berliner-schnauze/commit/a2bbc8ac8a270bf0982c523ffd3189cf95010f80))
* filter wording ([6c272d3](https://github.com/felix-berlin/berliner-schnauze/commit/6c272d383d359f6a35a041251c57ce5a91938d50))
* **modal:** Uncaught TypeError: o is not a function ([c2af7ae](https://github.com/felix-berlin/berliner-schnauze/commit/c2af7ae26821698c8931bfa1b6f48e7af5f63baa))
* remove default range and fieldset styles ([f06f96f](https://github.com/felix-berlin/berliner-schnauze/commit/f06f96f54baef0102fed1935f0cf13c7cf31b206))
* **search modal:** styles ([88c5da8](https://github.com/felix-berlin/berliner-schnauze/commit/88c5da8450c2951e4f3caf72596ec470ba849ac7))
* **search word:** add missing id ([af7eea0](https://github.com/felix-berlin/berliner-schnauze/commit/af7eea01ef86e87ee579693efbd68bbdc40e0232))
* **theme color:** after page transition ([01a61b2](https://github.com/felix-berlin/berliner-schnauze/commit/01a61b21dfcf923bbf81fe2baf156e1bae0bd994))
* **word filter:** missing resets ([f036e46](https://github.com/felix-berlin/berliner-schnauze/commit/f036e46b4ed367c9e62cd15a09fbdb4e86100d72))
* **word list:** active styles ([e5475aa](https://github.com/felix-berlin/berliner-schnauze/commit/e5475aa703ac801643a8a9c2e7cb8ac688de6508))
* **word list:** reset should not reset letter groups ([1d1a8db](https://github.com/felix-berlin/berliner-schnauze/commit/1d1a8dba309b42b3487cf07462e65245d605620f))
* wrong class names ([e54f464](https://github.com/felix-berlin/berliner-schnauze/commit/e54f4640ef7fc3000b9b997201990039298a23ba))


### Features

* add AudioExamplesSwitch to WordFilter ([f36a1c8](https://github.com/felix-berlin/berliner-schnauze/commit/f36a1c87f504e3d73c255318b65c72331966f9c7))
* add basic word range slider styles ([2077d08](https://github.com/felix-berlin/berliner-schnauze/commit/2077d085058c241ff107b922f2e6da0f035a0372))
* add WordRangeSlider ([19d2a87](https://github.com/felix-berlin/berliner-schnauze/commit/19d2a875321b7ae7bd4fe02378b10c9d12324565))
* add WordRangeSlider for all new filter to WordFilter ([ec0ce04](https://github.com/felix-berlin/berliner-schnauze/commit/ec0ce040bb6d9ca2e9b140c71da12e93785e4016))
* **api:** search index comes with more filter data ([833450c](https://github.com/felix-berlin/berliner-schnauze/commit/833450cc4dfbc41bdf678230068c3b13d03ca2e9))
* **ButtonWithStates:** add new component and implement in WordFilter ([e96f790](https://github.com/felix-berlin/berliner-schnauze/commit/e96f790861d978ad249245566b681b45e7ebaab5))
* create general word switch component ([034f6b8](https://github.com/felix-berlin/berliner-schnauze/commit/034f6b881262df82e6d3ca938a824f21595a310e))
* **filter:** use NLP wordTypes instead of curated; make it possible to filter more then one type ([a0a313c](https://github.com/felix-berlin/berliner-schnauze/commit/a0a313c334024710be365cc3ad5a8d3d70a07f6f))
* make placeholder search input styles global ([25cca68](https://github.com/felix-berlin/berliner-schnauze/commit/25cca68260a41c8a8d212b5293dec33bece18da6))
* **meta:** calc min and max for range filters ([46cdb9d](https://github.com/felix-berlin/berliner-schnauze/commit/46cdb9db7966d212667e8a9318f3f2afa97b0b4d))
* **word filter:** show close button at the bottom ([5fc396e](https://github.com/felix-berlin/berliner-schnauze/commit/5fc396e1963729ada3f0d718aa4b1cf8b2e5ad7f))
* **word list:** change active styles to dashed line ([3f72ebe](https://github.com/felix-berlin/berliner-schnauze/commit/3f72ebe015b42697be4e1b6971338e845427ae57))
* **word list:** limit results height to max 100vh ([46afc83](https://github.com/felix-berlin/berliner-schnauze/commit/46afc83e49f89ce645c1963045d6e9ff8b4968cf))
* **word search slider:** add styles for filter search ([bb4a9ca](https://github.com/felix-berlin/berliner-schnauze/commit/bb4a9ca9ef123df3e94ec0154f85bd6dbaf446e0))
* **word type filter:** add info text ([72fe645](https://github.com/felix-berlin/berliner-schnauze/commit/72fe64535ef712f0215f8965235e654753e0b7ab))
* **word type filter:** add x icon on select item hover ([d79f5c0](https://github.com/felix-berlin/berliner-schnauze/commit/d79f5c09add8d51be700c6dcebdbf5314614929f))
* **word:** add info text ([182c576](https://github.com/felix-berlin/berliner-schnauze/commit/182c576d5da694a85b7e5980580f52b57ae6d161))
* **WordFilter:** add all new switch filter ([1a71576](https://github.com/felix-berlin/berliner-schnauze/commit/1a71576fb022fb20d28054dcaafd6f23ff012e38))
* **wordList:** implement filter logic for the new props ([c0a91db](https://github.com/felix-berlin/berliner-schnauze/commit/c0a91dbffee9f93afb57115faf82c992cd230895))


### Performance Improvements

* load modal idle; prerender SearchModalTrigger ([e2c09fa](https://github.com/felix-berlin/berliner-schnauze/commit/e2c09fabe8c393ac5a4d8ca9d5c6b587be1789bd))
* optimize search endpoint ([94b30f0](https://github.com/felix-berlin/berliner-schnauze/commit/94b30f098462d9a710d42ed6a3859446f24a03e1))

## [3.20.4](https://github.com/felix-berlin/berliner-schnauze/compare/v3.20.3...v3.20.4) (2025-05-31)


### Bug Fixes

* make related words list element ([da1e76f](https://github.com/felix-berlin/berliner-schnauze/commit/da1e76f4a3fea350389b475bc5e5052be396c155))

## [3.20.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.20.2...v3.20.3) (2025-05-31)


### Bug Fixes

* **toast:** add missing aria labels ([9dfc72e](https://github.com/felix-berlin/berliner-schnauze/commit/9dfc72e4cbc56fb5e05eb04fcc20b68033a137ef))
* **toast:** max width on desktop ([aa3e9ea](https://github.com/felix-berlin/berliner-schnauze/commit/aa3e9eacfbc057aa5f1299b63f9f2a9ea3e1c43a))


### Performance Improvements

* load conditial components async ([5c01a2b](https://github.com/felix-berlin/berliner-schnauze/commit/5c01a2b23a62df6b842a42e3bd8c955672b73270))
* **toast:** load icon dynamic ([7e41e86](https://github.com/felix-berlin/berliner-schnauze/commit/7e41e86353e662bd53f9974c7e5c261c809624ae))

## [3.20.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.20.1...v3.20.2) (2025-05-31)


### Bug Fixes

* **imageGallery:** missing caption and description ([595d227](https://github.com/felix-berlin/berliner-schnauze/commit/595d2271617f3293b5126ec7cf5a629965402ca4))

## [3.20.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.20.0...v3.20.1) (2025-05-30)


### Bug Fixes

* show translations on mobile in next line ([ac344b5](https://github.com/felix-berlin/berliner-schnauze/commit/ac344b53d61133cf9f9251002008b5c58ef2f2bf))

# [3.20.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.19.0...v3.20.0) (2025-05-30)


### Features

* **SingleWord:** limit translations by element width; set item size ([26959b3](https://github.com/felix-berlin/berliner-schnauze/commit/26959b3fada7e1e852c2f6532508caad94394bb6))


### Performance Improvements

* **api:** remove SetWordData; add new meta endpoint; rename index endpoint; ([cfe4490](https://github.com/felix-berlin/berliner-schnauze/commit/cfe4490eada9b8e0bfa934d8b5b76629762a36ef))
* try esnext build ([f9339d3](https://github.com/felix-berlin/berliner-schnauze/commit/f9339d36315ad3d0d63e53ec6e0bd65b9d94c1f8))
* update browserslist ([9f1369c](https://github.com/felix-berlin/berliner-schnauze/commit/9f1369c2c5f6344fbcbd9bbcc8d27269d0144295))

# [3.19.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.18.0...v3.19.0) (2025-05-29)


### Features

* **word index:** add structured data to word index ([899de46](https://github.com/felix-berlin/berliner-schnauze/commit/899de4673db119328ce3302dcf56bb813b542eb3))
* **word:** add structured data to single word ([e4a8072](https://github.com/felix-berlin/berliner-schnauze/commit/e4a807262a29ebb49033098be76d929cf6ef86b9))

# [3.18.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.17.2...v3.18.0) (2025-05-29)


### Bug Fixes

* remove unused container query ([1e4a8f9](https://github.com/felix-berlin/berliner-schnauze/commit/1e4a8f93e2b05f6344ed421468e7aeb4be0c7dc1))
* **SearchModal:** improve ui by missing close button, spacing and hidden shortcuts on mobile ([f74bd67](https://github.com/felix-berlin/berliner-schnauze/commit/f74bd67182f579d8b9d07930f98c5e504051c438))
* **WordList:** make native list element ([7536238](https://github.com/felix-berlin/berliner-schnauze/commit/75362383a175d30596a3ca42320ce8f184e63d46))


### Features

* **ModalCloseButton:** add prefix suffix and default slot ([3772b1f](https://github.com/felix-berlin/berliner-schnauze/commit/3772b1f34b37f377f146f849b5a08becf57a8894))

## [3.17.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.17.1...v3.17.2) (2025-05-29)


### Bug Fixes

* **modal:** ensure resetModal handles window context before setting state ([af5086d](https://github.com/felix-berlin/berliner-schnauze/commit/af5086df18a2b82f8400057130c0c21cb1a07392))

## [3.17.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.17.0...v3.17.1) (2025-05-29)


### Bug Fixes

* **hightlight:** add custom colors to marker ([ab2619d](https://github.com/felix-berlin/berliner-schnauze/commit/ab2619d3225c2eae37a2a5cf223ae879176d3f67))
* **wordList:** enum filters; make wordGroup enum ([99e8d7e](https://github.com/felix-berlin/berliner-schnauze/commit/99e8d7e495fdd39c05a67faf39c9a509b4c68742))
* **WordSearchList:** add missing shortcut styles ([2551d61](https://github.com/felix-berlin/berliner-schnauze/commit/2551d6193cd50fb4818fb6c067a67a6d34ea53d5))

# [3.17.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.16.6...v3.17.0) (2025-05-28)


### Bug Fixes

* **_app:** remove unused VueVirtualScroller import and related code ([2b7e24e](https://github.com/felix-berlin/berliner-schnauze/commit/2b7e24eba21adf76f88ac91f4a6a547704468e14))
* **404:** remove unused SearchBar component from 404 page ([7437bfa](https://github.com/felix-berlin/berliner-schnauze/commit/7437bfafdd951141e7db75dfe2d7e5558652a9fc))
* **config:** update cache expiration maxAgeSeconds to 3 hours ([41ae24b](https://github.com/felix-berlin/berliner-schnauze/commit/41ae24b1c11b06c33342b02eb60bcbbd0b7f1d4c))
* **devtools:** restructure devtools integration for improved state management ([545e7f4](https://github.com/felix-berlin/berliner-schnauze/commit/545e7f4e5362beb240ba36dbeb71d577c96bdbde))
* **header:** conditionally render SearchModalTrigger based on index page ([4c67854](https://github.com/felix-berlin/berliner-schnauze/commit/4c67854586fe703babc66ae595a21df8a9e0040a))
* improve conditional rendering for word creation and modification dates ([e7db48c](https://github.com/felix-berlin/berliner-schnauze/commit/e7db48c503629538eb1fc7a01f670581c9d5423f))
* **modal:** correct modal display property placement for search modal ([a9d1fff](https://github.com/felix-berlin/berliner-schnauze/commit/a9d1fff666896493f29dec3febc68a85ef52388b))
* **modal:** enhance modal close behavior and reset state ([9fff308](https://github.com/felix-berlin/berliner-schnauze/commit/9fff308da5386889c2d0beff37448463dd14264c))
* **modal:** remove unnecessary class for search modal and clean up styles ([5e31881](https://github.com/felix-berlin/berliner-schnauze/commit/5e31881817c26c53cf6392e659b63f6f3905e556))
* **modal:** update display properties for modal and search modal for consistency ([28cc95b](https://github.com/felix-berlin/berliner-schnauze/commit/28cc95b197f7baa5ed01dd9fc7ba83c70eb79b3e))
* **modal:** update display property for modal components ([7a701b1](https://github.com/felix-berlin/berliner-schnauze/commit/7a701b1c625ca572b854d4bc3ec4a7a852728264))
* **related-words:** add role attributes for accessibility in related words component ([2339249](https://github.com/felix-berlin/berliner-schnauze/commit/2339249e0174bffdef555bc982537dc68d715208))
* **search-modal:** conditionally render WordList based on searchResultCount ([80c7e44](https://github.com/felix-berlin/berliner-schnauze/commit/80c7e4428b77fdfb1bd456c4bc21ae05a06ae964))
* **SearchBarModal:** correct click callback invocation and update slash icon ([70e8da7](https://github.com/felix-berlin/berliner-schnauze/commit/70e8da7dc70f15e15c9dcf462845ab3a006e84db))
* **SearchModal:** add ref to search modal and clean up template structure ([3e8fdbc](https://github.com/felix-berlin/berliner-schnauze/commit/3e8fdbc81ae0c79d32b2a2c6ff7366dacab6b3a5))
* **SearchModal:** update WordList component props and clean up imports ([e98786d](https://github.com/felix-berlin/berliner-schnauze/commit/e98786d00c20877355d3b5ae44b1cc67c9307e9c))
* **search:** update tracking label from "Word Search List" to "Word Search" ([5ba3200](https://github.com/felix-berlin/berliner-schnauze/commit/5ba3200d42108f2e6cc3191c5eb1751b95368267))
* **shortcut:** update background color for shortcut key and adjust dark mode styling ([2e6f0cb](https://github.com/felix-berlin/berliner-schnauze/commit/2e6f0cbf5d0500304ece2133d28a839334628e5a))
* **SingleWord:** ensure dropdown visibility is controlled by showDropdown prop ([60d6cfd](https://github.com/felix-berlin/berliner-schnauze/commit/60d6cfdb67ba8dd3073c16c76574a9fc377337d0))
* **tests:** standardize orderType casing to 'ASC' in SortWordBySelect and SortWordsBy tests ([6a1f5b7](https://github.com/felix-berlin/berliner-schnauze/commit/6a1f5b70d84c79af280a319764e45c0b8a48f6df))
* **word-filter:** add closeOnClickOutside prop to control flyout behavior ([9c2f95c](https://github.com/felix-berlin/berliner-schnauze/commit/9c2f95c80e1ba326938372217fb05f65133cae83))
* **word-search:** ensure search button maintains height and aspect ratio ([ad72c74](https://github.com/felix-berlin/berliner-schnauze/commit/ad72c745b0d4a3d968b1ea268d6ff50fd7e9e2fa))
* **word-search:** update layout to include shortcuts in the search filter ([359838c](https://github.com/felix-berlin/berliner-schnauze/commit/359838ca9d3fbe706c49e8d7c7a962893cb534c9))
* **word-suggest-hint:** refactor modal handling to simplify opening suggestion form ([abaaef2](https://github.com/felix-berlin/berliner-schnauze/commit/abaaef2401b42f89586a7793f60df1694ed26848))
* **WordList:** remove click event handler from list item component ([097f605](https://github.com/felix-berlin/berliner-schnauze/commit/097f605cda831f5e664d45a7b4f37926fcf474f6))
* **wordList:** update API fetch URL to use relative path ([f5f9fb8](https://github.com/felix-berlin/berliner-schnauze/commit/f5f9fb85014fad9fa884975d7e2e1a7b3c199ea0))
* **WordList:** update source and positions mapping for search results ([2f224e3](https://github.com/felix-berlin/berliner-schnauze/commit/2f224e367ea785f494f24a92698fd673c9cfccda))
* **wordOfTheDay:** ensure error state is set on fetch failure ([c08d2f2](https://github.com/felix-berlin/berliner-schnauze/commit/c08d2f2e8802000d5efa2a4c290a89c90a7822de))


### Features

* add basic orama search component ([c49fbe3](https://github.com/felix-berlin/berliner-schnauze/commit/c49fbe39ce404c48fe7dd4b5333ed8c841db72f3))
* add orama search to store ([3a2618e](https://github.com/felix-berlin/berliner-schnauze/commit/3a2618efe9d588813ad012c274e72ab2719313e2))
* add search index api endpoint ([d98a48d](https://github.com/felix-berlin/berliner-schnauze/commit/d98a48d65f8520126c3d0e242663f4e0a3c0c9fc))
* add working orama search to WordSearchNew ([74ae0d4](https://github.com/felix-berlin/berliner-schnauze/commit/74ae0d4b4915ac9a327fe49767842539caffc6be))
* **caching:** update search index API pattern and add caching for word of the day API ([9e198fe](https://github.com/felix-berlin/berliner-schnauze/commit/9e198fe63cbdb94c9a97dbe450a2b7925be226f6))
* **header:** update SearchModalTrigger to use client:only for improved performance ([ba672b5](https://github.com/felix-berlin/berliner-schnauze/commit/ba672b5b34a8f7b70e35283a194ef9cd9b9e84bb))
* **instructions:** add project overview and guidelines for testing and Vue.js TypeScript ([2eb94be](https://github.com/felix-berlin/berliner-schnauze/commit/2eb94bef4d7bf773eee0cffe59d3c16543f53320))
* **modal:** implement modal component with close button and state management ([60e7a18](https://github.com/felix-berlin/berliner-schnauze/commit/60e7a18cd1bd13249fba87465410afd8889b9b81))
* **PWA:** add runtime caching for search index API response ([d35f30b](https://github.com/felix-berlin/berliner-schnauze/commit/d35f30b05e2205bdcc4d2b04eb429d38aec4f81c))
* **search-modal:** add NoSearchResults component and integrate into WordSearchList for improved user feedback ([2de5253](https://github.com/felix-berlin/berliner-schnauze/commit/2de5253c9f1b4ac492ee128b6a1041ccdc3fcb1d))
* **search-modal:** enhance layout and styling for improved user experience ([8f892c8](https://github.com/felix-berlin/berliner-schnauze/commit/8f892c8ec16e21c18dfec01f9b01eef672d65ab4))
* **search:** implement caching for search index API response ([46d3ef5](https://github.com/felix-berlin/berliner-schnauze/commit/46d3ef51905e04c6d44b94fcf4de150093639278))
* **SearchModal:** enhance modal layout and add keyboard shortcuts for navigation ([3faff20](https://github.com/felix-berlin/berliner-schnauze/commit/3faff200786b052f031ae32dc30f2fb330cea1b0))
* **SearchModal:** enhance search modal layout and functionality with result count display and focus handling ([a3db040](https://github.com/felix-berlin/berliner-schnauze/commit/a3db04015daaa25e405a198e6a0bca7668d0618a))
* **search:** refactor search modal to use separate components for result count and shortcuts ([fa7ab08](https://github.com/felix-berlin/berliner-schnauze/commit/fa7ab0883b7866d588b86584a6aebe918cd8ecac))
* **SearchWords:** add autoFocus prop to enable automatic input focus ([34ecfd0](https://github.com/felix-berlin/berliner-schnauze/commit/34ecfd0fa22b6e3c817a1717baa96cfa8e771a2c))
* **shortcuts:** replace SearchShortcuts with individual shortcut components for improved modularity ([fbd6197](https://github.com/felix-berlin/berliner-schnauze/commit/fbd6197c692d68a579c52353a6ca78bb82d5cfe8))
* **store:** replace fuse search by orama search ([d6e24c4](https://github.com/felix-berlin/berliner-schnauze/commit/d6e24c4b44a6b2e816a17bdef214db9e269e11e8))
* **word search:** update word search components to work with new search engine ([f5c1ec0](https://github.com/felix-berlin/berliner-schnauze/commit/f5c1ec00c555e8841e464f2a6f6643e4fae8e32b))
* **word-search:** add SetWordData component to manage word groups and types ([1903c9f](https://github.com/felix-berlin/berliner-schnauze/commit/1903c9f841dd9f7223616a78fd1da637361e63e8))
* **WordList:** allow dynamic selection of virtualizer component based on props ([4837676](https://github.com/felix-berlin/berliner-schnauze/commit/483767667d0973f55001339ba714bda95114b27f))
* **WordList:** enhance accessibility with keyboard navigation and active item styling ([8bc5274](https://github.com/felix-berlin/berliner-schnauze/commit/8bc5274aa1f151d55ed987ecec786cc29586da92))

# Changelog

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [3.16.6](https://github.com/felix-berlin/berliner-schnauze/compare/v3.16.5...v3.16.6) (2025-05-18)


### Bug Fixes

* typos ([608536e](https://github.com/felix-berlin/berliner-schnauze/commit/608536e793599101d955ed13ad65d34db3f79e1b))


### Performance Improvements

* **head:** use astro capo ([2297cf9](https://github.com/felix-berlin/berliner-schnauze/commit/2297cf93edf386c78b47ee1b9b0d888ecb5bf315))

## [3.16.5](https://github.com/felix-berlin/berliner-schnauze/compare/v3.16.4...v3.16.5) (2025-05-11)


### Bug Fixes

* add missing astro page transition handling for img placeholder ([2a6d116](https://github.com/felix-berlin/berliner-schnauze/commit/2a6d116f311a6f3d2f94f9457a3554f7fbb9025b))
* remove double margins on first index images ([a00a880](https://github.com/felix-berlin/berliner-schnauze/commit/a00a880b852fdb88b15c4d5ee7913ce04f3676aa))


### Performance Improvements

* add more responsive image breakpoints ([c70a5a7](https://github.com/felix-berlin/berliner-schnauze/commit/c70a5a76b74c280bd3da6d9a5900087ca247cfc8))
* add skeleton loader; index above the fold image uses placeholder image ([ec028e6](https://github.com/felix-berlin/berliner-schnauze/commit/ec028e6c7b0106dce5a4016deb56ac4aa99170c5))
* split up elements from MainHeader to create static fallback components ([831075e](https://github.com/felix-berlin/berliner-schnauze/commit/831075e92c37e8896ca7e56216f86b63e1913846))

## [3.16.4](https://github.com/felix-berlin/berliner-schnauze/compare/v3.16.3...v3.16.4) (2025-05-11)


### Performance Improvements

* preload fonts ([e4f7165](https://github.com/felix-berlin/berliner-schnauze/commit/e4f7165d5ffebf51910b97ca8a9be9ad756f8a95))

## [3.16.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.16.2...v3.16.3) (2025-05-11)


### Bug Fixes

* **Footer:** loop condition ([47e0265](https://github.com/felix-berlin/berliner-schnauze/commit/47e02652ff557a9d950368559d28ad2b2f326ed6))
* type and add missing await ([62f121b](https://github.com/felix-berlin/berliner-schnauze/commit/62f121b549c9cb2429584fda74f55aed30c191cb))
* **WordOfTheDay:** make word link a little bigger ([9826668](https://github.com/felix-berlin/berliner-schnauze/commit/9826668b8b1ad0d3ca1d9bb524f6d560520d6042))


### Performance Improvements

* fix layout image format; ([b757089](https://github.com/felix-berlin/berliner-schnauze/commit/b757089e645099336fda26a210aaaff42510156d))

## [3.16.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.16.1...v3.16.2) (2025-05-09)


### Bug Fixes

* some ([5418572](https://github.com/felix-berlin/berliner-schnauze/commit/54185725c55f6bddc5340a074244eb070dfcd6e7))

## [3.16.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.16.0...v3.16.1) (2025-04-27)


### Bug Fixes

* only focus searchabr on larger devices ([59d7df6](https://github.com/felix-berlin/berliner-schnauze/commit/59d7df6611a7b9175cda2fd5bd1ac049b7cb523f))
* **soundEx:** Cannot read properties of null ([9029719](https://github.com/felix-berlin/berliner-schnauze/commit/9029719be942bacc96ce65a95c44d655358244f7))

# [3.16.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.15.0...v3.16.0) (2025-04-10)


### Features

* add events ([790f904](https://github.com/felix-berlin/berliner-schnauze/commit/790f9042491c7a5b03e2d1ab4c73ada92fdf6887))
* add installed event ([ac2281b](https://github.com/felix-berlin/berliner-schnauze/commit/ac2281ba64fa03a95b2e334c05bbb87c946c2210))
* create new analytic util functions ([b9ae291](https://github.com/felix-berlin/berliner-schnauze/commit/b9ae2918b8ac3ef25706efb0027368b8d7db779c))

# [3.15.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.14.3...v3.15.0) (2025-04-07)


### Bug Fixes

* disable background transition ([e2141d7](https://github.com/felix-berlin/berliner-schnauze/commit/e2141d701c4c874d25aae44eecb9b74b191df448))


### Features

* add global setMatomoSearch function ([2c5edc3](https://github.com/felix-berlin/berliner-schnauze/commit/2c5edc362b5bfd88bfbedac240b2b87f73f47efb))
* replace WordSearchLink by Vue component ([2f82d56](https://github.com/felix-berlin/berliner-schnauze/commit/2f82d56832c948f043cead7e9d9accbb89280b9a))
* send page search to matomo ([0da7623](https://github.com/felix-berlin/berliner-schnauze/commit/0da76231d248d2fc41a921dc3a8b2c85bb99f1fa))
* track word list search via matomo ([b9109e3](https://github.com/felix-berlin/berliner-schnauze/commit/b9109e332b7bdf83cc77229e505f8c41db76cc2c))


### Performance Improvements

* **index:** enable responsive images ([0d2eb39](https://github.com/felix-berlin/berliner-schnauze/commit/0d2eb391966b2a339b3b52536b469e52c090902e))
* inline all styles ([5f92c8c](https://github.com/felix-berlin/berliner-schnauze/commit/5f92c8c0c6a2fa5243634b83d75c6f5fbfdd8736))

## [3.14.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.14.2...v3.14.3) (2025-03-30)


### Performance Improvements

* make sure vue devtools are not exported on prod ([d2bc8f9](https://github.com/felix-berlin/berliner-schnauze/commit/d2bc8f94f641f9c060e3fdcd0493c2b428339a77))

## [3.14.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.14.1...v3.14.2) (2025-02-02)


### Bug Fixes

* **matomo:** use view transition support for matomo ([932fb2e](https://github.com/felix-berlin/berliner-schnauze/commit/932fb2e52b2216ad7fa1ba3d636793f8e7ff199d))

## [3.14.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.14.0...v3.14.1) (2024-12-15)


### Bug Fixes

* app install error ([2981f45](https://github.com/felix-berlin/berliner-schnauze/commit/2981f45d653201d99dd00c391c796b2a3be889b2))

# [3.14.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.13.2...v3.14.0) (2024-11-08)


### Features

* remove twitter; add mastodon; remove social link from header ([764d605](https://github.com/felix-berlin/berliner-schnauze/commit/764d6056b0a2a73d8d084913a0c18c9cc5e83dc6))

## [3.13.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.13.1...v3.13.2) (2024-09-13)


### Bug Fixes

* **single word:** mobile spacing ([61547be](https://github.com/felix-berlin/berliner-schnauze/commit/61547be1116bec7ec7aa1c0d373c0b7903c0f3dc))

## [3.13.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.13.0...v3.13.1) (2024-08-10)


### Bug Fixes

* FE errors after thirdPartyErrorFilterIntegration setup ([abf8e65](https://github.com/felix-berlin/berliner-schnauze/commit/abf8e652be64ed483947ed559b8933b5269f86f2))

# [3.13.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.12.0...v3.13.0) (2024-07-12)


### Bug Fixes

* dialog color styles ([d864c66](https://github.com/felix-berlin/berliner-schnauze/commit/d864c66b8ad2b2387bf5ff6e618bb42f80211502))
* missing deps ([86e34aa](https://github.com/felix-berlin/berliner-schnauze/commit/86e34aa8a835abd4e6e3957841bc8abe938c54ef))


### Features

* add styles for WordSuggestHint ([992b1d4](https://github.com/felix-berlin/berliner-schnauze/commit/992b1d41e7f8f775a6aed5f21c784db5d96ffc4b))
* add WordSuggestHint component ([b56467b](https://github.com/felix-berlin/berliner-schnauze/commit/b56467bcce4a6c530b3891c9f54a4bda3e0d6379))
* **word suggest hint:** center elements and text ([37a405c](https://github.com/felix-berlin/berliner-schnauze/commit/37a405c8c8fd16b88c9f0d5adbb36f1831a86984))
* **WordSuggestHint:** set current search to form ([65eb302](https://github.com/felix-berlin/berliner-schnauze/commit/65eb302eb34ec9f03cdaee1b6b801a3787401b2e))

# [3.12.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.11.8...v3.12.0) (2024-06-15)


### Features

* gen supportedBrowsers regex ([7a3bdcf](https://github.com/felix-berlin/berliner-schnauze/commit/7a3bdcfb569dd5dca33bfee4d69110a16a8ddcd4))
* show unsupported browser message to user ([1781586](https://github.com/felix-berlin/berliner-schnauze/commit/178158642a0338d82bc8b6e721577904afd4d628))

## [3.11.8](https://github.com/felix-berlin/berliner-schnauze/compare/v3.11.7...v3.11.8) (2024-05-18)


### Bug Fixes

* **single word:** exclude duplicated words ([f080497](https://github.com/felix-berlin/berliner-schnauze/commit/f08049730b6913d51ad1cbcc2a62bff37eed27c5))

## [3.11.7](https://github.com/felix-berlin/berliner-schnauze/compare/v3.11.6...v3.11.7) (2024-05-16)


### Bug Fixes

* length with fallback ([8de4b48](https://github.com/felix-berlin/berliner-schnauze/commit/8de4b4892816dab9efe3aa7162b648562f440067))

## [3.11.6](https://github.com/felix-berlin/berliner-schnauze/compare/v3.11.5...v3.11.6) (2024-05-09)


### Bug Fixes

* SoundEx import ([7ac29a1](https://github.com/felix-berlin/berliner-schnauze/commit/7ac29a1b30d2a7d90b0c84cf5070428050440375))

## [3.11.5](https://github.com/felix-berlin/berliner-schnauze/compare/v3.11.4...v3.11.5) (2024-05-09)


### Bug Fixes

* missing await on Promises ([fca090e](https://github.com/felix-berlin/berliner-schnauze/commit/fca090e532e6fbc02c540a9e4bf91a7c0237ff84))

## [3.11.4](https://github.com/felix-berlin/berliner-schnauze/compare/v3.11.3...v3.11.4) (2024-05-09)


### Performance Improvements

* make sure there is only one active worker ([ca07c3e](https://github.com/felix-berlin/berliner-schnauze/commit/ca07c3eaafdd45338942b4c5ed62c23b0b09fa4a))

## [3.11.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.11.2...v3.11.3) (2024-05-09)


### Bug Fixes

* a11y color contrast ([0ad5b50](https://github.com/felix-berlin/berliner-schnauze/commit/0ad5b50308868b0c741d04bdacfc13424d0e4be9))
* broken filter ([578b76c](https://github.com/felix-berlin/berliner-schnauze/commit/578b76c4f87ab9a19efaa4d13e67888ae50ab886))
* missing terminate for worker ([bee5911](https://github.com/felix-berlin/berliner-schnauze/commit/bee5911a675c0c41235f28a0c8d95634709546ec))
* wording ([6e96b7f](https://github.com/felix-berlin/berliner-schnauze/commit/6e96b7f281b704bfe2e03cc5628463f6ad1b7909))


### Performance Improvements

* add partytown and config for matomo ([f6d3d27](https://github.com/felix-berlin/berliner-schnauze/commit/f6d3d27b68e0d021dd2afab10f66fe724d4fdaa5))
* better types and perf improvements ([59e892b](https://github.com/felix-berlin/berliner-schnauze/commit/59e892ba17b5a7472d05e14def907c504052a2ed))
* **filterWorker:** combine sort, use fuse only when search is used ([b045d7d](https://github.com/felix-berlin/berliner-schnauze/commit/b045d7d359c342a72c0f512745903211ae62a875))
* move filter and sort to own worker ([0e9d8d7](https://github.com/felix-berlin/berliner-schnauze/commit/0e9d8d72c97e689bd9b380c1b0c8b4fc7a279315))

## [3.11.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.11.1...v3.11.2) (2024-05-02)


### Bug Fixes

* **SearchModal:** was not opening after trigger ([81ad72e](https://github.com/felix-berlin/berliner-schnauze/commit/81ad72ef2c6e27a017069190f362706a07dab669))

## [3.11.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.11.0...v3.11.1) (2024-05-02)


### Bug Fixes

* Cannot read properties of null ([78b0152](https://github.com/felix-berlin/berliner-schnauze/commit/78b0152a19e0522d277a2a400bb46b8772b79cd4))

# [3.11.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.10.3...v3.11.0) (2024-04-14)


### Features

* **color modes:** dynamic theme color ([90bde77](https://github.com/felix-berlin/berliner-schnauze/commit/90bde7734710a195ce9d34aa19c2b013183cc412))

## [3.10.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.10.2...v3.10.3) (2024-04-14)


### Performance Improvements

* **head:** improve by capo order ([4aa6836](https://github.com/felix-berlin/berliner-schnauze/commit/4aa68369fbca387fecbf743af13b884a9ded5207))

## [3.10.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.10.1...v3.10.2) (2024-04-14)


### Bug Fixes

* **WordList:** not rendered ([7aca84d](https://github.com/felix-berlin/berliner-schnauze/commit/7aca84d3e781fc8aa69f250a17ba7605999e5a84))

## [3.10.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.10.0...v3.10.1) (2024-04-11)


### Bug Fixes

* **nano stores dev tools:** enable again ([6ce9b95](https://github.com/felix-berlin/berliner-schnauze/commit/6ce9b95a51a815ad045f953b7f76863530302b42))

# [3.10.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.9.0...v3.10.0) (2024-03-06)


### Features

* add sentry browser ([ddb5e7f](https://github.com/felix-berlin/berliner-schnauze/commit/ddb5e7ff96e16a5865dead814dd76e172cadd1b3))
* add sentry sourcemap tool ([cd76934](https://github.com/felix-berlin/berliner-schnauze/commit/cd7693410cb543742ccf5c54402cd2bac6513cd3))

# [3.9.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.8.3...v3.9.0) (2024-03-05)


### Features

* create similarWords fn ([b51b22a](https://github.com/felix-berlin/berliner-schnauze/commit/b51b22a38be3aed2cfc1c9b333bc311af6496060))

## [3.8.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.8.2...v3.8.3) (2024-03-05)


### Bug Fixes

* mail not send; move to graphql api ([197d2b4](https://github.com/felix-berlin/berliner-schnauze/commit/197d2b47da97152c5146cd07f088d0411178af4f))

## [3.8.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.8.1...v3.8.2) (2024-03-04)


### Bug Fixes

* test data on public build ([1bd6c18](https://github.com/felix-berlin/berliner-schnauze/commit/1bd6c18806c465f47ac618c5f210e0fccff1b88a))

## [3.8.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.8.0...v3.8.1) (2024-03-02)


### Bug Fixes

* german tag translation, capitalize Nomen words ([d05c420](https://github.com/felix-berlin/berliner-schnauze/commit/d05c4201a7dfa5fb186464df11b16ea087de16bd))
* word overflow & disable image effect ([f7fde29](https://github.com/felix-berlin/berliner-schnauze/commit/f7fde291256c9203f02cc934d8eb1bab52c30254))

# [3.8.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.7.6...v3.8.0) (2024-02-29)


### Bug Fixes

* better spacings ([6dc72af](https://github.com/felix-berlin/berliner-schnauze/commit/6dc72af67fdeaa80481789872546aea005307e9c))
* wrong nlp lang ([a19be39](https://github.com/felix-berlin/berliner-schnauze/commit/a19be39c4a0d7b2e885a784917e02690a70b8053))


### Features

* add consonants-vowels colors ([8a1a117](https://github.com/felix-berlin/berliner-schnauze/commit/8a1a11716376903ddb8e78668db1e1d3e12691a7))
* add similarSoundingWords and better doc order ([113903b](https://github.com/felix-berlin/berliner-schnauze/commit/113903b53a3f0c4b009c2a9f7a10803ac5f0a727))
* add syllables and hyphenation, consonants and vowels and Grammar ([530bf73](https://github.com/felix-berlin/berliner-schnauze/commit/530bf73c77865bdd86ea6411d635f0831f2b94e0))
* dont print word type key if only one ([9bd4f2e](https://github.com/felix-berlin/berliner-schnauze/commit/9bd4f2eb91b3e4ea4c1af9cbe5e5385d4f9bf336))

## [3.7.6](https://github.com/felix-berlin/berliner-schnauze/compare/v3.7.5...v3.7.6) (2024-02-28)


### Performance Improvements

* disable prefetch ([699b1fc](https://github.com/felix-berlin/berliner-schnauze/commit/699b1fccfacff705c2ea17f7475eeee596866b0c))
* remove unused styles and optimize markup ([1361fdb](https://github.com/felix-berlin/berliner-schnauze/commit/1361fdb0b57574366cc971fc01756d5f12bb0e2d))
* use virtua als scroll list ([afb6dad](https://github.com/felix-berlin/berliner-schnauze/commit/afb6dad52ae9ea5608852f2fd896e16c81e0616a))

## [3.7.5](https://github.com/felix-berlin/berliner-schnauze/compare/v3.7.4...v3.7.5) (2024-02-27)


### Bug Fixes

* **pagefind:** css vars ([b271dbe](https://github.com/felix-berlin/berliner-schnauze/commit/b271dbec682eda04aa6aa11ce31c6bf7dca0cf4e))
* **SearchBar:** styles ([d2a92d4](https://github.com/felix-berlin/berliner-schnauze/commit/d2a92d4270a41f965b56e343dceb73988561da8a))


### Performance Improvements

* **SearchModal:** load searchbar async ([fbaab85](https://github.com/felix-berlin/berliner-schnauze/commit/fbaab8540a0bc6228b5757f74695b6ab0482e103))

## [3.7.4](https://github.com/felix-berlin/berliner-schnauze/compare/v3.7.3...v3.7.4) (2024-02-27)


### Bug Fixes

* **MainHeader:** hydration error ([6516bf2](https://github.com/felix-berlin/berliner-schnauze/commit/6516bf233e0adb537e00d8ce9750a26e6a0a7aac))

## [3.7.3](https://github.com/felix-berlin/berliner-schnauze/compare/v3.7.2...v3.7.3) (2024-02-27)


### Bug Fixes

* **single pages:** hydration errors ([3ad9df8](https://github.com/felix-berlin/berliner-schnauze/commit/3ad9df8826547cbaf1a63e680b06a6176b2bdd23))

## [3.7.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.7.1...v3.7.2) (2024-02-27)


### Bug Fixes

* hydration errors ([bd8a547](https://github.com/felix-berlin/berliner-schnauze/commit/bd8a54785dbedcbab4496177852e5a9c916e0851))

## [3.7.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.7.0...v3.7.1) (2024-02-27)


### Bug Fixes

* if modal is already loaded open search directly ([b882877](https://github.com/felix-berlin/berliner-schnauze/commit/b882877293121bcb47942ff3ab41104aa7be3e99))


### Performance Improvements

* add missing sizes to index image and footer image ([ec42ae3](https://github.com/felix-berlin/berliner-schnauze/commit/ec42ae39af5848a56c24405457d1240220faa981))
* disable sentry, add critters ([ad7f922](https://github.com/felix-berlin/berliner-schnauze/commit/ad7f922c81bfc148f65517811571722bb7cffb58))
* **MainHeader:** prerender components ([7e8c826](https://github.com/felix-berlin/berliner-schnauze/commit/7e8c82692dc494b3ac3675148d784cc0be2a32f8))
* remove critters ([685d58b](https://github.com/felix-berlin/berliner-schnauze/commit/685d58b81b038d256b8329335da75af917dc348d))
* **SearchModal:** load child components dynamicly ([967435f](https://github.com/felix-berlin/berliner-schnauze/commit/967435fa04d0bf77b2023c769184ba08de192af9))
* **WordExamples:** load mostly static ([146c20f](https://github.com/felix-berlin/berliner-schnauze/commit/146c20f1a9315d3b24c00f1ff157d88a5afe81a7))

# [3.7.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.6.0...v3.7.0) (2024-02-26)


### Bug Fixes

* adjust sizes if there are more than 1 ([787e252](https://github.com/felix-berlin/berliner-schnauze/commit/787e25278933e71cb06d5efea3c36b29222f881c))
* **AudioPlayer:** exchange label with german ([e222d4f](https://github.com/felix-berlin/berliner-schnauze/commit/e222d4fbdd9f028b07d59f1204aad2c79105fc23))
* better asset caching ([2786464](https://github.com/felix-berlin/berliner-schnauze/commit/278646451f95ca325debb90bf5f5dd8cbdba1398))
* **custom scrollbar:** broken styles and missing firefox styles ([a859312](https://github.com/felix-berlin/berliner-schnauze/commit/a8593124ea00eba7f725c851daaabedd7db7fe08))
* **ImageGallery:** lightbox item count ([4f3e6f5](https://github.com/felix-berlin/berliner-schnauze/commit/4f3e6f5136d1b158b61e486fc64065293924cc75))
* **ImageGallery:** ts errors ([f2cc60b](https://github.com/felix-berlin/berliner-schnauze/commit/f2cc60b90bf7cf15455f3177a70bdd539160261e))
* migrate to nanostores 0.10.0 -> remove actions ([7b8b698](https://github.com/felix-berlin/berliner-schnauze/commit/7b8b6988bfbc976fbc7106b59890fbc59f3fbe66))
* move redirect to astro ([2ca0e30](https://github.com/felix-berlin/berliner-schnauze/commit/2ca0e30faed222dd9feaae6373071122947fea8f))
* **pwa:** remove fallback url ([048dfa7](https://github.com/felix-berlin/berliner-schnauze/commit/048dfa7885dade8b5b0b0f2999b49efd09513223))
* remove astro redirects ([409ad0d](https://github.com/felix-berlin/berliner-schnauze/commit/409ad0d7b6f6bb3ea13be9955fac0bfed3e75483))
* remove get image ([1eae66a](https://github.com/felix-berlin/berliner-schnauze/commit/1eae66a8cbca51eef2c5d99194bf18c5b1feab4b))
* remove redirect ([8d51e48](https://github.com/felix-berlin/berliner-schnauze/commit/8d51e48f6823a07a792d0b3a31d1ed0968e8444c))
* **single pages:** better spacing and image widths ([12e4019](https://github.com/felix-berlin/berliner-schnauze/commit/12e40192853c0945a9f7359fac573ffd5417d9d7))
* size for 64rem ([20528c1](https://github.com/felix-berlin/berliner-schnauze/commit/20528c1e3bbf92158c22f7afc01f55f129bbe9ca))
* **WordOptionDropdown:** add missing prop declaration ([df5b7f7](https://github.com/felix-berlin/berliner-schnauze/commit/df5b7f7a213e9a8e3740f9e1950a362196667447))


### Features

* add gallery astro component ([abff390](https://github.com/felix-berlin/berliner-schnauze/commit/abff390f493aaaf42ea1e6cddee52c178b13fcc2))
* add option to show test data ([876f235](https://github.com/felix-berlin/berliner-schnauze/commit/876f235077c5f3bda1560d0074a605efd0c178a1))
* **AudioPlayer:** add custom audio player component ([6589ff7](https://github.com/felix-berlin/berliner-schnauze/commit/6589ff7750346def3e84b26f63c8a8d6f8f044bc))
* **AudioPlayer:** add progress animation ([b413766](https://github.com/felix-berlin/berliner-schnauze/commit/b41376657ca5e5428d96af2dd7b2dbc6d6a50401))
* **AudioPlayerList:** add Component and render ([a15e938](https://github.com/felix-berlin/berliner-schnauze/commit/a15e938eddc87a0ab85e7a50ec307f960646cbc2))
* **AudioPlayerList:** add styles ([5691750](https://github.com/felix-berlin/berliner-schnauze/commit/5691750dccb0971f9efa0588b5bd623d5b88d6c3))
* **AudioPlayerList:** add tooltip ([0edef46](https://github.com/felix-berlin/berliner-schnauze/commit/0edef46ed797bfb0e06dc198b9ac62d3d34bb970))
* finalize responsive image lightbox ([be99936](https://github.com/felix-berlin/berliner-schnauze/commit/be999368559c8b6e67685bd09de8f91e016fa20e))
* **ImageGallery:** add lightbox ([46c1369](https://github.com/felix-berlin/berliner-schnauze/commit/46c1369fe9cdc3db5c53d7a684e4d789a06ec448))
* **ImageGallery:** add responsive image in lightbox ([8a3c86e](https://github.com/felix-berlin/berliner-schnauze/commit/8a3c86e048bd067940bff14fda85d9be9021c409))
* **ImageGallery:** render description ([12db8ca](https://github.com/felix-berlin/berliner-schnauze/commit/12db8caae495cd593718ac69d227eded5fdea607))
* **IsWordOfTheDay:** add more props ([cb67c2d](https://github.com/felix-berlin/berliner-schnauze/commit/cb67c2d435e4322d32c18062f82ec58728b53468))
* **pwa:** cache all assets ([e66ddcd](https://github.com/felix-berlin/berliner-schnauze/commit/e66ddcde88abdb295c69800a992b631afd4932f8))
* **pwa:** notify user when app is offline ready ([41610b9](https://github.com/felix-berlin/berliner-schnauze/commit/41610b95229ed30b66f6611bfec255112246dc0a))
* **pwa:** update favicons ([b8722bf](https://github.com/felix-berlin/berliner-schnauze/commit/b8722bff8e5bbbc5a19637caae3c9291473ceb69))
* **singel pages:** reorder elements + better responsive design ([4706afd](https://github.com/felix-berlin/berliner-schnauze/commit/4706afd1ea84b4e27b2978b20b7c6b6b3d3da15d))
* **single page:** add new layout with gallery on side ([760eb3e](https://github.com/felix-berlin/berliner-schnauze/commit/760eb3ef5c69ea230e5aa71b83ee3f83c06d1020))
* **single page:** add old image style ([f802b5d](https://github.com/felix-berlin/berliner-schnauze/commit/f802b5d013743e333d6608e3d95b541d1af63274))
* **single page:** final image sizes ([fcc3414](https://github.com/felix-berlin/berliner-schnauze/commit/fcc3414c16b06092bf0a9ca378d1b9bcf2bf0f4e))
* **single pages:** add audio player list to main word ([b881747](https://github.com/felix-berlin/berliner-schnauze/commit/b881747904b4d4bcba6c232dec1240b98f4539e4))
* **single pages:** add header audio player list styles ([6d50633](https://github.com/felix-berlin/berliner-schnauze/commit/6d50633bf80c97018ad5ea43a0a6fbb7f9dbb82c))
* **single pages:** add image shadow ([72e2a73](https://github.com/felix-berlin/berliner-schnauze/commit/72e2a73d1d5d09663b9b7b504ff5b962ede2884b))
* **ToolTip:** add wrapper component ([0656100](https://github.com/felix-berlin/berliner-schnauze/commit/0656100195300100ce6693b6f6cf25d4a3ccc602))
* **word list:** reduce box shadow ([3d4b37a](https://github.com/felix-berlin/berliner-schnauze/commit/3d4b37a91def5e85a559d0002a16aafd906e3e89))


### Performance Improvements

* **WordOptionDropdown:** prevent larg html output; pass only nessary data ([2bd9dd3](https://github.com/felix-berlin/berliner-schnauze/commit/2bd9dd35facccb6fb03ca5aa32042116dbaafc16))

# [3.6.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.5.2...v3.6.0) (2024-02-02)


### Features

* add truncated breadcrumbs ([d0e9fa3](https://github.com/felix-berlin/berliner-schnauze/commit/d0e9fa39fa6f9934fe6d7ff7c09f1030cbfb0708))

## [3.5.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.5.1...v3.5.2) (2024-01-25)


### Bug Fixes

* favicon path ([afb9032](https://github.com/felix-berlin/berliner-schnauze/commit/afb9032acae20942396c31260a064be328d2eaec))
* title generation and manifest link ([749a0d7](https://github.com/felix-berlin/berliner-schnauze/commit/749a0d72670216e2a8269c43f1c00a5ec88068c9))
* try pwa install ([cc20c38](https://github.com/felix-berlin/berliner-schnauze/commit/cc20c38e63e43d2b4c2ece8c036dd0b7a09b8a06))


### Reverts

* pwa debug ([77019a5](https://github.com/felix-berlin/berliner-schnauze/commit/77019a556946708042bec09cb6e1a8a980377971))

## [3.5.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.5.0...v3.5.1) (2024-01-24)


### Bug Fixes

* **pwa:** remove fallback ([dfb40a0](https://github.com/felix-berlin/berliner-schnauze/commit/dfb40a05c2b6e2a84f752839850d71d6003de535))

# [3.5.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.4.0...v3.5.0) (2024-01-24)


### Bug Fixes

* **index:** better spacings ([a8dfb76](https://github.com/felix-berlin/berliner-schnauze/commit/a8dfb761a40108e4924ab5a4292680de0dfa48e1))
* **index:** missing dropshadow on light mode ([741145e](https://github.com/felix-berlin/berliner-schnauze/commit/741145ef193e836c19c91e67d91934e8efaf3433))
* missing letter spacing for buttons ([96d565a](https://github.com/felix-berlin/berliner-schnauze/commit/96d565a3c751efbd0120e554610bf590105f0218))
* **modal:** max width ([2579c77](https://github.com/felix-berlin/berliner-schnauze/commit/2579c77ff97885ac669aafe77d4e152c863f5644))
* **NavList:** better props handling ([83d3851](https://github.com/felix-berlin/berliner-schnauze/commit/83d3851d69c2d6bc2e51c62a916e71d25f834f6c))
* **select:** border and chevron styles ([e700290](https://github.com/felix-berlin/berliner-schnauze/commit/e700290edc159526f5539d7aa67f252a3219c7ef))
* **word-search-link:** better mobile styles ([2b2276f](https://github.com/felix-berlin/berliner-schnauze/commit/2b2276f406b48facb2b9eca2c891510468f694a2))


### Features

* add click ripple effect and scroll to search function ([bb8fa0d](https://github.com/felix-berlin/berliner-schnauze/commit/bb8fa0d8d78bd16ceed0c39736d1e21a4143a9cb))
* add facts card ([e797f56](https://github.com/felix-berlin/berliner-schnauze/commit/e797f56feba0f92f8c77bee1d1e3e96efde8e7d7))
* add new word option button ([e0ea1e9](https://github.com/felix-berlin/berliner-schnauze/commit/e0ea1e90ca5de7cee267bc4b8de5203e96c56aa3))
* add smooth scroll ([56f5eb2](https://github.com/felix-berlin/berliner-schnauze/commit/56f5eb20049c9fc81131d30533b973a6ad82a7e0))
* basic implementation of new index layout ([364ed91](https://github.com/felix-berlin/berliner-schnauze/commit/364ed91bcb4ed2e22a31d9bcd9ddc4827cc25143))
* better dropdown styles ([40b84ce](https://github.com/felix-berlin/berliner-schnauze/commit/40b84ce67515e07cd767c6b54d62287fc8dad918))
* **menu-nav:** better spacing ([f3eb10d](https://github.com/felix-berlin/berliner-schnauze/commit/f3eb10d0d2dee0d2fd41eae4ea95bd58517a4ae6))
* **search:** add scroll offset ([67b8baf](https://github.com/felix-berlin/berliner-schnauze/commit/67b8bafed76bbc08994b5a709788f2c0634d6e97))

# [3.4.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.3.1...v3.4.0) (2024-01-07)


### Bug Fixes

* **ScrollToTop:** add aria label ([0d8391c](https://github.com/felix-berlin/berliner-schnauze/commit/0d8391c564a2bfb350e6dc5fc8a9b0f60ec2cddf))
* **ScrollToTop:** also observe footer ([4d2ee5d](https://github.com/felix-berlin/berliner-schnauze/commit/4d2ee5d4880bfa201545a39037272055d82cac99))


### Features

* workbox fallback ([f06bba7](https://github.com/felix-berlin/berliner-schnauze/commit/f06bba78bc7d8a27a8d13e5dab30b68c0b6c95fa))


### Performance Improvements

* cache word of the day ([a1703d4](https://github.com/felix-berlin/berliner-schnauze/commit/a1703d45b62972167c1efa0862b18865981e4f3e))
* disable sentry ([ba13629](https://github.com/felix-berlin/berliner-schnauze/commit/ba13629363cbc15f4b0b80d4bf38e99326712432))
* **SingleWord:** load IsWordOfTheDay async ([88c067a](https://github.com/felix-berlin/berliner-schnauze/commit/88c067a032a74eb4a0408599e23a2312da0a0541))

## [3.3.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.3.0...v3.3.1) (2024-01-07)


### Bug Fixes

* filter colors ([eff2133](https://github.com/felix-berlin/berliner-schnauze/commit/eff213387f481fd9aaa56890c40d081a1a1d5b8a))
* **IsWordOfTheDayCrown:** Single Page Position ([a838f86](https://github.com/felix-berlin/berliner-schnauze/commit/a838f8607b4c9d4a4d076ad7bb7d0f260c494129))
* **SearchModal:** vue only render ([a1cca6b](https://github.com/felix-berlin/berliner-schnauze/commit/a1cca6b5d1be25caa6f75458c2d3412a8945a4bb))

# [3.3.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.2.2...v3.3.0) (2024-01-06)


### Features

* **carbon-badge:** add component to footer ([f1b97d0](https://github.com/felix-berlin/berliner-schnauze/commit/f1b97d080f491ec4f0a24a191b2c85de7b7096f3))

## [3.2.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.2.1...v3.2.2) (2024-01-06)


### Bug Fixes

* **MainHeader:** remove class list ([24596f3](https://github.com/felix-berlin/berliner-schnauze/commit/24596f34e41c75f05eaa2fe74db8e47cb8e0c48d))

## [3.2.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.2.0...v3.2.1) (2024-01-04)


### Bug Fixes

* await word of the day ([e307dba](https://github.com/felix-berlin/berliner-schnauze/commit/e307dbad670db6031e94587e1b77d85c2ae077d9))

# [3.2.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.1.0...v3.2.0) (2024-01-04)


### Features

* add simple 404 page ([9ccba84](https://github.com/felix-berlin/berliner-schnauze/commit/9ccba84441f409511254b57cfc6ccccc97cfdaba))

# [3.1.0](https://github.com/felix-berlin/berliner-schnauze/compare/v3.0.2...v3.1.0) (2024-01-02)


### Bug Fixes

* **scroll to top:** needs to hide under flyout ([5c89471](https://github.com/felix-berlin/berliner-schnauze/commit/5c89471849e5ff625b6d7181de2237bf7b5318b8))
* **scrollbar:** custom scrollbar styles everywhere ([7939ae0](https://github.com/felix-berlin/berliner-schnauze/commit/7939ae002db1c0d98bf5b892099c8073e466b1d4))


### Features

* **PWA:** hide button if installed ([6ec81d5](https://github.com/felix-berlin/berliner-schnauze/commit/6ec81d57978d502ad65af5fb843507f8d7e4a055))

## [3.0.2](https://github.com/felix-berlin/berliner-schnauze/compare/v3.0.1...v3.0.2) (2024-01-02)


### Bug Fixes

* catch error ([1283b61](https://github.com/felix-berlin/berliner-schnauze/commit/1283b617688a21b351de369c44cb699a9990b07a))
* **ToastNotify:** prevent errors -> eary return if unsupported ([e4ae52e](https://github.com/felix-berlin/berliner-schnauze/commit/e4ae52ea68b1ad4635057263e1cbf4888081631a))
* **WordOptionDropdown:** hide unsupported features ([99a5ec2](https://github.com/felix-berlin/berliner-schnauze/commit/99a5ec267f2ed413ef0460f8ee0337a86a8fe5a1))
* **WordOptionDropdown:** hydration error ([2763868](https://github.com/felix-berlin/berliner-schnauze/commit/27638682d20437ddad0b1ebafb2ba2ebd4215d24))

## [3.0.1](https://github.com/felix-berlin/berliner-schnauze/compare/v3.0.0...v3.0.1) (2024-01-02)


### Bug Fixes

* **menu nav:** app install button styles on dark mode ([adf15da](https://github.com/felix-berlin/berliner-schnauze/commit/adf15da724781b724d0c86845578af1fde56bcd5))

# [3.0.0](https://github.com/felix-berlin/berliner-schnauze/compare/v2.3.1...v3.0.0) (2024-01-02)


### Bug Fixes

* **button:** wrong font family ([53a7bf0](https://github.com/felix-berlin/berliner-schnauze/commit/53a7bf0eb38ba9c13f37fa97cdbedd72d39fea98))
* dark mode color vars ([dbe9823](https://github.com/felix-berlin/berliner-schnauze/commit/dbe9823100908df319e59f629927823b9071414a))
* **dark mode:** always set dark mode ([88950d6](https://github.com/felix-berlin/berliner-schnauze/commit/88950d6cce1dfcb8f3d2bd16a6863284b8c54e17))
* **dark mode:** load script inline ([9ec4a1c](https://github.com/felix-berlin/berliner-schnauze/commit/9ec4a1c7c424a24de1664a8459dae2d077c74965))
* filter search template ([b87f64f](https://github.com/felix-berlin/berliner-schnauze/commit/b87f64fefa00eae24de78113eefb1d255f77106d))
* **filter search:** close button was visible ([fe785ee](https://github.com/felix-berlin/berliner-schnauze/commit/fe785eec5ae71e4b98fb5b44beba270b418b74db))
* footer end layout ([523584b](https://github.com/felix-berlin/berliner-schnauze/commit/523584b90f7833b0dad4598d30b849f7c69ee927))
* footer nav styles ([b578001](https://github.com/felix-berlin/berliner-schnauze/commit/b5780013f5bae7729a2303a7fc5d2cebb0c6adde))
* **footer:** end alignment ([a875a21](https://github.com/felix-berlin/berliner-schnauze/commit/a875a2163a95531583d1feb5bc444d389b4ee00e))
* **footer:** headline type ([5d81781](https://github.com/felix-berlin/berliner-schnauze/commit/5d817819d02ebcb2ff72d82027dddd2cbbf9d222))
* graphql query since api changes ([6bb0cdf](https://github.com/felix-berlin/berliner-schnauze/commit/6bb0cdf41829c7e11f4ada3c74400d7d5cd3f69c))
* **input:** colors ([4ac583f](https://github.com/felix-berlin/berliner-schnauze/commit/4ac583fb13de9099c12c7d18e1c95900c108c6dc))
* **letter filter:** adjust grid style ([0814025](https://github.com/felix-berlin/berliner-schnauze/commit/0814025839159dbfee86488822a8379e2d090b68))
* **letter filter:** button color on light mode ([4b4386c](https://github.com/felix-berlin/berliner-schnauze/commit/4b4386cbfba2b1ce1d22a8c9074573a3af5283bd))
* light mode colors ([273f6ab](https://github.com/felix-berlin/berliner-schnauze/commit/273f6ab7db7f3321e1d0fc793e7c42ea58455d17))
* **main header:** button styles ([ef6fd59](https://github.com/felix-berlin/berliner-schnauze/commit/ef6fd5987b6c2271c8397bec61b96d78d3bef9fc))
* make sure menu opens ([d8c651a](https://github.com/felix-berlin/berliner-schnauze/commit/d8c651a5e624a28e0c0118c598724c1cbdb69283))
* missing wrap ([a5ff729](https://github.com/felix-berlin/berliner-schnauze/commit/a5ff72996a3b803e97fe9d6f93054a8cb7da054a))
* **modal:** button position ([1af0574](https://github.com/felix-berlin/berliner-schnauze/commit/1af0574aa5cb95e1eddb346680b805c7ced3b2ef))
* **modal:** close on click outside + fix enter leaver animations ([3d7a744](https://github.com/felix-berlin/berliner-schnauze/commit/3d7a7446ae54f2f37afd26f396b5bfdc7c5374e9))
* **NavigateBack:** show only if history has length ([5ac2db3](https://github.com/felix-berlin/berliner-schnauze/commit/5ac2db36237dc29ec470d1f7219338ed3c5943ad))
* new responsive image sizes ([0fc7d39](https://github.com/felix-berlin/berliner-schnauze/commit/0fc7d39ebd91f91aef01f7ffd651087a751fc964))
* options-dropdown styles ([a6f6663](https://github.com/felix-berlin/berliner-schnauze/commit/a6f66635fba41840710ed6b3509b266ace40baa0))
* plural for results ([f0904db](https://github.com/felix-berlin/berliner-schnauze/commit/f0904db60aea65963f8c89007fef5a4476db4016))
* prop destruct ([c0524d6](https://github.com/felix-berlin/berliner-schnauze/commit/c0524d69db315356217eebe10f5142afd8c843c5))
* remove unused vars ([58ad3aa](https://github.com/felix-berlin/berliner-schnauze/commit/58ad3aae54f8d207f93b28e4ff4ada4c1256fb11))
* reset filter should be 100% width ([fa84687](https://github.com/felix-berlin/berliner-schnauze/commit/fa84687b85173d41297ea79cc9939e11fbf49c2b))
* **scrollbar:** colors ([d2ca6d3](https://github.com/felix-berlin/berliner-schnauze/commit/d2ca6d3b8f935af46a8cbef1d64bd941bee107c4))
* **searchbar:** styles ([fe9737c](https://github.com/felix-berlin/berliner-schnauze/commit/fe9737c1244d0b2ae1305079bf95a79d0b9c88b3))
* **single page:** background color - light mode ([d56f817](https://github.com/felix-berlin/berliner-schnauze/commit/d56f8177b53fe4c35021d53d0c52c106b3ed0080))
* **single word:** add missing early return ([e9b989e](https://github.com/felix-berlin/berliner-schnauze/commit/e9b989e4aad8331c2ad29f1b29f03af0f67b56b5))
* **single word:** add missing word of the day indicator ([2ec10c3](https://github.com/felix-berlin/berliner-schnauze/commit/2ec10c3e84130168199eb8a815bf53a4d62ce2fe))
* **single word:** missing prop ([63f35ff](https://github.com/felix-berlin/berliner-schnauze/commit/63f35ff38bf8712637cd9c0f088fa5585b510385))
* **single word:** related words was coursing errors ([117561d](https://github.com/felix-berlin/berliner-schnauze/commit/117561dded37160e5eb8cccb3820968767f7908e))
* style app install in menu like link ([7f07a62](https://github.com/felix-berlin/berliner-schnauze/commit/7f07a62986d2521cb15b6c47f477f2842f5f15e1))
* switch styles ([cd3f7da](https://github.com/felix-berlin/berliner-schnauze/commit/cd3f7da396033a9903c86d684ea7ed569865bd76))
* ts type ([55359b8](https://github.com/felix-berlin/berliner-schnauze/commit/55359b83e6473745e55d6b94a7452c757c2675fb))
* typo in tag ([f963a37](https://github.com/felix-berlin/berliner-schnauze/commit/f963a372a60745ee7638f3e7106c53435da56c61))
* vue 3.4 update related build issues ([d8a0977](https://github.com/felix-berlin/berliner-schnauze/commit/d8a0977324be3d13126826167f8eacdf79c3460a))
* **word search list:** broken grid when only one word ([c64fff2](https://github.com/felix-berlin/berliner-schnauze/commit/c64fff200c52dfdd6a07ebeba6c72c4763c86b7c))
* **word search:** placeholder color ([a5fbbab](https://github.com/felix-berlin/berliner-schnauze/commit/a5fbbabcfa82a842e6357f7a3a1ad83fa976489a))
* **word type filter:** typo ([46ec27b](https://github.com/felix-berlin/berliner-schnauze/commit/46ec27beb5ff5dabb7344a64832db69792e8b5ff))


* Merge pull request #230 from felix-berlin/improvement/new-light-dark-mode ([2be1b3a](https://github.com/felix-berlin/berliner-schnauze/commit/2be1b3a17ab0724c37b507ee1f857b310f6630ec)), closes [#230](https://github.com/felix-berlin/berliner-schnauze/issues/230)


### Features

* add active filter indicator ([160016e](https://github.com/felix-berlin/berliner-schnauze/commit/160016e40737d130d84f32fb835c019631dfc900))
* add basic dropdown popover component ([1e420cf](https://github.com/felix-berlin/berliner-schnauze/commit/1e420cf202b3001f86491e66a2e89e6f84ccfb17))
* add basic toast styles ([d79a49a](https://github.com/felix-berlin/berliner-schnauze/commit/d79a49ae777468557660e1e39f234fb5a1c86ce3))
* add berolinimus filter ([b00e6dc](https://github.com/felix-berlin/berliner-schnauze/commit/b00e6dca854be0fc183eadb4e9c969a7dc0f6d36))
* add berolinismus switch component ([16973a2](https://github.com/felix-berlin/berliner-schnauze/commit/16973a2cae081a8ce533afbfd3a68b98e295b27e))
* add breadcrumbs ([17c6413](https://github.com/felix-berlin/berliner-schnauze/commit/17c64131df65cad9203659775a72f12e2d9edfd6))
* add button disabled styles ([993fa08](https://github.com/felix-berlin/berliner-schnauze/commit/993fa089cb4c959f358e28d36fe648dd43029bf9))
* add button hover style + filter active state style ([2b7fac5](https://github.com/felix-berlin/berliner-schnauze/commit/2b7fac54a529f13a0ac2654356866a17a8c6bca0))
* add cursor styles when click outside is active ([ea4921b](https://github.com/felix-berlin/berliner-schnauze/commit/ea4921baf00a7a9dacfb1e988867392e25acb87b))
* add date order functions ([c4e1e3a](https://github.com/felix-berlin/berliner-schnauze/commit/c4e1e3a41812fa648d59ad05badf7821b441bedf))
* add install app to footer ([f4ff3dd](https://github.com/felix-berlin/berliner-schnauze/commit/f4ff3dde999b20e394f10c8a2b155acb9923a893))
* add InstallApp ([9b18cdf](https://github.com/felix-berlin/berliner-schnauze/commit/9b18cdffa7f868afa1b931896f2fdff404d76cfc))
* add letter spacing ([887d7a6](https://github.com/felix-berlin/berliner-schnauze/commit/887d7a6947fc9f2bcffcb7a809a084dfada9d222))
* add multiselect dark mode styles ([37a2bcb](https://github.com/felix-berlin/berliner-schnauze/commit/37a2bcb9ae94b2858c02017cb4716bcc0cd38367))
* add NavList component + refactor style main files + update light theme ([b88f59e](https://github.com/felix-berlin/berliner-schnauze/commit/b88f59ed3f8a7e7329ca3598cce14206e6f8ca35))
* add new fact ([c84aed0](https://github.com/felix-berlin/berliner-schnauze/commit/c84aed04dbeed1c1fdb56de73c13bce9b10f56cf))
* add new footer navs ([aaf1318](https://github.com/felix-berlin/berliner-schnauze/commit/aaf13181f31c3b4e98dfc52fd1682e984b7163e5))
* add new image reset ([25417e9](https://github.com/felix-berlin/berliner-schnauze/commit/25417e90ffa98f138bfc602de4f0caf33db3a305))
* add new word type filter and new layout for the search list ([8bf412f](https://github.com/felix-berlin/berliner-schnauze/commit/8bf412f554d6c3ec6b0455643df5863cc377738e))
* add options button to single pages ([06bfffa](https://github.com/felix-berlin/berliner-schnauze/commit/06bfffa4621ef2aaf0bdf4d0c73dd28e80aebc6a))
* add reset all button ([fb3a66d](https://github.com/felix-berlin/berliner-schnauze/commit/fb3a66d56499299120b61814a3885749e3bd4174))
* add result count ([1fcb156](https://github.com/felix-berlin/berliner-schnauze/commit/1fcb156583ef90a3cf65e9d30dc2d1e7daa930d7))
* add search markup ([46c12a8](https://github.com/felix-berlin/berliner-schnauze/commit/46c12a8810c53d0b72833115e436e2a10f32565f))
* add sort oder select component ([5c5711f](https://github.com/felix-berlin/berliner-schnauze/commit/5c5711f049fe22057a0d3f6769847dc0803c277d))
* add toast notify component ([0cb5f8d](https://github.com/felix-berlin/berliner-schnauze/commit/0cb5f8d6a77a98275026b9035b3c4cd03a5436e8))
* add turnstile ([9971e72](https://github.com/felix-berlin/berliner-schnauze/commit/9971e723d4317aa8223852bef00c0ad4292363aa))
* add view transition to WordSearchList ([b858421](https://github.com/felix-berlin/berliner-schnauze/commit/b8584218a7846d0a2997b7399b1dd9c4073359a5))
* add word type layout; uniform style for filter active state ([be20287](https://github.com/felix-berlin/berliner-schnauze/commit/be20287efc434cfa47a1ca89a1d1caeaad34fef4))
* apply custom scrollbar styles to every element ([0fa6bd7](https://github.com/felix-berlin/berliner-schnauze/commit/0fa6bd7e48fb1ed42bb08a9b798293f74dfc80ba))
* **badge:** add component ([6f4a073](https://github.com/felix-berlin/berliner-schnauze/commit/6f4a073202f3fd712ee49639d9aba80038a62195))
* basic toggle filter sidebar ([63b09a7](https://github.com/felix-berlin/berliner-schnauze/commit/63b09a7d4837d74511b9b98677de872d84947df5))
* **button:** active filter styles ([631e2e2](https://github.com/felix-berlin/berliner-schnauze/commit/631e2e29794ed5ca7c5c1d8010377f849a54d862))
* **dark mode:** new dark mode theme ([16437ee](https://github.com/felix-berlin/berliner-schnauze/commit/16437eecf7e69ece826ed4b48a4defdeb8b5bf0b))
* display images with caption ([334c2ef](https://github.com/felix-berlin/berliner-schnauze/commit/334c2efe06499db1f365a5a0259a5ba8b32b7e7a))
* display new search list ([a20d7a4](https://github.com/felix-berlin/berliner-schnauze/commit/a20d7a4c3b727636fcab42ed5ebdb40092e66ac8))
* filter aside add box shadow (mobile) ([efeecf5](https://github.com/felix-berlin/berliner-schnauze/commit/efeecf529f336e70af625828599b51ee57c1a186))
* **filter search:** better spacing + layout improvements ([2004b30](https://github.com/felix-berlin/berliner-schnauze/commit/2004b3042fdf6cc6d67f1f64cd0cb3e80790957e))
* first toast on top ([afa90c4](https://github.com/felix-berlin/berliner-schnauze/commit/afa90c4e1800843a700f5648135bd350d88d220c))
* **footer:** add new dark mode styles ([13d7ee9](https://github.com/felix-berlin/berliner-schnauze/commit/13d7ee98e4ad9c50743fd8479bee45ead152cd90))
* **letter filter:** dark-mode styles ([8b931e2](https://github.com/felix-berlin/berliner-schnauze/commit/8b931e2348760bc4b929c1515072e2cdb7702006))
* move word option dropdown in its own component ([e5c44c9](https://github.com/felix-berlin/berliner-schnauze/commit/e5c44c92feca54daefc26ad757841d1f1a363cf7))
* new dark modes colors for single page elements ([d381c47](https://github.com/felix-berlin/berliner-schnauze/commit/d381c4730352414af10e30471021cd1d915cd636))
* **single word:** add wiki media images and display alternative words ([3f219a6](https://github.com/felix-berlin/berliner-schnauze/commit/3f219a6d2ad9d51fcc21d41497457fbd15ff01e7))
* **single word:** limit sizes ([3303fb3](https://github.com/felix-berlin/berliner-schnauze/commit/3303fb39f248f21ae5d6a4e855203c2a2aaab8c7))
* **single word:** use preferred images ([96c6410](https://github.com/felix-berlin/berliner-schnauze/commit/96c641091a29bae90c4899cb72b528c6ee9e11c6))
* style footer install app ([8345109](https://github.com/felix-berlin/berliner-schnauze/commit/8345109e6148bf41af7ca39aae37f446c996e95f))
* **suggest word form:** add toast + fix turnstile spacing ([4eb5a7f](https://github.com/felix-berlin/berliner-schnauze/commit/4eb5a7f6ba4a4dc9c52bd96befcc0c70f1defba6))
* **ToastNotify:** improve API & fix leave animation ([c037bc7](https://github.com/felix-berlin/berliner-schnauze/commit/c037bc72e607610cf9b3ee1f89aba120c2a66373))
* upgrade to astro v4 ([47b9c38](https://github.com/felix-berlin/berliner-schnauze/commit/47b9c38aec7653b3155697ac6e3826b3f000f782))
* **word filter:** add close button ([9f1e780](https://github.com/felix-berlin/berliner-schnauze/commit/9f1e780a4168874d725ac82b5fd1d33b7850f9ba))
* **word filter:** improve toggle logic and add slide animation ([d800b0d](https://github.com/felix-berlin/berliner-schnauze/commit/d800b0dbde620903db507438737ea9e8491e845b))
* **word list:** remove examples ([87d80e7](https://github.com/felix-berlin/berliner-schnauze/commit/87d80e7010cf3788307d26d793c64e82bc49cecc))
* wrapper search with <search> ([3c64e32](https://github.com/felix-berlin/berliner-schnauze/commit/3c64e32a4d922809727ee6892da206c7d77130c8))


### Performance Improvements

* color mode toggle remove template ([a9984f1](https://github.com/felix-berlin/berliner-schnauze/commit/a9984f1c5422bc1ea4f43b7b832e504197410992))
* load search modal client load ([fa7da86](https://github.com/felix-berlin/berliner-schnauze/commit/fa7da86640062333999a7a30d7d0b7965c1c71a1))
* remove breakpoint ([0544f26](https://github.com/felix-berlin/berliner-schnauze/commit/0544f26be785b2312e68cff73a113d131cbbf1b3))
* set better loop keys ([48324d2](https://github.com/felix-berlin/berliner-schnauze/commit/48324d25719bb56450d5c5234e837df6a41085ce))
* **single word:** add optional avif ([f475945](https://github.com/felix-berlin/berliner-schnauze/commit/f475945b4fd6f64cbd66957748c7766bcb6a8b3d))
* use fluid font size instead of breakpoint ([f581cb0](https://github.com/felix-berlin/berliner-schnauze/commit/f581cb01c99bf0dc281973ebf6e6044393b5085d))


### BREAKING CHANGES

* new light and dark mode (further new features and changes, see changelog)

## [2.3.1](https://github.com/felix-berlin/berliner-schnauze/compare/v2.3.0...v2.3.1) (2023-11-24)


### Bug Fixes

* mostly all type error ([bf42d5e](https://github.com/felix-berlin/berliner-schnauze/commit/bf42d5e54b32118821a09c26ee5beb900fc95b44))
* **single page:** load and render missing data ([e4a646c](https://github.com/felix-berlin/berliner-schnauze/commit/e4a646c8073f88463059a875ebf5a37069608916))
* **WordOfTheDay:** show error message when fetch fails ([bc74772](https://github.com/felix-berlin/berliner-schnauze/commit/bc74772465aa2df3a7ae31f94ebfa976324544ae))

# [2.3.0](https://github.com/felix-berlin/berliner-schnauze/compare/v2.2.0...v2.3.0) (2023-11-23)


### Bug Fixes

* **word-group:** display list in line with group headline ([b06b6b1](https://github.com/felix-berlin/berliner-schnauze/commit/b06b6b1ca4444b984aced55843c062076deaf20c))


### Features

* **single-word:** add NavigateBack component button ([0a7c950](https://github.com/felix-berlin/berliner-schnauze/commit/0a7c950a37eaf2664a4ed2a26b005ee092dd189f))
* **word-index:** add styling ([6158893](https://github.com/felix-berlin/berliner-schnauze/commit/615889377c19121fd694e20e231137d77f9c1aae))
* **word-index:** create index page with all words ([223fd2a](https://github.com/felix-berlin/berliner-schnauze/commit/223fd2a879dba9420427a6303a4a9f5075032707))

# [2.2.0](https://github.com/felix-berlin/berliner-schnauze/compare/v2.1.2...v2.2.0) (2023-11-23)


### Features

* add pwa config ([b37a861](https://github.com/felix-berlin/berliner-schnauze/commit/b37a861d97fc192715bcce82a3ec2b4992e654f5))
* **pwa:** add describtion ([6057130](https://github.com/felix-berlin/berliner-schnauze/commit/60571306936309751183af338c182eb4ea58d5f4))
* **pwa:** add missing favicons ([54e29c3](https://github.com/felix-berlin/berliner-schnauze/commit/54e29c3cbd07ab12a1cc18710c767c9a9f5b028d))
* **pwa:** add more icons, screenshots and colors ([bfa2dd2](https://github.com/felix-berlin/berliner-schnauze/commit/bfa2dd282984395d72ca1ddc51c53e0138701579))

## [2.1.2](https://github.com/felix-berlin/berliner-schnauze/compare/v2.1.1...v2.1.2) (2023-11-23)


### Bug Fixes

* meta title and add cononical ([3ac19e8](https://github.com/felix-berlin/berliner-schnauze/commit/3ac19e89761a76497357dcdf7c99917a3648ca0e))
* **style:** imports ([ad45fcf](https://github.com/felix-berlin/berliner-schnauze/commit/ad45fcfd92b91f3b893ca6d6baf1286256ed6a8a))

## [2.1.1](https://github.com/felix-berlin/berliner-schnauze/compare/v2.1.0...v2.1.1) (2023-11-19)


### Bug Fixes

* add  missing auth headers ([a431fb9](https://github.com/felix-berlin/berliner-schnauze/commit/a431fb9c57232c384ceae8bc0aa21b0ff4776df8))

# [2.1.0](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.6...v2.1.0) (2023-11-19)


### Features

* add jwt auth ([5c519d1](https://github.com/felix-berlin/berliner-schnauze/commit/5c519d1bb511a40e837d4620168e27fbb61f0793))

## [2.0.6](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.5...v2.0.6) (2023-11-19)


### Bug Fixes

* hopefully fix hydration error ([9e48060](https://github.com/felix-berlin/berliner-schnauze/commit/9e48060957d36d3890cf8d58aa3456f34491b4f8))

## [2.0.5](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.4...v2.0.5) (2023-11-19)


### Bug Fixes

* a11y issues ([7f055cb](https://github.com/felix-berlin/berliner-schnauze/commit/7f055cbc4b69adc256a55e63780a21bf6cff15c9))

## [2.0.4](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.3...v2.0.4) (2023-11-19)


### Bug Fixes

* **SingleWord:** wrong props ([277d2a8](https://github.com/felix-berlin/berliner-schnauze/commit/277d2a8d340aa9db20d65d0f4d5829b257209709))

## [2.0.3](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.2...v2.0.3) (2023-11-19)


### Bug Fixes

* **MainMenu:** missing mobile menu icon ([4ffc29e](https://github.com/felix-berlin/berliner-schnauze/commit/4ffc29e9fb37c1f9b398ffabf49d6213ebd5529d))

## [2.0.2](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.1...v2.0.2) (2023-11-18)


### Bug Fixes

* **WordList:** render issues ([e540b4d](https://github.com/felix-berlin/berliner-schnauze/commit/e540b4d2b53f54514e61b4b9c87ad8361cbf5ca5))

## [2.0.1](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0...v2.0.1) (2023-11-18)


### Performance Improvements

* load more vertical icon as background image ([ef22697](https://github.com/felix-berlin/berliner-schnauze/commit/ef226970f82b18c94d0141f66fbc7ce92292f6d8))
* minimize buffer size ([2e70488](https://github.com/felix-berlin/berliner-schnauze/commit/2e70488939e0164a624c973215b5cdce6b479982))
* performance-optimizations ([66b8af9](https://github.com/felix-berlin/berliner-schnauze/commit/66b8af95a2d2562f498241b609051efe0032d826))
* **WordList:** activate page-mode ([b4fa392](https://github.com/felix-berlin/berliner-schnauze/commit/b4fa3922df2ccbb38cab3028e932ca6befbf65c1))
* **WordOfTheDay:** from vue only to load ([6144c50](https://github.com/felix-berlin/berliner-schnauze/commit/6144c50d992b4eb04de401ed1eeae32aff1eba2d))
* **WordSearchList:** from vue only to load ([fe61119](https://github.com/felix-berlin/berliner-schnauze/commit/fe611195facd2d6c8eb30f8dd67135fbabb3769c))
* **WordSearchList:** move back to client only ([67f1b21](https://github.com/felix-berlin/berliner-schnauze/commit/67f1b21518f30c35bb48c62f84c7fe882762727c))

# [2.0.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.20.5...v2.0.0) (2023-11-18)


### Bug Fixes

* add missing modal styles ([641148f](https://github.com/felix-berlin/berliner-schnauze/commit/641148f5ed971e03d8eaad924aaa48adbf74e32d))
* close modal after transition ([c7222cb](https://github.com/felix-berlin/berliner-schnauze/commit/c7222cbb312cd6c6b9d628a4533cdd1ca7e3d769))
* current filter highlight ([4746b79](https://github.com/felix-berlin/berliner-schnauze/commit/4746b79eb723073a683e2df745dba00e4058c15f))
* **deps:** update ([ace6dfe](https://github.com/felix-berlin/berliner-schnauze/commit/ace6dfe4ba771cf8df86eb4c6b480ef98a4e2343))
* footer links ([4b9b7bc](https://github.com/felix-berlin/berliner-schnauze/commit/4b9b7bc487ae26d59e96d4d33bd5faa23b1be64b))
* hide large searchbar on mobile ([2f07b1c](https://github.com/felix-berlin/berliner-schnauze/commit/2f07b1cdea57a517e436f3540cd6847c1f2bf57b))
* **index:** spacing issues ([18a8c57](https://github.com/felix-berlin/berliner-schnauze/commit/18a8c57b960c56716e85ceb80cb687963545782b))
* main grid ([fb33248](https://github.com/felix-berlin/berliner-schnauze/commit/fb3324898a80db8716a74a05144b703ba0a7b408))
* main header child compont persist ([46c7e06](https://github.com/felix-berlin/berliner-schnauze/commit/46c7e065f7ae325ca4063fe400d37d32462ac53a))
* release action ([3bff8d7](https://github.com/felix-berlin/berliner-schnauze/commit/3bff8d7984201f2bf3162abf17f82d6fefadb3be))
* remove unused props ([358d73a](https://github.com/felix-berlin/berliner-schnauze/commit/358d73a0b32dd99e9a449dcdc32268ef4f83cc23))
* render word in html doc ([a61d9cc](https://github.com/felix-berlin/berliner-schnauze/commit/a61d9ccc778921ab61bf01f00bc653aecea3b6e6))
* replace to with href ([75ddbf0](https://github.com/felix-berlin/berliner-schnauze/commit/75ddbf0de2fad197e17443f49465f1d285d31c2b))
* ScrollToTop ([c93e1a5](https://github.com/felix-berlin/berliner-schnauze/commit/c93e1a5664b03909e99a83ce0f6c3cd7a4db2d16))
* SingleWord bgc ([13aead5](https://github.com/felix-berlin/berliner-schnauze/commit/13aead538677a8090dec073c69e8999375bfb609))
* suggest form ([ede4f97](https://github.com/felix-berlin/berliner-schnauze/commit/ede4f97a1e009bbee528a99c392c00518040eb91))
* url ([bc13f9a](https://github.com/felix-berlin/berliner-schnauze/commit/bc13f9a9efbe1091f793a942b8c7583811594732))
* whitespace ([72e1436](https://github.com/felix-berlin/berliner-schnauze/commit/72e14360afb50db8ba641cd4081feb63aecb1661))
* **WordOfTheDay:** type errors and a11y issues ([54e1609](https://github.com/felix-berlin/berliner-schnauze/commit/54e160999fe14c31d62701500c22d5bd2c50ebea))
* **WordSearch:** missing wordGroup ([21ea2c1](https://github.com/felix-berlin/berliner-schnauze/commit/21ea2c19f8a7bcb3f1eeef1fff9f85d036472ed3))


### Features

* add default layout and main footer ([d870a40](https://github.com/felix-berlin/berliner-schnauze/commit/d870a40cb59357de8fbdab6ecd6235f94fabf0dc))
* add favicons ([57dd649](https://github.com/felix-berlin/berliner-schnauze/commit/57dd6491a359555e8af21b18005905e1d6fb3aad))
* add fonts ([89d9686](https://github.com/felix-berlin/berliner-schnauze/commit/89d9686bb1af85e6fe4de9719d1bc11c0b31c768))
* add footer and missing images ([1c90d04](https://github.com/felix-berlin/berliner-schnauze/commit/1c90d0454df86e5c15b1cfd7df73b051a064906c))
* add imprint and index page; add gutenbergBlock component ([31f3b78](https://github.com/felix-berlin/berliner-schnauze/commit/31f3b78fc1f72e822b2aaf64102c278b42396828))
* add legal pages ([edfe174](https://github.com/felix-berlin/berliner-schnauze/commit/edfe1742e83b72de2f3e48019fcbe8baf2f58079))
* add Modal, Search and SearchModal ([9bb796d](https://github.com/felix-berlin/berliner-schnauze/commit/9bb796d918316a93310d8d3c87e9a4c691729ade))
* add more elements to single page ([3f614c8](https://github.com/felix-berlin/berliner-schnauze/commit/3f614c8823db4fd1627d1bccb3190fbbe4b8d5bd))
* add oder sorting ([5888b7c](https://github.com/felix-berlin/berliner-schnauze/commit/5888b7c206d8c591dc28322c48c84ed63c4c9fba))
* add order to getAllWords ([53a3fca](https://github.com/felix-berlin/berliner-schnauze/commit/53a3fca39b50c3ad267e45948d4d0f4fef4336d5))
* add own pagefind vars ([80bd9bc](https://github.com/felix-berlin/berliner-schnauze/commit/80bd9bcb8bee1b35a4d681c1246682ec2e01efbf))
* add privacy-policy; add aliases ([5e71fd8](https://github.com/felix-berlin/berliner-schnauze/commit/5e71fd8ed5c9ea844fe3d110067f3405519f05e0))
* add related words ([489b1b3](https://github.com/felix-berlin/berliner-schnauze/commit/489b1b30082c4b55113f5c29dfe684bbf550ce72))
* add WordList ([1d6f932](https://github.com/felix-berlin/berliner-schnauze/commit/1d6f932255c24d3bcd4aa95d8f826080e0016fe4))
* add wort vorschlagen page ([8b60c08](https://github.com/felix-berlin/berliner-schnauze/commit/8b60c0845b474457cb9f471795c5947c0fcdc803))
* combile new components to a functional search ([dbbb9ca](https://github.com/felix-berlin/berliner-schnauze/commit/dbbb9ca257476e9928c4f9625b4efb2f1255906e))
* create word routes ([a99f507](https://github.com/felix-berlin/berliner-schnauze/commit/a99f50792b3dfbbc345fbe07e87d29b1cf4249d4))
* get all the word data ([5f1a64c](https://github.com/felix-berlin/berliner-schnauze/commit/5f1a64c0a1fc2a4a70b42e6ade6a79fb47fd77ea))
* **Main Header:** add Main Components incl. Childs ([aa771e5](https://github.com/felix-berlin/berliner-schnauze/commit/aa771e52a3a3f91c86d817dc9e25e8af779fbaaf))
* migrate Alert and SuggestWordForm from Vue 2 to 3 ([465d6ae](https://github.com/felix-berlin/berliner-schnauze/commit/465d6aec988c04fc0c067e8501a9ed3f6f5876fd))
* migrate all filter components to vue 3 ([ba78d03](https://github.com/felix-berlin/berliner-schnauze/commit/ba78d03a34c5af2e8947e5a2f801b720305ccdda))
* migrate from nuxt 3 beta to astro ([36fdff1](https://github.com/felix-berlin/berliner-schnauze/commit/36fdff1f8b3c40a83b48c0a9e2c7ba83b179d475))
* migrate ScrollToTop ([afbd8d3](https://github.com/felix-berlin/berliner-schnauze/commit/afbd8d3a20306ba74145d5130a5ffe3688e918d1))
* migrate vuex store to pinia ([4a27d2d](https://github.com/felix-berlin/berliner-schnauze/commit/4a27d2d02057db93d71843d080bfe9fe80750f8c))
* migrate WordOfTheDay and Child Components ([eb73c75](https://github.com/felix-berlin/berliner-schnauze/commit/eb73c75ffdbd76111d06a6b815a646c08cfb1efc))
* move all word search logic to nano stores + update components ([408a2b7](https://github.com/felix-berlin/berliner-schnauze/commit/408a2b76169d022d79ac22ae9999b3a5a714e375))
* next major release, migration to Astro and Vue 3 ([e229f36](https://github.com/felix-berlin/berliner-schnauze/commit/e229f369671e53fc34300d60e4e7367ba687dacc))
* **nuxt:** del nuxt 2 project & add nuxt nuxt 3 ([8709e79](https://github.com/felix-berlin/berliner-schnauze/commit/8709e7956ffbcba57e057aa48af848ed9578c802))
* **plugins:** add plugins ([2705029](https://github.com/felix-berlin/berliner-schnauze/commit/2705029ee8dc2c94ecf1448e2dd26b3f22276edb))
* port the styles ([a25d387](https://github.com/felix-berlin/berliner-schnauze/commit/a25d387824d60fd96eadb8d866639fc1a56b7b96))
* readd reset function ([4f12685](https://github.com/felix-berlin/berliner-schnauze/commit/4f1268565ff94696c69f4259051f2135765629c0))
* remove mobile only icon ([c7f4a43](https://github.com/felix-berlin/berliner-schnauze/commit/c7f4a43a156d14ff4d23cf0470e921f28d128abb))
* save the search in local storage ([39dd215](https://github.com/felix-berlin/berliner-schnauze/commit/39dd215fbc20c8edd9b7c467bc829c1d4786ac45))
* **searchbar:** limit width & chg border color ([222ffb4](https://github.com/felix-berlin/berliner-schnauze/commit/222ffb4cd74c0ef8b940869222571512c9fd7d46))
* start rebuilding the single page template ([50157f2](https://github.com/felix-berlin/berliner-schnauze/commit/50157f241f3a404915548028bbcd6bd64a25c4d5))
* start working on SingleWord ([1880d55](https://github.com/felix-berlin/berliner-schnauze/commit/1880d559ed534786190b21911195d80670235b27))
* **SuggestWordForm:** add types ([cfca507](https://github.com/felix-berlin/berliner-schnauze/commit/cfca50759d3920f65fb03e529f94ad9b8eba43d9))
* update seo meta fields ([02645a7](https://github.com/felix-berlin/berliner-schnauze/commit/02645a75f54fc9bd99c0a9dd9f43b9594a8098f7))
* **WordList:** remove page mode ([a266f37](https://github.com/felix-berlin/berliner-schnauze/commit/a266f37c3b98566044db88b02762ea7445c77bdc))
* **WordSearch:** persist all data ([155b5fe](https://github.com/felix-berlin/berliner-schnauze/commit/155b5fe7d7128ad881b10cb3915a208add121abf))


### Performance Improvements

* create letter group server side ([20d3b2b](https://github.com/felix-berlin/berliner-schnauze/commit/20d3b2bb5c7031ae429412fdaa9b903bb9b42ebb))


### BREAKING CHANGES

* Migrate from Nuxt 2 and Vue 2 to Astro in combination with Vue 3, Nanostores and Typescript
* **nuxt:** start project from scratch

# [2.0.0-beta.42](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.41...v2.0.0-beta.42) (2023-11-18)


### Bug Fixes

* url ([bc13f9a](https://github.com/felix-berlin/berliner-schnauze/commit/bc13f9a9efbe1091f793a942b8c7583811594732))

# [2.0.0-beta.41](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.40...v2.0.0-beta.41) (2023-11-18)


### Bug Fixes

* replace to with href ([75ddbf0](https://github.com/felix-berlin/berliner-schnauze/commit/75ddbf0de2fad197e17443f49465f1d285d31c2b))

# [2.0.0-beta.40](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.39...v2.0.0-beta.40) (2023-11-18)


### Features

* add related words ([489b1b3](https://github.com/felix-berlin/berliner-schnauze/commit/489b1b30082c4b55113f5c29dfe684bbf550ce72))
* update seo meta fields ([02645a7](https://github.com/felix-berlin/berliner-schnauze/commit/02645a75f54fc9bd99c0a9dd9f43b9594a8098f7))

# [2.0.0-beta.39](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.38...v2.0.0-beta.39) (2023-11-18)


### Features

* **searchbar:** limit width & chg border color ([222ffb4](https://github.com/felix-berlin/berliner-schnauze/commit/222ffb4cd74c0ef8b940869222571512c9fd7d46))

# [2.0.0-beta.38](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.37...v2.0.0-beta.38) (2023-11-18)


### Bug Fixes

* add missing modal styles ([641148f](https://github.com/felix-berlin/berliner-schnauze/commit/641148f5ed971e03d8eaad924aaa48adbf74e32d))
* current filter highlight ([4746b79](https://github.com/felix-berlin/berliner-schnauze/commit/4746b79eb723073a683e2df745dba00e4058c15f))
* footer links ([4b9b7bc](https://github.com/felix-berlin/berliner-schnauze/commit/4b9b7bc487ae26d59e96d4d33bd5faa23b1be64b))
* hide large searchbar on mobile ([2f07b1c](https://github.com/felix-berlin/berliner-schnauze/commit/2f07b1cdea57a517e436f3540cd6847c1f2bf57b))
* ScrollToTop ([c93e1a5](https://github.com/felix-berlin/berliner-schnauze/commit/c93e1a5664b03909e99a83ce0f6c3cd7a4db2d16))


### Features

* add own pagefind vars ([80bd9bc](https://github.com/felix-berlin/berliner-schnauze/commit/80bd9bcb8bee1b35a4d681c1246682ec2e01efbf))
* remove mobile only icon ([c7f4a43](https://github.com/felix-berlin/berliner-schnauze/commit/c7f4a43a156d14ff4d23cf0470e921f28d128abb))

# [2.0.0-beta.37](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.36...v2.0.0-beta.37) (2023-11-17)


### Bug Fixes

* **WordSearch:** missing wordGroup ([21ea2c1](https://github.com/felix-berlin/berliner-schnauze/commit/21ea2c19f8a7bcb3f1eeef1fff9f85d036472ed3))

# [2.0.0-beta.36](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.35...v2.0.0-beta.36) (2023-11-17)


### Performance Improvements

* create letter group server side ([20d3b2b](https://github.com/felix-berlin/berliner-schnauze/commit/20d3b2bb5c7031ae429412fdaa9b903bb9b42ebb))

# [2.0.0-beta.35](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.34...v2.0.0-beta.35) (2023-11-17)


### Bug Fixes

* **index:** spacing issues ([18a8c57](https://github.com/felix-berlin/berliner-schnauze/commit/18a8c57b960c56716e85ceb80cb687963545782b))


### Features

* **WordSearch:** persist all data ([155b5fe](https://github.com/felix-berlin/berliner-schnauze/commit/155b5fe7d7128ad881b10cb3915a208add121abf))

# [2.0.0-beta.34](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.33...v2.0.0-beta.34) (2023-11-17)


### Bug Fixes

* remove unused props ([358d73a](https://github.com/felix-berlin/berliner-schnauze/commit/358d73a0b32dd99e9a449dcdc32268ef4f83cc23))

# [2.0.0-beta.33](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.32...v2.0.0-beta.33) (2023-11-17)


### Features

* add oder sorting ([5888b7c](https://github.com/felix-berlin/berliner-schnauze/commit/5888b7c206d8c591dc28322c48c84ed63c4c9fba))

# [2.0.0-beta.32](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.31...v2.0.0-beta.32) (2023-11-17)


### Features

* move all word search logic to nano stores + update components ([408a2b7](https://github.com/felix-berlin/berliner-schnauze/commit/408a2b76169d022d79ac22ae9999b3a5a714e375))

# [2.0.0-beta.31](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.30...v2.0.0-beta.31) (2023-11-16)


### Features

* migrate all filter components to vue 3 ([ba78d03](https://github.com/felix-berlin/berliner-schnauze/commit/ba78d03a34c5af2e8947e5a2f801b720305ccdda))

# [2.0.0-beta.30](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.29...v2.0.0-beta.30) (2023-11-16)


### Features

* **SuggestWordForm:** add types ([cfca507](https://github.com/felix-berlin/berliner-schnauze/commit/cfca50759d3920f65fb03e529f94ad9b8eba43d9))
* **WordList:** remove page mode ([a266f37](https://github.com/felix-berlin/berliner-schnauze/commit/a266f37c3b98566044db88b02762ea7445c77bdc))

# [2.0.0-beta.29](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.28...v2.0.0-beta.29) (2023-11-16)


### Bug Fixes

* suggest form ([ede4f97](https://github.com/felix-berlin/berliner-schnauze/commit/ede4f97a1e009bbee528a99c392c00518040eb91))

# [2.0.0-beta.28](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.27...v2.0.0-beta.28) (2023-11-16)


### Features

* migrate Alert and SuggestWordForm from Vue 2 to 3 ([465d6ae](https://github.com/felix-berlin/berliner-schnauze/commit/465d6aec988c04fc0c067e8501a9ed3f6f5876fd))

# [2.0.0-beta.27](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.26...v2.0.0-beta.27) (2023-11-15)


### Bug Fixes

* close modal after transition ([c7222cb](https://github.com/felix-berlin/berliner-schnauze/commit/c7222cbb312cd6c6b9d628a4533cdd1ca7e3d769))

# [2.0.0-beta.26](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.25...v2.0.0-beta.26) (2023-11-15)


### Features

* add wort vorschlagen page ([8b60c08](https://github.com/felix-berlin/berliner-schnauze/commit/8b60c0845b474457cb9f471795c5947c0fcdc803))

# [2.0.0-beta.25](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.24...v2.0.0-beta.25) (2023-11-15)


### Features

* add favicons ([57dd649](https://github.com/felix-berlin/berliner-schnauze/commit/57dd6491a359555e8af21b18005905e1d6fb3aad))

# [2.0.0-beta.24](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.23...v2.0.0-beta.24) (2023-11-15)


### Features

* save the search in local storage ([39dd215](https://github.com/felix-berlin/berliner-schnauze/commit/39dd215fbc20c8edd9b7c467bc829c1d4786ac45))

# [2.0.0-beta.23](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.22...v2.0.0-beta.23) (2023-11-15)


### Features

* readd reset function ([4f12685](https://github.com/felix-berlin/berliner-schnauze/commit/4f1268565ff94696c69f4259051f2135765629c0))

# [2.0.0-beta.22](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.21...v2.0.0-beta.22) (2023-11-14)


### Features

* port the styles ([a25d387](https://github.com/felix-berlin/berliner-schnauze/commit/a25d387824d60fd96eadb8d866639fc1a56b7b96))

# [2.0.0-beta.21](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.20...v2.0.0-beta.21) (2023-11-14)


### Features

* add order to getAllWords ([53a3fca](https://github.com/felix-berlin/berliner-schnauze/commit/53a3fca39b50c3ad267e45948d4d0f4fef4336d5))
* combile new components to a functional search ([dbbb9ca](https://github.com/felix-berlin/berliner-schnauze/commit/dbbb9ca257476e9928c4f9625b4efb2f1255906e))

# [2.0.0-beta.20](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.19...v2.0.0-beta.20) (2023-11-13)


### Features

* add WordList ([1d6f932](https://github.com/felix-berlin/berliner-schnauze/commit/1d6f932255c24d3bcd4aa95d8f826080e0016fe4))

# [2.0.0-beta.19](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.18...v2.0.0-beta.19) (2023-11-13)


### Bug Fixes

* SingleWord bgc ([13aead5](https://github.com/felix-berlin/berliner-schnauze/commit/13aead538677a8090dec073c69e8999375bfb609))

# [2.0.0-beta.18](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.17...v2.0.0-beta.18) (2023-11-13)


### Features

* start working on SingleWord ([1880d55](https://github.com/felix-berlin/berliner-schnauze/commit/1880d559ed534786190b21911195d80670235b27))

# [2.0.0-beta.17](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.16...v2.0.0-beta.17) (2023-11-12)


### Bug Fixes

* main grid ([fb33248](https://github.com/felix-berlin/berliner-schnauze/commit/fb3324898a80db8716a74a05144b703ba0a7b408))

# [2.0.0-beta.16](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.15...v2.0.0-beta.16) (2023-11-12)


### Features

* add fonts ([89d9686](https://github.com/felix-berlin/berliner-schnauze/commit/89d9686bb1af85e6fe4de9719d1bc11c0b31c768))

# [2.0.0-beta.15](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.14...v2.0.0-beta.15) (2023-11-12)


### Bug Fixes

* main header child compont persist ([46c7e06](https://github.com/felix-berlin/berliner-schnauze/commit/46c7e065f7ae325ca4063fe400d37d32462ac53a))

# [2.0.0-beta.14](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.13...v2.0.0-beta.14) (2023-11-12)


### Features

* add legal pages ([edfe174](https://github.com/felix-berlin/berliner-schnauze/commit/edfe1742e83b72de2f3e48019fcbe8baf2f58079))

# [2.0.0-beta.13](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.12...v2.0.0-beta.13) (2023-11-12)


### Features

* **Main Header:** add Main Components incl. Childs ([aa771e5](https://github.com/felix-berlin/berliner-schnauze/commit/aa771e52a3a3f91c86d817dc9e25e8af779fbaaf))

# [2.0.0-beta.12](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.11...v2.0.0-beta.12) (2023-11-12)


### Features

* add footer and missing images ([1c90d04](https://github.com/felix-berlin/berliner-schnauze/commit/1c90d0454df86e5c15b1cfd7df73b051a064906c))
* add more elements to single page ([3f614c8](https://github.com/felix-berlin/berliner-schnauze/commit/3f614c8823db4fd1627d1bccb3190fbbe4b8d5bd))

# [2.0.0-beta.11](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.10...v2.0.0-beta.11) (2023-11-12)


### Bug Fixes

* **WordOfTheDay:** type errors and a11y issues ([54e1609](https://github.com/felix-berlin/berliner-schnauze/commit/54e160999fe14c31d62701500c22d5bd2c50ebea))


### Features

* migrate ScrollToTop ([afbd8d3](https://github.com/felix-berlin/berliner-schnauze/commit/afbd8d3a20306ba74145d5130a5ffe3688e918d1))
* start rebuilding the single page template ([50157f2](https://github.com/felix-berlin/berliner-schnauze/commit/50157f241f3a404915548028bbcd6bd64a25c4d5))

# [2.0.0-beta.10](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.9...v2.0.0-beta.10) (2023-11-12)


### Bug Fixes

* whitespace ([72e1436](https://github.com/felix-berlin/berliner-schnauze/commit/72e14360afb50db8ba641cd4081feb63aecb1661))

# [2.0.0-beta.9](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.8...v2.0.0-beta.9) (2023-11-12)


### Features

* migrate WordOfTheDay and Child Components ([eb73c75](https://github.com/felix-berlin/berliner-schnauze/commit/eb73c75ffdbd76111d06a6b815a646c08cfb1efc))

# [2.0.0-beta.8](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.7...v2.0.0-beta.8) (2023-11-11)


### Features

* get all the word data ([5f1a64c](https://github.com/felix-berlin/berliner-schnauze/commit/5f1a64c0a1fc2a4a70b42e6ade6a79fb47fd77ea))

# [2.0.0-beta.7](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.6...v2.0.0-beta.7) (2023-11-11)


### Bug Fixes

* render word in html doc ([a61d9cc](https://github.com/felix-berlin/berliner-schnauze/commit/a61d9ccc778921ab61bf01f00bc653aecea3b6e6))

# [2.0.0-beta.6](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.5...v2.0.0-beta.6) (2023-11-11)


### Bug Fixes

* release action ([3bff8d7](https://github.com/felix-berlin/berliner-schnauze/commit/3bff8d7984201f2bf3162abf17f82d6fefadb3be))


### Features

* add Modal, Search and SearchModal ([9bb796d](https://github.com/felix-berlin/berliner-schnauze/commit/9bb796d918316a93310d8d3c87e9a4c691729ade))
* create word routes ([a99f507](https://github.com/felix-berlin/berliner-schnauze/commit/a99f50792b3dfbbc345fbe07e87d29b1cf4249d4))
* migrate from nuxt 3 beta to astro ([36fdff1](https://github.com/felix-berlin/berliner-schnauze/commit/36fdff1f8b3c40a83b48c0a9e2c7ba83b179d475))

# [2.0.0-beta.5](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.4...v2.0.0-beta.5) (2023-03-19)


### Features

* add default layout and main footer ([d870a40](https://github.com/felix-berlin/berliner-schnauze/commit/d870a40cb59357de8fbdab6ecd6235f94fabf0dc))

# [2.0.0-beta.4](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.3...v2.0.0-beta.4) (2023-03-19)


### Features

* add privacy-policy; add aliases ([5e71fd8](https://github.com/felix-berlin/berliner-schnauze/commit/5e71fd8ed5c9ea844fe3d110067f3405519f05e0))

# [2.0.0-beta.3](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.2...v2.0.0-beta.3) (2023-03-19)


### Features

* migrate vuex store to pinia ([4a27d2d](https://github.com/felix-berlin/berliner-schnauze/commit/4a27d2d02057db93d71843d080bfe9fe80750f8c))
* **plugins:** add plugins ([2705029](https://github.com/felix-berlin/berliner-schnauze/commit/2705029ee8dc2c94ecf1448e2dd26b3f22276edb))

# [2.0.0-beta.2](https://github.com/felix-berlin/berliner-schnauze/compare/v2.0.0-beta.1...v2.0.0-beta.2) (2023-03-19)


### Bug Fixes

* **deps:** update ([ace6dfe](https://github.com/felix-berlin/berliner-schnauze/commit/ace6dfe4ba771cf8df86eb4c6b480ef98a4e2343))


### Features

* add imprint and index page; add gutenbergBlock component ([31f3b78](https://github.com/felix-berlin/berliner-schnauze/commit/31f3b78fc1f72e822b2aaf64102c278b42396828))

# [2.0.0-beta.1](https://github.com/felix-berlin/berliner-schnauze/compare/v1.20.5...v2.0.0-beta.1) (2023-03-17)


### Features

* **nuxt:** del nuxt 2 project & add nuxt nuxt 3 ([8709e79](https://github.com/felix-berlin/berliner-schnauze/commit/8709e7956ffbcba57e057aa48af848ed9578c802))


### BREAKING CHANGES

* **nuxt:** start project from scratch

## [1.20.5](https://github.com/felix-berlin/berliner-schnauze/compare/v1.20.4...v1.20.5) (2022-08-27)


### Performance Improvements

* load header and footer in main file ([926ae50](https://github.com/felix-berlin/berliner-schnauze/commit/926ae504466dd2221975ab00575d8dc80b26c8e8))

## [1.20.4](https://github.com/felix-berlin/berliner-schnauze/compare/v1.20.3...v1.20.4) (2022-08-27)


### Performance Improvements

* exstract css to files ([9d8d4dc](https://github.com/felix-berlin/berliner-schnauze/commit/9d8d4dcde630d7c1c9c41020b22ad9f65bf262b2))

## [1.20.3](https://github.com/felix-berlin/berliner-schnauze/compare/v1.20.2...v1.20.3) (2022-08-27)


### Bug Fixes

* js config & use of lucide vue ([75c5458](https://github.com/felix-berlin/berliner-schnauze/commit/75c54586b25c070fddb5de752f4f6b5a9934afe8))


### Performance Improvements

* load styles inside components ([027c1ff](https://github.com/felix-berlin/berliner-schnauze/commit/027c1ff6c1d84e7b05ef149e57b5d4bd885a7ee3))

## [1.20.2](https://github.com/felix-berlin/berliner-schnauze/compare/v1.20.1...v1.20.2) (2022-07-30)


### Bug Fixes

* axios import in nuxt.config ([347059f](https://github.com/felix-berlin/berliner-schnauze/commit/347059fabed0f4404e72918ab85df563a9ac3d62))
* nuxt build finished but did not exit after 5s ([a25e79e](https://github.com/felix-berlin/berliner-schnauze/commit/a25e79e575bd23d397cf42dddc3d4eeb010244b9))

## [1.20.1](https://github.com/felix-berlin/berliner-schnauze/compare/v1.20.0...v1.20.1) (2022-07-27)


### Bug Fixes

* **error page:** static error pages ([7c9dd78](https://github.com/felix-berlin/berliner-schnauze/commit/7c9dd78df24597053a033b8616df6ea733754ee9))

# [1.20.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.19.0...v1.20.0) (2022-07-22)


### Bug Fixes

* **reserved component names:** import icons via alias ([d4dfcf2](https://github.com/felix-berlin/berliner-schnauze/commit/d4dfcf210eacb1fecb0632caf792fea5081c98a3))


### Features

* **header menu:** add report bug link to github issue ([9fb6476](https://github.com/felix-berlin/berliner-schnauze/commit/9fb647671383fa7668c73938ccf2b2c9184c3488))

# [1.19.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.18.3...v1.19.0) (2022-07-18)


### Features

* **letter filter:** save and restore letter filter from local storage ([7923bdd](https://github.com/felix-berlin/berliner-schnauze/commit/7923bdd3034b20636aaa7f0797c471425862a272))
* **search words:** save and restore word search from local storage ([a5811f6](https://github.com/felix-berlin/berliner-schnauze/commit/a5811f64db4b28ae1127baaef4ff86352a501880))

## [1.18.3](https://github.com/felix-berlin/berliner-schnauze/compare/v1.18.2...v1.18.3) (2022-07-18)


### Bug Fixes

* **word of the day:** add missing Promise ([be294e0](https://github.com/felix-berlin/berliner-schnauze/commit/be294e03955cc28173b6f51a370f256319d874fa))
* **word of the day:** caching condition ([4672ca7](https://github.com/felix-berlin/berliner-schnauze/commit/4672ca7ec4a656a041de08154824ea32d2d910e2))
* **word of the day:** condition before init func ([f21894d](https://github.com/felix-berlin/berliner-schnauze/commit/f21894d08636fc007a5caa160ddcb6234b0f74ea))
* **word of the day:** not load when caching active ([c098b6c](https://github.com/felix-berlin/berliner-schnauze/commit/c098b6c6dc32ed721bb83ba330f27a20ba5ede8b))
* **word search:** it is no longer possible to have a active empty search when switching to a single page ([6a7c63d](https://github.com/felix-berlin/berliner-schnauze/commit/6a7c63d251c6aff6ce907531a4e214a75ebea8d2))


### Performance Improvements

* **word of the day:** cache first fetch ([4e3392b](https://github.com/felix-berlin/berliner-schnauze/commit/4e3392bc7f87ec5913794f7c9c5dc8ba5795abda))

## [1.18.2](https://github.com/felix-berlin/berliner-schnauze/compare/v1.18.1...v1.18.2) (2022-07-17)


### Bug Fixes

* image dimentions for all sizes ([da9b678](https://github.com/felix-berlin/berliner-schnauze/commit/da9b678558a3e93fc758fe18bbf4223fe03e7d22))

## [1.18.1](https://github.com/felix-berlin/berliner-schnauze/compare/v1.18.0...v1.18.1) (2022-07-17)


### Bug Fixes

* mobile image sizes ([47df193](https://github.com/felix-berlin/berliner-schnauze/commit/47df1933bf08b7c23a10665953593615101348dd))

# [1.18.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.17.0...v1.18.0) (2022-07-17)


### Features

* **random word button:** add random word button as last element in related words component ([7427701](https://github.com/felix-berlin/berliner-schnauze/commit/7427701b7b1262febc39b907697108ff6a0f4aed))

# [1.17.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.16.0...v1.17.0) (2022-07-17)


### Bug Fixes

* Safari Date() format ([b8846ed](https://github.com/felix-berlin/berliner-schnauze/commit/b8846ed08ac5ab55897b220d70e2186a71ff15ae))


### Features

* **header:** menu icon transition ([d68963f](https://github.com/felix-berlin/berliner-schnauze/commit/d68963f027b8f9bc0798838421723d7da634decb))
* **related post:** add related words component to single word page ([be00a84](https://github.com/felix-berlin/berliner-schnauze/commit/be00a84b1a772012c8d2c879407505b17fe31af5))

# [1.16.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.15.0...v1.16.0) (2022-07-16)


### Features

* **robots.txt:** add sitemap URL ([9cb0b64](https://github.com/felix-berlin/berliner-schnauze/commit/9cb0b6427017d48819a1b3dc12952bf598b67e17))

# [1.15.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.14.6...v1.15.0) (2022-07-16)


### Bug Fixes

* **button:** wrong color on active state ([c6d6d63](https://github.com/felix-berlin/berliner-schnauze/commit/c6d6d63f82437280987a8bbd5ee4158cb387dec0))
* **color mode button:** remove transition ([04eb60d](https://github.com/felix-berlin/berliner-schnauze/commit/04eb60d62bd91e22aac4b0793f873f6b754a1502))
* **color-mode-button:** Mismatching childNodes unsing transition-group ([02f2581](https://github.com/felix-berlin/berliner-schnauze/commit/02f2581daf1d63a03b6770144314d9a8f69cf561))


### Features

* **index:** removed desktop letter filter ([dc2be6c](https://github.com/felix-berlin/berliner-schnauze/commit/dc2be6c0fe8a219a4865b73c49ddf4109435ed23))
* **search words:** aria label reacts on state ([a5a826c](https://github.com/felix-berlin/berliner-schnauze/commit/a5a826c856d7c420b27797f3b770967f32a0f5e8))
* **sort word direction toggle:** add to index + styling ([b85138d](https://github.com/felix-berlin/berliner-schnauze/commit/b85138d951f3d0d4d66d7d4b64879958bc119fc4))
* **sort word direction:** add sort function to the general filter function ([f415d2d](https://github.com/felix-berlin/berliner-schnauze/commit/f415d2d9c8a0b635df7f76a25917042c4fa20c67))

## [1.14.6](https://github.com/felix-berlin/berliner-schnauze/compare/v1.14.5...v1.14.6) (2022-07-15)


### Performance Improvements

* **color-mode-button:** render only the used button ([49def3f](https://github.com/felix-berlin/berliner-schnauze/commit/49def3fad312888e6df9bacaf9ad8e440f25ee23))
* reduced dom size ([fc8adae](https://github.com/felix-berlin/berliner-schnauze/commit/fc8adae86e812d84d8b24a0867dbc00fcacc8f23))

## [1.14.5](https://github.com/felix-berlin/berliner-schnauze/compare/v1.14.4...v1.14.5) (2022-07-08)


### Bug Fixes

* filter dropdown text color ([d37e9ea](https://github.com/felix-berlin/berliner-schnauze/commit/d37e9ea77aa62294c4e0d74b1099d506fa716008))

## [1.14.4](https://github.com/felix-berlin/berliner-schnauze/compare/v1.14.3...v1.14.4) (2022-07-08)


### Bug Fixes

* word of the day loading status (4) ([f5c1adf](https://github.com/felix-berlin/berliner-schnauze/commit/f5c1adf6f981dc5a6ada0610bd0b652e02eec0c1))

## [1.14.3](https://github.com/felix-berlin/berliner-schnauze/compare/v1.14.2...v1.14.3) (2022-07-08)


### Bug Fixes

* word of the day loading status (3) ([89d6548](https://github.com/felix-berlin/berliner-schnauze/commit/89d65486f64219d8ec20985fc49c05943006f0aa))

## [1.14.2](https://github.com/felix-berlin/berliner-schnauze/compare/v1.14.1...v1.14.2) (2022-07-08)


### Bug Fixes

* woftd status ([36ae0d0](https://github.com/felix-berlin/berliner-schnauze/commit/36ae0d0eca8c20d9f1ff04f180c8e1a83d05b502))
* word of the day loading status (2) ([b13ed6b](https://github.com/felix-berlin/berliner-schnauze/commit/b13ed6b45d06e77016a6ea8797615ef68fd32727))

## [1.14.1](https://github.com/felix-berlin/berliner-schnauze/compare/v1.14.0...v1.14.1) (2022-07-08)


### Bug Fixes

* word of the day loading status ([25ae0cd](https://github.com/felix-berlin/berliner-schnauze/commit/25ae0cd4859e7a0faefa3c29f85bbcc47802a20c))

# [1.14.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.13.1...v1.14.0) (2022-07-08)


### Bug Fixes

* **elements:** dark mode color contrast tooltip color ([57d192c](https://github.com/felix-berlin/berliner-schnauze/commit/57d192c52fac259c6585814feb188144210a8faf))


### Features

* **elements:** add crown icon to the word of the day ([a532a1f](https://github.com/felix-berlin/berliner-schnauze/commit/a532a1f9ac2e4baabd93b6efb9f31617bf357d65))

## [1.13.1](https://github.com/felix-berlin/berliner-schnauze/compare/v1.13.0...v1.13.1) (2022-07-02)


### Bug Fixes

* date format ([5cc041f](https://github.com/felix-berlin/berliner-schnauze/commit/5cc041f3fbcb7141c5b52719cba7fb29492916ca))

# [1.13.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.12.0...v1.13.0) (2022-07-01)


### Bug Fixes

* date format for safari ([f6fc2ab](https://github.com/felix-berlin/berliner-schnauze/commit/f6fc2abb67fd0d252221986bcffa980e4059c8ab))
* **filter dropdown:** removed hide delay ([cb72ce8](https://github.com/felix-berlin/berliner-schnauze/commit/cb72ce87e825c8ce6817acf5e0ec2051ee595ba4))
* **single word:** learn more link spacing top ([21e6b17](https://github.com/felix-berlin/berliner-schnauze/commit/21e6b17a9435ca19f53cfa89d74f20aca4d22350))


### Features

* better word of the day tooltip position ([18c3393](https://github.com/felix-berlin/berliner-schnauze/commit/18c3393323d2808ba229d4dab341d3fcdca1ca18))

# [1.12.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.11.0...v1.12.0) (2022-07-01)


### Features

* **nav:** split menu nav in half ([799819e](https://github.com/felix-berlin/berliner-schnauze/commit/799819e01e4bc8dfc6a503b4e3a127a9ba2bad97))
* **seo:** create router middleware ([65ecbe4](https://github.com/felix-berlin/berliner-schnauze/commit/65ecbe4be04c5da0d8e0f76a8eab0279e7f8c2cd))

# [1.11.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.10.0...v1.11.0) (2022-06-29)


### Features

* add error page ([a4f626a](https://github.com/felix-berlin/berliner-schnauze/commit/a4f626a277e17c805005c3b97f0731e2e2c1c6d2))

# [1.10.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.9.2...v1.10.0) (2022-06-27)


### Bug Fixes

* lint errors ([f5cc12a](https://github.com/felix-berlin/berliner-schnauze/commit/f5cc12a60e606795d89560860065ce323b2f6e05))


### Features

* update sassy-scss;  replace all scss functions with sassy functions ([84849d8](https://github.com/felix-berlin/berliner-schnauze/commit/84849d822431130e9f73d1a8a1a53c4a3d566e68))

## [1.9.2](https://github.com/felix-berlin/berliner-schnauze/compare/v1.9.1...v1.9.2) (2022-06-26)


### Bug Fixes

* version number ([a999aaa](https://github.com/felix-berlin/berliner-schnauze/commit/a999aaa15674c02502305436b6e3d54edf750065))

## [1.9.1](https://github.com/felix-berlin/berliner-schnauze/compare/v1.9.0...v1.9.1) (2022-06-26)


### Bug Fixes

* package.json version ([6d8c6e6](https://github.com/felix-berlin/berliner-schnauze/commit/6d8c6e6f87eeafee117d2f2b606cb7c838ca3828))

# [1.9.0](https://github.com/felix-berlin/berliner-schnauze/compare/v1.8.0...v1.9.0) (2022-06-26)


### Features

* add husky, commit lint, semantic release ([230c386](https://github.com/felix-berlin/berliner-schnauze/commit/230c38667678a502d2e8aaa0806850ac5b1d8104))
