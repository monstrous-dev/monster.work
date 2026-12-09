# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: visual.spec.ts >> every view renders its content
- Location: e2e\visual.spec.ts:18:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'File a work item' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'File a work item' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'File a work item' })

```

```yaml
- complementary "Primary":
  - link "monster.work — Chief":
    - /url: /
  - navigation:
    - link "Chief":
      - /url: /
    - link "Inbox, 54 unread":
      - /url: /inbox
      - text: Inbox
    - link "New item":
      - /url: /inbox/new?tab=new
    - link "Work types":
      - /url: /work-types
    - link "Runs":
      - /url: /runs
    - link "Projects":
      - /url: /projects
    - link "Sessions":
      - /url: /sessions
    - link "Settings":
      - /url: /settings
  - button "Switch to dark"
- main:
  - text: Workspace
  - heading "Backlog" [level=1]
  - paragraph: Everything filed and not yet done, the form for new work, and a scratchpad for ideas. The background processor classifies what you file and starts a run on its own.
  - button "New project"
  - tablist "Backlog tabs":
    - tab "Backlog" [selected]
    - tab "New"
    - tab "Ideate"
  - tabpanel "Backlog":
    - region "Open work":
      - text: Open work
      - table "Open work":
        - caption: Open work
        - rowgroup:
          - row "Item Project Profile Status Filed":
            - columnheader "Item"
            - columnheader "Project"
            - columnheader "Profile"
            - columnheader "Status"
            - columnheader "Filed"
        - rowgroup:
          - row "Visual demo item 1796774759427 — restyle the toolbar mw-visual-F5lNnv default captured just now":
            - cell "Visual demo item 1796774759427 — restyle the toolbar":
              - link "Visual demo item 1796774759427 — restyle the toolbar":
                - /url: /work/4d1530d3-24d1-46c6-9589-80fa54f7d564
            - cell "mw-visual-F5lNnv"
            - cell "default"
            - cell "captured"
            - cell "just now"
          - 'row "Gauntlet: fix the counter off-by-one 1796774668004 mw-gauntlet-79rLQT bugfix captured 2 min ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796774668004"':
              - 'link "Gauntlet: fix the counter off-by-one 1796774668004"':
                - /url: /work/ef2ed025-d76f-4ee2-a62d-a1b72964754a
            - cell "mw-gauntlet-79rLQT"
            - cell "bugfix"
            - cell "captured"
            - cell "2 min ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796774667996 mw-gauntlet-79rLQT feature captured 2 min ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796774667996"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796774667996"':
                - /url: /work/1369f0aa-e16e-47a5-970e-e6be019b43ba
            - cell "mw-gauntlet-79rLQT"
            - cell "feature"
            - cell "captured"
            - cell "2 min ago"
          - row "Visual demo item 1796773590199 — restyle the toolbar mw-visual-8umLYt default captured 20 min ago":
            - cell "Visual demo item 1796773590199 — restyle the toolbar":
              - link "Visual demo item 1796773590199 — restyle the toolbar":
                - /url: /work/3380327e-30f4-4f50-b442-19743f9837c1
            - cell "mw-visual-8umLYt"
            - cell "default"
            - cell "captured"
            - cell "20 min ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796773497921 mw-gauntlet-erIOf3 bugfix captured 21 min ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796773497921"':
              - 'link "Gauntlet: fix the counter off-by-one 1796773497921"':
                - /url: /work/fddfd969-7fd8-44a4-a7dc-8b7271749b46
            - cell "mw-gauntlet-erIOf3"
            - cell "bugfix"
            - cell "captured"
            - cell "21 min ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796773497915 mw-gauntlet-erIOf3 feature captured 21 min ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796773497915"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796773497915"':
                - /url: /work/eaea3aa8-c0b7-40de-8c45-d96e260b99d2
            - cell "mw-gauntlet-erIOf3"
            - cell "feature"
            - cell "captured"
            - cell "21 min ago"
          - row "Visual demo item 1796773063550 — restyle the toolbar mw-visual-kPeo6N default captured 28 min ago":
            - cell "Visual demo item 1796773063550 — restyle the toolbar":
              - link "Visual demo item 1796773063550 — restyle the toolbar":
                - /url: /work/1b5beab5-b095-4869-a786-a5ff4aea2113
            - cell "mw-visual-kPeo6N"
            - cell "default"
            - cell "captured"
            - cell "28 min ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796772972511 mw-gauntlet-oW1fjq bugfix captured 30 min ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796772972511"':
              - 'link "Gauntlet: fix the counter off-by-one 1796772972511"':
                - /url: /work/ae788490-6570-4fa2-aa32-0cec67a1230c
            - cell "mw-gauntlet-oW1fjq"
            - cell "bugfix"
            - cell "captured"
            - cell "30 min ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796772972504 mw-gauntlet-oW1fjq feature captured 30 min ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796772972504"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796772972504"':
                - /url: /work/30842d04-3101-4c5e-a420-1ab849613296
            - cell "mw-gauntlet-oW1fjq"
            - cell "feature"
            - cell "captured"
            - cell "30 min ago"
          - row "Visual demo item 1796771998710 — restyle the toolbar mw-visual-fdEQeO default captured 46 min ago":
            - cell "Visual demo item 1796771998710 — restyle the toolbar":
              - link "Visual demo item 1796771998710 — restyle the toolbar":
                - /url: /work/c59f22e7-2773-4d2a-adc8-3abc658353e2
            - cell "mw-visual-fdEQeO"
            - cell "default"
            - cell "captured"
            - cell "46 min ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796771904868 mw-gauntlet-yM37OF bugfix captured 48 min ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796771904868"':
              - 'link "Gauntlet: fix the counter off-by-one 1796771904868"':
                - /url: /work/b11ab3d9-10b2-4fea-9987-e342eb2a148e
            - cell "mw-gauntlet-yM37OF"
            - cell "bugfix"
            - cell "captured"
            - cell "48 min ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796771904859 mw-gauntlet-yM37OF feature captured 48 min ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796771904859"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796771904859"':
                - /url: /work/528598b7-9570-4d29-a13f-5925539ba747
            - cell "mw-gauntlet-yM37OF"
            - cell "feature"
            - cell "captured"
            - cell "48 min ago"
          - row "Visual demo item 1796770554302 — restyle the toolbar mw-visual-foUTWj default captured 1 h ago":
            - cell "Visual demo item 1796770554302 — restyle the toolbar":
              - link "Visual demo item 1796770554302 — restyle the toolbar":
                - /url: /work/eae7c1e6-23b3-43c0-b16e-27288c97b610
            - cell "mw-visual-foUTWj"
            - cell "default"
            - cell "captured"
            - cell "1 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796770462439 mw-gauntlet-2qkFZA bugfix captured 1 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796770462439"':
              - 'link "Gauntlet: fix the counter off-by-one 1796770462439"':
                - /url: /work/cd54bc45-7279-4d8a-ac42-f6b2fcb15d17
            - cell "mw-gauntlet-2qkFZA"
            - cell "bugfix"
            - cell "captured"
            - cell "1 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796770462430 mw-gauntlet-2qkFZA feature captured 1 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796770462430"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796770462430"':
                - /url: /work/2cbe43c3-a00c-4cf1-b52f-451a6cbd9397
            - cell "mw-gauntlet-2qkFZA"
            - cell "feature"
            - cell "captured"
            - cell "1 h ago"
          - row "Visual demo item 1796769299090 — restyle the toolbar mw-visual-GxYAdU default captured 2 h ago":
            - cell "Visual demo item 1796769299090 — restyle the toolbar":
              - link "Visual demo item 1796769299090 — restyle the toolbar":
                - /url: /work/f64b6ac4-cd3e-444c-a9ac-ca864c8bb41e
            - cell "mw-visual-GxYAdU"
            - cell "default"
            - cell "captured"
            - cell "2 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796769206258 mw-gauntlet-kjsWd7 bugfix captured 2 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796769206258"':
              - 'link "Gauntlet: fix the counter off-by-one 1796769206258"':
                - /url: /work/c558ef0b-87ee-4074-bc10-5830e4add17c
            - cell "mw-gauntlet-kjsWd7"
            - cell "bugfix"
            - cell "captured"
            - cell "2 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796769206250 mw-gauntlet-kjsWd7 feature captured 2 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796769206250"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796769206250"':
                - /url: /work/7de25f49-f985-4a34-bccd-9f3cc12abecf
            - cell "mw-gauntlet-kjsWd7"
            - cell "feature"
            - cell "captured"
            - cell "2 h ago"
          - row "Visual demo item 1796767333720 — restyle the toolbar mw-visual-PWFF7g default captured 2 h ago":
            - cell "Visual demo item 1796767333720 — restyle the toolbar":
              - link "Visual demo item 1796767333720 — restyle the toolbar":
                - /url: /work/fe95bc90-547d-4096-8398-975b3e3c3d79
            - cell "mw-visual-PWFF7g"
            - cell "default"
            - cell "captured"
            - cell "2 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796767242027 mw-gauntlet-eBWskH bugfix captured 2 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796767242027"':
              - 'link "Gauntlet: fix the counter off-by-one 1796767242027"':
                - /url: /work/532616e4-19b1-4e63-b876-a46bc3e18e4c
            - cell "mw-gauntlet-eBWskH"
            - cell "bugfix"
            - cell "captured"
            - cell "2 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796767242016 mw-gauntlet-eBWskH feature captured 2 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796767242016"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796767242016"':
                - /url: /work/e17b2440-b766-440b-bab7-7f67e3a7527d
            - cell "mw-gauntlet-eBWskH"
            - cell "feature"
            - cell "captured"
            - cell "2 h ago"
          - row "Visual demo item 1796763289832 — restyle the toolbar mw-visual-h4Z0QS default captured 3 h ago":
            - cell "Visual demo item 1796763289832 — restyle the toolbar":
              - link "Visual demo item 1796763289832 — restyle the toolbar":
                - /url: /work/3880e7a6-781f-4c09-9414-137a54a17df2
            - cell "mw-visual-h4Z0QS"
            - cell "default"
            - cell "captured"
            - cell "3 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796763201309 mw-gauntlet-UWxE1B bugfix captured 3 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796763201309"':
              - 'link "Gauntlet: fix the counter off-by-one 1796763201309"':
                - /url: /work/b9d53676-32ef-49df-aa3e-652b8c799002
            - cell "mw-gauntlet-UWxE1B"
            - cell "bugfix"
            - cell "captured"
            - cell "3 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796763201298 mw-gauntlet-UWxE1B feature captured 3 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796763201298"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796763201298"':
                - /url: /work/56ad98c2-170e-4007-9131-aa7d5061c385
            - cell "mw-gauntlet-UWxE1B"
            - cell "feature"
            - cell "captured"
            - cell "3 h ago"
          - row "Visual demo item 1796760880072 — restyle the toolbar mw-visual-zYXpaQ default captured 4 h ago":
            - cell "Visual demo item 1796760880072 — restyle the toolbar":
              - link "Visual demo item 1796760880072 — restyle the toolbar":
                - /url: /work/c0e57c8d-7fdd-405c-9358-c4f7ea61e9a5
            - cell "mw-visual-zYXpaQ"
            - cell "default"
            - cell "captured"
            - cell "4 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796760791445 mw-gauntlet-k3CT0Y bugfix captured 4 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796760791445"':
              - 'link "Gauntlet: fix the counter off-by-one 1796760791445"':
                - /url: /work/758374e0-dfba-48e7-b41d-1e27849e5cc6
            - cell "mw-gauntlet-k3CT0Y"
            - cell "bugfix"
            - cell "captured"
            - cell "4 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796760791436 mw-gauntlet-k3CT0Y feature captured 4 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796760791436"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796760791436"':
                - /url: /work/7435d60e-1491-4ce1-b41d-89a4f26c349d
            - cell "mw-gauntlet-k3CT0Y"
            - cell "feature"
            - cell "captured"
            - cell "4 h ago"
          - row "Visual demo item 1796757753323 — restyle the toolbar mw-visual-YD36fr default captured 5 h ago":
            - cell "Visual demo item 1796757753323 — restyle the toolbar":
              - link "Visual demo item 1796757753323 — restyle the toolbar":
                - /url: /work/1c9af61b-b7ed-4cef-bf41-a366b746b16c
            - cell "mw-visual-YD36fr"
            - cell "default"
            - cell "captured"
            - cell "5 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796757665222 mw-gauntlet-XJ5c74 bugfix captured 5 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796757665222"':
              - 'link "Gauntlet: fix the counter off-by-one 1796757665222"':
                - /url: /work/e0fc12e9-6e1f-43fb-bf45-962dc49826a5
            - cell "mw-gauntlet-XJ5c74"
            - cell "bugfix"
            - cell "captured"
            - cell "5 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796757665212 mw-gauntlet-XJ5c74 feature captured 5 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796757665212"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796757665212"':
                - /url: /work/2e11df16-b8aa-4260-8cf5-4b004456733f
            - cell "mw-gauntlet-XJ5c74"
            - cell "feature"
            - cell "captured"
            - cell "5 h ago"
          - row "Visual demo item 1796756004167 — restyle the toolbar mw-visual-A7r6qB default captured 5 h ago":
            - cell "Visual demo item 1796756004167 — restyle the toolbar":
              - link "Visual demo item 1796756004167 — restyle the toolbar":
                - /url: /work/cc4d2407-9439-40d6-8bad-c3f2506c3e79
            - cell "mw-visual-A7r6qB"
            - cell "default"
            - cell "captured"
            - cell "5 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796755913721 mw-gauntlet-Y9DR2Y bugfix captured 5 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796755913721"':
              - 'link "Gauntlet: fix the counter off-by-one 1796755913721"':
                - /url: /work/c151ca76-5933-4885-88c0-4da7fbe7b1b1
            - cell "mw-gauntlet-Y9DR2Y"
            - cell "bugfix"
            - cell "captured"
            - cell "5 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796755913711 mw-gauntlet-Y9DR2Y feature captured 5 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796755913711"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796755913711"':
                - /url: /work/997af3bb-7c15-428f-b89f-a138777247b7
            - cell "mw-gauntlet-Y9DR2Y"
            - cell "feature"
            - cell "captured"
            - cell "5 h ago"
          - row "Visual demo item 1796755150633 — restyle the toolbar mw-visual-TI2ie2 default captured 5 h ago":
            - cell "Visual demo item 1796755150633 — restyle the toolbar":
              - link "Visual demo item 1796755150633 — restyle the toolbar":
                - /url: /work/a993e9c8-fdd0-4351-b0cf-9287fb15ccfc
            - cell "mw-visual-TI2ie2"
            - cell "default"
            - cell "captured"
            - cell "5 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796755058291 mw-gauntlet-K9rSfJ bugfix captured 5 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796755058291"':
              - 'link "Gauntlet: fix the counter off-by-one 1796755058291"':
                - /url: /work/ffb33788-0458-44e4-b624-370a0f9d7457
            - cell "mw-gauntlet-K9rSfJ"
            - cell "bugfix"
            - cell "captured"
            - cell "5 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796755058284 mw-gauntlet-K9rSfJ feature captured 5 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796755058284"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796755058284"':
                - /url: /work/3e0f63be-3887-4f56-8529-e28ae875fcda
            - cell "mw-gauntlet-K9rSfJ"
            - cell "feature"
            - cell "captured"
            - cell "5 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796753626948 mw-gauntlet-88IgLh bugfix captured 6 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796753626948"':
              - 'link "Gauntlet: fix the counter off-by-one 1796753626948"':
                - /url: /work/46958141-b469-40c7-8802-35a4acfad680
            - cell "mw-gauntlet-88IgLh"
            - cell "bugfix"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796753626939 mw-gauntlet-88IgLh feature captured 6 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796753626939"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796753626939"':
                - /url: /work/6bf68b34-6030-496b-82f0-a7d4090fa0c9
            - cell "mw-gauntlet-88IgLh"
            - cell "feature"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796753442453 mw-gauntlet-QZ46eN bugfix captured 6 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796753442453"':
              - 'link "Gauntlet: fix the counter off-by-one 1796753442453"':
                - /url: /work/e78354c1-7eb8-43b7-bfa2-bf6097419d8c
            - cell "mw-gauntlet-QZ46eN"
            - cell "bugfix"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796753442443 mw-gauntlet-QZ46eN feature captured 6 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796753442443"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796753442443"':
                - /url: /work/731bb02f-9299-4674-88b6-348bc45e6cfc
            - cell "mw-gauntlet-QZ46eN"
            - cell "feature"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796753373479 mw-gauntlet-XV3RJq bugfix captured 6 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796753373479"':
              - 'link "Gauntlet: fix the counter off-by-one 1796753373479"':
                - /url: /work/97b652c6-4ba9-420e-a18b-d1a930eafcbd
            - cell "mw-gauntlet-XV3RJq"
            - cell "bugfix"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796753373469 mw-gauntlet-XV3RJq feature captured 6 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796753373469"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796753373469"':
                - /url: /work/33bc398a-d8ec-4ce4-afb0-75d954ac552b
            - cell "mw-gauntlet-XV3RJq"
            - cell "feature"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796753249822 mw-gauntlet-goMkAs bugfix captured 6 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796753249822"':
              - 'link "Gauntlet: fix the counter off-by-one 1796753249822"':
                - /url: /work/01a75e99-2240-4421-9ff1-25b82614ce86
            - cell "mw-gauntlet-goMkAs"
            - cell "bugfix"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796753249814 mw-gauntlet-goMkAs feature captured 6 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796753249814"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796753249814"':
                - /url: /work/7e081919-a89d-4de5-aa44-3794de06b9e0
            - cell "mw-gauntlet-goMkAs"
            - cell "feature"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796752734749 mw-gauntlet-MPRcmz bugfix captured 6 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796752734749"':
              - 'link "Gauntlet: fix the counter off-by-one 1796752734749"':
                - /url: /work/0eec7c1e-101a-4b28-92de-44a4e94f9430
            - cell "mw-gauntlet-MPRcmz"
            - cell "bugfix"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796752734742 mw-gauntlet-MPRcmz feature captured 6 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796752734742"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796752734742"':
                - /url: /work/83295893-e07d-4364-ba14-f314932dea40
            - cell "mw-gauntlet-MPRcmz"
            - cell "feature"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796752148447 mw-gauntlet-lcTYLS bugfix captured 6 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796752148447"':
              - 'link "Gauntlet: fix the counter off-by-one 1796752148447"':
                - /url: /work/2136fbc6-dbf1-4016-8f56-c60563a18d57
            - cell "mw-gauntlet-lcTYLS"
            - cell "bugfix"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796752148436 mw-gauntlet-lcTYLS feature captured 6 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796752148436"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796752148436"':
                - /url: /work/e6e16d80-299b-4470-9e05-bac200a814c5
            - cell "mw-gauntlet-lcTYLS"
            - cell "feature"
            - cell "captured"
            - cell "6 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796745042059 mw-gauntlet-bz5Xct bugfix captured 8 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796745042059"':
              - 'link "Gauntlet: fix the counter off-by-one 1796745042059"':
                - /url: /work/b3bfc526-b473-4567-ab63-b114a6458290
            - cell "mw-gauntlet-bz5Xct"
            - cell "bugfix"
            - cell "captured"
            - cell "8 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796745042051 mw-gauntlet-bz5Xct feature captured 8 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796745042051"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796745042051"':
                - /url: /work/82561f0b-7850-44f0-a6b7-4e9e187d0527
            - cell "mw-gauntlet-bz5Xct"
            - cell "feature"
            - cell "captured"
            - cell "8 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796744980819 mw-gauntlet-vADrgT bugfix captured 8 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796744980819"':
              - 'link "Gauntlet: fix the counter off-by-one 1796744980819"':
                - /url: /work/db7ad283-6ed4-4412-825e-f4dd07be812c
            - cell "mw-gauntlet-vADrgT"
            - cell "bugfix"
            - cell "captured"
            - cell "8 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796744980811 mw-gauntlet-vADrgT feature captured 8 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796744980811"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796744980811"':
                - /url: /work/5b0d1e4f-09c6-4f9d-9587-81a10128c1ed
            - cell "mw-gauntlet-vADrgT"
            - cell "feature"
            - cell "captured"
            - cell "8 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796744933487 mw-gauntlet-6B2vAf bugfix captured 8 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796744933487"':
              - 'link "Gauntlet: fix the counter off-by-one 1796744933487"':
                - /url: /work/146c01cb-66cb-4048-9620-76a47afb5aa2
            - cell "mw-gauntlet-6B2vAf"
            - cell "bugfix"
            - cell "captured"
            - cell "8 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796744933478 mw-gauntlet-6B2vAf feature captured 8 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796744933478"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796744933478"':
                - /url: /work/d2529f77-c05f-40e8-a89f-ca8e76d0ef81
            - cell "mw-gauntlet-6B2vAf"
            - cell "feature"
            - cell "captured"
            - cell "8 h ago"
          - 'row "Gauntlet: fix the counter off-by-one 1796744237630 mw-gauntlet-AnYxVG bugfix captured 8 h ago"':
            - 'cell "Gauntlet: fix the counter off-by-one 1796744237630"':
              - 'link "Gauntlet: fix the counter off-by-one 1796744237630"':
                - /url: /work/0ac57e89-9624-488d-b6d2-d260b1a93df9
            - cell "mw-gauntlet-AnYxVG"
            - cell "bugfix"
            - cell "captured"
            - cell "8 h ago"
          - 'row "Gauntlet: restyle the toolbar buttons 1796744237621 mw-gauntlet-AnYxVG feature captured 8 h ago"':
            - 'cell "Gauntlet: restyle the toolbar buttons 1796744237621"':
              - 'link "Gauntlet: restyle the toolbar buttons 1796744237621"':
                - /url: /work/0f7aaa56-eab4-4b11-b3ed-472046ab9707
            - cell "mw-gauntlet-AnYxVG"
            - cell "feature"
            - cell "captured"
            - cell "8 h ago"
          - row "Visual demo item 1796478430654 — restyle the toolbar mw-visual-E9bLgh default captured 3 d ago":
            - cell "Visual demo item 1796478430654 — restyle the toolbar":
              - link "Visual demo item 1796478430654 — restyle the toolbar":
                - /url: /work/18351121-fec6-4a38-bc2f-b1e9e42d13a0
            - cell "mw-visual-E9bLgh"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796476762208 — restyle the toolbar mw-visual-Gsu8kX default captured 3 d ago":
            - cell "Visual demo item 1796476762208 — restyle the toolbar":
              - link "Visual demo item 1796476762208 — restyle the toolbar":
                - /url: /work/8c6893d9-7be1-481e-81ee-3723b76c5eba
            - cell "mw-visual-Gsu8kX"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796476717684 — restyle the toolbar mw-visual-PGh1WQ default captured 3 d ago":
            - cell "Visual demo item 1796476717684 — restyle the toolbar":
              - link "Visual demo item 1796476717684 — restyle the toolbar":
                - /url: /work/2ed2572c-1758-492d-9498-d2789e281769
            - cell "mw-visual-PGh1WQ"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796476696751 — restyle the toolbar mw-visual-tsQAEK default captured 3 d ago":
            - cell "Visual demo item 1796476696751 — restyle the toolbar":
              - link "Visual demo item 1796476696751 — restyle the toolbar":
                - /url: /work/af1a4de5-26bd-4732-8c62-16925217f15f
            - cell "mw-visual-tsQAEK"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796476659470 — restyle the toolbar mw-visual-QOJT8t default captured 3 d ago":
            - cell "Visual demo item 1796476659470 — restyle the toolbar":
              - link "Visual demo item 1796476659470 — restyle the toolbar":
                - /url: /work/11f55a0a-7fe1-4d79-b54e-a1eb83dc7f68
            - cell "mw-visual-QOJT8t"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796476264244 — restyle the toolbar mw-visual-hMGOzF default captured 3 d ago":
            - cell "Visual demo item 1796476264244 — restyle the toolbar":
              - link "Visual demo item 1796476264244 — restyle the toolbar":
                - /url: /work/60b62cbb-eb3f-414f-aa2a-564d04693856
            - cell "mw-visual-hMGOzF"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "E2E Project 1796476224941 work mw-e2e-project-WjEgtF default captured 3 d ago":
            - cell "E2E Project 1796476224941 work":
              - link "E2E Project 1796476224941 work":
                - /url: /work/2b400fa5-c753-4294-84c5-37b88c813763
            - cell "mw-e2e-project-WjEgtF"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796476107382 — restyle the toolbar mw-visual-9uq1F2 default captured 3 d ago":
            - cell "Visual demo item 1796476107382 — restyle the toolbar":
              - link "Visual demo item 1796476107382 — restyle the toolbar":
                - /url: /work/ce432925-3311-4359-8250-7cc995411413
            - cell "mw-visual-9uq1F2"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796475227314 — restyle the toolbar mw-visual-dhSrVg default captured 3 d ago":
            - cell "Visual demo item 1796475227314 — restyle the toolbar":
              - link "Visual demo item 1796475227314 — restyle the toolbar":
                - /url: /work/953074ad-f3e5-4ea7-94f2-8da59b4e9a08
            - cell "mw-visual-dhSrVg"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796474519879 — restyle the toolbar mw-visual-CS1uUn default captured 3 d ago":
            - cell "Visual demo item 1796474519879 — restyle the toolbar":
              - link "Visual demo item 1796474519879 — restyle the toolbar":
                - /url: /work/b60ae67c-aa27-4208-9a14-1e988dd49cca
            - cell "mw-visual-CS1uUn"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796474480972 — restyle the toolbar mw-visual-r1i9Sn default captured 3 d ago":
            - cell "Visual demo item 1796474480972 — restyle the toolbar":
              - link "Visual demo item 1796474480972 — restyle the toolbar":
                - /url: /work/e165590b-2953-4aa9-b855-252bad89ccf0
            - cell "mw-visual-r1i9Sn"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796474428104 — restyle the toolbar mw-visual-hgWsrc default captured 3 d ago":
            - cell "Visual demo item 1796474428104 — restyle the toolbar":
              - link "Visual demo item 1796474428104 — restyle the toolbar":
                - /url: /work/678c6ba0-3201-44cd-9e0d-5b139f2e7c23
            - cell "mw-visual-hgWsrc"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796474383537 — restyle the toolbar mw-visual-HX4l5b default captured 3 d ago":
            - cell "Visual demo item 1796474383537 — restyle the toolbar":
              - link "Visual demo item 1796474383537 — restyle the toolbar":
                - /url: /work/2304ba38-9f2e-4216-b51a-2fffb9850457
            - cell "mw-visual-HX4l5b"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796474235218 — restyle the toolbar mw-visual-8WrzVI default captured 3 d ago":
            - cell "Visual demo item 1796474235218 — restyle the toolbar":
              - link "Visual demo item 1796474235218 — restyle the toolbar":
                - /url: /work/6158b9a9-7c47-46cf-8c78-dc8bd1eb73a6
            - cell "mw-visual-8WrzVI"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796474178224 — restyle the toolbar mw-visual-ZpxAzy default captured 3 d ago":
            - cell "Visual demo item 1796474178224 — restyle the toolbar":
              - link "Visual demo item 1796474178224 — restyle the toolbar":
                - /url: /work/4da33b74-d72b-4227-a083-96b4115c1740
            - cell "mw-visual-ZpxAzy"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796474143675 — restyle the toolbar mw-visual-DUsqcn default captured 3 d ago":
            - cell "Visual demo item 1796474143675 — restyle the toolbar":
              - link "Visual demo item 1796474143675 — restyle the toolbar":
                - /url: /work/b0e011da-63f4-440a-bf5d-e89a5f06523a
            - cell "mw-visual-DUsqcn"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796474070518 — restyle the toolbar mw-visual-HbEopz default captured 3 d ago":
            - cell "Visual demo item 1796474070518 — restyle the toolbar":
              - link "Visual demo item 1796474070518 — restyle the toolbar":
                - /url: /work/02af3cfc-e4f9-4662-8494-1c652c455c84
            - cell "mw-visual-HbEopz"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item 1796474044238 — restyle the toolbar mw-visual-cz0aVt default captured 3 d ago":
            - cell "Visual demo item 1796474044238 — restyle the toolbar":
              - link "Visual demo item 1796474044238 — restyle the toolbar":
                - /url: /work/baaac2fa-46ba-4cb0-86fc-23cb14dcecee
            - cell "mw-visual-cz0aVt"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item — restyle the toolbar mw-visual-o7H0Zm default captured 3 d ago":
            - cell "Visual demo item — restyle the toolbar":
              - link "Visual demo item — restyle the toolbar":
                - /url: /work/0040800e-fea1-4504-bc27-a0fbc9396abf
            - cell "mw-visual-o7H0Zm"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "Visual demo item — restyle the toolbar mw-visual-7qRdiR default captured 3 d ago":
            - cell "Visual demo item — restyle the toolbar":
              - link "Visual demo item — restyle the toolbar":
                - /url: /work/26dd63cf-6324-4520-a1d6-95c3030524a3
            - cell "mw-visual-7qRdiR"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "E2E Project 1796473120312 work — default captured 3 d ago":
            - cell "E2E Project 1796473120312 work":
              - link "E2E Project 1796473120312 work":
                - /url: /work/186a4a77-6365-4c44-b6af-4facd97eaba6
            - cell "—"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "E2E Project 1796473039917 work — default captured 3 d ago":
            - cell "E2E Project 1796473039917 work":
              - link "E2E Project 1796473039917 work":
                - /url: /work/9bbe8234-c286-40de-9dcf-143721ae0be6
            - cell "—"
            - cell "default"
            - cell "captured"
            - cell "3 d ago"
          - row "E2E lifecycle 1796398967657 real blocker — default captured 4 d ago":
            - cell "E2E lifecycle 1796398967657 real blocker":
              - link "E2E lifecycle 1796398967657 real blocker":
                - /url: /work/2bb64209-36e5-4b5c-8c91-fd635acc0529
            - cell "—"
            - cell "default"
            - cell "captured"
            - cell "4 d ago"
          - row "E2E lifecycle 1796398967657 — bugfix queued 4 d ago":
            - cell "E2E lifecycle 1796398967657":
              - link "E2E lifecycle 1796398967657":
                - /url: /work/0cf659a8-c827-4fb0-90d1-ee2e402bd2b4
            - cell "—"
            - cell "bugfix"
            - cell "queued"
            - cell "4 d ago"
          - row "E2E lifecycle 1796398920109 — bugfix queued 4 d ago":
            - cell "E2E lifecycle 1796398920109":
              - link "E2E lifecycle 1796398920109":
                - /url: /work/7c97f90e-6fbc-4ce5-973f-9b6e05426605
            - cell "—"
            - cell "bugfix"
            - cell "queued"
            - cell "4 d ago"
          - row "E2E lifecycle 1796398837180 — bugfix queued 4 d ago":
            - cell "E2E lifecycle 1796398837180":
              - link "E2E lifecycle 1796398837180":
                - /url: /work/d1d20534-b2d1-43c5-a17d-68e221a6e5f9
            - cell "—"
            - cell "bugfix"
            - cell "queued"
            - cell "4 d ago"
          - row "E2E lifecycle 1796398732373 real blocker — default captured 4 d ago":
            - cell "E2E lifecycle 1796398732373 real blocker":
              - link "E2E lifecycle 1796398732373 real blocker":
                - /url: /work/66ac587b-69a7-4fa6-b063-927b297385ec
            - cell "—"
            - cell "default"
            - cell "captured"
            - cell "4 d ago"
          - row "E2E lifecycle 1796398732373 — bugfix queued 4 d ago":
            - cell "E2E lifecycle 1796398732373":
              - link "E2E lifecycle 1796398732373":
                - /url: /work/99b10065-d1fc-41aa-b67b-c50cee473008
            - cell "—"
            - cell "bugfix"
            - cell "queued"
            - cell "4 d ago"
          - row "E2E lifecycle 1796398647335 — bugfix queued 4 d ago":
            - cell "E2E lifecycle 1796398647335":
              - link "E2E lifecycle 1796398647335":
                - /url: /work/a3ec2bd8-0cf1-44d2-bbb5-60d5cb50f46c
            - cell "—"
            - cell "bugfix"
            - cell "queued"
            - cell "4 d ago"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import fs from 'node:fs';
  3  | import path from 'node:path';
  4  | import { MonsterApp } from './pages/MonsterApp';
  5  | 
  6  | // The visual pass: one full-page screenshot per view, written to e2e/screenshots/ for vision
  7  | // review. State is seeded so no view reads as an empty shell: a registered project, items in
  8  | // several states, a note, and a chief session with one exchange.
  9  | 
  10 | const SHOTS = path.resolve('e2e/screenshots');
  11 | 
  12 | async function shot(page: import('@playwright/test').Page, name: string) {
  13 | 	await page.waitForTimeout(400); // let polls and SSE settle
  14 | 	fs.mkdirSync(SHOTS, { recursive: true });
  15 | 	await page.screenshot({ fullPage: true, path: path.join(SHOTS, `${name}.png`) });
  16 | }
  17 | 
  18 | test('every view renders its content', async ({ page, request }) => {
  19 | 	const app = new MonsterApp(page);
  20 | 	const VISUAL_TITLE = `Visual demo item ${Date.now()} — restyle the toolbar`;
  21 | 	const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-visual-'));
  22 | 
  23 | 	// state: a registered project, an item against it, a note, a dropped item
  24 | 	const PROJECT = `Visual Demo ${Date.now()}`;
  25 | 	const reg = await request.post('/api/projects', { data: { name: PROJECT, path: repo } });
  26 | 	expect(reg.ok(), await reg.text()).toBeTruthy();
  27 | 	const filed = await request.post('/api/intake', {
  28 | 		data: {
  29 | 			title: VISUAL_TITLE,
  30 | 			spec: 'A seeded item so the item view has real content in the screenshot.',
  31 | 			targetProject: repo
  32 | 		}
  33 | 	});
  34 | 	const item = (await filed.json()) as { publicId: string };
  35 | 	await request.post(`/api/items/${item.publicId}/note`, { data: { text: 'seeded operator note' } });
  36 | 	const second = await request.post('/api/intake', { data: { title: 'Dropped demo', spec: 'Seeded, then closed for the Closed tab.' } });
  37 | 	await request.post(`/api/items/${((await second.json()) as { publicId: string }).publicId}/drop`);
  38 | 
  39 | 	// 1 — Chief (blank start: greeting, composer, Sessions button)
  40 | 	await page.goto('/');
  41 | 	await expect(page.getByRole('heading', { name: 'What is on your mind?' })).toBeVisible();
  42 | 	await shot(page, '01-chief-blank');
  43 | 
  44 | 	// 2 — Sessions drawer open
  45 | 	await page.getByRole('button', { name: 'Sessions' }).click();
  46 | 	await expect(page.getByRole('dialog')).toBeVisible();
  47 | 	await shot(page, '02-sessions-drawer');
  48 | 	await page.keyboard.press('Escape');
  49 | 
  50 | 	// 3 — Inbox, Open tab
  51 | 	await page.goto('/inbox?tab=open');
  52 | 	await expect(app.row(VISUAL_TITLE)).toBeVisible();
  53 | 	await shot(page, '03-inbox-open');
  54 | 
  55 | 	// 4 — Item detail
  56 | 	await page.goto(`/work/${item.publicId}`);
  57 | 	await expect(page.getByRole('heading', { level: 1 })).toContainText(VISUAL_TITLE);
  58 | 	await shot(page, '04-item');
  59 | 
  60 | 	// 5 — Intake form
  61 | 	await page.goto('/inbox/new');
> 62 | 	await expect(page.getByRole('heading', { name: 'File a work item' })).toBeVisible();
     |                                                                        ^ Error: expect(locator).toBeVisible() failed
  63 | 	await shot(page, '05-intake');
  64 | 
  65 | 	// 6 — Sessions page
  66 | 	await page.goto('/sessions');
  67 | 	await expect(page.getByRole('heading', { name: 'Sessions' })).toBeVisible();
  68 | 	await shot(page, '06-sessions-page');
  69 | 
  70 | 	// 7 — Projects page with the registered folder + insights
  71 | 	await page.goto('/projects');
  72 | 	await expect(page.getByRole('cell', { name: PROJECT })).toBeVisible();
  73 | 	await shot(page, '07-projects');
  74 | 
  75 | 	// 8 — Settings (Checks tab is the default system-check view)
  76 | 	await page.goto('/settings');
  77 | 	await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  78 | 	await shot(page, '08-settings');
  79 | });
  80 | 
  81 | import os from 'node:os';
  82 | 
```