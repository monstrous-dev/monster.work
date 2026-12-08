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
      - link "Inbox, 41 unread" [ref=e14] [cursor=pointer]:
        - /url: /inbox
        - generic [aria-hidden] [ref=e18]: "41"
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
            - cell "3 h ago" [ref=e255]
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
            - cell "3 h ago" [ref=e267]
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
            - cell "1 h ago" [ref=e303]
            - cell "quiet" [ref=e304]
            - cell [ref=e305]:
              - button "Unregister" [ref=e306] [cursor=pointer]
          - row [ref=e307]:
            - cell "E2E Project 1796473039917 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e308]:
              - strong [ref=e309]: E2E Project 1796473039917
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e310]
              - textbox "Dev command for E2E Project 1796473039917" [ref=e312]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e313]
            - cell "0 runs" [ref=e314]
            - cell "—" [ref=e315]
            - cell "quiet" [ref=e316]
            - cell [ref=e317]:
              - button "Unregister" [ref=e318] [cursor=pointer]
          - row [ref=e319]:
            - cell "E2E Project 1796473090916 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e320]:
              - strong [ref=e321]: E2E Project 1796473090916
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e322]
              - textbox "Dev command for E2E Project 1796473090916" [ref=e324]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e325]
            - cell "0 runs" [ref=e326]
            - cell "—" [ref=e327]
            - cell "quiet" [ref=e328]
            - cell [ref=e329]:
              - button "Unregister" [ref=e330] [cursor=pointer]
          - row [ref=e331]:
            - cell "E2E Project 1796476224941 again C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e332]:
              - strong [ref=e333]: E2E Project 1796476224941 again
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e334]
              - textbox "Dev command for E2E Project 1796476224941 again" [ref=e336]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e337]
            - cell "0 runs" [ref=e338]
            - cell "3 d ago" [ref=e339]
            - cell "1 in flight" [ref=e340]
            - cell [ref=e343]:
              - button "Unregister" [ref=e344] [cursor=pointer]
          - row [ref=e345]:
            - cell "Gauntlet Demo 1796744237589 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e346]:
              - strong [ref=e347]: Gauntlet Demo 1796744237589
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e348]
              - textbox "Dev command for Gauntlet Demo 1796744237589" [ref=e350]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e351]
            - cell "0 runs" [ref=e352]
            - cell "6 h ago" [ref=e353]
            - cell "2 in flight" [ref=e354]
            - cell [ref=e357]:
              - button "Unregister" [ref=e358] [cursor=pointer]
          - row [ref=e359]:
            - cell "Gauntlet Demo 1796744933457 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e360]:
              - strong [ref=e361]: Gauntlet Demo 1796744933457
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e362]
              - textbox "Dev command for Gauntlet Demo 1796744933457" [ref=e364]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e365]
            - cell "0 runs" [ref=e366]
            - cell "6 h ago" [ref=e367]
            - cell "2 in flight" [ref=e368]
            - cell [ref=e371]:
              - button "Unregister" [ref=e372] [cursor=pointer]
          - row [ref=e373]:
            - cell "Gauntlet Demo 1796744980793 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e374]:
              - strong [ref=e375]: Gauntlet Demo 1796744980793
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e376]
              - textbox "Dev command for Gauntlet Demo 1796744980793" [ref=e378]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e379]
            - cell "0 runs" [ref=e380]
            - cell "6 h ago" [ref=e381]
            - cell "2 in flight" [ref=e382]
            - cell [ref=e385]:
              - button "Unregister" [ref=e386] [cursor=pointer]
          - row [ref=e387]:
            - cell "Gauntlet Demo 1796745042032 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e388]:
              - strong [ref=e389]: Gauntlet Demo 1796745042032
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e390]
              - textbox "Dev command for Gauntlet Demo 1796745042032" [ref=e392]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e393]
            - cell "0 runs" [ref=e394]
            - cell "6 h ago" [ref=e395]
            - cell "2 in flight" [ref=e396]
            - cell [ref=e399]:
              - button "Unregister" [ref=e400] [cursor=pointer]
          - row [ref=e401]:
            - cell "Gauntlet Demo 1796752148414 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e402]:
              - strong [ref=e403]: Gauntlet Demo 1796752148414
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e404]
              - textbox "Dev command for Gauntlet Demo 1796752148414" [ref=e406]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e407]
            - cell "0 runs" [ref=e408]
            - cell "4 h ago" [ref=e409]
            - cell "2 in flight" [ref=e410]
            - cell [ref=e413]:
              - button "Unregister" [ref=e414] [cursor=pointer]
          - row [ref=e415]:
            - cell "Gauntlet Demo 1796752734724 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e416]:
              - strong [ref=e417]: Gauntlet Demo 1796752734724
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e418]
              - textbox "Dev command for Gauntlet Demo 1796752734724" [ref=e420]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e421]
            - cell "0 runs" [ref=e422]
            - cell "4 h ago" [ref=e423]
            - cell "2 in flight" [ref=e424]
            - cell [ref=e427]:
              - button "Unregister" [ref=e428] [cursor=pointer]
          - row [ref=e429]:
            - cell "Gauntlet Demo 1796753249794 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e430]:
              - strong [ref=e431]: Gauntlet Demo 1796753249794
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e432]
              - textbox "Dev command for Gauntlet Demo 1796753249794" [ref=e434]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e435]
            - cell "0 runs" [ref=e436]
            - cell "4 h ago" [ref=e437]
            - cell "2 in flight" [ref=e438]
            - cell [ref=e441]:
              - button "Unregister" [ref=e442] [cursor=pointer]
          - row [ref=e443]:
            - cell "Gauntlet Demo 1796753373446 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e444]:
              - strong [ref=e445]: Gauntlet Demo 1796753373446
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e446]
              - textbox "Dev command for Gauntlet Demo 1796753373446" [ref=e448]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e449]
            - cell "0 runs" [ref=e450]
            - cell "4 h ago" [ref=e451]
            - cell "2 in flight" [ref=e452]
            - cell [ref=e455]:
              - button "Unregister" [ref=e456] [cursor=pointer]
          - row [ref=e457]:
            - cell "Gauntlet Demo 1796753442423 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e458]:
              - strong [ref=e459]: Gauntlet Demo 1796753442423
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e460]
              - textbox "Dev command for Gauntlet Demo 1796753442423" [ref=e462]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e463]
            - cell "0 runs" [ref=e464]
            - cell "4 h ago" [ref=e465]
            - cell "2 in flight" [ref=e466]
            - cell [ref=e469]:
              - button "Unregister" [ref=e470] [cursor=pointer]
          - row [ref=e471]:
            - cell "Gauntlet Demo 1796753626918 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e472]:
              - strong [ref=e473]: Gauntlet Demo 1796753626918
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e474]
              - textbox "Dev command for Gauntlet Demo 1796753626918" [ref=e476]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e477]
            - cell "0 runs" [ref=e478]
            - cell "4 h ago" [ref=e479]
            - cell "2 in flight" [ref=e480]
            - cell [ref=e483]:
              - button "Unregister" [ref=e484] [cursor=pointer]
          - row [ref=e485]:
            - cell "Gauntlet Demo 1796755058267 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e486]:
              - strong [ref=e487]: Gauntlet Demo 1796755058267
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e488]
              - textbox "Dev command for Gauntlet Demo 1796755058267" [ref=e490]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e491]
            - cell "0 runs" [ref=e492]
            - cell "3 h ago" [ref=e493]
            - cell "2 in flight" [ref=e494]
            - cell [ref=e497]:
              - button "Unregister" [ref=e498] [cursor=pointer]
          - row [ref=e499]:
            - cell "Gauntlet Demo 1796755913687 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e500]:
              - strong [ref=e501]: Gauntlet Demo 1796755913687
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e502]
              - textbox "Dev command for Gauntlet Demo 1796755913687" [ref=e504]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e505]
            - cell "0 runs" [ref=e506]
            - cell "3 h ago" [ref=e507]
            - cell "2 in flight" [ref=e508]
            - cell [ref=e511]:
              - button "Unregister" [ref=e512] [cursor=pointer]
          - row [ref=e513]:
            - cell "Gauntlet Demo 1796757665190 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e514]:
              - strong [ref=e515]: Gauntlet Demo 1796757665190
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e516]
              - textbox "Dev command for Gauntlet Demo 1796757665190" [ref=e518]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e519]
            - cell "0 runs" [ref=e520]
            - cell "3 h ago" [ref=e521]
            - cell "2 in flight" [ref=e522]
            - cell [ref=e525]:
              - button "Unregister" [ref=e526] [cursor=pointer]
          - row [ref=e527]:
            - cell "Gauntlet Demo 1796760791411 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e528]:
              - strong [ref=e529]: Gauntlet Demo 1796760791411
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e530]
              - textbox "Dev command for Gauntlet Demo 1796760791411" [ref=e532]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e533]
            - cell "0 runs" [ref=e534]
            - cell "2 h ago" [ref=e535]
            - cell "2 in flight" [ref=e536]
            - cell [ref=e539]:
              - button "Unregister" [ref=e540] [cursor=pointer]
          - row [ref=e541]:
            - cell "Gauntlet Demo 1796763201273 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e542]:
              - strong [ref=e543]: Gauntlet Demo 1796763201273
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e544]
              - textbox "Dev command for Gauntlet Demo 1796763201273" [ref=e546]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e547]
            - cell "0 runs" [ref=e548]
            - cell "1 h ago" [ref=e549]
            - cell "2 in flight" [ref=e550]
            - cell [ref=e553]:
              - button "Unregister" [ref=e554] [cursor=pointer]
          - row [ref=e555]:
            - cell "Gauntlet Demo 1796767241993 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e556]:
              - strong [ref=e557]: Gauntlet Demo 1796767241993
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e558]
              - textbox "Dev command for Gauntlet Demo 1796767241993" [ref=e560]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e561]
            - cell "0 runs" [ref=e562]
            - cell "1 min ago" [ref=e563]
            - cell "2 in flight" [ref=e564]
            - cell [ref=e567]:
              - button "Unregister" [ref=e568] [cursor=pointer]
          - row [ref=e569]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e570]:
              - strong [ref=e571]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e572]
              - textbox "Dev command for Visual Demo" [ref=e574]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e575]
            - cell "0 runs" [ref=e576]
            - cell "3 d ago" [ref=e577]
            - cell "1 in flight" [ref=e578]
            - cell [ref=e581]:
              - button "Unregister" [ref=e582] [cursor=pointer]
          - row [ref=e583]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e584]:
              - strong [ref=e585]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e586]
              - textbox "Dev command for Visual Demo" [ref=e588]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e589]
            - cell "0 runs" [ref=e590]
            - cell "3 d ago" [ref=e591]
            - cell "1 in flight" [ref=e592]
            - cell [ref=e595]:
              - button "Unregister" [ref=e596] [cursor=pointer]
          - row [ref=e597]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e598]:
              - strong [ref=e599]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e600]
              - textbox "Dev command for Visual Demo" [ref=e602]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e603]
            - cell "0 runs" [ref=e604]
            - cell "3 d ago" [ref=e605]
            - cell "1 in flight" [ref=e606]
            - cell [ref=e609]:
              - button "Unregister" [ref=e610] [cursor=pointer]
          - row [ref=e611]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e612]:
              - strong [ref=e613]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e614]
              - textbox "Dev command for Visual Demo" [ref=e616]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e617]
            - cell "0 runs" [ref=e618]
            - cell "3 d ago" [ref=e619]
            - cell "1 in flight" [ref=e620]
            - cell [ref=e623]:
              - button "Unregister" [ref=e624] [cursor=pointer]
          - row [ref=e625]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e626]:
              - strong [ref=e627]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e628]
              - textbox "Dev command for Visual Demo" [ref=e630]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e631]
            - cell "0 runs" [ref=e632]
            - cell "3 d ago" [ref=e633]
            - cell "1 in flight" [ref=e634]
            - cell [ref=e637]:
              - button "Unregister" [ref=e638] [cursor=pointer]
          - row [ref=e639]:
            - cell "Visual Demo 1796474178224 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e640]:
              - strong [ref=e641]: Visual Demo 1796474178224
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e642]
              - textbox "Dev command for Visual Demo 1796474178224" [ref=e644]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e645]
            - cell "0 runs" [ref=e646]
            - cell "3 d ago" [ref=e647]
            - cell "1 in flight" [ref=e648]
            - cell [ref=e651]:
              - button "Unregister" [ref=e652] [cursor=pointer]
          - row [ref=e653]:
            - cell "Visual Demo 1796474235219 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e654]:
              - strong [ref=e655]: Visual Demo 1796474235219
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e656]
              - textbox "Dev command for Visual Demo 1796474235219" [ref=e658]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e659]
            - cell "0 runs" [ref=e660]
            - cell "3 d ago" [ref=e661]
            - cell "1 in flight" [ref=e662]
            - cell [ref=e665]:
              - button "Unregister" [ref=e666] [cursor=pointer]
          - row [ref=e667]:
            - cell "Visual Demo 1796474383537 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e668]:
              - strong [ref=e669]: Visual Demo 1796474383537
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e670]
              - textbox "Dev command for Visual Demo 1796474383537" [ref=e672]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e673]
            - cell "0 runs" [ref=e674]
            - cell "3 d ago" [ref=e675]
            - cell "1 in flight" [ref=e676]
            - cell [ref=e679]:
              - button "Unregister" [ref=e680] [cursor=pointer]
          - row [ref=e681]:
            - cell "Visual Demo 1796474428104 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e682]:
              - strong [ref=e683]: Visual Demo 1796474428104
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e684]
              - textbox "Dev command for Visual Demo 1796474428104" [ref=e686]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e687]
            - cell "0 runs" [ref=e688]
            - cell "3 d ago" [ref=e689]
            - cell "1 in flight" [ref=e690]
            - cell [ref=e693]:
              - button "Unregister" [ref=e694] [cursor=pointer]
          - row [ref=e695]:
            - cell "Visual Demo 1796474480972 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e696]:
              - strong [ref=e697]: Visual Demo 1796474480972
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e698]
              - textbox "Dev command for Visual Demo 1796474480972" [ref=e700]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e701]
            - cell "0 runs" [ref=e702]
            - cell "3 d ago" [ref=e703]
            - cell "1 in flight" [ref=e704]
            - cell [ref=e707]:
              - button "Unregister" [ref=e708] [cursor=pointer]
          - row [ref=e709]:
            - cell "Visual Demo 1796474519879 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e710]:
              - strong [ref=e711]: Visual Demo 1796474519879
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e712]
              - textbox "Dev command for Visual Demo 1796474519879" [ref=e714]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e715]
            - cell "0 runs" [ref=e716]
            - cell "3 d ago" [ref=e717]
            - cell "1 in flight" [ref=e718]
            - cell [ref=e721]:
              - button "Unregister" [ref=e722] [cursor=pointer]
          - row [ref=e723]:
            - cell "Visual Demo 1796475227314 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e724]:
              - strong [ref=e725]: Visual Demo 1796475227314
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e726]
              - textbox "Dev command for Visual Demo 1796475227314" [ref=e728]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e729]
            - cell "0 runs" [ref=e730]
            - cell "3 d ago" [ref=e731]
            - cell "1 in flight" [ref=e732]
            - cell [ref=e735]:
              - button "Unregister" [ref=e736] [cursor=pointer]
          - row [ref=e737]:
            - cell "Visual Demo 1796476107383 C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e738]:
              - strong [ref=e739]: Visual Demo 1796476107383
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e740]
              - textbox "Dev command for Visual Demo 1796476107383" [ref=e742]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e743]
            - cell "0 runs" [ref=e744]
            - cell "3 d ago" [ref=e745]
            - cell "1 in flight" [ref=e746]
            - cell [ref=e749]:
              - button "Unregister" [ref=e750] [cursor=pointer]
          - row [ref=e751]:
            - cell "Visual Demo 1796476264244 C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e752]:
              - strong [ref=e753]: Visual Demo 1796476264244
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e754]
              - textbox "Dev command for Visual Demo 1796476264244" [ref=e756]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e757]
            - cell "0 runs" [ref=e758]
            - cell "3 d ago" [ref=e759]
            - cell "1 in flight" [ref=e760]
            - cell [ref=e763]:
              - button "Unregister" [ref=e764] [cursor=pointer]
          - row [ref=e765]:
            - cell "Visual Demo 1796476659471 C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e766]:
              - strong [ref=e767]: Visual Demo 1796476659471
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e768]
              - textbox "Dev command for Visual Demo 1796476659471" [ref=e770]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e771]
            - cell "0 runs" [ref=e772]
            - cell "3 d ago" [ref=e773]
            - cell "1 in flight" [ref=e774]
            - cell [ref=e777]:
              - button "Unregister" [ref=e778] [cursor=pointer]
          - row [ref=e779]:
            - cell "Visual Demo 1796476696752 C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e780]:
              - strong [ref=e781]: Visual Demo 1796476696752
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e782]
              - textbox "Dev command for Visual Demo 1796476696752" [ref=e784]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e785]
            - cell "0 runs" [ref=e786]
            - cell "3 d ago" [ref=e787]
            - cell "1 in flight" [ref=e788]
            - cell [ref=e791]:
              - button "Unregister" [ref=e792] [cursor=pointer]
          - row [ref=e793]:
            - cell "Visual Demo 1796476717684 C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e794]:
              - strong [ref=e795]: Visual Demo 1796476717684
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e796]
              - textbox "Dev command for Visual Demo 1796476717684" [ref=e798]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e799]
            - cell "0 runs" [ref=e800]
            - cell "3 d ago" [ref=e801]
            - cell "1 in flight" [ref=e802]
            - cell [ref=e805]:
              - button "Unregister" [ref=e806] [cursor=pointer]
          - row [ref=e807]:
            - cell "Visual Demo 1796476762208 C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e808]:
              - strong [ref=e809]: Visual Demo 1796476762208
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e810]
              - textbox "Dev command for Visual Demo 1796476762208" [ref=e812]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e813]
            - cell "0 runs" [ref=e814]
            - cell "3 d ago" [ref=e815]
            - cell "1 in flight" [ref=e816]
            - cell [ref=e819]:
              - button "Unregister" [ref=e820] [cursor=pointer]
          - row [ref=e821]:
            - cell "Visual Demo 1796478430655 C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e822]:
              - strong [ref=e823]: Visual Demo 1796478430655
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e824]
              - textbox "Dev command for Visual Demo 1796478430655" [ref=e826]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e827]
            - cell "0 runs" [ref=e828]
            - cell "3 d ago" [ref=e829]
            - cell "1 in flight" [ref=e830]
            - cell [ref=e833]:
              - button "Unregister" [ref=e834] [cursor=pointer]
          - row [ref=e835]:
            - cell "Visual Demo 1796755150633 C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e836]:
              - strong [ref=e837]: Visual Demo 1796755150633
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e838]
              - textbox "Dev command for Visual Demo 1796755150633" [ref=e840]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e841]
            - cell "0 runs" [ref=e842]
            - cell "3 h ago" [ref=e843]
            - cell "1 in flight" [ref=e844]
            - cell [ref=e847]:
              - button "Unregister" [ref=e848] [cursor=pointer]
          - row [ref=e849]:
            - cell "Visual Demo 1796756004167 C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e850]:
              - strong [ref=e851]: Visual Demo 1796756004167
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e852]
              - textbox "Dev command for Visual Demo 1796756004167" [ref=e854]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e855]
            - cell "0 runs" [ref=e856]
            - cell "3 h ago" [ref=e857]
            - cell "1 in flight" [ref=e858]
            - cell [ref=e861]:
              - button "Unregister" [ref=e862] [cursor=pointer]
          - row [ref=e863]:
            - cell "Visual Demo 1796757753324 C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e864]:
              - strong [ref=e865]: Visual Demo 1796757753324
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e866]
              - textbox "Dev command for Visual Demo 1796757753324" [ref=e868]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e869]
            - cell "0 runs" [ref=e870]
            - cell "3 h ago" [ref=e871]
            - cell "1 in flight" [ref=e872]
            - cell [ref=e875]:
              - button "Unregister" [ref=e876] [cursor=pointer]
          - row [ref=e877]:
            - cell "Visual Demo 1796760880072 C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e878]:
              - strong [ref=e879]: Visual Demo 1796760880072
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e880]
              - textbox "Dev command for Visual Demo 1796760880072" [ref=e882]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e883]
            - cell "0 runs" [ref=e884]
            - cell "2 h ago" [ref=e885]
            - cell "1 in flight" [ref=e886]
            - cell [ref=e889]:
              - button "Unregister" [ref=e890] [cursor=pointer]
          - row [ref=e891]:
            - cell "Visual Demo 1796763289833 C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e892]:
              - strong [ref=e893]: Visual Demo 1796763289833
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e894]
              - textbox "Dev command for Visual Demo 1796763289833" [ref=e896]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e897]
            - cell "0 runs" [ref=e898]
            - cell "1 h ago" [ref=e899]
            - cell "1 in flight" [ref=e900]
            - cell [ref=e903]:
              - button "Unregister" [ref=e904] [cursor=pointer]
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