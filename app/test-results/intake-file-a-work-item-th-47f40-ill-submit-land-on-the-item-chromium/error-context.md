# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: intake.spec.ts >> file a work item through the form: fill, submit, land on the item
- Location: e2e\intake.spec.ts:4:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.fill: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByLabel('Title', { exact: true })

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - complementary "Primary" [ref=e4]:
    - link "monster.work — Chief" [ref=e5] [cursor=pointer]:
      - /url: /
    - navigation [ref=e9]:
      - link "Chief" [ref=e10] [cursor=pointer]:
        - /url: /
      - link "Inbox, 31 unread" [ref=e14] [cursor=pointer]:
        - /url: /inbox
        - generic [aria-hidden] [ref=e18]: "31"
        - text: Inbox
      - link "New item" [ref=e19] [cursor=pointer]:
        - /url: /inbox/new?tab=new
      - link "Work types" [ref=e22] [cursor=pointer]:
        - /url: /work-types
      - link "Runs" [ref=e27] [cursor=pointer]:
        - /url: /runs
      - link "Projects" [ref=e30] [cursor=pointer]:
        - /url: /projects
      - link "Sessions" [ref=e33] [cursor=pointer]:
        - /url: /sessions
      - link "Settings" [ref=e37] [cursor=pointer]:
        - /url: /settings
    - generic [ref=e41]:
      - button "Hide the sidebar" [expanded] [ref=e42] [cursor=pointer]
      - button "Switch to dark" [ref=e45] [cursor=pointer]
  - main [ref=e49]:
    - generic [ref=e50]:
      - generic [ref=e51]:
        - text: Workspace
        - heading "Backlog" [level=1] [ref=e52]
        - paragraph [ref=e53]: Everything filed and not yet done, the form for new work, and a scratchpad for ideas. The background processor classifies what you file and starts a run on its own.
      - button "New project" [ref=e54] [cursor=pointer]
    - tablist "Backlog tabs" [ref=e56]:
      - tab "Backlog" [selected] [ref=e57] [cursor=pointer]
      - tab "New" [ref=e58] [cursor=pointer]
      - tab "Ideate" [ref=e59] [cursor=pointer]
    - tabpanel "Backlog" [ref=e60]:
      - region "Open work" [ref=e61]:
        - table "Open work" [ref=e63]:
          - caption [ref=e64]: Open work
          - rowgroup [ref=e65]:
            - row [ref=e66]:
              - columnheader "Item" [ref=e67]
              - columnheader "Project" [ref=e68]
              - columnheader "Profile" [ref=e69]
              - columnheader "Status" [ref=e70]
              - columnheader "Filed" [ref=e71]
          - rowgroup [ref=e72]:
            - row [ref=e73]:
              - cell [ref=e74]:
                - 'link "Gauntlet: fix the counter off-by-one 1796755058291" [ref=e75] [cursor=pointer]':
                  - /url: /work/ffb33788-0458-44e4-b624-370a0f9d7457
              - cell "mw-gauntlet-K9rSfJ" [ref=e76]
              - cell "bugfix" [ref=e77]
              - cell "captured" [ref=e78]
              - cell "just now" [ref=e80]
            - row [ref=e81]:
              - cell [ref=e82]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796755058284" [ref=e83] [cursor=pointer]':
                  - /url: /work/3e0f63be-3887-4f56-8529-e28ae875fcda
              - cell "mw-gauntlet-K9rSfJ" [ref=e84]
              - cell "feature" [ref=e85]
              - cell "captured" [ref=e86]
              - cell "just now" [ref=e88]
            - row [ref=e89]:
              - cell [ref=e90]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753626948" [ref=e91] [cursor=pointer]':
                  - /url: /work/46958141-b469-40c7-8802-35a4acfad680
              - cell "mw-gauntlet-88IgLh" [ref=e92]
              - cell "bugfix" [ref=e93]
              - cell "captured" [ref=e94]
              - cell "24 min ago" [ref=e96]
            - row [ref=e97]:
              - cell [ref=e98]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753626939" [ref=e99] [cursor=pointer]':
                  - /url: /work/6bf68b34-6030-496b-82f0-a7d4090fa0c9
              - cell "mw-gauntlet-88IgLh" [ref=e100]
              - cell "feature" [ref=e101]
              - cell "captured" [ref=e102]
              - cell "24 min ago" [ref=e104]
            - row [ref=e105]:
              - cell [ref=e106]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753442453" [ref=e107] [cursor=pointer]':
                  - /url: /work/e78354c1-7eb8-43b7-bfa2-bf6097419d8c
              - cell "mw-gauntlet-QZ46eN" [ref=e108]
              - cell "bugfix" [ref=e109]
              - cell "captured" [ref=e110]
              - cell "27 min ago" [ref=e112]
            - row [ref=e113]:
              - cell [ref=e114]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753442443" [ref=e115] [cursor=pointer]':
                  - /url: /work/731bb02f-9299-4674-88b6-348bc45e6cfc
              - cell "mw-gauntlet-QZ46eN" [ref=e116]
              - cell "feature" [ref=e117]
              - cell "captured" [ref=e118]
              - cell "27 min ago" [ref=e120]
            - row [ref=e121]:
              - cell [ref=e122]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753373479" [ref=e123] [cursor=pointer]':
                  - /url: /work/97b652c6-4ba9-420e-a18b-d1a930eafcbd
              - cell "mw-gauntlet-XV3RJq" [ref=e124]
              - cell "bugfix" [ref=e125]
              - cell "captured" [ref=e126]
              - cell "28 min ago" [ref=e128]
            - row [ref=e129]:
              - cell [ref=e130]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753373469" [ref=e131] [cursor=pointer]':
                  - /url: /work/33bc398a-d8ec-4ce4-afb0-75d954ac552b
              - cell "mw-gauntlet-XV3RJq" [ref=e132]
              - cell "feature" [ref=e133]
              - cell "captured" [ref=e134]
              - cell "28 min ago" [ref=e136]
            - row [ref=e137]:
              - cell [ref=e138]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753249822" [ref=e139] [cursor=pointer]':
                  - /url: /work/01a75e99-2240-4421-9ff1-25b82614ce86
              - cell "mw-gauntlet-goMkAs" [ref=e140]
              - cell "bugfix" [ref=e141]
              - cell "captured" [ref=e142]
              - cell "30 min ago" [ref=e144]
            - row [ref=e145]:
              - cell [ref=e146]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753249814" [ref=e147] [cursor=pointer]':
                  - /url: /work/7e081919-a89d-4de5-aa44-3794de06b9e0
              - cell "mw-gauntlet-goMkAs" [ref=e148]
              - cell "feature" [ref=e149]
              - cell "captured" [ref=e150]
              - cell "30 min ago" [ref=e152]
            - row [ref=e153]:
              - cell [ref=e154]:
                - 'link "Gauntlet: fix the counter off-by-one 1796752734749" [ref=e155] [cursor=pointer]':
                  - /url: /work/0eec7c1e-101a-4b28-92de-44a4e94f9430
              - cell "mw-gauntlet-MPRcmz" [ref=e156]
              - cell "bugfix" [ref=e157]
              - cell "captured" [ref=e158]
              - cell "39 min ago" [ref=e160]
            - row [ref=e161]:
              - cell [ref=e162]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796752734742" [ref=e163] [cursor=pointer]':
                  - /url: /work/83295893-e07d-4364-ba14-f314932dea40
              - cell "mw-gauntlet-MPRcmz" [ref=e164]
              - cell "feature" [ref=e165]
              - cell "captured" [ref=e166]
              - cell "39 min ago" [ref=e168]
            - row [ref=e169]:
              - cell [ref=e170]:
                - 'link "Gauntlet: fix the counter off-by-one 1796752148447" [ref=e171] [cursor=pointer]':
                  - /url: /work/2136fbc6-dbf1-4016-8f56-c60563a18d57
              - cell "mw-gauntlet-lcTYLS" [ref=e172]
              - cell "bugfix" [ref=e173]
              - cell "captured" [ref=e174]
              - cell "49 min ago" [ref=e176]
            - row [ref=e177]:
              - cell [ref=e178]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796752148436" [ref=e179] [cursor=pointer]':
                  - /url: /work/e6e16d80-299b-4470-9e05-bac200a814c5
              - cell "mw-gauntlet-lcTYLS" [ref=e180]
              - cell "feature" [ref=e181]
              - cell "captured" [ref=e182]
              - cell "49 min ago" [ref=e184]
            - row [ref=e185]:
              - cell [ref=e186]:
                - 'link "Gauntlet: fix the counter off-by-one 1796745042059" [ref=e187] [cursor=pointer]':
                  - /url: /work/b3bfc526-b473-4567-ab63-b114a6458290
              - cell "mw-gauntlet-bz5Xct" [ref=e188]
              - cell "bugfix" [ref=e189]
              - cell "captured" [ref=e190]
              - cell "3 h ago" [ref=e192]
            - row [ref=e193]:
              - cell [ref=e194]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796745042051" [ref=e195] [cursor=pointer]':
                  - /url: /work/82561f0b-7850-44f0-a6b7-4e9e187d0527
              - cell "mw-gauntlet-bz5Xct" [ref=e196]
              - cell "feature" [ref=e197]
              - cell "captured" [ref=e198]
              - cell "3 h ago" [ref=e200]
            - row [ref=e201]:
              - cell [ref=e202]:
                - 'link "Gauntlet: fix the counter off-by-one 1796744980819" [ref=e203] [cursor=pointer]':
                  - /url: /work/db7ad283-6ed4-4412-825e-f4dd07be812c
              - cell "mw-gauntlet-vADrgT" [ref=e204]
              - cell "bugfix" [ref=e205]
              - cell "captured" [ref=e206]
              - cell "3 h ago" [ref=e208]
            - row [ref=e209]:
              - cell [ref=e210]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796744980811" [ref=e211] [cursor=pointer]':
                  - /url: /work/5b0d1e4f-09c6-4f9d-9587-81a10128c1ed
              - cell "mw-gauntlet-vADrgT" [ref=e212]
              - cell "feature" [ref=e213]
              - cell "captured" [ref=e214]
              - cell "3 h ago" [ref=e216]
            - row [ref=e217]:
              - cell [ref=e218]:
                - 'link "Gauntlet: fix the counter off-by-one 1796744933487" [ref=e219] [cursor=pointer]':
                  - /url: /work/146c01cb-66cb-4048-9620-76a47afb5aa2
              - cell "mw-gauntlet-6B2vAf" [ref=e220]
              - cell "bugfix" [ref=e221]
              - cell "captured" [ref=e222]
              - cell "3 h ago" [ref=e224]
            - row [ref=e225]:
              - cell [ref=e226]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796744933478" [ref=e227] [cursor=pointer]':
                  - /url: /work/d2529f77-c05f-40e8-a89f-ca8e76d0ef81
              - cell "mw-gauntlet-6B2vAf" [ref=e228]
              - cell "feature" [ref=e229]
              - cell "captured" [ref=e230]
              - cell "3 h ago" [ref=e232]
            - row [ref=e233]:
              - cell [ref=e234]:
                - 'link "Gauntlet: fix the counter off-by-one 1796744237630" [ref=e235] [cursor=pointer]':
                  - /url: /work/0ac57e89-9624-488d-b6d2-d260b1a93df9
              - cell "mw-gauntlet-AnYxVG" [ref=e236]
              - cell "bugfix" [ref=e237]
              - cell "captured" [ref=e238]
              - cell "3 h ago" [ref=e240]
            - row [ref=e241]:
              - cell [ref=e242]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796744237621" [ref=e243] [cursor=pointer]':
                  - /url: /work/0f7aaa56-eab4-4b11-b3ed-472046ab9707
              - cell "mw-gauntlet-AnYxVG" [ref=e244]
              - cell "feature" [ref=e245]
              - cell "captured" [ref=e246]
              - cell "3 h ago" [ref=e248]
            - row [ref=e249]:
              - cell [ref=e250]:
                - link "Visual demo item 1796478430654 — restyle the toolbar" [ref=e251] [cursor=pointer]:
                  - /url: /work/18351121-fec6-4a38-bc2f-b1e9e42d13a0
              - cell "mw-visual-E9bLgh" [ref=e252]
              - cell "default" [ref=e253]
              - cell "captured" [ref=e254]
              - cell "3 d ago" [ref=e256]
            - row [ref=e257]:
              - cell [ref=e258]:
                - link "Visual demo item 1796476762208 — restyle the toolbar" [ref=e259] [cursor=pointer]:
                  - /url: /work/8c6893d9-7be1-481e-81ee-3723b76c5eba
              - cell "mw-visual-Gsu8kX" [ref=e260]
              - cell "default" [ref=e261]
              - cell "captured" [ref=e262]
              - cell "3 d ago" [ref=e264]
            - row [ref=e265]:
              - cell [ref=e266]:
                - link "Visual demo item 1796476717684 — restyle the toolbar" [ref=e267] [cursor=pointer]:
                  - /url: /work/2ed2572c-1758-492d-9498-d2789e281769
              - cell "mw-visual-PGh1WQ" [ref=e268]
              - cell "default" [ref=e269]
              - cell "captured" [ref=e270]
              - cell "3 d ago" [ref=e272]
            - row [ref=e273]:
              - cell [ref=e274]:
                - link "Visual demo item 1796476696751 — restyle the toolbar" [ref=e275] [cursor=pointer]:
                  - /url: /work/af1a4de5-26bd-4732-8c62-16925217f15f
              - cell "mw-visual-tsQAEK" [ref=e276]
              - cell "default" [ref=e277]
              - cell "captured" [ref=e278]
              - cell "3 d ago" [ref=e280]
            - row [ref=e281]:
              - cell [ref=e282]:
                - link "Visual demo item 1796476659470 — restyle the toolbar" [ref=e283] [cursor=pointer]:
                  - /url: /work/11f55a0a-7fe1-4d79-b54e-a1eb83dc7f68
              - cell "mw-visual-QOJT8t" [ref=e284]
              - cell "default" [ref=e285]
              - cell "captured" [ref=e286]
              - cell "3 d ago" [ref=e288]
            - row [ref=e289]:
              - cell [ref=e290]:
                - link "Visual demo item 1796476264244 — restyle the toolbar" [ref=e291] [cursor=pointer]:
                  - /url: /work/60b62cbb-eb3f-414f-aa2a-564d04693856
              - cell "mw-visual-hMGOzF" [ref=e292]
              - cell "default" [ref=e293]
              - cell "captured" [ref=e294]
              - cell "3 d ago" [ref=e296]
            - row [ref=e297]:
              - cell [ref=e298]:
                - link "E2E Project 1796476224941 work" [ref=e299] [cursor=pointer]:
                  - /url: /work/2b400fa5-c753-4294-84c5-37b88c813763
              - cell "mw-e2e-project-WjEgtF" [ref=e300]
              - cell "default" [ref=e301]
              - cell "captured" [ref=e302]
              - cell "3 d ago" [ref=e304]
            - row [ref=e305]:
              - cell [ref=e306]:
                - link "Visual demo item 1796476107382 — restyle the toolbar" [ref=e307] [cursor=pointer]:
                  - /url: /work/ce432925-3311-4359-8250-7cc995411413
              - cell "mw-visual-9uq1F2" [ref=e308]
              - cell "default" [ref=e309]
              - cell "captured" [ref=e310]
              - cell "3 d ago" [ref=e312]
            - row [ref=e313]:
              - cell [ref=e314]:
                - link "Visual demo item 1796475227314 — restyle the toolbar" [ref=e315] [cursor=pointer]:
                  - /url: /work/953074ad-f3e5-4ea7-94f2-8da59b4e9a08
              - cell "mw-visual-dhSrVg" [ref=e316]
              - cell "default" [ref=e317]
              - cell "captured" [ref=e318]
              - cell "3 d ago" [ref=e320]
            - row [ref=e321]:
              - cell [ref=e322]:
                - link "Visual demo item 1796474519879 — restyle the toolbar" [ref=e323] [cursor=pointer]:
                  - /url: /work/b60ae67c-aa27-4208-9a14-1e988dd49cca
              - cell "mw-visual-CS1uUn" [ref=e324]
              - cell "default" [ref=e325]
              - cell "captured" [ref=e326]
              - cell "3 d ago" [ref=e328]
            - row [ref=e329]:
              - cell [ref=e330]:
                - link "Visual demo item 1796474480972 — restyle the toolbar" [ref=e331] [cursor=pointer]:
                  - /url: /work/e165590b-2953-4aa9-b855-252bad89ccf0
              - cell "mw-visual-r1i9Sn" [ref=e332]
              - cell "default" [ref=e333]
              - cell "captured" [ref=e334]
              - cell "3 d ago" [ref=e336]
            - row [ref=e337]:
              - cell [ref=e338]:
                - link "Visual demo item 1796474428104 — restyle the toolbar" [ref=e339] [cursor=pointer]:
                  - /url: /work/678c6ba0-3201-44cd-9e0d-5b139f2e7c23
              - cell "mw-visual-hgWsrc" [ref=e340]
              - cell "default" [ref=e341]
              - cell "captured" [ref=e342]
              - cell "3 d ago" [ref=e344]
            - row [ref=e345]:
              - cell [ref=e346]:
                - link "Visual demo item 1796474383537 — restyle the toolbar" [ref=e347] [cursor=pointer]:
                  - /url: /work/2304ba38-9f2e-4216-b51a-2fffb9850457
              - cell "mw-visual-HX4l5b" [ref=e348]
              - cell "default" [ref=e349]
              - cell "captured" [ref=e350]
              - cell "3 d ago" [ref=e352]
            - row [ref=e353]:
              - cell [ref=e354]:
                - link "Visual demo item 1796474235218 — restyle the toolbar" [ref=e355] [cursor=pointer]:
                  - /url: /work/6158b9a9-7c47-46cf-8c78-dc8bd1eb73a6
              - cell "mw-visual-8WrzVI" [ref=e356]
              - cell "default" [ref=e357]
              - cell "captured" [ref=e358]
              - cell "3 d ago" [ref=e360]
            - row [ref=e361]:
              - cell [ref=e362]:
                - link "Visual demo item 1796474178224 — restyle the toolbar" [ref=e363] [cursor=pointer]:
                  - /url: /work/4da33b74-d72b-4227-a083-96b4115c1740
              - cell "mw-visual-ZpxAzy" [ref=e364]
              - cell "default" [ref=e365]
              - cell "captured" [ref=e366]
              - cell "3 d ago" [ref=e368]
            - row [ref=e369]:
              - cell [ref=e370]:
                - link "Visual demo item 1796474143675 — restyle the toolbar" [ref=e371] [cursor=pointer]:
                  - /url: /work/b0e011da-63f4-440a-bf5d-e89a5f06523a
              - cell "mw-visual-DUsqcn" [ref=e372]
              - cell "default" [ref=e373]
              - cell "captured" [ref=e374]
              - cell "3 d ago" [ref=e376]
            - row [ref=e377]:
              - cell [ref=e378]:
                - link "Visual demo item 1796474070518 — restyle the toolbar" [ref=e379] [cursor=pointer]:
                  - /url: /work/02af3cfc-e4f9-4662-8494-1c652c455c84
              - cell "mw-visual-HbEopz" [ref=e380]
              - cell "default" [ref=e381]
              - cell "captured" [ref=e382]
              - cell "3 d ago" [ref=e384]
            - row [ref=e385]:
              - cell [ref=e386]:
                - link "Visual demo item 1796474044238 — restyle the toolbar" [ref=e387] [cursor=pointer]:
                  - /url: /work/baaac2fa-46ba-4cb0-86fc-23cb14dcecee
              - cell "mw-visual-cz0aVt" [ref=e388]
              - cell "default" [ref=e389]
              - cell "captured" [ref=e390]
              - cell "3 d ago" [ref=e392]
            - row [ref=e393]:
              - cell [ref=e394]:
                - link "Visual demo item — restyle the toolbar" [ref=e395] [cursor=pointer]:
                  - /url: /work/0040800e-fea1-4504-bc27-a0fbc9396abf
              - cell "mw-visual-o7H0Zm" [ref=e396]
              - cell "default" [ref=e397]
              - cell "captured" [ref=e398]
              - cell "3 d ago" [ref=e400]
            - row [ref=e401]:
              - cell [ref=e402]:
                - link "Visual demo item — restyle the toolbar" [ref=e403] [cursor=pointer]:
                  - /url: /work/26dd63cf-6324-4520-a1d6-95c3030524a3
              - cell "mw-visual-7qRdiR" [ref=e404]
              - cell "default" [ref=e405]
              - cell "captured" [ref=e406]
              - cell "3 d ago" [ref=e408]
            - row [ref=e409]:
              - cell [ref=e410]:
                - link "E2E Project 1796473120312 work" [ref=e411] [cursor=pointer]:
                  - /url: /work/186a4a77-6365-4c44-b6af-4facd97eaba6
              - cell "—" [ref=e412]
              - cell "default" [ref=e413]
              - cell "captured" [ref=e414]
              - cell "3 d ago" [ref=e416]
            - row [ref=e417]:
              - cell [ref=e418]:
                - link "E2E Project 1796473039917 work" [ref=e419] [cursor=pointer]:
                  - /url: /work/9bbe8234-c286-40de-9dcf-143721ae0be6
              - cell "—" [ref=e420]
              - cell "default" [ref=e421]
              - cell "captured" [ref=e422]
              - cell "3 d ago" [ref=e424]
            - row [ref=e425]:
              - cell [ref=e426]:
                - link "E2E lifecycle 1796398967657 real blocker" [ref=e427] [cursor=pointer]:
                  - /url: /work/2bb64209-36e5-4b5c-8c91-fd635acc0529
              - cell "—" [ref=e428]
              - cell "default" [ref=e429]
              - cell "captured" [ref=e430]
              - cell "4 d ago" [ref=e432]
            - row [ref=e433]:
              - cell [ref=e434]:
                - link "E2E lifecycle 1796398967657" [ref=e435] [cursor=pointer]:
                  - /url: /work/0cf659a8-c827-4fb0-90d1-ee2e402bd2b4
              - cell "—" [ref=e436]
              - cell "bugfix" [ref=e437]
              - cell "queued" [ref=e438]
              - cell "4 d ago" [ref=e440]
            - row [ref=e441]:
              - cell [ref=e442]:
                - link "E2E lifecycle 1796398920109" [ref=e443] [cursor=pointer]:
                  - /url: /work/7c97f90e-6fbc-4ce5-973f-9b6e05426605
              - cell "—" [ref=e444]
              - cell "bugfix" [ref=e445]
              - cell "queued" [ref=e446]
              - cell "4 d ago" [ref=e448]
            - row [ref=e449]:
              - cell [ref=e450]:
                - link "E2E lifecycle 1796398837180" [ref=e451] [cursor=pointer]:
                  - /url: /work/d1d20534-b2d1-43c5-a17d-68e221a6e5f9
              - cell "—" [ref=e452]
              - cell "bugfix" [ref=e453]
              - cell "queued" [ref=e454]
              - cell "4 d ago" [ref=e456]
            - row [ref=e457]:
              - cell [ref=e458]:
                - link "E2E lifecycle 1796398732373 real blocker" [ref=e459] [cursor=pointer]:
                  - /url: /work/66ac587b-69a7-4fa6-b063-927b297385ec
              - cell "—" [ref=e460]
              - cell "default" [ref=e461]
              - cell "captured" [ref=e462]
              - cell "4 d ago" [ref=e464]
            - row [ref=e465]:
              - cell [ref=e466]:
                - link "E2E lifecycle 1796398732373" [ref=e467] [cursor=pointer]:
                  - /url: /work/99b10065-d1fc-41aa-b67b-c50cee473008
              - cell "—" [ref=e468]
              - cell "bugfix" [ref=e469]
              - cell "queued" [ref=e470]
              - cell "4 d ago" [ref=e472]
            - row [ref=e473]:
              - cell [ref=e474]:
                - link "E2E lifecycle 1796398647335" [ref=e475] [cursor=pointer]:
                  - /url: /work/a3ec2bd8-0cf1-44d2-bbb5-60d5cb50f46c
              - cell "—" [ref=e476]
              - cell "bugfix" [ref=e477]
              - cell "queued" [ref=e478]
              - cell "4 d ago" [ref=e480]
```

# Test source

```ts
  1  | import { expect, type Locator, type Page } from '@playwright/test';
  2  | 
  3  | /**
  4  |  * Page object for monster.work's local UI. Role/label selectors only — the UI ships
  5  |  * no data-testids yet; when it does, swap them in here and nowhere else.
  6  |  */
  7  | export class MonsterApp {
  8  | 	readonly page: Page;
  9  | 
  10 | 	constructor(page: Page) {
  11 | 		this.page = page;
  12 | 	}
  13 | 
  14 | 	/** File a work item through the intake form; lands on the item page. Returns the publicId. */
  15 | 	async fileItem(title: string, spec: string): Promise<string> {
  16 | 		await this.page.goto('/inbox/new');
  17 | 		// the structured form (2026-12-08): the goal is the required field; the title is optional
> 18 | 		if (title.trim()) await this.page.getByLabel('Title', { exact: true }).fill(title);
     |                                                                          ^ Error: locator.fill: Test timeout of 30000ms exceeded.
  19 | 		await this.page.getByLabel('Goal', { exact: true }).fill(spec);
  20 | 		await this.page.getByRole('button', { name: 'File work item' }).click();
  21 | 		await this.page.waitForURL(/\/work\/[^/]+$/);
  22 | 		return publicIdFrom(this.page.url());
  23 | 	}
  24 | 
  25 | 	/** The board defaults to the Urgent tab; filed items live under Open (the tab is a URL param). */
  26 | 	async gotoInbox(): Promise<void> {
  27 | 		await this.page.goto('/inbox?tab=open');
  28 | 	}
  29 | 
  30 | 	/** Board rows are clickable divs with data-id — never links. */
  31 | 	row(title: string): Locator {
  32 | 		return this.page.locator('[data-id]').filter({ hasText: title });
  33 | 	}
  34 | 
  35 | 	/** Cleanup: close the item by hand so the test ledger stays empty (no Origin → passes the gate). */
  36 | 	async drop(publicId: string): Promise<void> {
  37 | 		const r = await this.page.request.post(`/api/items/${publicId}/drop`);
  38 | 		expect(r.ok(), `drop ${publicId} failed: ${r.status()}`).toBeTruthy();
  39 | 	}
  40 | }
  41 | 
  42 | export function publicIdFrom(url: string): string {
  43 | 	return new URL(url).pathname.split('/').pop() as string;
  44 | }
  45 | 
```