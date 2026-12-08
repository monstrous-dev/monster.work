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
      - link "Inbox, 45 unread" [ref=e14] [cursor=pointer]:
        - /url: /inbox
        - generic [aria-hidden] [ref=e18]: "45"
        - text: Inbox
      - link "New item" [ref=e19] [cursor=pointer]:
        - /url: /inbox/new?tab=new
      - link "Work types" [ref=e21] [cursor=pointer]:
        - /url: /work-types
      - link "Runs" [ref=e25] [cursor=pointer]:
        - /url: /runs
      - link "Projects" [ref=e28] [cursor=pointer]:
        - /url: /projects
      - link "Sessions" [ref=e31] [cursor=pointer]:
        - /url: /sessions
      - link "Settings" [ref=e34] [cursor=pointer]:
        - /url: /settings
    - button "Switch to dark" [ref=e39] [cursor=pointer]
  - main [ref=e47]:
    - generic [ref=e48]:
      - generic [ref=e49]:
        - text: Workspace
        - heading "Backlog" [level=1] [ref=e50]
        - paragraph [ref=e51]: Everything filed and not yet done, the form for new work, and a scratchpad for ideas. The background processor classifies what you file and starts a run on its own.
      - button "New project" [ref=e52] [cursor=pointer]
    - tablist "Backlog tabs" [ref=e53]:
      - tab "Backlog" [selected] [ref=e54] [cursor=pointer]
      - tab "New" [ref=e55] [cursor=pointer]
      - tab "Ideate" [ref=e56] [cursor=pointer]
    - tabpanel "Backlog" [ref=e57]:
      - region "Open work" [ref=e58]:
        - table "Open work" [ref=e60]:
          - caption [ref=e61]: Open work
          - rowgroup [ref=e62]:
            - row [ref=e63]:
              - columnheader "Item" [ref=e64]
              - columnheader "Project" [ref=e65]
              - columnheader "Profile" [ref=e66]
              - columnheader "Status" [ref=e67]
              - columnheader "Filed" [ref=e68]
          - rowgroup [ref=e69]:
            - row [ref=e70]:
              - cell [ref=e71]:
                - 'link "Gauntlet: fix the counter off-by-one 1796770462439" [ref=e72] [cursor=pointer]':
                  - /url: /work/cd54bc45-7279-4d8a-ac42-f6b2fcb15d17
              - cell "mw-gauntlet-2qkFZA" [ref=e73]
              - cell "bugfix" [ref=e74]
              - cell "captured" [ref=e75]
              - cell "just now" [ref=e77]
            - row [ref=e78]:
              - cell [ref=e79]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796770462430" [ref=e80] [cursor=pointer]':
                  - /url: /work/2cbe43c3-a00c-4cf1-b52f-451a6cbd9397
              - cell "mw-gauntlet-2qkFZA" [ref=e81]
              - cell "feature" [ref=e82]
              - cell "captured" [ref=e83]
              - cell "just now" [ref=e85]
            - row [ref=e86]:
              - cell [ref=e87]:
                - link "Visual demo item 1796769299090 — restyle the toolbar" [ref=e88] [cursor=pointer]:
                  - /url: /work/f64b6ac4-cd3e-444c-a9ac-ca864c8bb41e
              - cell "mw-visual-GxYAdU" [ref=e89]
              - cell "default" [ref=e90]
              - cell "captured" [ref=e91]
              - cell "20 min ago" [ref=e93]
            - row [ref=e94]:
              - cell [ref=e95]:
                - 'link "Gauntlet: fix the counter off-by-one 1796769206258" [ref=e96] [cursor=pointer]':
                  - /url: /work/c558ef0b-87ee-4074-bc10-5830e4add17c
              - cell "mw-gauntlet-kjsWd7" [ref=e97]
              - cell "bugfix" [ref=e98]
              - cell "captured" [ref=e99]
              - cell "21 min ago" [ref=e101]
            - row [ref=e102]:
              - cell [ref=e103]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796769206250" [ref=e104] [cursor=pointer]':
                  - /url: /work/7de25f49-f985-4a34-bccd-9f3cc12abecf
              - cell "mw-gauntlet-kjsWd7" [ref=e105]
              - cell "feature" [ref=e106]
              - cell "captured" [ref=e107]
              - cell "21 min ago" [ref=e109]
            - row [ref=e110]:
              - cell [ref=e111]:
                - link "Visual demo item 1796767333720 — restyle the toolbar" [ref=e112] [cursor=pointer]:
                  - /url: /work/fe95bc90-547d-4096-8398-975b3e3c3d79
              - cell "mw-visual-PWFF7g" [ref=e113]
              - cell "default" [ref=e114]
              - cell "captured" [ref=e115]
              - cell "52 min ago" [ref=e117]
            - row [ref=e118]:
              - cell [ref=e119]:
                - 'link "Gauntlet: fix the counter off-by-one 1796767242027" [ref=e120] [cursor=pointer]':
                  - /url: /work/532616e4-19b1-4e63-b876-a46bc3e18e4c
              - cell "mw-gauntlet-eBWskH" [ref=e121]
              - cell "bugfix" [ref=e122]
              - cell "captured" [ref=e123]
              - cell "54 min ago" [ref=e125]
            - row [ref=e126]:
              - cell [ref=e127]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796767242016" [ref=e128] [cursor=pointer]':
                  - /url: /work/e17b2440-b766-440b-bab7-7f67e3a7527d
              - cell "mw-gauntlet-eBWskH" [ref=e129]
              - cell "feature" [ref=e130]
              - cell "captured" [ref=e131]
              - cell "54 min ago" [ref=e133]
            - row [ref=e134]:
              - cell [ref=e135]:
                - link "Visual demo item 1796763289832 — restyle the toolbar" [ref=e136] [cursor=pointer]:
                  - /url: /work/3880e7a6-781f-4c09-9414-137a54a17df2
              - cell "mw-visual-h4Z0QS" [ref=e137]
              - cell "default" [ref=e138]
              - cell "captured" [ref=e139]
              - cell "2 h ago" [ref=e141]
            - row [ref=e142]:
              - cell [ref=e143]:
                - 'link "Gauntlet: fix the counter off-by-one 1796763201309" [ref=e144] [cursor=pointer]':
                  - /url: /work/b9d53676-32ef-49df-aa3e-652b8c799002
              - cell "mw-gauntlet-UWxE1B" [ref=e145]
              - cell "bugfix" [ref=e146]
              - cell "captured" [ref=e147]
              - cell "2 h ago" [ref=e149]
            - row [ref=e150]:
              - cell [ref=e151]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796763201298" [ref=e152] [cursor=pointer]':
                  - /url: /work/56ad98c2-170e-4007-9131-aa7d5061c385
              - cell "mw-gauntlet-UWxE1B" [ref=e153]
              - cell "feature" [ref=e154]
              - cell "captured" [ref=e155]
              - cell "2 h ago" [ref=e157]
            - row [ref=e158]:
              - cell [ref=e159]:
                - link "Visual demo item 1796760880072 — restyle the toolbar" [ref=e160] [cursor=pointer]:
                  - /url: /work/c0e57c8d-7fdd-405c-9358-c4f7ea61e9a5
              - cell "mw-visual-zYXpaQ" [ref=e161]
              - cell "default" [ref=e162]
              - cell "captured" [ref=e163]
              - cell "3 h ago" [ref=e165]
            - row [ref=e166]:
              - cell [ref=e167]:
                - 'link "Gauntlet: fix the counter off-by-one 1796760791445" [ref=e168] [cursor=pointer]':
                  - /url: /work/758374e0-dfba-48e7-b41d-1e27849e5cc6
              - cell "mw-gauntlet-k3CT0Y" [ref=e169]
              - cell "bugfix" [ref=e170]
              - cell "captured" [ref=e171]
              - cell "3 h ago" [ref=e173]
            - row [ref=e174]:
              - cell [ref=e175]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796760791436" [ref=e176] [cursor=pointer]':
                  - /url: /work/7435d60e-1491-4ce1-b41d-89a4f26c349d
              - cell "mw-gauntlet-k3CT0Y" [ref=e177]
              - cell "feature" [ref=e178]
              - cell "captured" [ref=e179]
              - cell "3 h ago" [ref=e181]
            - row [ref=e182]:
              - cell [ref=e183]:
                - link "Visual demo item 1796757753323 — restyle the toolbar" [ref=e184] [cursor=pointer]:
                  - /url: /work/1c9af61b-b7ed-4cef-bf41-a366b746b16c
              - cell "mw-visual-YD36fr" [ref=e185]
              - cell "default" [ref=e186]
              - cell "captured" [ref=e187]
              - cell "4 h ago" [ref=e189]
            - row [ref=e190]:
              - cell [ref=e191]:
                - 'link "Gauntlet: fix the counter off-by-one 1796757665222" [ref=e192] [cursor=pointer]':
                  - /url: /work/e0fc12e9-6e1f-43fb-bf45-962dc49826a5
              - cell "mw-gauntlet-XJ5c74" [ref=e193]
              - cell "bugfix" [ref=e194]
              - cell "captured" [ref=e195]
              - cell "4 h ago" [ref=e197]
            - row [ref=e198]:
              - cell [ref=e199]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796757665212" [ref=e200] [cursor=pointer]':
                  - /url: /work/2e11df16-b8aa-4260-8cf5-4b004456733f
              - cell "mw-gauntlet-XJ5c74" [ref=e201]
              - cell "feature" [ref=e202]
              - cell "captured" [ref=e203]
              - cell "4 h ago" [ref=e205]
            - row [ref=e206]:
              - cell [ref=e207]:
                - link "Visual demo item 1796756004167 — restyle the toolbar" [ref=e208] [cursor=pointer]:
                  - /url: /work/cc4d2407-9439-40d6-8bad-c3f2506c3e79
              - cell "mw-visual-A7r6qB" [ref=e209]
              - cell "default" [ref=e210]
              - cell "captured" [ref=e211]
              - cell "4 h ago" [ref=e213]
            - row [ref=e214]:
              - cell [ref=e215]:
                - 'link "Gauntlet: fix the counter off-by-one 1796755913721" [ref=e216] [cursor=pointer]':
                  - /url: /work/c151ca76-5933-4885-88c0-4da7fbe7b1b1
              - cell "mw-gauntlet-Y9DR2Y" [ref=e217]
              - cell "bugfix" [ref=e218]
              - cell "captured" [ref=e219]
              - cell "4 h ago" [ref=e221]
            - row [ref=e222]:
              - cell [ref=e223]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796755913711" [ref=e224] [cursor=pointer]':
                  - /url: /work/997af3bb-7c15-428f-b89f-a138777247b7
              - cell "mw-gauntlet-Y9DR2Y" [ref=e225]
              - cell "feature" [ref=e226]
              - cell "captured" [ref=e227]
              - cell "4 h ago" [ref=e229]
            - row [ref=e230]:
              - cell [ref=e231]:
                - link "Visual demo item 1796755150633 — restyle the toolbar" [ref=e232] [cursor=pointer]:
                  - /url: /work/a993e9c8-fdd0-4351-b0cf-9287fb15ccfc
              - cell "mw-visual-TI2ie2" [ref=e233]
              - cell "default" [ref=e234]
              - cell "captured" [ref=e235]
              - cell "4 h ago" [ref=e237]
            - row [ref=e238]:
              - cell [ref=e239]:
                - 'link "Gauntlet: fix the counter off-by-one 1796755058291" [ref=e240] [cursor=pointer]':
                  - /url: /work/ffb33788-0458-44e4-b624-370a0f9d7457
              - cell "mw-gauntlet-K9rSfJ" [ref=e241]
              - cell "bugfix" [ref=e242]
              - cell "captured" [ref=e243]
              - cell "4 h ago" [ref=e245]
            - row [ref=e246]:
              - cell [ref=e247]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796755058284" [ref=e248] [cursor=pointer]':
                  - /url: /work/3e0f63be-3887-4f56-8529-e28ae875fcda
              - cell "mw-gauntlet-K9rSfJ" [ref=e249]
              - cell "feature" [ref=e250]
              - cell "captured" [ref=e251]
              - cell "4 h ago" [ref=e253]
            - row [ref=e254]:
              - cell [ref=e255]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753626948" [ref=e256] [cursor=pointer]':
                  - /url: /work/46958141-b469-40c7-8802-35a4acfad680
              - cell "mw-gauntlet-88IgLh" [ref=e257]
              - cell "bugfix" [ref=e258]
              - cell "captured" [ref=e259]
              - cell "5 h ago" [ref=e261]
            - row [ref=e262]:
              - cell [ref=e263]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753626939" [ref=e264] [cursor=pointer]':
                  - /url: /work/6bf68b34-6030-496b-82f0-a7d4090fa0c9
              - cell "mw-gauntlet-88IgLh" [ref=e265]
              - cell "feature" [ref=e266]
              - cell "captured" [ref=e267]
              - cell "5 h ago" [ref=e269]
            - row [ref=e270]:
              - cell [ref=e271]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753442453" [ref=e272] [cursor=pointer]':
                  - /url: /work/e78354c1-7eb8-43b7-bfa2-bf6097419d8c
              - cell "mw-gauntlet-QZ46eN" [ref=e273]
              - cell "bugfix" [ref=e274]
              - cell "captured" [ref=e275]
              - cell "5 h ago" [ref=e277]
            - row [ref=e278]:
              - cell [ref=e279]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753442443" [ref=e280] [cursor=pointer]':
                  - /url: /work/731bb02f-9299-4674-88b6-348bc45e6cfc
              - cell "mw-gauntlet-QZ46eN" [ref=e281]
              - cell "feature" [ref=e282]
              - cell "captured" [ref=e283]
              - cell "5 h ago" [ref=e285]
            - row [ref=e286]:
              - cell [ref=e287]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753373479" [ref=e288] [cursor=pointer]':
                  - /url: /work/97b652c6-4ba9-420e-a18b-d1a930eafcbd
              - cell "mw-gauntlet-XV3RJq" [ref=e289]
              - cell "bugfix" [ref=e290]
              - cell "captured" [ref=e291]
              - cell "5 h ago" [ref=e293]
            - row [ref=e294]:
              - cell [ref=e295]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753373469" [ref=e296] [cursor=pointer]':
                  - /url: /work/33bc398a-d8ec-4ce4-afb0-75d954ac552b
              - cell "mw-gauntlet-XV3RJq" [ref=e297]
              - cell "feature" [ref=e298]
              - cell "captured" [ref=e299]
              - cell "5 h ago" [ref=e301]
            - row [ref=e302]:
              - cell [ref=e303]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753249822" [ref=e304] [cursor=pointer]':
                  - /url: /work/01a75e99-2240-4421-9ff1-25b82614ce86
              - cell "mw-gauntlet-goMkAs" [ref=e305]
              - cell "bugfix" [ref=e306]
              - cell "captured" [ref=e307]
              - cell "5 h ago" [ref=e309]
            - row [ref=e310]:
              - cell [ref=e311]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753249814" [ref=e312] [cursor=pointer]':
                  - /url: /work/7e081919-a89d-4de5-aa44-3794de06b9e0
              - cell "mw-gauntlet-goMkAs" [ref=e313]
              - cell "feature" [ref=e314]
              - cell "captured" [ref=e315]
              - cell "5 h ago" [ref=e317]
            - row [ref=e318]:
              - cell [ref=e319]:
                - 'link "Gauntlet: fix the counter off-by-one 1796752734749" [ref=e320] [cursor=pointer]':
                  - /url: /work/0eec7c1e-101a-4b28-92de-44a4e94f9430
              - cell "mw-gauntlet-MPRcmz" [ref=e321]
              - cell "bugfix" [ref=e322]
              - cell "captured" [ref=e323]
              - cell "5 h ago" [ref=e325]
            - row [ref=e326]:
              - cell [ref=e327]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796752734742" [ref=e328] [cursor=pointer]':
                  - /url: /work/83295893-e07d-4364-ba14-f314932dea40
              - cell "mw-gauntlet-MPRcmz" [ref=e329]
              - cell "feature" [ref=e330]
              - cell "captured" [ref=e331]
              - cell "5 h ago" [ref=e333]
            - row [ref=e334]:
              - cell [ref=e335]:
                - 'link "Gauntlet: fix the counter off-by-one 1796752148447" [ref=e336] [cursor=pointer]':
                  - /url: /work/2136fbc6-dbf1-4016-8f56-c60563a18d57
              - cell "mw-gauntlet-lcTYLS" [ref=e337]
              - cell "bugfix" [ref=e338]
              - cell "captured" [ref=e339]
              - cell "5 h ago" [ref=e341]
            - row [ref=e342]:
              - cell [ref=e343]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796752148436" [ref=e344] [cursor=pointer]':
                  - /url: /work/e6e16d80-299b-4470-9e05-bac200a814c5
              - cell "mw-gauntlet-lcTYLS" [ref=e345]
              - cell "feature" [ref=e346]
              - cell "captured" [ref=e347]
              - cell "5 h ago" [ref=e349]
            - row [ref=e350]:
              - cell [ref=e351]:
                - 'link "Gauntlet: fix the counter off-by-one 1796745042059" [ref=e352] [cursor=pointer]':
                  - /url: /work/b3bfc526-b473-4567-ab63-b114a6458290
              - cell "mw-gauntlet-bz5Xct" [ref=e353]
              - cell "bugfix" [ref=e354]
              - cell "captured" [ref=e355]
              - cell "7 h ago" [ref=e357]
            - row [ref=e358]:
              - cell [ref=e359]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796745042051" [ref=e360] [cursor=pointer]':
                  - /url: /work/82561f0b-7850-44f0-a6b7-4e9e187d0527
              - cell "mw-gauntlet-bz5Xct" [ref=e361]
              - cell "feature" [ref=e362]
              - cell "captured" [ref=e363]
              - cell "7 h ago" [ref=e365]
            - row [ref=e366]:
              - cell [ref=e367]:
                - 'link "Gauntlet: fix the counter off-by-one 1796744980819" [ref=e368] [cursor=pointer]':
                  - /url: /work/db7ad283-6ed4-4412-825e-f4dd07be812c
              - cell "mw-gauntlet-vADrgT" [ref=e369]
              - cell "bugfix" [ref=e370]
              - cell "captured" [ref=e371]
              - cell "7 h ago" [ref=e373]
            - row [ref=e374]:
              - cell [ref=e375]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796744980811" [ref=e376] [cursor=pointer]':
                  - /url: /work/5b0d1e4f-09c6-4f9d-9587-81a10128c1ed
              - cell "mw-gauntlet-vADrgT" [ref=e377]
              - cell "feature" [ref=e378]
              - cell "captured" [ref=e379]
              - cell "7 h ago" [ref=e381]
            - row [ref=e382]:
              - cell [ref=e383]:
                - 'link "Gauntlet: fix the counter off-by-one 1796744933487" [ref=e384] [cursor=pointer]':
                  - /url: /work/146c01cb-66cb-4048-9620-76a47afb5aa2
              - cell "mw-gauntlet-6B2vAf" [ref=e385]
              - cell "bugfix" [ref=e386]
              - cell "captured" [ref=e387]
              - cell "7 h ago" [ref=e389]
            - row [ref=e390]:
              - cell [ref=e391]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796744933478" [ref=e392] [cursor=pointer]':
                  - /url: /work/d2529f77-c05f-40e8-a89f-ca8e76d0ef81
              - cell "mw-gauntlet-6B2vAf" [ref=e393]
              - cell "feature" [ref=e394]
              - cell "captured" [ref=e395]
              - cell "7 h ago" [ref=e397]
            - row [ref=e398]:
              - cell [ref=e399]:
                - 'link "Gauntlet: fix the counter off-by-one 1796744237630" [ref=e400] [cursor=pointer]':
                  - /url: /work/0ac57e89-9624-488d-b6d2-d260b1a93df9
              - cell "mw-gauntlet-AnYxVG" [ref=e401]
              - cell "bugfix" [ref=e402]
              - cell "captured" [ref=e403]
              - cell "7 h ago" [ref=e405]
            - row [ref=e406]:
              - cell [ref=e407]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796744237621" [ref=e408] [cursor=pointer]':
                  - /url: /work/0f7aaa56-eab4-4b11-b3ed-472046ab9707
              - cell "mw-gauntlet-AnYxVG" [ref=e409]
              - cell "feature" [ref=e410]
              - cell "captured" [ref=e411]
              - cell "7 h ago" [ref=e413]
            - row [ref=e414]:
              - cell [ref=e415]:
                - link "Visual demo item 1796478430654 — restyle the toolbar" [ref=e416] [cursor=pointer]:
                  - /url: /work/18351121-fec6-4a38-bc2f-b1e9e42d13a0
              - cell "mw-visual-E9bLgh" [ref=e417]
              - cell "default" [ref=e418]
              - cell "captured" [ref=e419]
              - cell "3 d ago" [ref=e421]
            - row [ref=e422]:
              - cell [ref=e423]:
                - link "Visual demo item 1796476762208 — restyle the toolbar" [ref=e424] [cursor=pointer]:
                  - /url: /work/8c6893d9-7be1-481e-81ee-3723b76c5eba
              - cell "mw-visual-Gsu8kX" [ref=e425]
              - cell "default" [ref=e426]
              - cell "captured" [ref=e427]
              - cell "3 d ago" [ref=e429]
            - row [ref=e430]:
              - cell [ref=e431]:
                - link "Visual demo item 1796476717684 — restyle the toolbar" [ref=e432] [cursor=pointer]:
                  - /url: /work/2ed2572c-1758-492d-9498-d2789e281769
              - cell "mw-visual-PGh1WQ" [ref=e433]
              - cell "default" [ref=e434]
              - cell "captured" [ref=e435]
              - cell "3 d ago" [ref=e437]
            - row [ref=e438]:
              - cell [ref=e439]:
                - link "Visual demo item 1796476696751 — restyle the toolbar" [ref=e440] [cursor=pointer]:
                  - /url: /work/af1a4de5-26bd-4732-8c62-16925217f15f
              - cell "mw-visual-tsQAEK" [ref=e441]
              - cell "default" [ref=e442]
              - cell "captured" [ref=e443]
              - cell "3 d ago" [ref=e445]
            - row [ref=e446]:
              - cell [ref=e447]:
                - link "Visual demo item 1796476659470 — restyle the toolbar" [ref=e448] [cursor=pointer]:
                  - /url: /work/11f55a0a-7fe1-4d79-b54e-a1eb83dc7f68
              - cell "mw-visual-QOJT8t" [ref=e449]
              - cell "default" [ref=e450]
              - cell "captured" [ref=e451]
              - cell "3 d ago" [ref=e453]
            - row [ref=e454]:
              - cell [ref=e455]:
                - link "Visual demo item 1796476264244 — restyle the toolbar" [ref=e456] [cursor=pointer]:
                  - /url: /work/60b62cbb-eb3f-414f-aa2a-564d04693856
              - cell "mw-visual-hMGOzF" [ref=e457]
              - cell "default" [ref=e458]
              - cell "captured" [ref=e459]
              - cell "3 d ago" [ref=e461]
            - row [ref=e462]:
              - cell [ref=e463]:
                - link "E2E Project 1796476224941 work" [ref=e464] [cursor=pointer]:
                  - /url: /work/2b400fa5-c753-4294-84c5-37b88c813763
              - cell "mw-e2e-project-WjEgtF" [ref=e465]
              - cell "default" [ref=e466]
              - cell "captured" [ref=e467]
              - cell "3 d ago" [ref=e469]
            - row [ref=e470]:
              - cell [ref=e471]:
                - link "Visual demo item 1796476107382 — restyle the toolbar" [ref=e472] [cursor=pointer]:
                  - /url: /work/ce432925-3311-4359-8250-7cc995411413
              - cell "mw-visual-9uq1F2" [ref=e473]
              - cell "default" [ref=e474]
              - cell "captured" [ref=e475]
              - cell "3 d ago" [ref=e477]
            - row [ref=e478]:
              - cell [ref=e479]:
                - link "Visual demo item 1796475227314 — restyle the toolbar" [ref=e480] [cursor=pointer]:
                  - /url: /work/953074ad-f3e5-4ea7-94f2-8da59b4e9a08
              - cell "mw-visual-dhSrVg" [ref=e481]
              - cell "default" [ref=e482]
              - cell "captured" [ref=e483]
              - cell "3 d ago" [ref=e485]
            - row [ref=e486]:
              - cell [ref=e487]:
                - link "Visual demo item 1796474519879 — restyle the toolbar" [ref=e488] [cursor=pointer]:
                  - /url: /work/b60ae67c-aa27-4208-9a14-1e988dd49cca
              - cell "mw-visual-CS1uUn" [ref=e489]
              - cell "default" [ref=e490]
              - cell "captured" [ref=e491]
              - cell "3 d ago" [ref=e493]
            - row [ref=e494]:
              - cell [ref=e495]:
                - link "Visual demo item 1796474480972 — restyle the toolbar" [ref=e496] [cursor=pointer]:
                  - /url: /work/e165590b-2953-4aa9-b855-252bad89ccf0
              - cell "mw-visual-r1i9Sn" [ref=e497]
              - cell "default" [ref=e498]
              - cell "captured" [ref=e499]
              - cell "3 d ago" [ref=e501]
            - row [ref=e502]:
              - cell [ref=e503]:
                - link "Visual demo item 1796474428104 — restyle the toolbar" [ref=e504] [cursor=pointer]:
                  - /url: /work/678c6ba0-3201-44cd-9e0d-5b139f2e7c23
              - cell "mw-visual-hgWsrc" [ref=e505]
              - cell "default" [ref=e506]
              - cell "captured" [ref=e507]
              - cell "3 d ago" [ref=e509]
            - row [ref=e510]:
              - cell [ref=e511]:
                - link "Visual demo item 1796474383537 — restyle the toolbar" [ref=e512] [cursor=pointer]:
                  - /url: /work/2304ba38-9f2e-4216-b51a-2fffb9850457
              - cell "mw-visual-HX4l5b" [ref=e513]
              - cell "default" [ref=e514]
              - cell "captured" [ref=e515]
              - cell "3 d ago" [ref=e517]
            - row [ref=e518]:
              - cell [ref=e519]:
                - link "Visual demo item 1796474235218 — restyle the toolbar" [ref=e520] [cursor=pointer]:
                  - /url: /work/6158b9a9-7c47-46cf-8c78-dc8bd1eb73a6
              - cell "mw-visual-8WrzVI" [ref=e521]
              - cell "default" [ref=e522]
              - cell "captured" [ref=e523]
              - cell "3 d ago" [ref=e525]
            - row [ref=e526]:
              - cell [ref=e527]:
                - link "Visual demo item 1796474178224 — restyle the toolbar" [ref=e528] [cursor=pointer]:
                  - /url: /work/4da33b74-d72b-4227-a083-96b4115c1740
              - cell "mw-visual-ZpxAzy" [ref=e529]
              - cell "default" [ref=e530]
              - cell "captured" [ref=e531]
              - cell "3 d ago" [ref=e533]
            - row [ref=e534]:
              - cell [ref=e535]:
                - link "Visual demo item 1796474143675 — restyle the toolbar" [ref=e536] [cursor=pointer]:
                  - /url: /work/b0e011da-63f4-440a-bf5d-e89a5f06523a
              - cell "mw-visual-DUsqcn" [ref=e537]
              - cell "default" [ref=e538]
              - cell "captured" [ref=e539]
              - cell "3 d ago" [ref=e541]
            - row [ref=e542]:
              - cell [ref=e543]:
                - link "Visual demo item 1796474070518 — restyle the toolbar" [ref=e544] [cursor=pointer]:
                  - /url: /work/02af3cfc-e4f9-4662-8494-1c652c455c84
              - cell "mw-visual-HbEopz" [ref=e545]
              - cell "default" [ref=e546]
              - cell "captured" [ref=e547]
              - cell "3 d ago" [ref=e549]
            - row [ref=e550]:
              - cell [ref=e551]:
                - link "Visual demo item 1796474044238 — restyle the toolbar" [ref=e552] [cursor=pointer]:
                  - /url: /work/baaac2fa-46ba-4cb0-86fc-23cb14dcecee
              - cell "mw-visual-cz0aVt" [ref=e553]
              - cell "default" [ref=e554]
              - cell "captured" [ref=e555]
              - cell "3 d ago" [ref=e557]
            - row [ref=e558]:
              - cell [ref=e559]:
                - link "Visual demo item — restyle the toolbar" [ref=e560] [cursor=pointer]:
                  - /url: /work/0040800e-fea1-4504-bc27-a0fbc9396abf
              - cell "mw-visual-o7H0Zm" [ref=e561]
              - cell "default" [ref=e562]
              - cell "captured" [ref=e563]
              - cell "3 d ago" [ref=e565]
            - row [ref=e566]:
              - cell [ref=e567]:
                - link "Visual demo item — restyle the toolbar" [ref=e568] [cursor=pointer]:
                  - /url: /work/26dd63cf-6324-4520-a1d6-95c3030524a3
              - cell "mw-visual-7qRdiR" [ref=e569]
              - cell "default" [ref=e570]
              - cell "captured" [ref=e571]
              - cell "3 d ago" [ref=e573]
            - row [ref=e574]:
              - cell [ref=e575]:
                - link "E2E Project 1796473120312 work" [ref=e576] [cursor=pointer]:
                  - /url: /work/186a4a77-6365-4c44-b6af-4facd97eaba6
              - cell "—" [ref=e577]
              - cell "default" [ref=e578]
              - cell "captured" [ref=e579]
              - cell "3 d ago" [ref=e581]
            - row [ref=e582]:
              - cell [ref=e583]:
                - link "E2E Project 1796473039917 work" [ref=e584] [cursor=pointer]:
                  - /url: /work/9bbe8234-c286-40de-9dcf-143721ae0be6
              - cell "—" [ref=e585]
              - cell "default" [ref=e586]
              - cell "captured" [ref=e587]
              - cell "3 d ago" [ref=e589]
            - row [ref=e590]:
              - cell [ref=e591]:
                - link "E2E lifecycle 1796398967657 real blocker" [ref=e592] [cursor=pointer]:
                  - /url: /work/2bb64209-36e5-4b5c-8c91-fd635acc0529
              - cell "—" [ref=e593]
              - cell "default" [ref=e594]
              - cell "captured" [ref=e595]
              - cell "4 d ago" [ref=e597]
            - row [ref=e598]:
              - cell [ref=e599]:
                - link "E2E lifecycle 1796398967657" [ref=e600] [cursor=pointer]:
                  - /url: /work/0cf659a8-c827-4fb0-90d1-ee2e402bd2b4
              - cell "—" [ref=e601]
              - cell "bugfix" [ref=e602]
              - cell "queued" [ref=e603]
              - cell "4 d ago" [ref=e605]
            - row [ref=e606]:
              - cell [ref=e607]:
                - link "E2E lifecycle 1796398920109" [ref=e608] [cursor=pointer]:
                  - /url: /work/7c97f90e-6fbc-4ce5-973f-9b6e05426605
              - cell "—" [ref=e609]
              - cell "bugfix" [ref=e610]
              - cell "queued" [ref=e611]
              - cell "4 d ago" [ref=e613]
            - row [ref=e614]:
              - cell [ref=e615]:
                - link "E2E lifecycle 1796398837180" [ref=e616] [cursor=pointer]:
                  - /url: /work/d1d20534-b2d1-43c5-a17d-68e221a6e5f9
              - cell "—" [ref=e617]
              - cell "bugfix" [ref=e618]
              - cell "queued" [ref=e619]
              - cell "4 d ago" [ref=e621]
            - row [ref=e622]:
              - cell [ref=e623]:
                - link "E2E lifecycle 1796398732373 real blocker" [ref=e624] [cursor=pointer]:
                  - /url: /work/66ac587b-69a7-4fa6-b063-927b297385ec
              - cell "—" [ref=e625]
              - cell "default" [ref=e626]
              - cell "captured" [ref=e627]
              - cell "4 d ago" [ref=e629]
            - row [ref=e630]:
              - cell [ref=e631]:
                - link "E2E lifecycle 1796398732373" [ref=e632] [cursor=pointer]:
                  - /url: /work/99b10065-d1fc-41aa-b67b-c50cee473008
              - cell "—" [ref=e633]
              - cell "bugfix" [ref=e634]
              - cell "queued" [ref=e635]
              - cell "4 d ago" [ref=e637]
            - row [ref=e638]:
              - cell [ref=e639]:
                - link "E2E lifecycle 1796398647335" [ref=e640] [cursor=pointer]:
                  - /url: /work/a3ec2bd8-0cf1-44d2-bbb5-60d5cb50f46c
              - cell "—" [ref=e641]
              - cell "bugfix" [ref=e642]
              - cell "queued" [ref=e643]
              - cell "4 d ago" [ref=e645]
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