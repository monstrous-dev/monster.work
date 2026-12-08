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
      - link "Inbox, 47 unread" [ref=e15] [cursor=pointer]:
        - /url: /inbox
        - generic [aria-hidden] [ref=e19]: "47"
        - text: Inbox
      - link "New item" [ref=e20] [cursor=pointer]:
        - /url: /inbox/new?tab=new
      - link "Work types" [ref=e22] [cursor=pointer]:
        - /url: /work-types
      - link "Runs" [ref=e26] [cursor=pointer]:
        - /url: /runs
      - link "Projects" [ref=e29] [cursor=pointer]:
        - /url: /projects
      - link "Sessions" [ref=e32] [cursor=pointer]:
        - /url: /sessions
      - link "Settings" [ref=e35] [cursor=pointer]:
        - /url: /settings
    - button "Switch to dark" [ref=e40] [cursor=pointer]
  - main [ref=e48]:
    - generic [ref=e49]:
      - generic [ref=e50]:
        - text: Workspace
        - heading "Backlog" [level=1] [ref=e51]
        - paragraph [ref=e52]: Everything filed and not yet done, the form for new work, and a scratchpad for ideas. The background processor classifies what you file and starts a run on its own.
      - button "New project" [ref=e53] [cursor=pointer]
    - tablist "Backlog tabs" [ref=e54]:
      - tab "Backlog" [selected] [ref=e55] [cursor=pointer]
      - tab "New" [ref=e56] [cursor=pointer]
      - tab "Ideate" [ref=e57] [cursor=pointer]
    - tabpanel "Backlog" [ref=e58]:
      - region "Open work" [ref=e59]:
        - table "Open work" [ref=e61]:
          - caption [ref=e62]: Open work
          - rowgroup [ref=e63]:
            - row [ref=e64]:
              - columnheader "Item" [ref=e65]
              - columnheader "Project" [ref=e66]
              - columnheader "Profile" [ref=e67]
              - columnheader "Status" [ref=e68]
              - columnheader "Filed" [ref=e69]
          - rowgroup [ref=e70]:
            - row [ref=e71]:
              - cell [ref=e72]:
                - 'link "Gauntlet: fix the counter off-by-one 1796771904868" [ref=e73] [cursor=pointer]':
                  - /url: /work/b11ab3d9-10b2-4fea-9987-e342eb2a148e
              - cell "mw-gauntlet-yM37OF" [ref=e74]
              - cell "bugfix" [ref=e75]
              - cell "captured" [ref=e76]
              - cell "just now" [ref=e78]
            - row [ref=e79]:
              - cell [ref=e80]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796771904859" [ref=e81] [cursor=pointer]':
                  - /url: /work/528598b7-9570-4d29-a13f-5925539ba747
              - cell "mw-gauntlet-yM37OF" [ref=e82]
              - cell "feature" [ref=e83]
              - cell "captured" [ref=e84]
              - cell "just now" [ref=e86]
            - row [ref=e87]:
              - cell [ref=e88]:
                - link "Visual demo item 1796770554302 — restyle the toolbar" [ref=e89] [cursor=pointer]:
                  - /url: /work/eae7c1e6-23b3-43c0-b16e-27288c97b610
              - cell "mw-visual-foUTWj" [ref=e90]
              - cell "default" [ref=e91]
              - cell "captured" [ref=e92]
              - cell "23 min ago" [ref=e94]
            - row [ref=e95]:
              - cell [ref=e96]:
                - 'link "Gauntlet: fix the counter off-by-one 1796770462439" [ref=e97] [cursor=pointer]':
                  - /url: /work/cd54bc45-7279-4d8a-ac42-f6b2fcb15d17
              - cell "mw-gauntlet-2qkFZA" [ref=e98]
              - cell "bugfix" [ref=e99]
              - cell "captured" [ref=e100]
              - cell "24 min ago" [ref=e102]
            - row [ref=e103]:
              - cell [ref=e104]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796770462430" [ref=e105] [cursor=pointer]':
                  - /url: /work/2cbe43c3-a00c-4cf1-b52f-451a6cbd9397
              - cell "mw-gauntlet-2qkFZA" [ref=e106]
              - cell "feature" [ref=e107]
              - cell "captured" [ref=e108]
              - cell "24 min ago" [ref=e110]
            - row [ref=e111]:
              - cell [ref=e112]:
                - link "Visual demo item 1796769299090 — restyle the toolbar" [ref=e113] [cursor=pointer]:
                  - /url: /work/f64b6ac4-cd3e-444c-a9ac-ca864c8bb41e
              - cell "mw-visual-GxYAdU" [ref=e114]
              - cell "default" [ref=e115]
              - cell "captured" [ref=e116]
              - cell "44 min ago" [ref=e118]
            - row [ref=e119]:
              - cell [ref=e120]:
                - 'link "Gauntlet: fix the counter off-by-one 1796769206258" [ref=e121] [cursor=pointer]':
                  - /url: /work/c558ef0b-87ee-4074-bc10-5830e4add17c
              - cell "mw-gauntlet-kjsWd7" [ref=e122]
              - cell "bugfix" [ref=e123]
              - cell "captured" [ref=e124]
              - cell "45 min ago" [ref=e126]
            - row [ref=e127]:
              - cell [ref=e128]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796769206250" [ref=e129] [cursor=pointer]':
                  - /url: /work/7de25f49-f985-4a34-bccd-9f3cc12abecf
              - cell "mw-gauntlet-kjsWd7" [ref=e130]
              - cell "feature" [ref=e131]
              - cell "captured" [ref=e132]
              - cell "45 min ago" [ref=e134]
            - row [ref=e135]:
              - cell [ref=e136]:
                - link "Visual demo item 1796767333720 — restyle the toolbar" [ref=e137] [cursor=pointer]:
                  - /url: /work/fe95bc90-547d-4096-8398-975b3e3c3d79
              - cell "mw-visual-PWFF7g" [ref=e138]
              - cell "default" [ref=e139]
              - cell "captured" [ref=e140]
              - cell "1 h ago" [ref=e142]
            - row [ref=e143]:
              - cell [ref=e144]:
                - 'link "Gauntlet: fix the counter off-by-one 1796767242027" [ref=e145] [cursor=pointer]':
                  - /url: /work/532616e4-19b1-4e63-b876-a46bc3e18e4c
              - cell "mw-gauntlet-eBWskH" [ref=e146]
              - cell "bugfix" [ref=e147]
              - cell "captured" [ref=e148]
              - cell "1 h ago" [ref=e150]
            - row [ref=e151]:
              - cell [ref=e152]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796767242016" [ref=e153] [cursor=pointer]':
                  - /url: /work/e17b2440-b766-440b-bab7-7f67e3a7527d
              - cell "mw-gauntlet-eBWskH" [ref=e154]
              - cell "feature" [ref=e155]
              - cell "captured" [ref=e156]
              - cell "1 h ago" [ref=e158]
            - row [ref=e159]:
              - cell [ref=e160]:
                - link "Visual demo item 1796763289832 — restyle the toolbar" [ref=e161] [cursor=pointer]:
                  - /url: /work/3880e7a6-781f-4c09-9414-137a54a17df2
              - cell "mw-visual-h4Z0QS" [ref=e162]
              - cell "default" [ref=e163]
              - cell "captured" [ref=e164]
              - cell "2 h ago" [ref=e166]
            - row [ref=e167]:
              - cell [ref=e168]:
                - 'link "Gauntlet: fix the counter off-by-one 1796763201309" [ref=e169] [cursor=pointer]':
                  - /url: /work/b9d53676-32ef-49df-aa3e-652b8c799002
              - cell "mw-gauntlet-UWxE1B" [ref=e170]
              - cell "bugfix" [ref=e171]
              - cell "captured" [ref=e172]
              - cell "2 h ago" [ref=e174]
            - row [ref=e175]:
              - cell [ref=e176]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796763201298" [ref=e177] [cursor=pointer]':
                  - /url: /work/56ad98c2-170e-4007-9131-aa7d5061c385
              - cell "mw-gauntlet-UWxE1B" [ref=e178]
              - cell "feature" [ref=e179]
              - cell "captured" [ref=e180]
              - cell "2 h ago" [ref=e182]
            - row [ref=e183]:
              - cell [ref=e184]:
                - link "Visual demo item 1796760880072 — restyle the toolbar" [ref=e185] [cursor=pointer]:
                  - /url: /work/c0e57c8d-7fdd-405c-9358-c4f7ea61e9a5
              - cell "mw-visual-zYXpaQ" [ref=e186]
              - cell "default" [ref=e187]
              - cell "captured" [ref=e188]
              - cell "3 h ago" [ref=e190]
            - row [ref=e191]:
              - cell [ref=e192]:
                - 'link "Gauntlet: fix the counter off-by-one 1796760791445" [ref=e193] [cursor=pointer]':
                  - /url: /work/758374e0-dfba-48e7-b41d-1e27849e5cc6
              - cell "mw-gauntlet-k3CT0Y" [ref=e194]
              - cell "bugfix" [ref=e195]
              - cell "captured" [ref=e196]
              - cell "3 h ago" [ref=e198]
            - row [ref=e199]:
              - cell [ref=e200]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796760791436" [ref=e201] [cursor=pointer]':
                  - /url: /work/7435d60e-1491-4ce1-b41d-89a4f26c349d
              - cell "mw-gauntlet-k3CT0Y" [ref=e202]
              - cell "feature" [ref=e203]
              - cell "captured" [ref=e204]
              - cell "3 h ago" [ref=e206]
            - row [ref=e207]:
              - cell [ref=e208]:
                - link "Visual demo item 1796757753323 — restyle the toolbar" [ref=e209] [cursor=pointer]:
                  - /url: /work/1c9af61b-b7ed-4cef-bf41-a366b746b16c
              - cell "mw-visual-YD36fr" [ref=e210]
              - cell "default" [ref=e211]
              - cell "captured" [ref=e212]
              - cell "4 h ago" [ref=e214]
            - row [ref=e215]:
              - cell [ref=e216]:
                - 'link "Gauntlet: fix the counter off-by-one 1796757665222" [ref=e217] [cursor=pointer]':
                  - /url: /work/e0fc12e9-6e1f-43fb-bf45-962dc49826a5
              - cell "mw-gauntlet-XJ5c74" [ref=e218]
              - cell "bugfix" [ref=e219]
              - cell "captured" [ref=e220]
              - cell "4 h ago" [ref=e222]
            - row [ref=e223]:
              - cell [ref=e224]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796757665212" [ref=e225] [cursor=pointer]':
                  - /url: /work/2e11df16-b8aa-4260-8cf5-4b004456733f
              - cell "mw-gauntlet-XJ5c74" [ref=e226]
              - cell "feature" [ref=e227]
              - cell "captured" [ref=e228]
              - cell "4 h ago" [ref=e230]
            - row [ref=e231]:
              - cell [ref=e232]:
                - link "Visual demo item 1796756004167 — restyle the toolbar" [ref=e233] [cursor=pointer]:
                  - /url: /work/cc4d2407-9439-40d6-8bad-c3f2506c3e79
              - cell "mw-visual-A7r6qB" [ref=e234]
              - cell "default" [ref=e235]
              - cell "captured" [ref=e236]
              - cell "4 h ago" [ref=e238]
            - row [ref=e239]:
              - cell [ref=e240]:
                - 'link "Gauntlet: fix the counter off-by-one 1796755913721" [ref=e241] [cursor=pointer]':
                  - /url: /work/c151ca76-5933-4885-88c0-4da7fbe7b1b1
              - cell "mw-gauntlet-Y9DR2Y" [ref=e242]
              - cell "bugfix" [ref=e243]
              - cell "captured" [ref=e244]
              - cell "4 h ago" [ref=e246]
            - row [ref=e247]:
              - cell [ref=e248]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796755913711" [ref=e249] [cursor=pointer]':
                  - /url: /work/997af3bb-7c15-428f-b89f-a138777247b7
              - cell "mw-gauntlet-Y9DR2Y" [ref=e250]
              - cell "feature" [ref=e251]
              - cell "captured" [ref=e252]
              - cell "4 h ago" [ref=e254]
            - row [ref=e255]:
              - cell [ref=e256]:
                - link "Visual demo item 1796755150633 — restyle the toolbar" [ref=e257] [cursor=pointer]:
                  - /url: /work/a993e9c8-fdd0-4351-b0cf-9287fb15ccfc
              - cell "mw-visual-TI2ie2" [ref=e258]
              - cell "default" [ref=e259]
              - cell "captured" [ref=e260]
              - cell "5 h ago" [ref=e262]
            - row [ref=e263]:
              - cell [ref=e264]:
                - 'link "Gauntlet: fix the counter off-by-one 1796755058291" [ref=e265] [cursor=pointer]':
                  - /url: /work/ffb33788-0458-44e4-b624-370a0f9d7457
              - cell "mw-gauntlet-K9rSfJ" [ref=e266]
              - cell "bugfix" [ref=e267]
              - cell "captured" [ref=e268]
              - cell "5 h ago" [ref=e270]
            - row [ref=e271]:
              - cell [ref=e272]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796755058284" [ref=e273] [cursor=pointer]':
                  - /url: /work/3e0f63be-3887-4f56-8529-e28ae875fcda
              - cell "mw-gauntlet-K9rSfJ" [ref=e274]
              - cell "feature" [ref=e275]
              - cell "captured" [ref=e276]
              - cell "5 h ago" [ref=e278]
            - row [ref=e279]:
              - cell [ref=e280]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753626948" [ref=e281] [cursor=pointer]':
                  - /url: /work/46958141-b469-40c7-8802-35a4acfad680
              - cell "mw-gauntlet-88IgLh" [ref=e282]
              - cell "bugfix" [ref=e283]
              - cell "captured" [ref=e284]
              - cell "5 h ago" [ref=e286]
            - row [ref=e287]:
              - cell [ref=e288]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753626939" [ref=e289] [cursor=pointer]':
                  - /url: /work/6bf68b34-6030-496b-82f0-a7d4090fa0c9
              - cell "mw-gauntlet-88IgLh" [ref=e290]
              - cell "feature" [ref=e291]
              - cell "captured" [ref=e292]
              - cell "5 h ago" [ref=e294]
            - row [ref=e295]:
              - cell [ref=e296]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753442453" [ref=e297] [cursor=pointer]':
                  - /url: /work/e78354c1-7eb8-43b7-bfa2-bf6097419d8c
              - cell "mw-gauntlet-QZ46eN" [ref=e298]
              - cell "bugfix" [ref=e299]
              - cell "captured" [ref=e300]
              - cell "5 h ago" [ref=e302]
            - row [ref=e303]:
              - cell [ref=e304]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753442443" [ref=e305] [cursor=pointer]':
                  - /url: /work/731bb02f-9299-4674-88b6-348bc45e6cfc
              - cell "mw-gauntlet-QZ46eN" [ref=e306]
              - cell "feature" [ref=e307]
              - cell "captured" [ref=e308]
              - cell "5 h ago" [ref=e310]
            - row [ref=e311]:
              - cell [ref=e312]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753373479" [ref=e313] [cursor=pointer]':
                  - /url: /work/97b652c6-4ba9-420e-a18b-d1a930eafcbd
              - cell "mw-gauntlet-XV3RJq" [ref=e314]
              - cell "bugfix" [ref=e315]
              - cell "captured" [ref=e316]
              - cell "5 h ago" [ref=e318]
            - row [ref=e319]:
              - cell [ref=e320]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753373469" [ref=e321] [cursor=pointer]':
                  - /url: /work/33bc398a-d8ec-4ce4-afb0-75d954ac552b
              - cell "mw-gauntlet-XV3RJq" [ref=e322]
              - cell "feature" [ref=e323]
              - cell "captured" [ref=e324]
              - cell "5 h ago" [ref=e326]
            - row [ref=e327]:
              - cell [ref=e328]:
                - 'link "Gauntlet: fix the counter off-by-one 1796753249822" [ref=e329] [cursor=pointer]':
                  - /url: /work/01a75e99-2240-4421-9ff1-25b82614ce86
              - cell "mw-gauntlet-goMkAs" [ref=e330]
              - cell "bugfix" [ref=e331]
              - cell "captured" [ref=e332]
              - cell "5 h ago" [ref=e334]
            - row [ref=e335]:
              - cell [ref=e336]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796753249814" [ref=e337] [cursor=pointer]':
                  - /url: /work/7e081919-a89d-4de5-aa44-3794de06b9e0
              - cell "mw-gauntlet-goMkAs" [ref=e338]
              - cell "feature" [ref=e339]
              - cell "captured" [ref=e340]
              - cell "5 h ago" [ref=e342]
            - row [ref=e343]:
              - cell [ref=e344]:
                - 'link "Gauntlet: fix the counter off-by-one 1796752734749" [ref=e345] [cursor=pointer]':
                  - /url: /work/0eec7c1e-101a-4b28-92de-44a4e94f9430
              - cell "mw-gauntlet-MPRcmz" [ref=e346]
              - cell "bugfix" [ref=e347]
              - cell "captured" [ref=e348]
              - cell "5 h ago" [ref=e350]
            - row [ref=e351]:
              - cell [ref=e352]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796752734742" [ref=e353] [cursor=pointer]':
                  - /url: /work/83295893-e07d-4364-ba14-f314932dea40
              - cell "mw-gauntlet-MPRcmz" [ref=e354]
              - cell "feature" [ref=e355]
              - cell "captured" [ref=e356]
              - cell "5 h ago" [ref=e358]
            - row [ref=e359]:
              - cell [ref=e360]:
                - 'link "Gauntlet: fix the counter off-by-one 1796752148447" [ref=e361] [cursor=pointer]':
                  - /url: /work/2136fbc6-dbf1-4016-8f56-c60563a18d57
              - cell "mw-gauntlet-lcTYLS" [ref=e362]
              - cell "bugfix" [ref=e363]
              - cell "captured" [ref=e364]
              - cell "5 h ago" [ref=e366]
            - row [ref=e367]:
              - cell [ref=e368]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796752148436" [ref=e369] [cursor=pointer]':
                  - /url: /work/e6e16d80-299b-4470-9e05-bac200a814c5
              - cell "mw-gauntlet-lcTYLS" [ref=e370]
              - cell "feature" [ref=e371]
              - cell "captured" [ref=e372]
              - cell "5 h ago" [ref=e374]
            - row [ref=e375]:
              - cell [ref=e376]:
                - 'link "Gauntlet: fix the counter off-by-one 1796745042059" [ref=e377] [cursor=pointer]':
                  - /url: /work/b3bfc526-b473-4567-ab63-b114a6458290
              - cell "mw-gauntlet-bz5Xct" [ref=e378]
              - cell "bugfix" [ref=e379]
              - cell "captured" [ref=e380]
              - cell "7 h ago" [ref=e382]
            - row [ref=e383]:
              - cell [ref=e384]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796745042051" [ref=e385] [cursor=pointer]':
                  - /url: /work/82561f0b-7850-44f0-a6b7-4e9e187d0527
              - cell "mw-gauntlet-bz5Xct" [ref=e386]
              - cell "feature" [ref=e387]
              - cell "captured" [ref=e388]
              - cell "7 h ago" [ref=e390]
            - row [ref=e391]:
              - cell [ref=e392]:
                - 'link "Gauntlet: fix the counter off-by-one 1796744980819" [ref=e393] [cursor=pointer]':
                  - /url: /work/db7ad283-6ed4-4412-825e-f4dd07be812c
              - cell "mw-gauntlet-vADrgT" [ref=e394]
              - cell "bugfix" [ref=e395]
              - cell "captured" [ref=e396]
              - cell "7 h ago" [ref=e398]
            - row [ref=e399]:
              - cell [ref=e400]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796744980811" [ref=e401] [cursor=pointer]':
                  - /url: /work/5b0d1e4f-09c6-4f9d-9587-81a10128c1ed
              - cell "mw-gauntlet-vADrgT" [ref=e402]
              - cell "feature" [ref=e403]
              - cell "captured" [ref=e404]
              - cell "7 h ago" [ref=e406]
            - row [ref=e407]:
              - cell [ref=e408]:
                - 'link "Gauntlet: fix the counter off-by-one 1796744933487" [ref=e409] [cursor=pointer]':
                  - /url: /work/146c01cb-66cb-4048-9620-76a47afb5aa2
              - cell "mw-gauntlet-6B2vAf" [ref=e410]
              - cell "bugfix" [ref=e411]
              - cell "captured" [ref=e412]
              - cell "7 h ago" [ref=e414]
            - row [ref=e415]:
              - cell [ref=e416]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796744933478" [ref=e417] [cursor=pointer]':
                  - /url: /work/d2529f77-c05f-40e8-a89f-ca8e76d0ef81
              - cell "mw-gauntlet-6B2vAf" [ref=e418]
              - cell "feature" [ref=e419]
              - cell "captured" [ref=e420]
              - cell "7 h ago" [ref=e422]
            - row [ref=e423]:
              - cell [ref=e424]:
                - 'link "Gauntlet: fix the counter off-by-one 1796744237630" [ref=e425] [cursor=pointer]':
                  - /url: /work/0ac57e89-9624-488d-b6d2-d260b1a93df9
              - cell "mw-gauntlet-AnYxVG" [ref=e426]
              - cell "bugfix" [ref=e427]
              - cell "captured" [ref=e428]
              - cell "8 h ago" [ref=e430]
            - row [ref=e431]:
              - cell [ref=e432]:
                - 'link "Gauntlet: restyle the toolbar buttons 1796744237621" [ref=e433] [cursor=pointer]':
                  - /url: /work/0f7aaa56-eab4-4b11-b3ed-472046ab9707
              - cell "mw-gauntlet-AnYxVG" [ref=e434]
              - cell "feature" [ref=e435]
              - cell "captured" [ref=e436]
              - cell "8 h ago" [ref=e438]
            - row [ref=e439]:
              - cell [ref=e440]:
                - link "Visual demo item 1796478430654 — restyle the toolbar" [ref=e441] [cursor=pointer]:
                  - /url: /work/18351121-fec6-4a38-bc2f-b1e9e42d13a0
              - cell "mw-visual-E9bLgh" [ref=e442]
              - cell "default" [ref=e443]
              - cell "captured" [ref=e444]
              - cell "3 d ago" [ref=e446]
            - row [ref=e447]:
              - cell [ref=e448]:
                - link "Visual demo item 1796476762208 — restyle the toolbar" [ref=e449] [cursor=pointer]:
                  - /url: /work/8c6893d9-7be1-481e-81ee-3723b76c5eba
              - cell "mw-visual-Gsu8kX" [ref=e450]
              - cell "default" [ref=e451]
              - cell "captured" [ref=e452]
              - cell "3 d ago" [ref=e454]
            - row [ref=e455]:
              - cell [ref=e456]:
                - link "Visual demo item 1796476717684 — restyle the toolbar" [ref=e457] [cursor=pointer]:
                  - /url: /work/2ed2572c-1758-492d-9498-d2789e281769
              - cell "mw-visual-PGh1WQ" [ref=e458]
              - cell "default" [ref=e459]
              - cell "captured" [ref=e460]
              - cell "3 d ago" [ref=e462]
            - row [ref=e463]:
              - cell [ref=e464]:
                - link "Visual demo item 1796476696751 — restyle the toolbar" [ref=e465] [cursor=pointer]:
                  - /url: /work/af1a4de5-26bd-4732-8c62-16925217f15f
              - cell "mw-visual-tsQAEK" [ref=e466]
              - cell "default" [ref=e467]
              - cell "captured" [ref=e468]
              - cell "3 d ago" [ref=e470]
            - row [ref=e471]:
              - cell [ref=e472]:
                - link "Visual demo item 1796476659470 — restyle the toolbar" [ref=e473] [cursor=pointer]:
                  - /url: /work/11f55a0a-7fe1-4d79-b54e-a1eb83dc7f68
              - cell "mw-visual-QOJT8t" [ref=e474]
              - cell "default" [ref=e475]
              - cell "captured" [ref=e476]
              - cell "3 d ago" [ref=e478]
            - row [ref=e479]:
              - cell [ref=e480]:
                - link "Visual demo item 1796476264244 — restyle the toolbar" [ref=e481] [cursor=pointer]:
                  - /url: /work/60b62cbb-eb3f-414f-aa2a-564d04693856
              - cell "mw-visual-hMGOzF" [ref=e482]
              - cell "default" [ref=e483]
              - cell "captured" [ref=e484]
              - cell "3 d ago" [ref=e486]
            - row [ref=e487]:
              - cell [ref=e488]:
                - link "E2E Project 1796476224941 work" [ref=e489] [cursor=pointer]:
                  - /url: /work/2b400fa5-c753-4294-84c5-37b88c813763
              - cell "mw-e2e-project-WjEgtF" [ref=e490]
              - cell "default" [ref=e491]
              - cell "captured" [ref=e492]
              - cell "3 d ago" [ref=e494]
            - row [ref=e495]:
              - cell [ref=e496]:
                - link "Visual demo item 1796476107382 — restyle the toolbar" [ref=e497] [cursor=pointer]:
                  - /url: /work/ce432925-3311-4359-8250-7cc995411413
              - cell "mw-visual-9uq1F2" [ref=e498]
              - cell "default" [ref=e499]
              - cell "captured" [ref=e500]
              - cell "3 d ago" [ref=e502]
            - row [ref=e503]:
              - cell [ref=e504]:
                - link "Visual demo item 1796475227314 — restyle the toolbar" [ref=e505] [cursor=pointer]:
                  - /url: /work/953074ad-f3e5-4ea7-94f2-8da59b4e9a08
              - cell "mw-visual-dhSrVg" [ref=e506]
              - cell "default" [ref=e507]
              - cell "captured" [ref=e508]
              - cell "3 d ago" [ref=e510]
            - row [ref=e511]:
              - cell [ref=e512]:
                - link "Visual demo item 1796474519879 — restyle the toolbar" [ref=e513] [cursor=pointer]:
                  - /url: /work/b60ae67c-aa27-4208-9a14-1e988dd49cca
              - cell "mw-visual-CS1uUn" [ref=e514]
              - cell "default" [ref=e515]
              - cell "captured" [ref=e516]
              - cell "3 d ago" [ref=e518]
            - row [ref=e519]:
              - cell [ref=e520]:
                - link "Visual demo item 1796474480972 — restyle the toolbar" [ref=e521] [cursor=pointer]:
                  - /url: /work/e165590b-2953-4aa9-b855-252bad89ccf0
              - cell "mw-visual-r1i9Sn" [ref=e522]
              - cell "default" [ref=e523]
              - cell "captured" [ref=e524]
              - cell "3 d ago" [ref=e526]
            - row [ref=e527]:
              - cell [ref=e528]:
                - link "Visual demo item 1796474428104 — restyle the toolbar" [ref=e529] [cursor=pointer]:
                  - /url: /work/678c6ba0-3201-44cd-9e0d-5b139f2e7c23
              - cell "mw-visual-hgWsrc" [ref=e530]
              - cell "default" [ref=e531]
              - cell "captured" [ref=e532]
              - cell "3 d ago" [ref=e534]
            - row [ref=e535]:
              - cell [ref=e536]:
                - link "Visual demo item 1796474383537 — restyle the toolbar" [ref=e537] [cursor=pointer]:
                  - /url: /work/2304ba38-9f2e-4216-b51a-2fffb9850457
              - cell "mw-visual-HX4l5b" [ref=e538]
              - cell "default" [ref=e539]
              - cell "captured" [ref=e540]
              - cell "3 d ago" [ref=e542]
            - row [ref=e543]:
              - cell [ref=e544]:
                - link "Visual demo item 1796474235218 — restyle the toolbar" [ref=e545] [cursor=pointer]:
                  - /url: /work/6158b9a9-7c47-46cf-8c78-dc8bd1eb73a6
              - cell "mw-visual-8WrzVI" [ref=e546]
              - cell "default" [ref=e547]
              - cell "captured" [ref=e548]
              - cell "3 d ago" [ref=e550]
            - row [ref=e551]:
              - cell [ref=e552]:
                - link "Visual demo item 1796474178224 — restyle the toolbar" [ref=e553] [cursor=pointer]:
                  - /url: /work/4da33b74-d72b-4227-a083-96b4115c1740
              - cell "mw-visual-ZpxAzy" [ref=e554]
              - cell "default" [ref=e555]
              - cell "captured" [ref=e556]
              - cell "3 d ago" [ref=e558]
            - row [ref=e559]:
              - cell [ref=e560]:
                - link "Visual demo item 1796474143675 — restyle the toolbar" [ref=e561] [cursor=pointer]:
                  - /url: /work/b0e011da-63f4-440a-bf5d-e89a5f06523a
              - cell "mw-visual-DUsqcn" [ref=e562]
              - cell "default" [ref=e563]
              - cell "captured" [ref=e564]
              - cell "3 d ago" [ref=e566]
            - row [ref=e567]:
              - cell [ref=e568]:
                - link "Visual demo item 1796474070518 — restyle the toolbar" [ref=e569] [cursor=pointer]:
                  - /url: /work/02af3cfc-e4f9-4662-8494-1c652c455c84
              - cell "mw-visual-HbEopz" [ref=e570]
              - cell "default" [ref=e571]
              - cell "captured" [ref=e572]
              - cell "3 d ago" [ref=e574]
            - row [ref=e575]:
              - cell [ref=e576]:
                - link "Visual demo item 1796474044238 — restyle the toolbar" [ref=e577] [cursor=pointer]:
                  - /url: /work/baaac2fa-46ba-4cb0-86fc-23cb14dcecee
              - cell "mw-visual-cz0aVt" [ref=e578]
              - cell "default" [ref=e579]
              - cell "captured" [ref=e580]
              - cell "3 d ago" [ref=e582]
            - row [ref=e583]:
              - cell [ref=e584]:
                - link "Visual demo item — restyle the toolbar" [ref=e585] [cursor=pointer]:
                  - /url: /work/0040800e-fea1-4504-bc27-a0fbc9396abf
              - cell "mw-visual-o7H0Zm" [ref=e586]
              - cell "default" [ref=e587]
              - cell "captured" [ref=e588]
              - cell "3 d ago" [ref=e590]
            - row [ref=e591]:
              - cell [ref=e592]:
                - link "Visual demo item — restyle the toolbar" [ref=e593] [cursor=pointer]:
                  - /url: /work/26dd63cf-6324-4520-a1d6-95c3030524a3
              - cell "mw-visual-7qRdiR" [ref=e594]
              - cell "default" [ref=e595]
              - cell "captured" [ref=e596]
              - cell "3 d ago" [ref=e598]
            - row [ref=e599]:
              - cell [ref=e600]:
                - link "E2E Project 1796473120312 work" [ref=e601] [cursor=pointer]:
                  - /url: /work/186a4a77-6365-4c44-b6af-4facd97eaba6
              - cell "—" [ref=e602]
              - cell "default" [ref=e603]
              - cell "captured" [ref=e604]
              - cell "3 d ago" [ref=e606]
            - row [ref=e607]:
              - cell [ref=e608]:
                - link "E2E Project 1796473039917 work" [ref=e609] [cursor=pointer]:
                  - /url: /work/9bbe8234-c286-40de-9dcf-143721ae0be6
              - cell "—" [ref=e610]
              - cell "default" [ref=e611]
              - cell "captured" [ref=e612]
              - cell "3 d ago" [ref=e614]
            - row [ref=e615]:
              - cell [ref=e616]:
                - link "E2E lifecycle 1796398967657 real blocker" [ref=e617] [cursor=pointer]:
                  - /url: /work/2bb64209-36e5-4b5c-8c91-fd635acc0529
              - cell "—" [ref=e618]
              - cell "default" [ref=e619]
              - cell "captured" [ref=e620]
              - cell "4 d ago" [ref=e622]
            - row [ref=e623]:
              - cell [ref=e624]:
                - link "E2E lifecycle 1796398967657" [ref=e625] [cursor=pointer]:
                  - /url: /work/0cf659a8-c827-4fb0-90d1-ee2e402bd2b4
              - cell "—" [ref=e626]
              - cell "bugfix" [ref=e627]
              - cell "queued" [ref=e628]
              - cell "4 d ago" [ref=e630]
            - row [ref=e631]:
              - cell [ref=e632]:
                - link "E2E lifecycle 1796398920109" [ref=e633] [cursor=pointer]:
                  - /url: /work/7c97f90e-6fbc-4ce5-973f-9b6e05426605
              - cell "—" [ref=e634]
              - cell "bugfix" [ref=e635]
              - cell "queued" [ref=e636]
              - cell "4 d ago" [ref=e638]
            - row [ref=e639]:
              - cell [ref=e640]:
                - link "E2E lifecycle 1796398837180" [ref=e641] [cursor=pointer]:
                  - /url: /work/d1d20534-b2d1-43c5-a17d-68e221a6e5f9
              - cell "—" [ref=e642]
              - cell "bugfix" [ref=e643]
              - cell "queued" [ref=e644]
              - cell "4 d ago" [ref=e646]
            - row [ref=e647]:
              - cell [ref=e648]:
                - link "E2E lifecycle 1796398732373 real blocker" [ref=e649] [cursor=pointer]:
                  - /url: /work/66ac587b-69a7-4fa6-b063-927b297385ec
              - cell "—" [ref=e650]
              - cell "default" [ref=e651]
              - cell "captured" [ref=e652]
              - cell "4 d ago" [ref=e654]
            - row [ref=e655]:
              - cell [ref=e656]:
                - link "E2E lifecycle 1796398732373" [ref=e657] [cursor=pointer]:
                  - /url: /work/99b10065-d1fc-41aa-b67b-c50cee473008
              - cell "—" [ref=e658]
              - cell "bugfix" [ref=e659]
              - cell "queued" [ref=e660]
              - cell "4 d ago" [ref=e662]
            - row [ref=e663]:
              - cell [ref=e664]:
                - link "E2E lifecycle 1796398647335" [ref=e665] [cursor=pointer]:
                  - /url: /work/a3ec2bd8-0cf1-44d2-bbb5-60d5cb50f46c
              - cell "—" [ref=e666]
              - cell "bugfix" [ref=e667]
              - cell "queued" [ref=e668]
              - cell "4 d ago" [ref=e670]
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