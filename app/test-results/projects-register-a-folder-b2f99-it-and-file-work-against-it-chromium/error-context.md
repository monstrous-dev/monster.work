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
      - link "Inbox, 49 unread" [ref=e15] [cursor=pointer]:
        - /url: /inbox
        - generic [aria-hidden] [ref=e19]: "49"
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
            - cell "5 h ago" [ref=e268]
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
            - cell "3 h ago" [ref=e304]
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
            - cell "2 h ago" [ref=e316]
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
            - cell "1 h ago" [ref=e328]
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
            - cell "41 min ago" [ref=e340]
            - cell "quiet" [ref=e341]
            - cell [ref=e342]:
              - button "Unregister" [ref=e343] [cursor=pointer]
          - row [ref=e344]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-uvODSS" [ref=e345]:
              - strong [ref=e346]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-uvODSS" [ref=e347]
              - textbox "Dev command for E2E gate scratch" [ref=e349]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e350]
            - cell "1 run" [ref=e351]
            - cell "17 min ago" [ref=e352]
            - cell "quiet" [ref=e353]
            - cell [ref=e354]:
              - button "Unregister" [ref=e355] [cursor=pointer]
          - row [ref=e356]:
            - cell "E2E Project 1796473039917 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e357]:
              - strong [ref=e358]: E2E Project 1796473039917
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e359]
              - textbox "Dev command for E2E Project 1796473039917" [ref=e361]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e362]
            - cell "0 runs" [ref=e363]
            - cell "—" [ref=e364]
            - cell "quiet" [ref=e365]
            - cell [ref=e366]:
              - button "Unregister" [ref=e367] [cursor=pointer]
          - row [ref=e368]:
            - cell "E2E Project 1796473090916 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e369]:
              - strong [ref=e370]: E2E Project 1796473090916
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e371]
              - textbox "Dev command for E2E Project 1796473090916" [ref=e373]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e374]
            - cell "0 runs" [ref=e375]
            - cell "—" [ref=e376]
            - cell "quiet" [ref=e377]
            - cell [ref=e378]:
              - button "Unregister" [ref=e379] [cursor=pointer]
          - row [ref=e380]:
            - cell "E2E Project 1796476224941 again C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e381]:
              - strong [ref=e382]: E2E Project 1796476224941 again
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e383]
              - textbox "Dev command for E2E Project 1796476224941 again" [ref=e385]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e386]
            - cell "0 runs" [ref=e387]
            - cell "3 d ago" [ref=e388]
            - cell "1 in flight" [ref=e389]
            - cell [ref=e392]:
              - button "Unregister" [ref=e393] [cursor=pointer]
          - row [ref=e394]:
            - cell "Gauntlet Demo 1796744237589 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e395]:
              - strong [ref=e396]: Gauntlet Demo 1796744237589
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e397]
              - textbox "Dev command for Gauntlet Demo 1796744237589" [ref=e399]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e400]
            - cell "0 runs" [ref=e401]
            - cell "8 h ago" [ref=e402]
            - cell "2 in flight" [ref=e403]
            - cell [ref=e406]:
              - button "Unregister" [ref=e407] [cursor=pointer]
          - row [ref=e408]:
            - cell "Gauntlet Demo 1796744933457 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e409]:
              - strong [ref=e410]: Gauntlet Demo 1796744933457
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e411]
              - textbox "Dev command for Gauntlet Demo 1796744933457" [ref=e413]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e414]
            - cell "0 runs" [ref=e415]
            - cell "8 h ago" [ref=e416]
            - cell "2 in flight" [ref=e417]
            - cell [ref=e420]:
              - button "Unregister" [ref=e421] [cursor=pointer]
          - row [ref=e422]:
            - cell "Gauntlet Demo 1796744980793 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e423]:
              - strong [ref=e424]: Gauntlet Demo 1796744980793
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e425]
              - textbox "Dev command for Gauntlet Demo 1796744980793" [ref=e427]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e428]
            - cell "0 runs" [ref=e429]
            - cell "8 h ago" [ref=e430]
            - cell "2 in flight" [ref=e431]
            - cell [ref=e434]:
              - button "Unregister" [ref=e435] [cursor=pointer]
          - row [ref=e436]:
            - cell "Gauntlet Demo 1796745042032 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e437]:
              - strong [ref=e438]: Gauntlet Demo 1796745042032
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e439]
              - textbox "Dev command for Gauntlet Demo 1796745042032" [ref=e441]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e442]
            - cell "0 runs" [ref=e443]
            - cell "8 h ago" [ref=e444]
            - cell "2 in flight" [ref=e445]
            - cell [ref=e448]:
              - button "Unregister" [ref=e449] [cursor=pointer]
          - row [ref=e450]:
            - cell "Gauntlet Demo 1796752148414 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e451]:
              - strong [ref=e452]: Gauntlet Demo 1796752148414
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e453]
              - textbox "Dev command for Gauntlet Demo 1796752148414" [ref=e455]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e456]
            - cell "0 runs" [ref=e457]
            - cell "6 h ago" [ref=e458]
            - cell "2 in flight" [ref=e459]
            - cell [ref=e462]:
              - button "Unregister" [ref=e463] [cursor=pointer]
          - row [ref=e464]:
            - cell "Gauntlet Demo 1796752734724 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e465]:
              - strong [ref=e466]: Gauntlet Demo 1796752734724
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e467]
              - textbox "Dev command for Gauntlet Demo 1796752734724" [ref=e469]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e470]
            - cell "0 runs" [ref=e471]
            - cell "6 h ago" [ref=e472]
            - cell "2 in flight" [ref=e473]
            - cell [ref=e476]:
              - button "Unregister" [ref=e477] [cursor=pointer]
          - row [ref=e478]:
            - cell "Gauntlet Demo 1796753249794 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e479]:
              - strong [ref=e480]: Gauntlet Demo 1796753249794
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e481]
              - textbox "Dev command for Gauntlet Demo 1796753249794" [ref=e483]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e484]
            - cell "0 runs" [ref=e485]
            - cell "5 h ago" [ref=e486]
            - cell "2 in flight" [ref=e487]
            - cell [ref=e490]:
              - button "Unregister" [ref=e491] [cursor=pointer]
          - row [ref=e492]:
            - cell "Gauntlet Demo 1796753373446 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e493]:
              - strong [ref=e494]: Gauntlet Demo 1796753373446
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e495]
              - textbox "Dev command for Gauntlet Demo 1796753373446" [ref=e497]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e498]
            - cell "0 runs" [ref=e499]
            - cell "5 h ago" [ref=e500]
            - cell "2 in flight" [ref=e501]
            - cell [ref=e504]:
              - button "Unregister" [ref=e505] [cursor=pointer]
          - row [ref=e506]:
            - cell "Gauntlet Demo 1796753442423 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e507]:
              - strong [ref=e508]: Gauntlet Demo 1796753442423
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e509]
              - textbox "Dev command for Gauntlet Demo 1796753442423" [ref=e511]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e512]
            - cell "0 runs" [ref=e513]
            - cell "5 h ago" [ref=e514]
            - cell "2 in flight" [ref=e515]
            - cell [ref=e518]:
              - button "Unregister" [ref=e519] [cursor=pointer]
          - row [ref=e520]:
            - cell "Gauntlet Demo 1796753626918 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e521]:
              - strong [ref=e522]: Gauntlet Demo 1796753626918
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e523]
              - textbox "Dev command for Gauntlet Demo 1796753626918" [ref=e525]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e526]
            - cell "0 runs" [ref=e527]
            - cell "5 h ago" [ref=e528]
            - cell "2 in flight" [ref=e529]
            - cell [ref=e532]:
              - button "Unregister" [ref=e533] [cursor=pointer]
          - row [ref=e534]:
            - cell "Gauntlet Demo 1796755058267 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e535]:
              - strong [ref=e536]: Gauntlet Demo 1796755058267
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e537]
              - textbox "Dev command for Gauntlet Demo 1796755058267" [ref=e539]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e540]
            - cell "0 runs" [ref=e541]
            - cell "5 h ago" [ref=e542]
            - cell "2 in flight" [ref=e543]
            - cell [ref=e546]:
              - button "Unregister" [ref=e547] [cursor=pointer]
          - row [ref=e548]:
            - cell "Gauntlet Demo 1796755913687 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e549]:
              - strong [ref=e550]: Gauntlet Demo 1796755913687
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e551]
              - textbox "Dev command for Gauntlet Demo 1796755913687" [ref=e553]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e554]
            - cell "0 runs" [ref=e555]
            - cell "5 h ago" [ref=e556]
            - cell "2 in flight" [ref=e557]
            - cell [ref=e560]:
              - button "Unregister" [ref=e561] [cursor=pointer]
          - row [ref=e562]:
            - cell "Gauntlet Demo 1796757665190 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e563]:
              - strong [ref=e564]: Gauntlet Demo 1796757665190
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e565]
              - textbox "Dev command for Gauntlet Demo 1796757665190" [ref=e567]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e568]
            - cell "0 runs" [ref=e569]
            - cell "4 h ago" [ref=e570]
            - cell "2 in flight" [ref=e571]
            - cell [ref=e574]:
              - button "Unregister" [ref=e575] [cursor=pointer]
          - row [ref=e576]:
            - cell "Gauntlet Demo 1796760791411 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e577]:
              - strong [ref=e578]: Gauntlet Demo 1796760791411
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e579]
              - textbox "Dev command for Gauntlet Demo 1796760791411" [ref=e581]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e582]
            - cell "0 runs" [ref=e583]
            - cell "3 h ago" [ref=e584]
            - cell "2 in flight" [ref=e585]
            - cell [ref=e588]:
              - button "Unregister" [ref=e589] [cursor=pointer]
          - row [ref=e590]:
            - cell "Gauntlet Demo 1796763201273 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e591]:
              - strong [ref=e592]: Gauntlet Demo 1796763201273
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e593]
              - textbox "Dev command for Gauntlet Demo 1796763201273" [ref=e595]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e596]
            - cell "0 runs" [ref=e597]
            - cell "3 h ago" [ref=e598]
            - cell "2 in flight" [ref=e599]
            - cell [ref=e602]:
              - button "Unregister" [ref=e603] [cursor=pointer]
          - row [ref=e604]:
            - cell "Gauntlet Demo 1796767241993 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e605]:
              - strong [ref=e606]: Gauntlet Demo 1796767241993
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e607]
              - textbox "Dev command for Gauntlet Demo 1796767241993" [ref=e609]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e610]
            - cell "0 runs" [ref=e611]
            - cell "2 h ago" [ref=e612]
            - cell "2 in flight" [ref=e613]
            - cell [ref=e616]:
              - button "Unregister" [ref=e617] [cursor=pointer]
          - row [ref=e618]:
            - cell "Gauntlet Demo 1796769206232 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-kjsWd7" [ref=e619]:
              - strong [ref=e620]: Gauntlet Demo 1796769206232
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-kjsWd7" [ref=e621]
              - textbox "Dev command for Gauntlet Demo 1796769206232" [ref=e623]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e624]
            - cell "0 runs" [ref=e625]
            - cell "1 h ago" [ref=e626]
            - cell "2 in flight" [ref=e627]
            - cell [ref=e630]:
              - button "Unregister" [ref=e631] [cursor=pointer]
          - row [ref=e632]:
            - cell "Gauntlet Demo 1796770462411 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-2qkFZA" [ref=e633]:
              - strong [ref=e634]: Gauntlet Demo 1796770462411
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-2qkFZA" [ref=e635]
              - textbox "Dev command for Gauntlet Demo 1796770462411" [ref=e637]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e638]
            - cell "0 runs" [ref=e639]
            - cell "43 min ago" [ref=e640]
            - cell "2 in flight" [ref=e641]
            - cell [ref=e644]:
              - button "Unregister" [ref=e645] [cursor=pointer]
          - row [ref=e646]:
            - cell "Gauntlet Demo 1796771904837 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-yM37OF" [ref=e647]:
              - strong [ref=e648]: Gauntlet Demo 1796771904837
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-yM37OF" [ref=e649]
              - textbox "Dev command for Gauntlet Demo 1796771904837" [ref=e651]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e652]
            - cell "0 runs" [ref=e653]
            - cell "19 min ago" [ref=e654]
            - cell "2 in flight" [ref=e655]
            - cell [ref=e658]:
              - button "Unregister" [ref=e659] [cursor=pointer]
          - row [ref=e660]:
            - cell "Gauntlet Demo 1796772972486 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-oW1fjq" [ref=e661]:
              - strong [ref=e662]: Gauntlet Demo 1796772972486
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-oW1fjq" [ref=e663]
              - textbox "Dev command for Gauntlet Demo 1796772972486" [ref=e665]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e666]
            - cell "0 runs" [ref=e667]
            - cell "1 min ago" [ref=e668]
            - cell "2 in flight" [ref=e669]
            - cell [ref=e672]:
              - button "Unregister" [ref=e673] [cursor=pointer]
          - row [ref=e674]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e675]:
              - strong [ref=e676]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e677]
              - textbox "Dev command for Visual Demo" [ref=e679]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e680]
            - cell "0 runs" [ref=e681]
            - cell "3 d ago" [ref=e682]
            - cell "1 in flight" [ref=e683]
            - cell [ref=e686]:
              - button "Unregister" [ref=e687] [cursor=pointer]
          - row [ref=e688]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e689]:
              - strong [ref=e690]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e691]
              - textbox "Dev command for Visual Demo" [ref=e693]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e694]
            - cell "0 runs" [ref=e695]
            - cell "3 d ago" [ref=e696]
            - cell "1 in flight" [ref=e697]
            - cell [ref=e700]:
              - button "Unregister" [ref=e701] [cursor=pointer]
          - row [ref=e702]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e703]:
              - strong [ref=e704]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e705]
              - textbox "Dev command for Visual Demo" [ref=e707]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e708]
            - cell "0 runs" [ref=e709]
            - cell "3 d ago" [ref=e710]
            - cell "1 in flight" [ref=e711]
            - cell [ref=e714]:
              - button "Unregister" [ref=e715] [cursor=pointer]
          - row [ref=e716]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e717]:
              - strong [ref=e718]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e719]
              - textbox "Dev command for Visual Demo" [ref=e721]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e722]
            - cell "0 runs" [ref=e723]
            - cell "3 d ago" [ref=e724]
            - cell "1 in flight" [ref=e725]
            - cell [ref=e728]:
              - button "Unregister" [ref=e729] [cursor=pointer]
          - row [ref=e730]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e731]:
              - strong [ref=e732]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e733]
              - textbox "Dev command for Visual Demo" [ref=e735]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e736]
            - cell "0 runs" [ref=e737]
            - cell "3 d ago" [ref=e738]
            - cell "1 in flight" [ref=e739]
            - cell [ref=e742]:
              - button "Unregister" [ref=e743] [cursor=pointer]
          - row [ref=e744]:
            - cell "Visual Demo 1796474178224 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e745]:
              - strong [ref=e746]: Visual Demo 1796474178224
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e747]
              - textbox "Dev command for Visual Demo 1796474178224" [ref=e749]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e750]
            - cell "0 runs" [ref=e751]
            - cell "3 d ago" [ref=e752]
            - cell "1 in flight" [ref=e753]
            - cell [ref=e756]:
              - button "Unregister" [ref=e757] [cursor=pointer]
          - row [ref=e758]:
            - cell "Visual Demo 1796474235219 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e759]:
              - strong [ref=e760]: Visual Demo 1796474235219
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e761]
              - textbox "Dev command for Visual Demo 1796474235219" [ref=e763]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e764]
            - cell "0 runs" [ref=e765]
            - cell "3 d ago" [ref=e766]
            - cell "1 in flight" [ref=e767]
            - cell [ref=e770]:
              - button "Unregister" [ref=e771] [cursor=pointer]
          - row [ref=e772]:
            - cell "Visual Demo 1796474383537 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e773]:
              - strong [ref=e774]: Visual Demo 1796474383537
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e775]
              - textbox "Dev command for Visual Demo 1796474383537" [ref=e777]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e778]
            - cell "0 runs" [ref=e779]
            - cell "3 d ago" [ref=e780]
            - cell "1 in flight" [ref=e781]
            - cell [ref=e784]:
              - button "Unregister" [ref=e785] [cursor=pointer]
          - row [ref=e786]:
            - cell "Visual Demo 1796474428104 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e787]:
              - strong [ref=e788]: Visual Demo 1796474428104
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e789]
              - textbox "Dev command for Visual Demo 1796474428104" [ref=e791]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e792]
            - cell "0 runs" [ref=e793]
            - cell "3 d ago" [ref=e794]
            - cell "1 in flight" [ref=e795]
            - cell [ref=e798]:
              - button "Unregister" [ref=e799] [cursor=pointer]
          - row [ref=e800]:
            - cell "Visual Demo 1796474480972 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e801]:
              - strong [ref=e802]: Visual Demo 1796474480972
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e803]
              - textbox "Dev command for Visual Demo 1796474480972" [ref=e805]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e806]
            - cell "0 runs" [ref=e807]
            - cell "3 d ago" [ref=e808]
            - cell "1 in flight" [ref=e809]
            - cell [ref=e812]:
              - button "Unregister" [ref=e813] [cursor=pointer]
          - row [ref=e814]:
            - cell "Visual Demo 1796474519879 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e815]:
              - strong [ref=e816]: Visual Demo 1796474519879
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e817]
              - textbox "Dev command for Visual Demo 1796474519879" [ref=e819]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e820]
            - cell "0 runs" [ref=e821]
            - cell "3 d ago" [ref=e822]
            - cell "1 in flight" [ref=e823]
            - cell [ref=e826]:
              - button "Unregister" [ref=e827] [cursor=pointer]
          - row [ref=e828]:
            - cell "Visual Demo 1796475227314 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e829]:
              - strong [ref=e830]: Visual Demo 1796475227314
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e831]
              - textbox "Dev command for Visual Demo 1796475227314" [ref=e833]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e834]
            - cell "0 runs" [ref=e835]
            - cell "3 d ago" [ref=e836]
            - cell "1 in flight" [ref=e837]
            - cell [ref=e840]:
              - button "Unregister" [ref=e841] [cursor=pointer]
          - row [ref=e842]:
            - cell "Visual Demo 1796476107383 C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e843]:
              - strong [ref=e844]: Visual Demo 1796476107383
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e845]
              - textbox "Dev command for Visual Demo 1796476107383" [ref=e847]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e848]
            - cell "0 runs" [ref=e849]
            - cell "3 d ago" [ref=e850]
            - cell "1 in flight" [ref=e851]
            - cell [ref=e854]:
              - button "Unregister" [ref=e855] [cursor=pointer]
          - row [ref=e856]:
            - cell "Visual Demo 1796476264244 C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e857]:
              - strong [ref=e858]: Visual Demo 1796476264244
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e859]
              - textbox "Dev command for Visual Demo 1796476264244" [ref=e861]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e862]
            - cell "0 runs" [ref=e863]
            - cell "3 d ago" [ref=e864]
            - cell "1 in flight" [ref=e865]
            - cell [ref=e868]:
              - button "Unregister" [ref=e869] [cursor=pointer]
          - row [ref=e870]:
            - cell "Visual Demo 1796476659471 C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e871]:
              - strong [ref=e872]: Visual Demo 1796476659471
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e873]
              - textbox "Dev command for Visual Demo 1796476659471" [ref=e875]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e876]
            - cell "0 runs" [ref=e877]
            - cell "3 d ago" [ref=e878]
            - cell "1 in flight" [ref=e879]
            - cell [ref=e882]:
              - button "Unregister" [ref=e883] [cursor=pointer]
          - row [ref=e884]:
            - cell "Visual Demo 1796476696752 C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e885]:
              - strong [ref=e886]: Visual Demo 1796476696752
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e887]
              - textbox "Dev command for Visual Demo 1796476696752" [ref=e889]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e890]
            - cell "0 runs" [ref=e891]
            - cell "3 d ago" [ref=e892]
            - cell "1 in flight" [ref=e893]
            - cell [ref=e896]:
              - button "Unregister" [ref=e897] [cursor=pointer]
          - row [ref=e898]:
            - cell "Visual Demo 1796476717684 C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e899]:
              - strong [ref=e900]: Visual Demo 1796476717684
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e901]
              - textbox "Dev command for Visual Demo 1796476717684" [ref=e903]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e904]
            - cell "0 runs" [ref=e905]
            - cell "3 d ago" [ref=e906]
            - cell "1 in flight" [ref=e907]
            - cell [ref=e910]:
              - button "Unregister" [ref=e911] [cursor=pointer]
          - row [ref=e912]:
            - cell "Visual Demo 1796476762208 C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e913]:
              - strong [ref=e914]: Visual Demo 1796476762208
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e915]
              - textbox "Dev command for Visual Demo 1796476762208" [ref=e917]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e918]
            - cell "0 runs" [ref=e919]
            - cell "3 d ago" [ref=e920]
            - cell "1 in flight" [ref=e921]
            - cell [ref=e924]:
              - button "Unregister" [ref=e925] [cursor=pointer]
          - row [ref=e926]:
            - cell "Visual Demo 1796478430655 C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e927]:
              - strong [ref=e928]: Visual Demo 1796478430655
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e929]
              - textbox "Dev command for Visual Demo 1796478430655" [ref=e931]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e932]
            - cell "0 runs" [ref=e933]
            - cell "3 d ago" [ref=e934]
            - cell "1 in flight" [ref=e935]
            - cell [ref=e938]:
              - button "Unregister" [ref=e939] [cursor=pointer]
          - row [ref=e940]:
            - cell "Visual Demo 1796755150633 C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e941]:
              - strong [ref=e942]: Visual Demo 1796755150633
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e943]
              - textbox "Dev command for Visual Demo 1796755150633" [ref=e945]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e946]
            - cell "0 runs" [ref=e947]
            - cell "5 h ago" [ref=e948]
            - cell "1 in flight" [ref=e949]
            - cell [ref=e952]:
              - button "Unregister" [ref=e953] [cursor=pointer]
          - row [ref=e954]:
            - cell "Visual Demo 1796756004167 C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e955]:
              - strong [ref=e956]: Visual Demo 1796756004167
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e957]
              - textbox "Dev command for Visual Demo 1796756004167" [ref=e959]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e960]
            - cell "0 runs" [ref=e961]
            - cell "5 h ago" [ref=e962]
            - cell "1 in flight" [ref=e963]
            - cell [ref=e966]:
              - button "Unregister" [ref=e967] [cursor=pointer]
          - row [ref=e968]:
            - cell "Visual Demo 1796757753324 C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e969]:
              - strong [ref=e970]: Visual Demo 1796757753324
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e971]
              - textbox "Dev command for Visual Demo 1796757753324" [ref=e973]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e974]
            - cell "0 runs" [ref=e975]
            - cell "4 h ago" [ref=e976]
            - cell "1 in flight" [ref=e977]
            - cell [ref=e980]:
              - button "Unregister" [ref=e981] [cursor=pointer]
          - row [ref=e982]:
            - cell "Visual Demo 1796760880072 C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e983]:
              - strong [ref=e984]: Visual Demo 1796760880072
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e985]
              - textbox "Dev command for Visual Demo 1796760880072" [ref=e987]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e988]
            - cell "0 runs" [ref=e989]
            - cell "3 h ago" [ref=e990]
            - cell "1 in flight" [ref=e991]
            - cell [ref=e994]:
              - button "Unregister" [ref=e995] [cursor=pointer]
          - row [ref=e996]:
            - cell "Visual Demo 1796763289833 C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e997]:
              - strong [ref=e998]: Visual Demo 1796763289833
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e999]
              - textbox "Dev command for Visual Demo 1796763289833" [ref=e1001]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1002]
            - cell "0 runs" [ref=e1003]
            - cell "3 h ago" [ref=e1004]
            - cell "1 in flight" [ref=e1005]
            - cell [ref=e1008]:
              - button "Unregister" [ref=e1009] [cursor=pointer]
          - row [ref=e1010]:
            - cell "Visual Demo 1796767333721 C:/Users/PTW/AppData/Local/Temp/mw-visual-PWFF7g" [ref=e1011]:
              - strong [ref=e1012]: Visual Demo 1796767333721
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PWFF7g" [ref=e1013]
              - textbox "Dev command for Visual Demo 1796767333721" [ref=e1015]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1016]
            - cell "0 runs" [ref=e1017]
            - cell "2 h ago" [ref=e1018]
            - cell "1 in flight" [ref=e1019]
            - cell [ref=e1022]:
              - button "Unregister" [ref=e1023] [cursor=pointer]
          - row [ref=e1024]:
            - cell "Visual Demo 1796769299091 C:/Users/PTW/AppData/Local/Temp/mw-visual-GxYAdU" [ref=e1025]:
              - strong [ref=e1026]: Visual Demo 1796769299091
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-GxYAdU" [ref=e1027]
              - textbox "Dev command for Visual Demo 1796769299091" [ref=e1029]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1030]
            - cell "0 runs" [ref=e1031]
            - cell "1 h ago" [ref=e1032]
            - cell "1 in flight" [ref=e1033]
            - cell [ref=e1036]:
              - button "Unregister" [ref=e1037] [cursor=pointer]
          - row [ref=e1038]:
            - cell "Visual Demo 1796770554302 C:/Users/PTW/AppData/Local/Temp/mw-visual-foUTWj" [ref=e1039]:
              - strong [ref=e1040]: Visual Demo 1796770554302
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-foUTWj" [ref=e1041]
              - textbox "Dev command for Visual Demo 1796770554302" [ref=e1043]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1044]
            - cell "0 runs" [ref=e1045]
            - cell "41 min ago" [ref=e1046]
            - cell "1 in flight" [ref=e1047]
            - cell [ref=e1050]:
              - button "Unregister" [ref=e1051] [cursor=pointer]
          - row [ref=e1052]:
            - cell "Visual Demo 1796771998711 C:/Users/PTW/AppData/Local/Temp/mw-visual-fdEQeO" [ref=e1053]:
              - strong [ref=e1054]: Visual Demo 1796771998711
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-fdEQeO" [ref=e1055]
              - textbox "Dev command for Visual Demo 1796771998711" [ref=e1057]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1058]
            - cell "0 runs" [ref=e1059]
            - cell "17 min ago" [ref=e1060]
            - cell "1 in flight" [ref=e1061]
            - cell [ref=e1064]:
              - button "Unregister" [ref=e1065] [cursor=pointer]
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