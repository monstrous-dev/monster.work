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
      - link "Inbox, 43 unread" [ref=e14] [cursor=pointer]:
        - /url: /inbox
        - generic [aria-hidden] [ref=e18]: "43"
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
      - generic [ref=e50]:
        - generic [ref=e51]:
          - text: Registry
          - heading "Projects" [level=1] [ref=e52]
          - generic [ref=e53]: Work only happens in registered folders. Register one, then file against it anywhere.
        - button "New project" [ref=e55] [cursor=pointer]
      - table "Registered projects with their insights" [ref=e56]:
        - caption [ref=e57]: Registered projects with their insights
        - rowgroup [ref=e58]:
          - row [ref=e59]:
            - columnheader "Project" [ref=e60]
            - columnheader "Work" [ref=e61]
            - columnheader "Runs" [ref=e62]
            - columnheader "Last activity" [ref=e63]
            - columnheader "Status" [ref=e64]
            - columnheader "Actions" [ref=e65]
        - rowgroup [ref=e66]:
          - row [ref=e67]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-Y36C6I" [ref=e68]:
              - strong [ref=e69]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-Y36C6I" [ref=e70]
              - textbox "Dev command for E2E gate scratch" [ref=e72]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e73]
            - cell "1 run" [ref=e74]
            - cell "3 d ago" [ref=e75]
            - cell "quiet" [ref=e76]
            - cell [ref=e77]:
              - button "Unregister" [ref=e78] [cursor=pointer]
          - row [ref=e79]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-6sFZMI" [ref=e80]:
              - strong [ref=e81]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-6sFZMI" [ref=e82]
              - textbox "Dev command for E2E gate scratch" [ref=e84]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e85]
            - cell "1 run" [ref=e86]
            - cell "3 d ago" [ref=e87]
            - cell "quiet" [ref=e88]
            - cell [ref=e89]:
              - button "Unregister" [ref=e90] [cursor=pointer]
          - row [ref=e91]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-dSFPNn" [ref=e92]:
              - strong [ref=e93]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-dSFPNn" [ref=e94]
              - textbox "Dev command for E2E gate scratch" [ref=e96]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e97]
            - cell "1 run" [ref=e98]
            - cell "3 d ago" [ref=e99]
            - cell "quiet" [ref=e100]
            - cell [ref=e101]:
              - button "Unregister" [ref=e102] [cursor=pointer]
          - row [ref=e103]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-wdFc6B" [ref=e104]:
              - strong [ref=e105]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-wdFc6B" [ref=e106]
              - textbox "Dev command for E2E gate scratch" [ref=e108]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e109]
            - cell "1 run" [ref=e110]
            - cell "3 d ago" [ref=e111]
            - cell "quiet" [ref=e112]
            - cell [ref=e113]:
              - button "Unregister" [ref=e114] [cursor=pointer]
          - row [ref=e115]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-1YhIkP" [ref=e116]:
              - strong [ref=e117]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-1YhIkP" [ref=e118]
              - textbox "Dev command for E2E gate scratch" [ref=e120]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e121]
            - cell "1 run" [ref=e122]
            - cell "3 d ago" [ref=e123]
            - cell "quiet" [ref=e124]
            - cell [ref=e125]:
              - button "Unregister" [ref=e126] [cursor=pointer]
          - row [ref=e127]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-x4iMhc" [ref=e128]:
              - strong [ref=e129]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-x4iMhc" [ref=e130]
              - textbox "Dev command for E2E gate scratch" [ref=e132]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e133]
            - cell "1 run" [ref=e134]
            - cell "3 d ago" [ref=e135]
            - cell "quiet" [ref=e136]
            - cell [ref=e137]:
              - button "Unregister" [ref=e138] [cursor=pointer]
          - row [ref=e139]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-y9vN5p" [ref=e140]:
              - strong [ref=e141]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-y9vN5p" [ref=e142]
              - textbox "Dev command for E2E gate scratch" [ref=e144]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e145]
            - cell "1 run" [ref=e146]
            - cell "3 d ago" [ref=e147]
            - cell "quiet" [ref=e148]
            - cell [ref=e149]:
              - button "Unregister" [ref=e150] [cursor=pointer]
          - row [ref=e151]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-2I2B5I" [ref=e152]:
              - strong [ref=e153]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-2I2B5I" [ref=e154]
              - textbox "Dev command for E2E gate scratch" [ref=e156]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e157]
            - cell "1 run" [ref=e158]
            - cell "3 d ago" [ref=e159]
            - cell "quiet" [ref=e160]
            - cell [ref=e161]:
              - button "Unregister" [ref=e162] [cursor=pointer]
          - row [ref=e163]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-IwSRjd" [ref=e164]:
              - strong [ref=e165]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-IwSRjd" [ref=e166]
              - textbox "Dev command for E2E gate scratch" [ref=e168]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e169]
            - cell "1 run" [ref=e170]
            - cell "3 d ago" [ref=e171]
            - cell "quiet" [ref=e172]
            - cell [ref=e173]:
              - button "Unregister" [ref=e174] [cursor=pointer]
          - row [ref=e175]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Z90ZFd" [ref=e176]:
              - strong [ref=e177]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Z90ZFd" [ref=e178]
              - textbox "Dev command for E2E gate scratch" [ref=e180]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e181]
            - cell "1 run" [ref=e182]
            - cell "3 d ago" [ref=e183]
            - cell "quiet" [ref=e184]
            - cell [ref=e185]:
              - button "Unregister" [ref=e186] [cursor=pointer]
          - row [ref=e187]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-zQKH2c" [ref=e188]:
              - strong [ref=e189]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-zQKH2c" [ref=e190]
              - textbox "Dev command for E2E gate scratch" [ref=e192]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e193]
            - cell "1 run" [ref=e194]
            - cell "3 d ago" [ref=e195]
            - cell "quiet" [ref=e196]
            - cell [ref=e197]:
              - button "Unregister" [ref=e198] [cursor=pointer]
          - row [ref=e199]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Qdffya" [ref=e200]:
              - strong [ref=e201]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Qdffya" [ref=e202]
              - textbox "Dev command for E2E gate scratch" [ref=e204]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e205]
            - cell "1 run" [ref=e206]
            - cell "3 d ago" [ref=e207]
            - cell "quiet" [ref=e208]
            - cell [ref=e209]:
              - button "Unregister" [ref=e210] [cursor=pointer]
          - row [ref=e211]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-6OhLoi" [ref=e212]:
              - strong [ref=e213]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-6OhLoi" [ref=e214]
              - textbox "Dev command for E2E gate scratch" [ref=e216]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e217]
            - cell "1 run" [ref=e218]
            - cell "3 d ago" [ref=e219]
            - cell "quiet" [ref=e220]
            - cell [ref=e221]:
              - button "Unregister" [ref=e222] [cursor=pointer]
          - row [ref=e223]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-BjV2c3" [ref=e224]:
              - strong [ref=e225]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-BjV2c3" [ref=e226]
              - textbox "Dev command for E2E gate scratch" [ref=e228]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e229]
            - cell "1 run" [ref=e230]
            - cell "3 d ago" [ref=e231]
            - cell "quiet" [ref=e232]
            - cell [ref=e233]:
              - button "Unregister" [ref=e234] [cursor=pointer]
          - row [ref=e235]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-1gxkfN" [ref=e236]:
              - strong [ref=e237]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-1gxkfN" [ref=e238]
              - textbox "Dev command for E2E gate scratch" [ref=e240]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e241]
            - cell "1 run" [ref=e242]
            - cell "3 d ago" [ref=e243]
            - cell "quiet" [ref=e244]
            - cell [ref=e245]:
              - button "Unregister" [ref=e246] [cursor=pointer]
          - row [ref=e247]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-xiQyF6" [ref=e248]:
              - strong [ref=e249]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-xiQyF6" [ref=e250]
              - textbox "Dev command for E2E gate scratch" [ref=e252]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e253]
            - cell "1 run" [ref=e254]
            - cell "4 h ago" [ref=e255]
            - cell "quiet" [ref=e256]
            - cell [ref=e257]:
              - button "Unregister" [ref=e258] [cursor=pointer]
          - row [ref=e259]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-l18pTM" [ref=e260]:
              - strong [ref=e261]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-l18pTM" [ref=e262]
              - textbox "Dev command for E2E gate scratch" [ref=e264]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e265]
            - cell "1 run" [ref=e266]
            - cell "4 h ago" [ref=e267]
            - cell "quiet" [ref=e268]
            - cell [ref=e269]:
              - button "Unregister" [ref=e270] [cursor=pointer]
          - row [ref=e271]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-NtPpKt" [ref=e272]:
              - strong [ref=e273]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-NtPpKt" [ref=e274]
              - textbox "Dev command for E2E gate scratch" [ref=e276]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e277]
            - cell "1 run" [ref=e278]
            - cell "3 h ago" [ref=e279]
            - cell "quiet" [ref=e280]
            - cell [ref=e281]:
              - button "Unregister" [ref=e282] [cursor=pointer]
          - row [ref=e283]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-1GGE72" [ref=e284]:
              - strong [ref=e285]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-1GGE72" [ref=e286]
              - textbox "Dev command for E2E gate scratch" [ref=e288]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e289]
            - cell "1 run" [ref=e290]
            - cell "2 h ago" [ref=e291]
            - cell "quiet" [ref=e292]
            - cell [ref=e293]:
              - button "Unregister" [ref=e294] [cursor=pointer]
          - row [ref=e295]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-bLtybA" [ref=e296]:
              - strong [ref=e297]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-bLtybA" [ref=e298]
              - textbox "Dev command for E2E gate scratch" [ref=e300]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e301]
            - cell "1 run" [ref=e302]
            - cell "2 h ago" [ref=e303]
            - cell "quiet" [ref=e304]
            - cell [ref=e305]:
              - button "Unregister" [ref=e306] [cursor=pointer]
          - row [ref=e307]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Y6NtNR" [ref=e308]:
              - strong [ref=e309]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Y6NtNR" [ref=e310]
              - textbox "Dev command for E2E gate scratch" [ref=e312]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e313]
            - cell "1 run" [ref=e314]
            - cell "32 min ago" [ref=e315]
            - cell "quiet" [ref=e316]
            - cell [ref=e317]:
              - button "Unregister" [ref=e318] [cursor=pointer]
          - row [ref=e319]:
            - cell "E2E Project 1796473039917 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e320]:
              - strong [ref=e321]: E2E Project 1796473039917
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e322]
              - textbox "Dev command for E2E Project 1796473039917" [ref=e324]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e325]
            - cell "0 runs" [ref=e326]
            - cell "—" [ref=e327]
            - cell "quiet" [ref=e328]
            - cell [ref=e329]:
              - button "Unregister" [ref=e330] [cursor=pointer]
          - row [ref=e331]:
            - cell "E2E Project 1796473090916 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e332]:
              - strong [ref=e333]: E2E Project 1796473090916
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e334]
              - textbox "Dev command for E2E Project 1796473090916" [ref=e336]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e337]
            - cell "0 runs" [ref=e338]
            - cell "—" [ref=e339]
            - cell "quiet" [ref=e340]
            - cell [ref=e341]:
              - button "Unregister" [ref=e342] [cursor=pointer]
          - row [ref=e343]:
            - cell "E2E Project 1796476224941 again C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e344]:
              - strong [ref=e345]: E2E Project 1796476224941 again
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e346]
              - textbox "Dev command for E2E Project 1796476224941 again" [ref=e348]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e349]
            - cell "0 runs" [ref=e350]
            - cell "3 d ago" [ref=e351]
            - cell "1 in flight" [ref=e352]
            - cell [ref=e355]:
              - button "Unregister" [ref=e356] [cursor=pointer]
          - row [ref=e357]:
            - cell "Gauntlet Demo 1796744237589 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e358]:
              - strong [ref=e359]: Gauntlet Demo 1796744237589
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e360]
              - textbox "Dev command for Gauntlet Demo 1796744237589" [ref=e362]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e363]
            - cell "0 runs" [ref=e364]
            - cell "7 h ago" [ref=e365]
            - cell "2 in flight" [ref=e366]
            - cell [ref=e369]:
              - button "Unregister" [ref=e370] [cursor=pointer]
          - row [ref=e371]:
            - cell "Gauntlet Demo 1796744933457 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e372]:
              - strong [ref=e373]: Gauntlet Demo 1796744933457
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e374]
              - textbox "Dev command for Gauntlet Demo 1796744933457" [ref=e376]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e377]
            - cell "0 runs" [ref=e378]
            - cell "7 h ago" [ref=e379]
            - cell "2 in flight" [ref=e380]
            - cell [ref=e383]:
              - button "Unregister" [ref=e384] [cursor=pointer]
          - row [ref=e385]:
            - cell "Gauntlet Demo 1796744980793 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e386]:
              - strong [ref=e387]: Gauntlet Demo 1796744980793
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e388]
              - textbox "Dev command for Gauntlet Demo 1796744980793" [ref=e390]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e391]
            - cell "0 runs" [ref=e392]
            - cell "7 h ago" [ref=e393]
            - cell "2 in flight" [ref=e394]
            - cell [ref=e397]:
              - button "Unregister" [ref=e398] [cursor=pointer]
          - row [ref=e399]:
            - cell "Gauntlet Demo 1796745042032 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e400]:
              - strong [ref=e401]: Gauntlet Demo 1796745042032
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e402]
              - textbox "Dev command for Gauntlet Demo 1796745042032" [ref=e404]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e405]
            - cell "0 runs" [ref=e406]
            - cell "7 h ago" [ref=e407]
            - cell "2 in flight" [ref=e408]
            - cell [ref=e411]:
              - button "Unregister" [ref=e412] [cursor=pointer]
          - row [ref=e413]:
            - cell "Gauntlet Demo 1796752148414 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e414]:
              - strong [ref=e415]: Gauntlet Demo 1796752148414
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e416]
              - textbox "Dev command for Gauntlet Demo 1796752148414" [ref=e418]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e419]
            - cell "0 runs" [ref=e420]
            - cell "5 h ago" [ref=e421]
            - cell "2 in flight" [ref=e422]
            - cell [ref=e425]:
              - button "Unregister" [ref=e426] [cursor=pointer]
          - row [ref=e427]:
            - cell "Gauntlet Demo 1796752734724 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e428]:
              - strong [ref=e429]: Gauntlet Demo 1796752734724
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e430]
              - textbox "Dev command for Gauntlet Demo 1796752734724" [ref=e432]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e433]
            - cell "0 runs" [ref=e434]
            - cell "5 h ago" [ref=e435]
            - cell "2 in flight" [ref=e436]
            - cell [ref=e439]:
              - button "Unregister" [ref=e440] [cursor=pointer]
          - row [ref=e441]:
            - cell "Gauntlet Demo 1796753249794 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e442]:
              - strong [ref=e443]: Gauntlet Demo 1796753249794
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e444]
              - textbox "Dev command for Gauntlet Demo 1796753249794" [ref=e446]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e447]
            - cell "0 runs" [ref=e448]
            - cell "4 h ago" [ref=e449]
            - cell "2 in flight" [ref=e450]
            - cell [ref=e453]:
              - button "Unregister" [ref=e454] [cursor=pointer]
          - row [ref=e455]:
            - cell "Gauntlet Demo 1796753373446 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e456]:
              - strong [ref=e457]: Gauntlet Demo 1796753373446
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e458]
              - textbox "Dev command for Gauntlet Demo 1796753373446" [ref=e460]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e461]
            - cell "0 runs" [ref=e462]
            - cell "4 h ago" [ref=e463]
            - cell "2 in flight" [ref=e464]
            - cell [ref=e467]:
              - button "Unregister" [ref=e468] [cursor=pointer]
          - row [ref=e469]:
            - cell "Gauntlet Demo 1796753442423 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e470]:
              - strong [ref=e471]: Gauntlet Demo 1796753442423
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e472]
              - textbox "Dev command for Gauntlet Demo 1796753442423" [ref=e474]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e475]
            - cell "0 runs" [ref=e476]
            - cell "4 h ago" [ref=e477]
            - cell "2 in flight" [ref=e478]
            - cell [ref=e481]:
              - button "Unregister" [ref=e482] [cursor=pointer]
          - row [ref=e483]:
            - cell "Gauntlet Demo 1796753626918 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e484]:
              - strong [ref=e485]: Gauntlet Demo 1796753626918
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e486]
              - textbox "Dev command for Gauntlet Demo 1796753626918" [ref=e488]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e489]
            - cell "0 runs" [ref=e490]
            - cell "4 h ago" [ref=e491]
            - cell "2 in flight" [ref=e492]
            - cell [ref=e495]:
              - button "Unregister" [ref=e496] [cursor=pointer]
          - row [ref=e497]:
            - cell "Gauntlet Demo 1796755058267 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e498]:
              - strong [ref=e499]: Gauntlet Demo 1796755058267
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e500]
              - textbox "Dev command for Gauntlet Demo 1796755058267" [ref=e502]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e503]
            - cell "0 runs" [ref=e504]
            - cell "4 h ago" [ref=e505]
            - cell "2 in flight" [ref=e506]
            - cell [ref=e509]:
              - button "Unregister" [ref=e510] [cursor=pointer]
          - row [ref=e511]:
            - cell "Gauntlet Demo 1796755913687 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e512]:
              - strong [ref=e513]: Gauntlet Demo 1796755913687
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e514]
              - textbox "Dev command for Gauntlet Demo 1796755913687" [ref=e516]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e517]
            - cell "0 runs" [ref=e518]
            - cell "4 h ago" [ref=e519]
            - cell "2 in flight" [ref=e520]
            - cell [ref=e523]:
              - button "Unregister" [ref=e524] [cursor=pointer]
          - row [ref=e525]:
            - cell "Gauntlet Demo 1796757665190 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e526]:
              - strong [ref=e527]: Gauntlet Demo 1796757665190
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e528]
              - textbox "Dev command for Gauntlet Demo 1796757665190" [ref=e530]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e531]
            - cell "0 runs" [ref=e532]
            - cell "3 h ago" [ref=e533]
            - cell "2 in flight" [ref=e534]
            - cell [ref=e537]:
              - button "Unregister" [ref=e538] [cursor=pointer]
          - row [ref=e539]:
            - cell "Gauntlet Demo 1796760791411 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e540]:
              - strong [ref=e541]: Gauntlet Demo 1796760791411
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e542]
              - textbox "Dev command for Gauntlet Demo 1796760791411" [ref=e544]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e545]
            - cell "0 runs" [ref=e546]
            - cell "2 h ago" [ref=e547]
            - cell "2 in flight" [ref=e548]
            - cell [ref=e551]:
              - button "Unregister" [ref=e552] [cursor=pointer]
          - row [ref=e553]:
            - cell "Gauntlet Demo 1796763201273 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e554]:
              - strong [ref=e555]: Gauntlet Demo 1796763201273
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e556]
              - textbox "Dev command for Gauntlet Demo 1796763201273" [ref=e558]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e559]
            - cell "0 runs" [ref=e560]
            - cell "2 h ago" [ref=e561]
            - cell "2 in flight" [ref=e562]
            - cell [ref=e565]:
              - button "Unregister" [ref=e566] [cursor=pointer]
          - row [ref=e567]:
            - cell "Gauntlet Demo 1796767241993 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e568]:
              - strong [ref=e569]: Gauntlet Demo 1796767241993
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e570]
              - textbox "Dev command for Gauntlet Demo 1796767241993" [ref=e572]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e573]
            - cell "0 runs" [ref=e574]
            - cell "34 min ago" [ref=e575]
            - cell "2 in flight" [ref=e576]
            - cell [ref=e579]:
              - button "Unregister" [ref=e580] [cursor=pointer]
          - row [ref=e581]:
            - cell "Gauntlet Demo 1796769206232 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-kjsWd7" [ref=e582]:
              - strong [ref=e583]: Gauntlet Demo 1796769206232
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-kjsWd7" [ref=e584]
              - textbox "Dev command for Gauntlet Demo 1796769206232" [ref=e586]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e587]
            - cell "0 runs" [ref=e588]
            - cell "1 min ago" [ref=e589]
            - cell "2 in flight" [ref=e590]
            - cell [ref=e593]:
              - button "Unregister" [ref=e594] [cursor=pointer]
          - row [ref=e595]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e596]:
              - strong [ref=e597]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e598]
              - textbox "Dev command for Visual Demo" [ref=e600]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e601]
            - cell "0 runs" [ref=e602]
            - cell "3 d ago" [ref=e603]
            - cell "1 in flight" [ref=e604]
            - cell [ref=e607]:
              - button "Unregister" [ref=e608] [cursor=pointer]
          - row [ref=e609]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e610]:
              - strong [ref=e611]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e612]
              - textbox "Dev command for Visual Demo" [ref=e614]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e615]
            - cell "0 runs" [ref=e616]
            - cell "3 d ago" [ref=e617]
            - cell "1 in flight" [ref=e618]
            - cell [ref=e621]:
              - button "Unregister" [ref=e622] [cursor=pointer]
          - row [ref=e623]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e624]:
              - strong [ref=e625]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e626]
              - textbox "Dev command for Visual Demo" [ref=e628]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e629]
            - cell "0 runs" [ref=e630]
            - cell "3 d ago" [ref=e631]
            - cell "1 in flight" [ref=e632]
            - cell [ref=e635]:
              - button "Unregister" [ref=e636] [cursor=pointer]
          - row [ref=e637]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e638]:
              - strong [ref=e639]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e640]
              - textbox "Dev command for Visual Demo" [ref=e642]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e643]
            - cell "0 runs" [ref=e644]
            - cell "3 d ago" [ref=e645]
            - cell "1 in flight" [ref=e646]
            - cell [ref=e649]:
              - button "Unregister" [ref=e650] [cursor=pointer]
          - row [ref=e651]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e652]:
              - strong [ref=e653]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e654]
              - textbox "Dev command for Visual Demo" [ref=e656]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e657]
            - cell "0 runs" [ref=e658]
            - cell "3 d ago" [ref=e659]
            - cell "1 in flight" [ref=e660]
            - cell [ref=e663]:
              - button "Unregister" [ref=e664] [cursor=pointer]
          - row [ref=e665]:
            - cell "Visual Demo 1796474178224 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e666]:
              - strong [ref=e667]: Visual Demo 1796474178224
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e668]
              - textbox "Dev command for Visual Demo 1796474178224" [ref=e670]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e671]
            - cell "0 runs" [ref=e672]
            - cell "3 d ago" [ref=e673]
            - cell "1 in flight" [ref=e674]
            - cell [ref=e677]:
              - button "Unregister" [ref=e678] [cursor=pointer]
          - row [ref=e679]:
            - cell "Visual Demo 1796474235219 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e680]:
              - strong [ref=e681]: Visual Demo 1796474235219
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e682]
              - textbox "Dev command for Visual Demo 1796474235219" [ref=e684]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e685]
            - cell "0 runs" [ref=e686]
            - cell "3 d ago" [ref=e687]
            - cell "1 in flight" [ref=e688]
            - cell [ref=e691]:
              - button "Unregister" [ref=e692] [cursor=pointer]
          - row [ref=e693]:
            - cell "Visual Demo 1796474383537 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e694]:
              - strong [ref=e695]: Visual Demo 1796474383537
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e696]
              - textbox "Dev command for Visual Demo 1796474383537" [ref=e698]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e699]
            - cell "0 runs" [ref=e700]
            - cell "3 d ago" [ref=e701]
            - cell "1 in flight" [ref=e702]
            - cell [ref=e705]:
              - button "Unregister" [ref=e706] [cursor=pointer]
          - row [ref=e707]:
            - cell "Visual Demo 1796474428104 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e708]:
              - strong [ref=e709]: Visual Demo 1796474428104
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e710]
              - textbox "Dev command for Visual Demo 1796474428104" [ref=e712]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e713]
            - cell "0 runs" [ref=e714]
            - cell "3 d ago" [ref=e715]
            - cell "1 in flight" [ref=e716]
            - cell [ref=e719]:
              - button "Unregister" [ref=e720] [cursor=pointer]
          - row [ref=e721]:
            - cell "Visual Demo 1796474480972 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e722]:
              - strong [ref=e723]: Visual Demo 1796474480972
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e724]
              - textbox "Dev command for Visual Demo 1796474480972" [ref=e726]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e727]
            - cell "0 runs" [ref=e728]
            - cell "3 d ago" [ref=e729]
            - cell "1 in flight" [ref=e730]
            - cell [ref=e733]:
              - button "Unregister" [ref=e734] [cursor=pointer]
          - row [ref=e735]:
            - cell "Visual Demo 1796474519879 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e736]:
              - strong [ref=e737]: Visual Demo 1796474519879
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e738]
              - textbox "Dev command for Visual Demo 1796474519879" [ref=e740]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e741]
            - cell "0 runs" [ref=e742]
            - cell "3 d ago" [ref=e743]
            - cell "1 in flight" [ref=e744]
            - cell [ref=e747]:
              - button "Unregister" [ref=e748] [cursor=pointer]
          - row [ref=e749]:
            - cell "Visual Demo 1796475227314 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e750]:
              - strong [ref=e751]: Visual Demo 1796475227314
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e752]
              - textbox "Dev command for Visual Demo 1796475227314" [ref=e754]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e755]
            - cell "0 runs" [ref=e756]
            - cell "3 d ago" [ref=e757]
            - cell "1 in flight" [ref=e758]
            - cell [ref=e761]:
              - button "Unregister" [ref=e762] [cursor=pointer]
          - row [ref=e763]:
            - cell "Visual Demo 1796476107383 C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e764]:
              - strong [ref=e765]: Visual Demo 1796476107383
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e766]
              - textbox "Dev command for Visual Demo 1796476107383" [ref=e768]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e769]
            - cell "0 runs" [ref=e770]
            - cell "3 d ago" [ref=e771]
            - cell "1 in flight" [ref=e772]
            - cell [ref=e775]:
              - button "Unregister" [ref=e776] [cursor=pointer]
          - row [ref=e777]:
            - cell "Visual Demo 1796476264244 C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e778]:
              - strong [ref=e779]: Visual Demo 1796476264244
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e780]
              - textbox "Dev command for Visual Demo 1796476264244" [ref=e782]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e783]
            - cell "0 runs" [ref=e784]
            - cell "3 d ago" [ref=e785]
            - cell "1 in flight" [ref=e786]
            - cell [ref=e789]:
              - button "Unregister" [ref=e790] [cursor=pointer]
          - row [ref=e791]:
            - cell "Visual Demo 1796476659471 C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e792]:
              - strong [ref=e793]: Visual Demo 1796476659471
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e794]
              - textbox "Dev command for Visual Demo 1796476659471" [ref=e796]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e797]
            - cell "0 runs" [ref=e798]
            - cell "3 d ago" [ref=e799]
            - cell "1 in flight" [ref=e800]
            - cell [ref=e803]:
              - button "Unregister" [ref=e804] [cursor=pointer]
          - row [ref=e805]:
            - cell "Visual Demo 1796476696752 C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e806]:
              - strong [ref=e807]: Visual Demo 1796476696752
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e808]
              - textbox "Dev command for Visual Demo 1796476696752" [ref=e810]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e811]
            - cell "0 runs" [ref=e812]
            - cell "3 d ago" [ref=e813]
            - cell "1 in flight" [ref=e814]
            - cell [ref=e817]:
              - button "Unregister" [ref=e818] [cursor=pointer]
          - row [ref=e819]:
            - cell "Visual Demo 1796476717684 C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e820]:
              - strong [ref=e821]: Visual Demo 1796476717684
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e822]
              - textbox "Dev command for Visual Demo 1796476717684" [ref=e824]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e825]
            - cell "0 runs" [ref=e826]
            - cell "3 d ago" [ref=e827]
            - cell "1 in flight" [ref=e828]
            - cell [ref=e831]:
              - button "Unregister" [ref=e832] [cursor=pointer]
          - row [ref=e833]:
            - cell "Visual Demo 1796476762208 C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e834]:
              - strong [ref=e835]: Visual Demo 1796476762208
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e836]
              - textbox "Dev command for Visual Demo 1796476762208" [ref=e838]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e839]
            - cell "0 runs" [ref=e840]
            - cell "3 d ago" [ref=e841]
            - cell "1 in flight" [ref=e842]
            - cell [ref=e845]:
              - button "Unregister" [ref=e846] [cursor=pointer]
          - row [ref=e847]:
            - cell "Visual Demo 1796478430655 C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e848]:
              - strong [ref=e849]: Visual Demo 1796478430655
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e850]
              - textbox "Dev command for Visual Demo 1796478430655" [ref=e852]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e853]
            - cell "0 runs" [ref=e854]
            - cell "3 d ago" [ref=e855]
            - cell "1 in flight" [ref=e856]
            - cell [ref=e859]:
              - button "Unregister" [ref=e860] [cursor=pointer]
          - row [ref=e861]:
            - cell "Visual Demo 1796755150633 C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e862]:
              - strong [ref=e863]: Visual Demo 1796755150633
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e864]
              - textbox "Dev command for Visual Demo 1796755150633" [ref=e866]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e867]
            - cell "0 runs" [ref=e868]
            - cell "4 h ago" [ref=e869]
            - cell "1 in flight" [ref=e870]
            - cell [ref=e873]:
              - button "Unregister" [ref=e874] [cursor=pointer]
          - row [ref=e875]:
            - cell "Visual Demo 1796756004167 C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e876]:
              - strong [ref=e877]: Visual Demo 1796756004167
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e878]
              - textbox "Dev command for Visual Demo 1796756004167" [ref=e880]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e881]
            - cell "0 runs" [ref=e882]
            - cell "4 h ago" [ref=e883]
            - cell "1 in flight" [ref=e884]
            - cell [ref=e887]:
              - button "Unregister" [ref=e888] [cursor=pointer]
          - row [ref=e889]:
            - cell "Visual Demo 1796757753324 C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e890]:
              - strong [ref=e891]: Visual Demo 1796757753324
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e892]
              - textbox "Dev command for Visual Demo 1796757753324" [ref=e894]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e895]
            - cell "0 runs" [ref=e896]
            - cell "3 h ago" [ref=e897]
            - cell "1 in flight" [ref=e898]
            - cell [ref=e901]:
              - button "Unregister" [ref=e902] [cursor=pointer]
          - row [ref=e903]:
            - cell "Visual Demo 1796760880072 C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e904]:
              - strong [ref=e905]: Visual Demo 1796760880072
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e906]
              - textbox "Dev command for Visual Demo 1796760880072" [ref=e908]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e909]
            - cell "0 runs" [ref=e910]
            - cell "2 h ago" [ref=e911]
            - cell "1 in flight" [ref=e912]
            - cell [ref=e915]:
              - button "Unregister" [ref=e916] [cursor=pointer]
          - row [ref=e917]:
            - cell "Visual Demo 1796763289833 C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e918]:
              - strong [ref=e919]: Visual Demo 1796763289833
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e920]
              - textbox "Dev command for Visual Demo 1796763289833" [ref=e922]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e923]
            - cell "0 runs" [ref=e924]
            - cell "2 h ago" [ref=e925]
            - cell "1 in flight" [ref=e926]
            - cell [ref=e929]:
              - button "Unregister" [ref=e930] [cursor=pointer]
          - row [ref=e931]:
            - cell "Visual Demo 1796767333721 C:/Users/PTW/AppData/Local/Temp/mw-visual-PWFF7g" [ref=e932]:
              - strong [ref=e933]: Visual Demo 1796767333721
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PWFF7g" [ref=e934]
              - textbox "Dev command for Visual Demo 1796767333721" [ref=e936]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e937]
            - cell "0 runs" [ref=e938]
            - cell "32 min ago" [ref=e939]
            - cell "1 in flight" [ref=e940]
            - cell [ref=e943]:
              - button "Unregister" [ref=e944] [cursor=pointer]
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