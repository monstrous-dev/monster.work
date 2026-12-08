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
      - generic [ref=e51]:
        - generic [ref=e52]:
          - text: Registry
          - heading "Projects" [level=1] [ref=e53]
          - generic [ref=e54]: Work only happens in registered folders. Register one, then file against it anywhere.
        - button "New project" [ref=e56] [cursor=pointer]
      - table "Registered projects with their insights" [ref=e57]:
        - caption [ref=e58]: Registered projects with their insights
        - rowgroup [ref=e59]:
          - row [ref=e60]:
            - columnheader "Project" [ref=e61]
            - columnheader "Work" [ref=e62]
            - columnheader "Runs" [ref=e63]
            - columnheader "Last activity" [ref=e64]
            - columnheader "Status" [ref=e65]
            - columnheader "Actions" [ref=e66]
        - rowgroup [ref=e67]:
          - row [ref=e68]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-Y36C6I" [ref=e69]:
              - strong [ref=e70]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-Y36C6I" [ref=e71]
              - textbox "Dev command for E2E gate scratch" [ref=e73]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e74]
            - cell "1 run" [ref=e75]
            - cell "3 d ago" [ref=e76]
            - cell "quiet" [ref=e77]
            - cell [ref=e78]:
              - button "Unregister" [ref=e79] [cursor=pointer]
          - row [ref=e80]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-6sFZMI" [ref=e81]:
              - strong [ref=e82]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-6sFZMI" [ref=e83]
              - textbox "Dev command for E2E gate scratch" [ref=e85]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e86]
            - cell "1 run" [ref=e87]
            - cell "3 d ago" [ref=e88]
            - cell "quiet" [ref=e89]
            - cell [ref=e90]:
              - button "Unregister" [ref=e91] [cursor=pointer]
          - row [ref=e92]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-dSFPNn" [ref=e93]:
              - strong [ref=e94]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-dSFPNn" [ref=e95]
              - textbox "Dev command for E2E gate scratch" [ref=e97]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e98]
            - cell "1 run" [ref=e99]
            - cell "3 d ago" [ref=e100]
            - cell "quiet" [ref=e101]
            - cell [ref=e102]:
              - button "Unregister" [ref=e103] [cursor=pointer]
          - row [ref=e104]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-wdFc6B" [ref=e105]:
              - strong [ref=e106]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-wdFc6B" [ref=e107]
              - textbox "Dev command for E2E gate scratch" [ref=e109]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e110]
            - cell "1 run" [ref=e111]
            - cell "3 d ago" [ref=e112]
            - cell "quiet" [ref=e113]
            - cell [ref=e114]:
              - button "Unregister" [ref=e115] [cursor=pointer]
          - row [ref=e116]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-1YhIkP" [ref=e117]:
              - strong [ref=e118]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-1YhIkP" [ref=e119]
              - textbox "Dev command for E2E gate scratch" [ref=e121]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e122]
            - cell "1 run" [ref=e123]
            - cell "3 d ago" [ref=e124]
            - cell "quiet" [ref=e125]
            - cell [ref=e126]:
              - button "Unregister" [ref=e127] [cursor=pointer]
          - row [ref=e128]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-x4iMhc" [ref=e129]:
              - strong [ref=e130]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-x4iMhc" [ref=e131]
              - textbox "Dev command for E2E gate scratch" [ref=e133]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e134]
            - cell "1 run" [ref=e135]
            - cell "3 d ago" [ref=e136]
            - cell "quiet" [ref=e137]
            - cell [ref=e138]:
              - button "Unregister" [ref=e139] [cursor=pointer]
          - row [ref=e140]:
            - cell "E2E gate scratch C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-y9vN5p" [ref=e141]:
              - strong [ref=e142]: E2E gate scratch
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-repo-y9vN5p" [ref=e143]
              - textbox "Dev command for E2E gate scratch" [ref=e145]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e146]
            - cell "1 run" [ref=e147]
            - cell "3 d ago" [ref=e148]
            - cell "quiet" [ref=e149]
            - cell [ref=e150]:
              - button "Unregister" [ref=e151] [cursor=pointer]
          - row [ref=e152]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-2I2B5I" [ref=e153]:
              - strong [ref=e154]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-2I2B5I" [ref=e155]
              - textbox "Dev command for E2E gate scratch" [ref=e157]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e158]
            - cell "1 run" [ref=e159]
            - cell "3 d ago" [ref=e160]
            - cell "quiet" [ref=e161]
            - cell [ref=e162]:
              - button "Unregister" [ref=e163] [cursor=pointer]
          - row [ref=e164]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-IwSRjd" [ref=e165]:
              - strong [ref=e166]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-IwSRjd" [ref=e167]
              - textbox "Dev command for E2E gate scratch" [ref=e169]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e170]
            - cell "1 run" [ref=e171]
            - cell "3 d ago" [ref=e172]
            - cell "quiet" [ref=e173]
            - cell [ref=e174]:
              - button "Unregister" [ref=e175] [cursor=pointer]
          - row [ref=e176]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Z90ZFd" [ref=e177]:
              - strong [ref=e178]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Z90ZFd" [ref=e179]
              - textbox "Dev command for E2E gate scratch" [ref=e181]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e182]
            - cell "1 run" [ref=e183]
            - cell "3 d ago" [ref=e184]
            - cell "quiet" [ref=e185]
            - cell [ref=e186]:
              - button "Unregister" [ref=e187] [cursor=pointer]
          - row [ref=e188]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-zQKH2c" [ref=e189]:
              - strong [ref=e190]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-zQKH2c" [ref=e191]
              - textbox "Dev command for E2E gate scratch" [ref=e193]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e194]
            - cell "1 run" [ref=e195]
            - cell "3 d ago" [ref=e196]
            - cell "quiet" [ref=e197]
            - cell [ref=e198]:
              - button "Unregister" [ref=e199] [cursor=pointer]
          - row [ref=e200]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Qdffya" [ref=e201]:
              - strong [ref=e202]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Qdffya" [ref=e203]
              - textbox "Dev command for E2E gate scratch" [ref=e205]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e206]
            - cell "1 run" [ref=e207]
            - cell "3 d ago" [ref=e208]
            - cell "quiet" [ref=e209]
            - cell [ref=e210]:
              - button "Unregister" [ref=e211] [cursor=pointer]
          - row [ref=e212]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-6OhLoi" [ref=e213]:
              - strong [ref=e214]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-6OhLoi" [ref=e215]
              - textbox "Dev command for E2E gate scratch" [ref=e217]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e218]
            - cell "1 run" [ref=e219]
            - cell "3 d ago" [ref=e220]
            - cell "quiet" [ref=e221]
            - cell [ref=e222]:
              - button "Unregister" [ref=e223] [cursor=pointer]
          - row [ref=e224]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-BjV2c3" [ref=e225]:
              - strong [ref=e226]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-BjV2c3" [ref=e227]
              - textbox "Dev command for E2E gate scratch" [ref=e229]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e230]
            - cell "1 run" [ref=e231]
            - cell "3 d ago" [ref=e232]
            - cell "quiet" [ref=e233]
            - cell [ref=e234]:
              - button "Unregister" [ref=e235] [cursor=pointer]
          - row [ref=e236]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-1gxkfN" [ref=e237]:
              - strong [ref=e238]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-1gxkfN" [ref=e239]
              - textbox "Dev command for E2E gate scratch" [ref=e241]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e242]
            - cell "1 run" [ref=e243]
            - cell "3 d ago" [ref=e244]
            - cell "quiet" [ref=e245]
            - cell [ref=e246]:
              - button "Unregister" [ref=e247] [cursor=pointer]
          - row [ref=e248]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-xiQyF6" [ref=e249]:
              - strong [ref=e250]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-xiQyF6" [ref=e251]
              - textbox "Dev command for E2E gate scratch" [ref=e253]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e254]
            - cell "1 run" [ref=e255]
            - cell "5 h ago" [ref=e256]
            - cell "quiet" [ref=e257]
            - cell [ref=e258]:
              - button "Unregister" [ref=e259] [cursor=pointer]
          - row [ref=e260]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-l18pTM" [ref=e261]:
              - strong [ref=e262]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-l18pTM" [ref=e263]
              - textbox "Dev command for E2E gate scratch" [ref=e265]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e266]
            - cell "1 run" [ref=e267]
            - cell "4 h ago" [ref=e268]
            - cell "quiet" [ref=e269]
            - cell [ref=e270]:
              - button "Unregister" [ref=e271] [cursor=pointer]
          - row [ref=e272]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-NtPpKt" [ref=e273]:
              - strong [ref=e274]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-NtPpKt" [ref=e275]
              - textbox "Dev command for E2E gate scratch" [ref=e277]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e278]
            - cell "1 run" [ref=e279]
            - cell "4 h ago" [ref=e280]
            - cell "quiet" [ref=e281]
            - cell [ref=e282]:
              - button "Unregister" [ref=e283] [cursor=pointer]
          - row [ref=e284]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-1GGE72" [ref=e285]:
              - strong [ref=e286]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-1GGE72" [ref=e287]
              - textbox "Dev command for E2E gate scratch" [ref=e289]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e290]
            - cell "1 run" [ref=e291]
            - cell "3 h ago" [ref=e292]
            - cell "quiet" [ref=e293]
            - cell [ref=e294]:
              - button "Unregister" [ref=e295] [cursor=pointer]
          - row [ref=e296]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-bLtybA" [ref=e297]:
              - strong [ref=e298]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-bLtybA" [ref=e299]
              - textbox "Dev command for E2E gate scratch" [ref=e301]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e302]
            - cell "1 run" [ref=e303]
            - cell "2 h ago" [ref=e304]
            - cell "quiet" [ref=e305]
            - cell [ref=e306]:
              - button "Unregister" [ref=e307] [cursor=pointer]
          - row [ref=e308]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Y6NtNR" [ref=e309]:
              - strong [ref=e310]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-Y6NtNR" [ref=e311]
              - textbox "Dev command for E2E gate scratch" [ref=e313]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e314]
            - cell "1 run" [ref=e315]
            - cell "1 h ago" [ref=e316]
            - cell "quiet" [ref=e317]
            - cell [ref=e318]:
              - button "Unregister" [ref=e319] [cursor=pointer]
          - row [ref=e320]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-NChwuQ" [ref=e321]:
              - strong [ref=e322]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-NChwuQ" [ref=e323]
              - textbox "Dev command for E2E gate scratch" [ref=e325]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e326]
            - cell "1 run" [ref=e327]
            - cell "44 min ago" [ref=e328]
            - cell "quiet" [ref=e329]
            - cell [ref=e330]:
              - button "Unregister" [ref=e331] [cursor=pointer]
          - row [ref=e332]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-flO37A" [ref=e333]:
              - strong [ref=e334]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-flO37A" [ref=e335]
              - textbox "Dev command for E2E gate scratch" [ref=e337]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e338]
            - cell "1 run" [ref=e339]
            - cell "23 min ago" [ref=e340]
            - cell "quiet" [ref=e341]
            - cell [ref=e342]:
              - button "Unregister" [ref=e343] [cursor=pointer]
          - row [ref=e344]:
            - cell "E2E Project 1796473039917 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e345]:
              - strong [ref=e346]: E2E Project 1796473039917
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e347]
              - textbox "Dev command for E2E Project 1796473039917" [ref=e349]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e350]
            - cell "0 runs" [ref=e351]
            - cell "—" [ref=e352]
            - cell "quiet" [ref=e353]
            - cell [ref=e354]:
              - button "Unregister" [ref=e355] [cursor=pointer]
          - row [ref=e356]:
            - cell "E2E Project 1796473090916 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e357]:
              - strong [ref=e358]: E2E Project 1796473090916
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e359]
              - textbox "Dev command for E2E Project 1796473090916" [ref=e361]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e362]
            - cell "0 runs" [ref=e363]
            - cell "—" [ref=e364]
            - cell "quiet" [ref=e365]
            - cell [ref=e366]:
              - button "Unregister" [ref=e367] [cursor=pointer]
          - row [ref=e368]:
            - cell "E2E Project 1796476224941 again C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e369]:
              - strong [ref=e370]: E2E Project 1796476224941 again
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e371]
              - textbox "Dev command for E2E Project 1796476224941 again" [ref=e373]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e374]
            - cell "0 runs" [ref=e375]
            - cell "3 d ago" [ref=e376]
            - cell "1 in flight" [ref=e377]
            - cell [ref=e380]:
              - button "Unregister" [ref=e381] [cursor=pointer]
          - row [ref=e382]:
            - cell "Gauntlet Demo 1796744237589 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e383]:
              - strong [ref=e384]: Gauntlet Demo 1796744237589
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e385]
              - textbox "Dev command for Gauntlet Demo 1796744237589" [ref=e387]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e388]
            - cell "0 runs" [ref=e389]
            - cell "8 h ago" [ref=e390]
            - cell "2 in flight" [ref=e391]
            - cell [ref=e394]:
              - button "Unregister" [ref=e395] [cursor=pointer]
          - row [ref=e396]:
            - cell "Gauntlet Demo 1796744933457 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e397]:
              - strong [ref=e398]: Gauntlet Demo 1796744933457
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e399]
              - textbox "Dev command for Gauntlet Demo 1796744933457" [ref=e401]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e402]
            - cell "0 runs" [ref=e403]
            - cell "8 h ago" [ref=e404]
            - cell "2 in flight" [ref=e405]
            - cell [ref=e408]:
              - button "Unregister" [ref=e409] [cursor=pointer]
          - row [ref=e410]:
            - cell "Gauntlet Demo 1796744980793 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e411]:
              - strong [ref=e412]: Gauntlet Demo 1796744980793
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e413]
              - textbox "Dev command for Gauntlet Demo 1796744980793" [ref=e415]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e416]
            - cell "0 runs" [ref=e417]
            - cell "7 h ago" [ref=e418]
            - cell "2 in flight" [ref=e419]
            - cell [ref=e422]:
              - button "Unregister" [ref=e423] [cursor=pointer]
          - row [ref=e424]:
            - cell "Gauntlet Demo 1796745042032 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e425]:
              - strong [ref=e426]: Gauntlet Demo 1796745042032
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e427]
              - textbox "Dev command for Gauntlet Demo 1796745042032" [ref=e429]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e430]
            - cell "0 runs" [ref=e431]
            - cell "7 h ago" [ref=e432]
            - cell "2 in flight" [ref=e433]
            - cell [ref=e436]:
              - button "Unregister" [ref=e437] [cursor=pointer]
          - row [ref=e438]:
            - cell "Gauntlet Demo 1796752148414 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e439]:
              - strong [ref=e440]: Gauntlet Demo 1796752148414
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e441]
              - textbox "Dev command for Gauntlet Demo 1796752148414" [ref=e443]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e444]
            - cell "0 runs" [ref=e445]
            - cell "6 h ago" [ref=e446]
            - cell "2 in flight" [ref=e447]
            - cell [ref=e450]:
              - button "Unregister" [ref=e451] [cursor=pointer]
          - row [ref=e452]:
            - cell "Gauntlet Demo 1796752734724 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e453]:
              - strong [ref=e454]: Gauntlet Demo 1796752734724
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e455]
              - textbox "Dev command for Gauntlet Demo 1796752734724" [ref=e457]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e458]
            - cell "0 runs" [ref=e459]
            - cell "5 h ago" [ref=e460]
            - cell "2 in flight" [ref=e461]
            - cell [ref=e464]:
              - button "Unregister" [ref=e465] [cursor=pointer]
          - row [ref=e466]:
            - cell "Gauntlet Demo 1796753249794 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e467]:
              - strong [ref=e468]: Gauntlet Demo 1796753249794
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e469]
              - textbox "Dev command for Gauntlet Demo 1796753249794" [ref=e471]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e472]
            - cell "0 runs" [ref=e473]
            - cell "5 h ago" [ref=e474]
            - cell "2 in flight" [ref=e475]
            - cell [ref=e478]:
              - button "Unregister" [ref=e479] [cursor=pointer]
          - row [ref=e480]:
            - cell "Gauntlet Demo 1796753373446 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e481]:
              - strong [ref=e482]: Gauntlet Demo 1796753373446
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e483]
              - textbox "Dev command for Gauntlet Demo 1796753373446" [ref=e485]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e486]
            - cell "0 runs" [ref=e487]
            - cell "5 h ago" [ref=e488]
            - cell "2 in flight" [ref=e489]
            - cell [ref=e492]:
              - button "Unregister" [ref=e493] [cursor=pointer]
          - row [ref=e494]:
            - cell "Gauntlet Demo 1796753442423 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e495]:
              - strong [ref=e496]: Gauntlet Demo 1796753442423
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e497]
              - textbox "Dev command for Gauntlet Demo 1796753442423" [ref=e499]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e500]
            - cell "0 runs" [ref=e501]
            - cell "5 h ago" [ref=e502]
            - cell "2 in flight" [ref=e503]
            - cell [ref=e506]:
              - button "Unregister" [ref=e507] [cursor=pointer]
          - row [ref=e508]:
            - cell "Gauntlet Demo 1796753626918 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e509]:
              - strong [ref=e510]: Gauntlet Demo 1796753626918
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e511]
              - textbox "Dev command for Gauntlet Demo 1796753626918" [ref=e513]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e514]
            - cell "0 runs" [ref=e515]
            - cell "5 h ago" [ref=e516]
            - cell "2 in flight" [ref=e517]
            - cell [ref=e520]:
              - button "Unregister" [ref=e521] [cursor=pointer]
          - row [ref=e522]:
            - cell "Gauntlet Demo 1796755058267 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e523]:
              - strong [ref=e524]: Gauntlet Demo 1796755058267
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e525]
              - textbox "Dev command for Gauntlet Demo 1796755058267" [ref=e527]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e528]
            - cell "0 runs" [ref=e529]
            - cell "5 h ago" [ref=e530]
            - cell "2 in flight" [ref=e531]
            - cell [ref=e534]:
              - button "Unregister" [ref=e535] [cursor=pointer]
          - row [ref=e536]:
            - cell "Gauntlet Demo 1796755913687 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e537]:
              - strong [ref=e538]: Gauntlet Demo 1796755913687
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e539]
              - textbox "Dev command for Gauntlet Demo 1796755913687" [ref=e541]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e542]
            - cell "0 runs" [ref=e543]
            - cell "4 h ago" [ref=e544]
            - cell "2 in flight" [ref=e545]
            - cell [ref=e548]:
              - button "Unregister" [ref=e549] [cursor=pointer]
          - row [ref=e550]:
            - cell "Gauntlet Demo 1796757665190 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e551]:
              - strong [ref=e552]: Gauntlet Demo 1796757665190
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e553]
              - textbox "Dev command for Gauntlet Demo 1796757665190" [ref=e555]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e556]
            - cell "0 runs" [ref=e557]
            - cell "4 h ago" [ref=e558]
            - cell "2 in flight" [ref=e559]
            - cell [ref=e562]:
              - button "Unregister" [ref=e563] [cursor=pointer]
          - row [ref=e564]:
            - cell "Gauntlet Demo 1796760791411 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e565]:
              - strong [ref=e566]: Gauntlet Demo 1796760791411
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e567]
              - textbox "Dev command for Gauntlet Demo 1796760791411" [ref=e569]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e570]
            - cell "0 runs" [ref=e571]
            - cell "3 h ago" [ref=e572]
            - cell "2 in flight" [ref=e573]
            - cell [ref=e576]:
              - button "Unregister" [ref=e577] [cursor=pointer]
          - row [ref=e578]:
            - cell "Gauntlet Demo 1796763201273 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e579]:
              - strong [ref=e580]: Gauntlet Demo 1796763201273
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e581]
              - textbox "Dev command for Gauntlet Demo 1796763201273" [ref=e583]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e584]
            - cell "0 runs" [ref=e585]
            - cell "2 h ago" [ref=e586]
            - cell "2 in flight" [ref=e587]
            - cell [ref=e590]:
              - button "Unregister" [ref=e591] [cursor=pointer]
          - row [ref=e592]:
            - cell "Gauntlet Demo 1796767241993 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e593]:
              - strong [ref=e594]: Gauntlet Demo 1796767241993
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e595]
              - textbox "Dev command for Gauntlet Demo 1796767241993" [ref=e597]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e598]
            - cell "0 runs" [ref=e599]
            - cell "1 h ago" [ref=e600]
            - cell "2 in flight" [ref=e601]
            - cell [ref=e604]:
              - button "Unregister" [ref=e605] [cursor=pointer]
          - row [ref=e606]:
            - cell "Gauntlet Demo 1796769206232 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-kjsWd7" [ref=e607]:
              - strong [ref=e608]: Gauntlet Demo 1796769206232
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-kjsWd7" [ref=e609]
              - textbox "Dev command for Gauntlet Demo 1796769206232" [ref=e611]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e612]
            - cell "0 runs" [ref=e613]
            - cell "46 min ago" [ref=e614]
            - cell "2 in flight" [ref=e615]
            - cell [ref=e618]:
              - button "Unregister" [ref=e619] [cursor=pointer]
          - row [ref=e620]:
            - cell "Gauntlet Demo 1796770462411 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-2qkFZA" [ref=e621]:
              - strong [ref=e622]: Gauntlet Demo 1796770462411
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-2qkFZA" [ref=e623]
              - textbox "Dev command for Gauntlet Demo 1796770462411" [ref=e625]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e626]
            - cell "0 runs" [ref=e627]
            - cell "25 min ago" [ref=e628]
            - cell "2 in flight" [ref=e629]
            - cell [ref=e632]:
              - button "Unregister" [ref=e633] [cursor=pointer]
          - row [ref=e634]:
            - cell "Gauntlet Demo 1796771904837 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-yM37OF" [ref=e635]:
              - strong [ref=e636]: Gauntlet Demo 1796771904837
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-yM37OF" [ref=e637]
              - textbox "Dev command for Gauntlet Demo 1796771904837" [ref=e639]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e640]
            - cell "0 runs" [ref=e641]
            - cell "1 min ago" [ref=e642]
            - cell "2 in flight" [ref=e643]
            - cell [ref=e646]:
              - button "Unregister" [ref=e647] [cursor=pointer]
          - row [ref=e648]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e649]:
              - strong [ref=e650]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e651]
              - textbox "Dev command for Visual Demo" [ref=e653]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e654]
            - cell "0 runs" [ref=e655]
            - cell "3 d ago" [ref=e656]
            - cell "1 in flight" [ref=e657]
            - cell [ref=e660]:
              - button "Unregister" [ref=e661] [cursor=pointer]
          - row [ref=e662]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e663]:
              - strong [ref=e664]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e665]
              - textbox "Dev command for Visual Demo" [ref=e667]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e668]
            - cell "0 runs" [ref=e669]
            - cell "3 d ago" [ref=e670]
            - cell "1 in flight" [ref=e671]
            - cell [ref=e674]:
              - button "Unregister" [ref=e675] [cursor=pointer]
          - row [ref=e676]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e677]:
              - strong [ref=e678]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e679]
              - textbox "Dev command for Visual Demo" [ref=e681]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e682]
            - cell "0 runs" [ref=e683]
            - cell "3 d ago" [ref=e684]
            - cell "1 in flight" [ref=e685]
            - cell [ref=e688]:
              - button "Unregister" [ref=e689] [cursor=pointer]
          - row [ref=e690]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e691]:
              - strong [ref=e692]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e693]
              - textbox "Dev command for Visual Demo" [ref=e695]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e696]
            - cell "0 runs" [ref=e697]
            - cell "3 d ago" [ref=e698]
            - cell "1 in flight" [ref=e699]
            - cell [ref=e702]:
              - button "Unregister" [ref=e703] [cursor=pointer]
          - row [ref=e704]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e705]:
              - strong [ref=e706]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e707]
              - textbox "Dev command for Visual Demo" [ref=e709]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e710]
            - cell "0 runs" [ref=e711]
            - cell "3 d ago" [ref=e712]
            - cell "1 in flight" [ref=e713]
            - cell [ref=e716]:
              - button "Unregister" [ref=e717] [cursor=pointer]
          - row [ref=e718]:
            - cell "Visual Demo 1796474178224 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e719]:
              - strong [ref=e720]: Visual Demo 1796474178224
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e721]
              - textbox "Dev command for Visual Demo 1796474178224" [ref=e723]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e724]
            - cell "0 runs" [ref=e725]
            - cell "3 d ago" [ref=e726]
            - cell "1 in flight" [ref=e727]
            - cell [ref=e730]:
              - button "Unregister" [ref=e731] [cursor=pointer]
          - row [ref=e732]:
            - cell "Visual Demo 1796474235219 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e733]:
              - strong [ref=e734]: Visual Demo 1796474235219
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e735]
              - textbox "Dev command for Visual Demo 1796474235219" [ref=e737]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e738]
            - cell "0 runs" [ref=e739]
            - cell "3 d ago" [ref=e740]
            - cell "1 in flight" [ref=e741]
            - cell [ref=e744]:
              - button "Unregister" [ref=e745] [cursor=pointer]
          - row [ref=e746]:
            - cell "Visual Demo 1796474383537 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e747]:
              - strong [ref=e748]: Visual Demo 1796474383537
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e749]
              - textbox "Dev command for Visual Demo 1796474383537" [ref=e751]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e752]
            - cell "0 runs" [ref=e753]
            - cell "3 d ago" [ref=e754]
            - cell "1 in flight" [ref=e755]
            - cell [ref=e758]:
              - button "Unregister" [ref=e759] [cursor=pointer]
          - row [ref=e760]:
            - cell "Visual Demo 1796474428104 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e761]:
              - strong [ref=e762]: Visual Demo 1796474428104
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e763]
              - textbox "Dev command for Visual Demo 1796474428104" [ref=e765]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e766]
            - cell "0 runs" [ref=e767]
            - cell "3 d ago" [ref=e768]
            - cell "1 in flight" [ref=e769]
            - cell [ref=e772]:
              - button "Unregister" [ref=e773] [cursor=pointer]
          - row [ref=e774]:
            - cell "Visual Demo 1796474480972 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e775]:
              - strong [ref=e776]: Visual Demo 1796474480972
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e777]
              - textbox "Dev command for Visual Demo 1796474480972" [ref=e779]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e780]
            - cell "0 runs" [ref=e781]
            - cell "3 d ago" [ref=e782]
            - cell "1 in flight" [ref=e783]
            - cell [ref=e786]:
              - button "Unregister" [ref=e787] [cursor=pointer]
          - row [ref=e788]:
            - cell "Visual Demo 1796474519879 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e789]:
              - strong [ref=e790]: Visual Demo 1796474519879
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e791]
              - textbox "Dev command for Visual Demo 1796474519879" [ref=e793]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e794]
            - cell "0 runs" [ref=e795]
            - cell "3 d ago" [ref=e796]
            - cell "1 in flight" [ref=e797]
            - cell [ref=e800]:
              - button "Unregister" [ref=e801] [cursor=pointer]
          - row [ref=e802]:
            - cell "Visual Demo 1796475227314 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e803]:
              - strong [ref=e804]: Visual Demo 1796475227314
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e805]
              - textbox "Dev command for Visual Demo 1796475227314" [ref=e807]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e808]
            - cell "0 runs" [ref=e809]
            - cell "3 d ago" [ref=e810]
            - cell "1 in flight" [ref=e811]
            - cell [ref=e814]:
              - button "Unregister" [ref=e815] [cursor=pointer]
          - row [ref=e816]:
            - cell "Visual Demo 1796476107383 C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e817]:
              - strong [ref=e818]: Visual Demo 1796476107383
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e819]
              - textbox "Dev command for Visual Demo 1796476107383" [ref=e821]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e822]
            - cell "0 runs" [ref=e823]
            - cell "3 d ago" [ref=e824]
            - cell "1 in flight" [ref=e825]
            - cell [ref=e828]:
              - button "Unregister" [ref=e829] [cursor=pointer]
          - row [ref=e830]:
            - cell "Visual Demo 1796476264244 C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e831]:
              - strong [ref=e832]: Visual Demo 1796476264244
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e833]
              - textbox "Dev command for Visual Demo 1796476264244" [ref=e835]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e836]
            - cell "0 runs" [ref=e837]
            - cell "3 d ago" [ref=e838]
            - cell "1 in flight" [ref=e839]
            - cell [ref=e842]:
              - button "Unregister" [ref=e843] [cursor=pointer]
          - row [ref=e844]:
            - cell "Visual Demo 1796476659471 C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e845]:
              - strong [ref=e846]: Visual Demo 1796476659471
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e847]
              - textbox "Dev command for Visual Demo 1796476659471" [ref=e849]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e850]
            - cell "0 runs" [ref=e851]
            - cell "3 d ago" [ref=e852]
            - cell "1 in flight" [ref=e853]
            - cell [ref=e856]:
              - button "Unregister" [ref=e857] [cursor=pointer]
          - row [ref=e858]:
            - cell "Visual Demo 1796476696752 C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e859]:
              - strong [ref=e860]: Visual Demo 1796476696752
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e861]
              - textbox "Dev command for Visual Demo 1796476696752" [ref=e863]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e864]
            - cell "0 runs" [ref=e865]
            - cell "3 d ago" [ref=e866]
            - cell "1 in flight" [ref=e867]
            - cell [ref=e870]:
              - button "Unregister" [ref=e871] [cursor=pointer]
          - row [ref=e872]:
            - cell "Visual Demo 1796476717684 C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e873]:
              - strong [ref=e874]: Visual Demo 1796476717684
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e875]
              - textbox "Dev command for Visual Demo 1796476717684" [ref=e877]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e878]
            - cell "0 runs" [ref=e879]
            - cell "3 d ago" [ref=e880]
            - cell "1 in flight" [ref=e881]
            - cell [ref=e884]:
              - button "Unregister" [ref=e885] [cursor=pointer]
          - row [ref=e886]:
            - cell "Visual Demo 1796476762208 C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e887]:
              - strong [ref=e888]: Visual Demo 1796476762208
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e889]
              - textbox "Dev command for Visual Demo 1796476762208" [ref=e891]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e892]
            - cell "0 runs" [ref=e893]
            - cell "3 d ago" [ref=e894]
            - cell "1 in flight" [ref=e895]
            - cell [ref=e898]:
              - button "Unregister" [ref=e899] [cursor=pointer]
          - row [ref=e900]:
            - cell "Visual Demo 1796478430655 C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e901]:
              - strong [ref=e902]: Visual Demo 1796478430655
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e903]
              - textbox "Dev command for Visual Demo 1796478430655" [ref=e905]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e906]
            - cell "0 runs" [ref=e907]
            - cell "3 d ago" [ref=e908]
            - cell "1 in flight" [ref=e909]
            - cell [ref=e912]:
              - button "Unregister" [ref=e913] [cursor=pointer]
          - row [ref=e914]:
            - cell "Visual Demo 1796755150633 C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e915]:
              - strong [ref=e916]: Visual Demo 1796755150633
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e917]
              - textbox "Dev command for Visual Demo 1796755150633" [ref=e919]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e920]
            - cell "0 runs" [ref=e921]
            - cell "5 h ago" [ref=e922]
            - cell "1 in flight" [ref=e923]
            - cell [ref=e926]:
              - button "Unregister" [ref=e927] [cursor=pointer]
          - row [ref=e928]:
            - cell "Visual Demo 1796756004167 C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e929]:
              - strong [ref=e930]: Visual Demo 1796756004167
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e931]
              - textbox "Dev command for Visual Demo 1796756004167" [ref=e933]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e934]
            - cell "0 runs" [ref=e935]
            - cell "4 h ago" [ref=e936]
            - cell "1 in flight" [ref=e937]
            - cell [ref=e940]:
              - button "Unregister" [ref=e941] [cursor=pointer]
          - row [ref=e942]:
            - cell "Visual Demo 1796757753324 C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e943]:
              - strong [ref=e944]: Visual Demo 1796757753324
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e945]
              - textbox "Dev command for Visual Demo 1796757753324" [ref=e947]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e948]
            - cell "0 runs" [ref=e949]
            - cell "4 h ago" [ref=e950]
            - cell "1 in flight" [ref=e951]
            - cell [ref=e954]:
              - button "Unregister" [ref=e955] [cursor=pointer]
          - row [ref=e956]:
            - cell "Visual Demo 1796760880072 C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e957]:
              - strong [ref=e958]: Visual Demo 1796760880072
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e959]
              - textbox "Dev command for Visual Demo 1796760880072" [ref=e961]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e962]
            - cell "0 runs" [ref=e963]
            - cell "3 h ago" [ref=e964]
            - cell "1 in flight" [ref=e965]
            - cell [ref=e968]:
              - button "Unregister" [ref=e969] [cursor=pointer]
          - row [ref=e970]:
            - cell "Visual Demo 1796763289833 C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e971]:
              - strong [ref=e972]: Visual Demo 1796763289833
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e973]
              - textbox "Dev command for Visual Demo 1796763289833" [ref=e975]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e976]
            - cell "0 runs" [ref=e977]
            - cell "2 h ago" [ref=e978]
            - cell "1 in flight" [ref=e979]
            - cell [ref=e982]:
              - button "Unregister" [ref=e983] [cursor=pointer]
          - row [ref=e984]:
            - cell "Visual Demo 1796767333721 C:/Users/PTW/AppData/Local/Temp/mw-visual-PWFF7g" [ref=e985]:
              - strong [ref=e986]: Visual Demo 1796767333721
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PWFF7g" [ref=e987]
              - textbox "Dev command for Visual Demo 1796767333721" [ref=e989]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e990]
            - cell "0 runs" [ref=e991]
            - cell "1 h ago" [ref=e992]
            - cell "1 in flight" [ref=e993]
            - cell [ref=e996]:
              - button "Unregister" [ref=e997] [cursor=pointer]
          - row [ref=e998]:
            - cell "Visual Demo 1796769299091 C:/Users/PTW/AppData/Local/Temp/mw-visual-GxYAdU" [ref=e999]:
              - strong [ref=e1000]: Visual Demo 1796769299091
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-GxYAdU" [ref=e1001]
              - textbox "Dev command for Visual Demo 1796769299091" [ref=e1003]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1004]
            - cell "0 runs" [ref=e1005]
            - cell "44 min ago" [ref=e1006]
            - cell "1 in flight" [ref=e1007]
            - cell [ref=e1010]:
              - button "Unregister" [ref=e1011] [cursor=pointer]
          - row [ref=e1012]:
            - cell "Visual Demo 1796770554302 C:/Users/PTW/AppData/Local/Temp/mw-visual-foUTWj" [ref=e1013]:
              - strong [ref=e1014]: Visual Demo 1796770554302
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-foUTWj" [ref=e1015]
              - textbox "Dev command for Visual Demo 1796770554302" [ref=e1017]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1018]
            - cell "0 runs" [ref=e1019]
            - cell "23 min ago" [ref=e1020]
            - cell "1 in flight" [ref=e1021]
            - cell [ref=e1024]:
              - button "Unregister" [ref=e1025] [cursor=pointer]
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