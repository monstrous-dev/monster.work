# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: projects.spec.ts >> register a folder, manage it, and file work against it
- Location: e2e\projects.spec.ts:9:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Browse…' })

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
      - generic [ref=e52]:
        - generic [ref=e53]:
          - text: Registry
          - heading "Projects" [level=1] [ref=e54]
          - generic [ref=e55]: Work only happens in registered folders. Register one, then file against it anywhere.
        - button "New project" [ref=e57] [cursor=pointer]
      - table "Registered projects with their insights" [ref=e59]:
        - caption [ref=e60]: Registered projects with their insights
        - rowgroup [ref=e61]:
          - row [ref=e62]:
            - columnheader "Project" [ref=e63]
            - columnheader "Work" [ref=e64]
            - columnheader "Runs" [ref=e65]
            - columnheader "Last activity" [ref=e66]
            - columnheader "Status" [ref=e67]
            - columnheader "Actions" [ref=e68]
        - rowgroup [ref=e69]:
          - row [ref=e70]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-Y36C6I" [ref=e71]:
              - strong [ref=e72]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-Y36C6I" [ref=e73]
              - textbox "Dev command for E2E gate scratch" [ref=e75]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e76]
            - cell "1 run" [ref=e77]
            - cell "3 d ago" [ref=e78]
            - cell "quiet" [ref=e79]
            - cell [ref=e80]:
              - button "Unregister" [ref=e81] [cursor=pointer]
          - row [ref=e82]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-6sFZMI" [ref=e83]:
              - strong [ref=e84]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-6sFZMI" [ref=e85]
              - textbox "Dev command for E2E gate scratch" [ref=e87]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e88]
            - cell "1 run" [ref=e89]
            - cell "3 d ago" [ref=e90]
            - cell "quiet" [ref=e91]
            - cell [ref=e92]:
              - button "Unregister" [ref=e93] [cursor=pointer]
          - row [ref=e94]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-dSFPNn" [ref=e95]:
              - strong [ref=e96]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-dSFPNn" [ref=e97]
              - textbox "Dev command for E2E gate scratch" [ref=e99]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e100]
            - cell "1 run" [ref=e101]
            - cell "3 d ago" [ref=e102]
            - cell "quiet" [ref=e103]
            - cell [ref=e104]:
              - button "Unregister" [ref=e105] [cursor=pointer]
          - row [ref=e106]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-wdFc6B" [ref=e107]:
              - strong [ref=e108]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-wdFc6B" [ref=e109]
              - textbox "Dev command for E2E gate scratch" [ref=e111]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e112]
            - cell "1 run" [ref=e113]
            - cell "3 d ago" [ref=e114]
            - cell "quiet" [ref=e115]
            - cell [ref=e116]:
              - button "Unregister" [ref=e117] [cursor=pointer]
          - row [ref=e118]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-1YhIkP" [ref=e119]:
              - strong [ref=e120]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-1YhIkP" [ref=e121]
              - textbox "Dev command for E2E gate scratch" [ref=e123]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e124]
            - cell "1 run" [ref=e125]
            - cell "3 d ago" [ref=e126]
            - cell "quiet" [ref=e127]
            - cell [ref=e128]:
              - button "Unregister" [ref=e129] [cursor=pointer]
          - row [ref=e130]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-x4iMhc" [ref=e131]:
              - strong [ref=e132]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-x4iMhc" [ref=e133]
              - textbox "Dev command for E2E gate scratch" [ref=e135]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e136]
            - cell "1 run" [ref=e137]
            - cell "3 d ago" [ref=e138]
            - cell "quiet" [ref=e139]
            - cell [ref=e140]:
              - button "Unregister" [ref=e141] [cursor=pointer]
          - row [ref=e142]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-y9vN5p" [ref=e143]:
              - strong [ref=e144]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-y9vN5p" [ref=e145]
              - textbox "Dev command for E2E gate scratch" [ref=e147]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e148]
            - cell "1 run" [ref=e149]
            - cell "3 d ago" [ref=e150]
            - cell "quiet" [ref=e151]
            - cell [ref=e152]:
              - button "Unregister" [ref=e153] [cursor=pointer]
          - row [ref=e154]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-2I2B5I" [ref=e155]:
              - strong [ref=e156]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-2I2B5I" [ref=e157]
              - textbox "Dev command for E2E gate scratch" [ref=e159]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e160]
            - cell "1 run" [ref=e161]
            - cell "3 d ago" [ref=e162]
            - cell "quiet" [ref=e163]
            - cell [ref=e164]:
              - button "Unregister" [ref=e165] [cursor=pointer]
          - row [ref=e166]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-IwSRjd" [ref=e167]:
              - strong [ref=e168]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-IwSRjd" [ref=e169]
              - textbox "Dev command for E2E gate scratch" [ref=e171]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e172]
            - cell "1 run" [ref=e173]
            - cell "3 d ago" [ref=e174]
            - cell "quiet" [ref=e175]
            - cell [ref=e176]:
              - button "Unregister" [ref=e177] [cursor=pointer]
          - row [ref=e178]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Z90ZFd" [ref=e179]:
              - strong [ref=e180]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Z90ZFd" [ref=e181]
              - textbox "Dev command for E2E gate scratch" [ref=e183]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e184]
            - cell "1 run" [ref=e185]
            - cell "3 d ago" [ref=e186]
            - cell "quiet" [ref=e187]
            - cell [ref=e188]:
              - button "Unregister" [ref=e189] [cursor=pointer]
          - row [ref=e190]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-zQKH2c" [ref=e191]:
              - strong [ref=e192]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-zQKH2c" [ref=e193]
              - textbox "Dev command for E2E gate scratch" [ref=e195]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e196]
            - cell "1 run" [ref=e197]
            - cell "3 d ago" [ref=e198]
            - cell "quiet" [ref=e199]
            - cell [ref=e200]:
              - button "Unregister" [ref=e201] [cursor=pointer]
          - row [ref=e202]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Qdffya" [ref=e203]:
              - strong [ref=e204]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Qdffya" [ref=e205]
              - textbox "Dev command for E2E gate scratch" [ref=e207]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e208]
            - cell "1 run" [ref=e209]
            - cell "3 d ago" [ref=e210]
            - cell "quiet" [ref=e211]
            - cell [ref=e212]:
              - button "Unregister" [ref=e213] [cursor=pointer]
          - row [ref=e214]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-6OhLoi" [ref=e215]:
              - strong [ref=e216]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-6OhLoi" [ref=e217]
              - textbox "Dev command for E2E gate scratch" [ref=e219]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e220]
            - cell "1 run" [ref=e221]
            - cell "3 d ago" [ref=e222]
            - cell "quiet" [ref=e223]
            - cell [ref=e224]:
              - button "Unregister" [ref=e225] [cursor=pointer]
          - row [ref=e226]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-BjV2c3" [ref=e227]:
              - strong [ref=e228]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-BjV2c3" [ref=e229]
              - textbox "Dev command for E2E gate scratch" [ref=e231]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e232]
            - cell "1 run" [ref=e233]
            - cell "3 d ago" [ref=e234]
            - cell "quiet" [ref=e235]
            - cell [ref=e236]:
              - button "Unregister" [ref=e237] [cursor=pointer]
          - row [ref=e238]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-1gxkfN" [ref=e239]:
              - strong [ref=e240]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-1gxkfN" [ref=e241]
              - textbox "Dev command for E2E gate scratch" [ref=e243]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e244]
            - cell "1 run" [ref=e245]
            - cell "3 d ago" [ref=e246]
            - cell "quiet" [ref=e247]
            - cell [ref=e248]:
              - button "Unregister" [ref=e249] [cursor=pointer]
          - row [ref=e250]:
            - cell "E2E Project 1796473039917 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e251]:
              - strong [ref=e252]: E2E Project 1796473039917
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e253]
              - textbox "Dev command for E2E Project 1796473039917" [ref=e255]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e256]
            - cell "0 runs" [ref=e257]
            - cell "—" [ref=e258]
            - cell "quiet" [ref=e259]
            - cell [ref=e260]:
              - button "Unregister" [ref=e261] [cursor=pointer]
          - row [ref=e262]:
            - cell "E2E Project 1796473090916 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e263]:
              - strong [ref=e264]: E2E Project 1796473090916
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e265]
              - textbox "Dev command for E2E Project 1796473090916" [ref=e267]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e268]
            - cell "0 runs" [ref=e269]
            - cell "—" [ref=e270]
            - cell "quiet" [ref=e271]
            - cell [ref=e272]:
              - button "Unregister" [ref=e273] [cursor=pointer]
          - row [ref=e274]:
            - cell "E2E Project 1796476224941 again C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e275]:
              - strong [ref=e276]: E2E Project 1796476224941 again
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e277]
              - textbox "Dev command for E2E Project 1796476224941 again" [ref=e279]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e280]
            - cell "0 runs" [ref=e281]
            - cell "3 d ago" [ref=e282]
            - cell "1 in flight" [ref=e283]
            - cell [ref=e286]:
              - button "Unregister" [ref=e287] [cursor=pointer]
          - row [ref=e288]:
            - cell "Gauntlet Demo 1796744237589 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e289]:
              - strong [ref=e290]: Gauntlet Demo 1796744237589
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e291]
              - textbox "Dev command for Gauntlet Demo 1796744237589" [ref=e293]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e294]
            - cell "0 runs" [ref=e295]
            - cell "3 h ago" [ref=e296]
            - cell "2 in flight" [ref=e297]
            - cell [ref=e300]:
              - button "Unregister" [ref=e301] [cursor=pointer]
          - row [ref=e302]:
            - cell "Gauntlet Demo 1796744933457 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e303]:
              - strong [ref=e304]: Gauntlet Demo 1796744933457
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e305]
              - textbox "Dev command for Gauntlet Demo 1796744933457" [ref=e307]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e308]
            - cell "0 runs" [ref=e309]
            - cell "3 h ago" [ref=e310]
            - cell "2 in flight" [ref=e311]
            - cell [ref=e314]:
              - button "Unregister" [ref=e315] [cursor=pointer]
          - row [ref=e316]:
            - cell "Gauntlet Demo 1796744980793 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e317]:
              - strong [ref=e318]: Gauntlet Demo 1796744980793
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e319]
              - textbox "Dev command for Gauntlet Demo 1796744980793" [ref=e321]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e322]
            - cell "0 runs" [ref=e323]
            - cell "3 h ago" [ref=e324]
            - cell "2 in flight" [ref=e325]
            - cell [ref=e328]:
              - button "Unregister" [ref=e329] [cursor=pointer]
          - row [ref=e330]:
            - cell "Gauntlet Demo 1796745042032 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e331]:
              - strong [ref=e332]: Gauntlet Demo 1796745042032
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e333]
              - textbox "Dev command for Gauntlet Demo 1796745042032" [ref=e335]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e336]
            - cell "0 runs" [ref=e337]
            - cell "3 h ago" [ref=e338]
            - cell "2 in flight" [ref=e339]
            - cell [ref=e342]:
              - button "Unregister" [ref=e343] [cursor=pointer]
          - row [ref=e344]:
            - cell "Gauntlet Demo 1796752148414 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e345]:
              - strong [ref=e346]: Gauntlet Demo 1796752148414
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e347]
              - textbox "Dev command for Gauntlet Demo 1796752148414" [ref=e349]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e350]
            - cell "0 runs" [ref=e351]
            - cell "49 min ago" [ref=e352]
            - cell "2 in flight" [ref=e353]
            - cell [ref=e356]:
              - button "Unregister" [ref=e357] [cursor=pointer]
          - row [ref=e358]:
            - cell "Gauntlet Demo 1796752734724 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e359]:
              - strong [ref=e360]: Gauntlet Demo 1796752734724
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e361]
              - textbox "Dev command for Gauntlet Demo 1796752734724" [ref=e363]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e364]
            - cell "0 runs" [ref=e365]
            - cell "40 min ago" [ref=e366]
            - cell "2 in flight" [ref=e367]
            - cell [ref=e370]:
              - button "Unregister" [ref=e371] [cursor=pointer]
          - row [ref=e372]:
            - cell "Gauntlet Demo 1796753249794 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e373]:
              - strong [ref=e374]: Gauntlet Demo 1796753249794
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e375]
              - textbox "Dev command for Gauntlet Demo 1796753249794" [ref=e377]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e378]
            - cell "0 runs" [ref=e379]
            - cell "31 min ago" [ref=e380]
            - cell "2 in flight" [ref=e381]
            - cell [ref=e384]:
              - button "Unregister" [ref=e385] [cursor=pointer]
          - row [ref=e386]:
            - cell "Gauntlet Demo 1796753373446 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e387]:
              - strong [ref=e388]: Gauntlet Demo 1796753373446
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e389]
              - textbox "Dev command for Gauntlet Demo 1796753373446" [ref=e391]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e392]
            - cell "0 runs" [ref=e393]
            - cell "29 min ago" [ref=e394]
            - cell "2 in flight" [ref=e395]
            - cell [ref=e398]:
              - button "Unregister" [ref=e399] [cursor=pointer]
          - row [ref=e400]:
            - cell "Gauntlet Demo 1796753442423 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e401]:
              - strong [ref=e402]: Gauntlet Demo 1796753442423
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e403]
              - textbox "Dev command for Gauntlet Demo 1796753442423" [ref=e405]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e406]
            - cell "0 runs" [ref=e407]
            - cell "28 min ago" [ref=e408]
            - cell "2 in flight" [ref=e409]
            - cell [ref=e412]:
              - button "Unregister" [ref=e413] [cursor=pointer]
          - row [ref=e414]:
            - cell "Gauntlet Demo 1796753626918 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e415]:
              - strong [ref=e416]: Gauntlet Demo 1796753626918
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e417]
              - textbox "Dev command for Gauntlet Demo 1796753626918" [ref=e419]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e420]
            - cell "0 runs" [ref=e421]
            - cell "25 min ago" [ref=e422]
            - cell "2 in flight" [ref=e423]
            - cell [ref=e426]:
              - button "Unregister" [ref=e427] [cursor=pointer]
          - row [ref=e428]:
            - cell "Gauntlet Demo 1796755058267 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e429]:
              - strong [ref=e430]: Gauntlet Demo 1796755058267
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e431]
              - textbox "Dev command for Gauntlet Demo 1796755058267" [ref=e433]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e434]
            - cell "0 runs" [ref=e435]
            - cell "1 min ago" [ref=e436]
            - cell "2 in flight" [ref=e437]
            - cell [ref=e440]:
              - button "Unregister" [ref=e441] [cursor=pointer]
          - row [ref=e442]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e443]:
              - strong [ref=e444]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e445]
              - textbox "Dev command for Visual Demo" [ref=e447]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e448]
            - cell "0 runs" [ref=e449]
            - cell "3 d ago" [ref=e450]
            - cell "1 in flight" [ref=e451]
            - cell [ref=e454]:
              - button "Unregister" [ref=e455] [cursor=pointer]
          - row [ref=e456]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e457]:
              - strong [ref=e458]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e459]
              - textbox "Dev command for Visual Demo" [ref=e461]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e462]
            - cell "0 runs" [ref=e463]
            - cell "3 d ago" [ref=e464]
            - cell "1 in flight" [ref=e465]
            - cell [ref=e468]:
              - button "Unregister" [ref=e469] [cursor=pointer]
          - row [ref=e470]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e471]:
              - strong [ref=e472]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e473]
              - textbox "Dev command for Visual Demo" [ref=e475]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e476]
            - cell "0 runs" [ref=e477]
            - cell "3 d ago" [ref=e478]
            - cell "1 in flight" [ref=e479]
            - cell [ref=e482]:
              - button "Unregister" [ref=e483] [cursor=pointer]
          - row [ref=e484]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e485]:
              - strong [ref=e486]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e487]
              - textbox "Dev command for Visual Demo" [ref=e489]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e490]
            - cell "0 runs" [ref=e491]
            - cell "3 d ago" [ref=e492]
            - cell "1 in flight" [ref=e493]
            - cell [ref=e496]:
              - button "Unregister" [ref=e497] [cursor=pointer]
          - row [ref=e498]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e499]:
              - strong [ref=e500]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e501]
              - textbox "Dev command for Visual Demo" [ref=e503]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e504]
            - cell "0 runs" [ref=e505]
            - cell "3 d ago" [ref=e506]
            - cell "1 in flight" [ref=e507]
            - cell [ref=e510]:
              - button "Unregister" [ref=e511] [cursor=pointer]
          - row [ref=e512]:
            - cell "Visual Demo 1796474178224 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e513]:
              - strong [ref=e514]: Visual Demo 1796474178224
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e515]
              - textbox "Dev command for Visual Demo 1796474178224" [ref=e517]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e518]
            - cell "0 runs" [ref=e519]
            - cell "3 d ago" [ref=e520]
            - cell "1 in flight" [ref=e521]
            - cell [ref=e524]:
              - button "Unregister" [ref=e525] [cursor=pointer]
          - row [ref=e526]:
            - cell "Visual Demo 1796474235219 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e527]:
              - strong [ref=e528]: Visual Demo 1796474235219
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e529]
              - textbox "Dev command for Visual Demo 1796474235219" [ref=e531]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e532]
            - cell "0 runs" [ref=e533]
            - cell "3 d ago" [ref=e534]
            - cell "1 in flight" [ref=e535]
            - cell [ref=e538]:
              - button "Unregister" [ref=e539] [cursor=pointer]
          - row [ref=e540]:
            - cell "Visual Demo 1796474383537 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e541]:
              - strong [ref=e542]: Visual Demo 1796474383537
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e543]
              - textbox "Dev command for Visual Demo 1796474383537" [ref=e545]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e546]
            - cell "0 runs" [ref=e547]
            - cell "3 d ago" [ref=e548]
            - cell "1 in flight" [ref=e549]
            - cell [ref=e552]:
              - button "Unregister" [ref=e553] [cursor=pointer]
          - row [ref=e554]:
            - cell "Visual Demo 1796474428104 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e555]:
              - strong [ref=e556]: Visual Demo 1796474428104
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e557]
              - textbox "Dev command for Visual Demo 1796474428104" [ref=e559]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e560]
            - cell "0 runs" [ref=e561]
            - cell "3 d ago" [ref=e562]
            - cell "1 in flight" [ref=e563]
            - cell [ref=e566]:
              - button "Unregister" [ref=e567] [cursor=pointer]
          - row [ref=e568]:
            - cell "Visual Demo 1796474480972 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e569]:
              - strong [ref=e570]: Visual Demo 1796474480972
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e571]
              - textbox "Dev command for Visual Demo 1796474480972" [ref=e573]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e574]
            - cell "0 runs" [ref=e575]
            - cell "3 d ago" [ref=e576]
            - cell "1 in flight" [ref=e577]
            - cell [ref=e580]:
              - button "Unregister" [ref=e581] [cursor=pointer]
          - row [ref=e582]:
            - cell "Visual Demo 1796474519879 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e583]:
              - strong [ref=e584]: Visual Demo 1796474519879
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e585]
              - textbox "Dev command for Visual Demo 1796474519879" [ref=e587]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e588]
            - cell "0 runs" [ref=e589]
            - cell "3 d ago" [ref=e590]
            - cell "1 in flight" [ref=e591]
            - cell [ref=e594]:
              - button "Unregister" [ref=e595] [cursor=pointer]
          - row [ref=e596]:
            - cell "Visual Demo 1796475227314 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e597]:
              - strong [ref=e598]: Visual Demo 1796475227314
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e599]
              - textbox "Dev command for Visual Demo 1796475227314" [ref=e601]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e602]
            - cell "0 runs" [ref=e603]
            - cell "3 d ago" [ref=e604]
            - cell "1 in flight" [ref=e605]
            - cell [ref=e608]:
              - button "Unregister" [ref=e609] [cursor=pointer]
          - row [ref=e610]:
            - cell "Visual Demo 1796476107383 C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e611]:
              - strong [ref=e612]: Visual Demo 1796476107383
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e613]
              - textbox "Dev command for Visual Demo 1796476107383" [ref=e615]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e616]
            - cell "0 runs" [ref=e617]
            - cell "3 d ago" [ref=e618]
            - cell "1 in flight" [ref=e619]
            - cell [ref=e622]:
              - button "Unregister" [ref=e623] [cursor=pointer]
          - row [ref=e624]:
            - cell "Visual Demo 1796476264244 C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e625]:
              - strong [ref=e626]: Visual Demo 1796476264244
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e627]
              - textbox "Dev command for Visual Demo 1796476264244" [ref=e629]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e630]
            - cell "0 runs" [ref=e631]
            - cell "3 d ago" [ref=e632]
            - cell "1 in flight" [ref=e633]
            - cell [ref=e636]:
              - button "Unregister" [ref=e637] [cursor=pointer]
          - row [ref=e638]:
            - cell "Visual Demo 1796476659471 C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e639]:
              - strong [ref=e640]: Visual Demo 1796476659471
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e641]
              - textbox "Dev command for Visual Demo 1796476659471" [ref=e643]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e644]
            - cell "0 runs" [ref=e645]
            - cell "3 d ago" [ref=e646]
            - cell "1 in flight" [ref=e647]
            - cell [ref=e650]:
              - button "Unregister" [ref=e651] [cursor=pointer]
          - row [ref=e652]:
            - cell "Visual Demo 1796476696752 C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e653]:
              - strong [ref=e654]: Visual Demo 1796476696752
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e655]
              - textbox "Dev command for Visual Demo 1796476696752" [ref=e657]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e658]
            - cell "0 runs" [ref=e659]
            - cell "3 d ago" [ref=e660]
            - cell "1 in flight" [ref=e661]
            - cell [ref=e664]:
              - button "Unregister" [ref=e665] [cursor=pointer]
          - row [ref=e666]:
            - cell "Visual Demo 1796476717684 C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e667]:
              - strong [ref=e668]: Visual Demo 1796476717684
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e669]
              - textbox "Dev command for Visual Demo 1796476717684" [ref=e671]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e672]
            - cell "0 runs" [ref=e673]
            - cell "3 d ago" [ref=e674]
            - cell "1 in flight" [ref=e675]
            - cell [ref=e678]:
              - button "Unregister" [ref=e679] [cursor=pointer]
          - row [ref=e680]:
            - cell "Visual Demo 1796476762208 C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e681]:
              - strong [ref=e682]: Visual Demo 1796476762208
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e683]
              - textbox "Dev command for Visual Demo 1796476762208" [ref=e685]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e686]
            - cell "0 runs" [ref=e687]
            - cell "3 d ago" [ref=e688]
            - cell "1 in flight" [ref=e689]
            - cell [ref=e692]:
              - button "Unregister" [ref=e693] [cursor=pointer]
          - row [ref=e694]:
            - cell "Visual Demo 1796478430655 C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e695]:
              - strong [ref=e696]: Visual Demo 1796478430655
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e697]
              - textbox "Dev command for Visual Demo 1796478430655" [ref=e699]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e700]
            - cell "0 runs" [ref=e701]
            - cell "3 d ago" [ref=e702]
            - cell "1 in flight" [ref=e703]
            - cell [ref=e706]:
              - button "Unregister" [ref=e707] [cursor=pointer]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import fs from 'node:fs';
  3  | import os from 'node:os';
  4  | import path from 'node:path';
  5  | 
  6  | // The project registry, end to end: register a folder, see it with its insights, work refuses an
  7  | // unregistered folder. This is the gate that makes Chief's context real.
  8  | 
  9  | test('register a folder, manage it, and file work against it', async ({ page, request }) => {
  10 | 	const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'mw-e2e-project-'));
  11 | 	const name = `E2E Project ${Date.now()}`;
  12 | 
  13 | 	// The OS folder picker: intercepted — no real dialog in CI. A picked folder fills the input
  14 | 	// and auto-names the project; a closed dialog changes nothing.
  15 | 	await page.goto('/projects');
  16 | 	await page.route('**/api/projects/pick', (route) =>
  17 | 		route.fulfill({ status: 200, body: JSON.stringify({ picked: path.join(repo, 'picked') }) })
  18 | 	);
> 19 | 	await page.getByRole('button', { name: 'Browse…' }).click();
     |                                                      ^ Error: locator.click: Test timeout of 30000ms exceeded.
  20 | 	await expect(page.getByLabel('Folder')).toHaveValue(path.join(repo, 'picked'));
  21 | 	await expect(page.getByLabel('Name', { exact: true })).toHaveValue('picked');
  22 | 	await page.route('**/api/projects/pick', (route) =>
  23 | 		route.fulfill({ status: 200, body: JSON.stringify({ picked: null }) })
  24 | 	);
  25 | 	await page.getByRole('button', { name: 'Browse…' }).click();
  26 | 	await expect(page.getByLabel('Folder')).toHaveValue(path.join(repo, 'picked'));
  27 | 
  28 | 	// Register through the page's own form.
  29 | 	await page.goto('/projects');
  30 | 	await page.getByLabel('Name', { exact: true }).fill(name);
  31 | 	// the Folder field's accessible name includes its help line — match the prefix
  32 | 	await page.getByLabel('Folder').fill(repo);
  33 | 	await page.getByRole('button', { name: 'Register project' }).click();
  34 | 	await expect(page.getByRole('cell', { name })).toBeVisible();
  35 | 
  36 | 	// Insights columns exist and read sanely for a fresh project (scoped: earlier runs leave rows).
  37 | 	const freshRow = page.getByRole('row', { name: new RegExp(name) });
  38 | 	await expect(freshRow.getByRole('cell', { name: /0 active · 0 total/ })).toBeVisible();
  39 | 
  40 | 	// Intake accepts the registered folder…
  41 | 	const filed = await request.post('/api/intake', {
  42 | 		data: {
  43 | 			title: `${name} work`,
  44 | 			spec: 'Filed against a registered project to prove the gate accepts it.',
  45 | 			targetProject: repo
  46 | 		}
  47 | 	});
  48 | 	expect(filed.ok(), await filed.text()).toBeTruthy();
  49 | 
  50 | 	// …and refuses the same work against an unregistered folder.
  51 | 	const unregistered = path.join(os.tmpdir(), 'mw-e2e-not-registered');
  52 | 	const refused = await request.post('/api/intake', {
  53 | 		data: {
  54 | 			title: `${name} ghost`,
  55 | 			spec: 'Filed against an unregistered folder to prove the gate refuses it.',
  56 | 			targetProject: unregistered
  57 | 		}
  58 | 	});
  59 | 	expect(refused.status()).toBe(400);
  60 | 	expect(await refused.json()).toMatchObject({ error: expect.stringContaining('not registered') });
  61 | 
  62 | 	// Disconnect with live work: allowed — nothing is deleted, the data just hides. The page
  63 | 	// confirms with a native dialog.
  64 | 	const row = page.getByRole('row', { name: new RegExp(name) });
  65 | 	page.on('dialog', (d) => d.accept());
  66 | 	await row.getByRole('button', { name: 'Unregister' }).click();
  67 | 	await expect(page.getByRole('cell', { name })).toBeHidden();
  68 | 
  69 | 	// The disconnected item stays in the ledger (out of sight) — its deep link still answers.
  70 | 	const filedItem = (await filed.json()) as { publicId: string };
  71 | 	const still = await request.get(`/api/items/${filedItem.publicId}`);
  72 | 	expect(still.status(), 'disconnect never deletes').toBe(200);
  73 | 	const again = await request.post('/api/projects', { data: { name: `${name} again`, path: repo } });
  74 | 	expect(again.status(), await again.text()).toBe(201); // disconnect freed the folder: re-register succeeds
  75 | 	await page.reload();
  76 | 	await expect(page.getByRole('cell', { name: `${name} again` })).toBeVisible();
  77 | 
  78 | 	// Clean up: drop the item, then unregister again so reruns stay clean.
  79 | 	await request.post(`/api/items/${filedItem.publicId}/drop`);
  80 | 	const row2 = page.getByRole('row', { name: new RegExp(`${name} again`) });
  81 | 	await row2.getByRole('button', { name: 'Unregister' }).click();
  82 | 	await expect(page.getByRole('cell', { name: `${name} again` })).toBeHidden();
  83 | });
  84 | 
```