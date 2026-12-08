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
      - link "Inbox, 33 unread" [ref=e14] [cursor=pointer]:
        - /url: /inbox
        - generic [aria-hidden] [ref=e18]: "33"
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
    - button "Switch to dark" [ref=e42] [cursor=pointer]
  - main [ref=e46]:
    - generic [ref=e47]:
      - generic [ref=e49]:
        - generic [ref=e50]:
          - text: Registry
          - heading "Projects" [level=1] [ref=e51]
          - generic [ref=e52]: Work only happens in registered folders. Register one, then file against it anywhere.
        - button "New project" [ref=e54] [cursor=pointer]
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
            - cell "13 min ago" [ref=e255]
            - cell "quiet" [ref=e256]
            - cell [ref=e257]:
              - button "Unregister" [ref=e258] [cursor=pointer]
          - row [ref=e259]:
            - cell "E2E Project 1796473039917 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e260]:
              - strong [ref=e261]: E2E Project 1796473039917
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e262]
              - textbox "Dev command for E2E Project 1796473039917" [ref=e264]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e265]
            - cell "0 runs" [ref=e266]
            - cell "—" [ref=e267]
            - cell "quiet" [ref=e268]
            - cell [ref=e269]:
              - button "Unregister" [ref=e270] [cursor=pointer]
          - row [ref=e271]:
            - cell "E2E Project 1796473090916 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e272]:
              - strong [ref=e273]: E2E Project 1796473090916
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e274]
              - textbox "Dev command for E2E Project 1796473090916" [ref=e276]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e277]
            - cell "0 runs" [ref=e278]
            - cell "—" [ref=e279]
            - cell "quiet" [ref=e280]
            - cell [ref=e281]:
              - button "Unregister" [ref=e282] [cursor=pointer]
          - row [ref=e283]:
            - cell "E2E Project 1796476224941 again C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e284]:
              - strong [ref=e285]: E2E Project 1796476224941 again
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e286]
              - textbox "Dev command for E2E Project 1796476224941 again" [ref=e288]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e289]
            - cell "0 runs" [ref=e290]
            - cell "3 d ago" [ref=e291]
            - cell "1 in flight" [ref=e292]
            - cell [ref=e295]:
              - button "Unregister" [ref=e296] [cursor=pointer]
          - row [ref=e297]:
            - cell "Gauntlet Demo 1796744237589 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e298]:
              - strong [ref=e299]: Gauntlet Demo 1796744237589
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e300]
              - textbox "Dev command for Gauntlet Demo 1796744237589" [ref=e302]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e303]
            - cell "0 runs" [ref=e304]
            - cell "3 h ago" [ref=e305]
            - cell "2 in flight" [ref=e306]
            - cell [ref=e309]:
              - button "Unregister" [ref=e310] [cursor=pointer]
          - row [ref=e311]:
            - cell "Gauntlet Demo 1796744933457 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e312]:
              - strong [ref=e313]: Gauntlet Demo 1796744933457
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e314]
              - textbox "Dev command for Gauntlet Demo 1796744933457" [ref=e316]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e317]
            - cell "0 runs" [ref=e318]
            - cell "3 h ago" [ref=e319]
            - cell "2 in flight" [ref=e320]
            - cell [ref=e323]:
              - button "Unregister" [ref=e324] [cursor=pointer]
          - row [ref=e325]:
            - cell "Gauntlet Demo 1796744980793 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e326]:
              - strong [ref=e327]: Gauntlet Demo 1796744980793
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e328]
              - textbox "Dev command for Gauntlet Demo 1796744980793" [ref=e330]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e331]
            - cell "0 runs" [ref=e332]
            - cell "3 h ago" [ref=e333]
            - cell "2 in flight" [ref=e334]
            - cell [ref=e337]:
              - button "Unregister" [ref=e338] [cursor=pointer]
          - row [ref=e339]:
            - cell "Gauntlet Demo 1796745042032 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e340]:
              - strong [ref=e341]: Gauntlet Demo 1796745042032
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e342]
              - textbox "Dev command for Gauntlet Demo 1796745042032" [ref=e344]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e345]
            - cell "0 runs" [ref=e346]
            - cell "3 h ago" [ref=e347]
            - cell "2 in flight" [ref=e348]
            - cell [ref=e351]:
              - button "Unregister" [ref=e352] [cursor=pointer]
          - row [ref=e353]:
            - cell "Gauntlet Demo 1796752148414 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e354]:
              - strong [ref=e355]: Gauntlet Demo 1796752148414
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e356]
              - textbox "Dev command for Gauntlet Demo 1796752148414" [ref=e358]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e359]
            - cell "0 runs" [ref=e360]
            - cell "1 h ago" [ref=e361]
            - cell "2 in flight" [ref=e362]
            - cell [ref=e365]:
              - button "Unregister" [ref=e366] [cursor=pointer]
          - row [ref=e367]:
            - cell "Gauntlet Demo 1796752734724 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e368]:
              - strong [ref=e369]: Gauntlet Demo 1796752734724
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e370]
              - textbox "Dev command for Gauntlet Demo 1796752734724" [ref=e372]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e373]
            - cell "0 runs" [ref=e374]
            - cell "54 min ago" [ref=e375]
            - cell "2 in flight" [ref=e376]
            - cell [ref=e379]:
              - button "Unregister" [ref=e380] [cursor=pointer]
          - row [ref=e381]:
            - cell "Gauntlet Demo 1796753249794 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e382]:
              - strong [ref=e383]: Gauntlet Demo 1796753249794
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e384]
              - textbox "Dev command for Gauntlet Demo 1796753249794" [ref=e386]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e387]
            - cell "0 runs" [ref=e388]
            - cell "45 min ago" [ref=e389]
            - cell "2 in flight" [ref=e390]
            - cell [ref=e393]:
              - button "Unregister" [ref=e394] [cursor=pointer]
          - row [ref=e395]:
            - cell "Gauntlet Demo 1796753373446 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e396]:
              - strong [ref=e397]: Gauntlet Demo 1796753373446
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e398]
              - textbox "Dev command for Gauntlet Demo 1796753373446" [ref=e400]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e401]
            - cell "0 runs" [ref=e402]
            - cell "43 min ago" [ref=e403]
            - cell "2 in flight" [ref=e404]
            - cell [ref=e407]:
              - button "Unregister" [ref=e408] [cursor=pointer]
          - row [ref=e409]:
            - cell "Gauntlet Demo 1796753442423 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e410]:
              - strong [ref=e411]: Gauntlet Demo 1796753442423
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e412]
              - textbox "Dev command for Gauntlet Demo 1796753442423" [ref=e414]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e415]
            - cell "0 runs" [ref=e416]
            - cell "42 min ago" [ref=e417]
            - cell "2 in flight" [ref=e418]
            - cell [ref=e421]:
              - button "Unregister" [ref=e422] [cursor=pointer]
          - row [ref=e423]:
            - cell "Gauntlet Demo 1796753626918 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e424]:
              - strong [ref=e425]: Gauntlet Demo 1796753626918
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e426]
              - textbox "Dev command for Gauntlet Demo 1796753626918" [ref=e428]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e429]
            - cell "0 runs" [ref=e430]
            - cell "39 min ago" [ref=e431]
            - cell "2 in flight" [ref=e432]
            - cell [ref=e435]:
              - button "Unregister" [ref=e436] [cursor=pointer]
          - row [ref=e437]:
            - cell "Gauntlet Demo 1796755058267 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e438]:
              - strong [ref=e439]: Gauntlet Demo 1796755058267
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e440]
              - textbox "Dev command for Gauntlet Demo 1796755058267" [ref=e442]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e443]
            - cell "0 runs" [ref=e444]
            - cell "15 min ago" [ref=e445]
            - cell "2 in flight" [ref=e446]
            - cell [ref=e449]:
              - button "Unregister" [ref=e450] [cursor=pointer]
          - row [ref=e451]:
            - cell "Gauntlet Demo 1796755913687 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e452]:
              - strong [ref=e453]: Gauntlet Demo 1796755913687
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e454]
              - textbox "Dev command for Gauntlet Demo 1796755913687" [ref=e456]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e457]
            - cell "0 runs" [ref=e458]
            - cell "1 min ago" [ref=e459]
            - cell "2 in flight" [ref=e460]
            - cell [ref=e463]:
              - button "Unregister" [ref=e464] [cursor=pointer]
          - row [ref=e465]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e466]:
              - strong [ref=e467]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e468]
              - textbox "Dev command for Visual Demo" [ref=e470]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e471]
            - cell "0 runs" [ref=e472]
            - cell "3 d ago" [ref=e473]
            - cell "1 in flight" [ref=e474]
            - cell [ref=e477]:
              - button "Unregister" [ref=e478] [cursor=pointer]
          - row [ref=e479]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e480]:
              - strong [ref=e481]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e482]
              - textbox "Dev command for Visual Demo" [ref=e484]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e485]
            - cell "0 runs" [ref=e486]
            - cell "3 d ago" [ref=e487]
            - cell "1 in flight" [ref=e488]
            - cell [ref=e491]:
              - button "Unregister" [ref=e492] [cursor=pointer]
          - row [ref=e493]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e494]:
              - strong [ref=e495]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e496]
              - textbox "Dev command for Visual Demo" [ref=e498]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e499]
            - cell "0 runs" [ref=e500]
            - cell "3 d ago" [ref=e501]
            - cell "1 in flight" [ref=e502]
            - cell [ref=e505]:
              - button "Unregister" [ref=e506] [cursor=pointer]
          - row [ref=e507]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e508]:
              - strong [ref=e509]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e510]
              - textbox "Dev command for Visual Demo" [ref=e512]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e513]
            - cell "0 runs" [ref=e514]
            - cell "3 d ago" [ref=e515]
            - cell "1 in flight" [ref=e516]
            - cell [ref=e519]:
              - button "Unregister" [ref=e520] [cursor=pointer]
          - row [ref=e521]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e522]:
              - strong [ref=e523]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e524]
              - textbox "Dev command for Visual Demo" [ref=e526]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e527]
            - cell "0 runs" [ref=e528]
            - cell "3 d ago" [ref=e529]
            - cell "1 in flight" [ref=e530]
            - cell [ref=e533]:
              - button "Unregister" [ref=e534] [cursor=pointer]
          - row [ref=e535]:
            - cell "Visual Demo 1796474178224 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e536]:
              - strong [ref=e537]: Visual Demo 1796474178224
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e538]
              - textbox "Dev command for Visual Demo 1796474178224" [ref=e540]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e541]
            - cell "0 runs" [ref=e542]
            - cell "3 d ago" [ref=e543]
            - cell "1 in flight" [ref=e544]
            - cell [ref=e547]:
              - button "Unregister" [ref=e548] [cursor=pointer]
          - row [ref=e549]:
            - cell "Visual Demo 1796474235219 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e550]:
              - strong [ref=e551]: Visual Demo 1796474235219
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e552]
              - textbox "Dev command for Visual Demo 1796474235219" [ref=e554]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e555]
            - cell "0 runs" [ref=e556]
            - cell "3 d ago" [ref=e557]
            - cell "1 in flight" [ref=e558]
            - cell [ref=e561]:
              - button "Unregister" [ref=e562] [cursor=pointer]
          - row [ref=e563]:
            - cell "Visual Demo 1796474383537 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e564]:
              - strong [ref=e565]: Visual Demo 1796474383537
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e566]
              - textbox "Dev command for Visual Demo 1796474383537" [ref=e568]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e569]
            - cell "0 runs" [ref=e570]
            - cell "3 d ago" [ref=e571]
            - cell "1 in flight" [ref=e572]
            - cell [ref=e575]:
              - button "Unregister" [ref=e576] [cursor=pointer]
          - row [ref=e577]:
            - cell "Visual Demo 1796474428104 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e578]:
              - strong [ref=e579]: Visual Demo 1796474428104
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e580]
              - textbox "Dev command for Visual Demo 1796474428104" [ref=e582]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e583]
            - cell "0 runs" [ref=e584]
            - cell "3 d ago" [ref=e585]
            - cell "1 in flight" [ref=e586]
            - cell [ref=e589]:
              - button "Unregister" [ref=e590] [cursor=pointer]
          - row [ref=e591]:
            - cell "Visual Demo 1796474480972 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e592]:
              - strong [ref=e593]: Visual Demo 1796474480972
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e594]
              - textbox "Dev command for Visual Demo 1796474480972" [ref=e596]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e597]
            - cell "0 runs" [ref=e598]
            - cell "3 d ago" [ref=e599]
            - cell "1 in flight" [ref=e600]
            - cell [ref=e603]:
              - button "Unregister" [ref=e604] [cursor=pointer]
          - row [ref=e605]:
            - cell "Visual Demo 1796474519879 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e606]:
              - strong [ref=e607]: Visual Demo 1796474519879
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e608]
              - textbox "Dev command for Visual Demo 1796474519879" [ref=e610]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e611]
            - cell "0 runs" [ref=e612]
            - cell "3 d ago" [ref=e613]
            - cell "1 in flight" [ref=e614]
            - cell [ref=e617]:
              - button "Unregister" [ref=e618] [cursor=pointer]
          - row [ref=e619]:
            - cell "Visual Demo 1796475227314 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e620]:
              - strong [ref=e621]: Visual Demo 1796475227314
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e622]
              - textbox "Dev command for Visual Demo 1796475227314" [ref=e624]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e625]
            - cell "0 runs" [ref=e626]
            - cell "3 d ago" [ref=e627]
            - cell "1 in flight" [ref=e628]
            - cell [ref=e631]:
              - button "Unregister" [ref=e632] [cursor=pointer]
          - row [ref=e633]:
            - cell "Visual Demo 1796476107383 C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e634]:
              - strong [ref=e635]: Visual Demo 1796476107383
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e636]
              - textbox "Dev command for Visual Demo 1796476107383" [ref=e638]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e639]
            - cell "0 runs" [ref=e640]
            - cell "3 d ago" [ref=e641]
            - cell "1 in flight" [ref=e642]
            - cell [ref=e645]:
              - button "Unregister" [ref=e646] [cursor=pointer]
          - row [ref=e647]:
            - cell "Visual Demo 1796476264244 C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e648]:
              - strong [ref=e649]: Visual Demo 1796476264244
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e650]
              - textbox "Dev command for Visual Demo 1796476264244" [ref=e652]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e653]
            - cell "0 runs" [ref=e654]
            - cell "3 d ago" [ref=e655]
            - cell "1 in flight" [ref=e656]
            - cell [ref=e659]:
              - button "Unregister" [ref=e660] [cursor=pointer]
          - row [ref=e661]:
            - cell "Visual Demo 1796476659471 C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e662]:
              - strong [ref=e663]: Visual Demo 1796476659471
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e664]
              - textbox "Dev command for Visual Demo 1796476659471" [ref=e666]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e667]
            - cell "0 runs" [ref=e668]
            - cell "3 d ago" [ref=e669]
            - cell "1 in flight" [ref=e670]
            - cell [ref=e673]:
              - button "Unregister" [ref=e674] [cursor=pointer]
          - row [ref=e675]:
            - cell "Visual Demo 1796476696752 C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e676]:
              - strong [ref=e677]: Visual Demo 1796476696752
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e678]
              - textbox "Dev command for Visual Demo 1796476696752" [ref=e680]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e681]
            - cell "0 runs" [ref=e682]
            - cell "3 d ago" [ref=e683]
            - cell "1 in flight" [ref=e684]
            - cell [ref=e687]:
              - button "Unregister" [ref=e688] [cursor=pointer]
          - row [ref=e689]:
            - cell "Visual Demo 1796476717684 C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e690]:
              - strong [ref=e691]: Visual Demo 1796476717684
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e692]
              - textbox "Dev command for Visual Demo 1796476717684" [ref=e694]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e695]
            - cell "0 runs" [ref=e696]
            - cell "3 d ago" [ref=e697]
            - cell "1 in flight" [ref=e698]
            - cell [ref=e701]:
              - button "Unregister" [ref=e702] [cursor=pointer]
          - row [ref=e703]:
            - cell "Visual Demo 1796476762208 C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e704]:
              - strong [ref=e705]: Visual Demo 1796476762208
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e706]
              - textbox "Dev command for Visual Demo 1796476762208" [ref=e708]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e709]
            - cell "0 runs" [ref=e710]
            - cell "3 d ago" [ref=e711]
            - cell "1 in flight" [ref=e712]
            - cell [ref=e715]:
              - button "Unregister" [ref=e716] [cursor=pointer]
          - row [ref=e717]:
            - cell "Visual Demo 1796478430655 C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e718]:
              - strong [ref=e719]: Visual Demo 1796478430655
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e720]
              - textbox "Dev command for Visual Demo 1796478430655" [ref=e722]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e723]
            - cell "0 runs" [ref=e724]
            - cell "3 d ago" [ref=e725]
            - cell "1 in flight" [ref=e726]
            - cell [ref=e729]:
              - button "Unregister" [ref=e730] [cursor=pointer]
          - row [ref=e731]:
            - cell "Visual Demo 1796755150633 C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e732]:
              - strong [ref=e733]: Visual Demo 1796755150633
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e734]
              - textbox "Dev command for Visual Demo 1796755150633" [ref=e736]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e737]
            - cell "0 runs" [ref=e738]
            - cell "14 min ago" [ref=e739]
            - cell "1 in flight" [ref=e740]
            - cell [ref=e743]:
              - button "Unregister" [ref=e744] [cursor=pointer]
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