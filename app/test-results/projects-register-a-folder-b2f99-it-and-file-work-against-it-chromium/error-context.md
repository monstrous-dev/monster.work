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
      - link "Inbox, 51 unread" [ref=e15] [cursor=pointer]:
        - /url: /inbox
        - generic [aria-hidden] [ref=e19]: "51"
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
            - cell "4 h ago" [ref=e292]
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
            - cell "49 min ago" [ref=e340]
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
            - cell "25 min ago" [ref=e352]
            - cell "quiet" [ref=e353]
            - cell [ref=e354]:
              - button "Unregister" [ref=e355] [cursor=pointer]
          - row [ref=e356]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-KzY5EW" [ref=e357]:
              - strong [ref=e358]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-KzY5EW" [ref=e359]
              - textbox "Dev command for E2E gate scratch" [ref=e361]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e362]
            - cell "1 run" [ref=e363]
            - cell "8 min ago" [ref=e364]
            - cell "quiet" [ref=e365]
            - cell [ref=e366]:
              - button "Unregister" [ref=e367] [cursor=pointer]
          - row [ref=e368]:
            - cell "E2E Project 1796473039917 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e369]:
              - strong [ref=e370]: E2E Project 1796473039917
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e371]
              - textbox "Dev command for E2E Project 1796473039917" [ref=e373]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e374]
            - cell "0 runs" [ref=e375]
            - cell "—" [ref=e376]
            - cell "quiet" [ref=e377]
            - cell [ref=e378]:
              - button "Unregister" [ref=e379] [cursor=pointer]
          - row [ref=e380]:
            - cell "E2E Project 1796473090916 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e381]:
              - strong [ref=e382]: E2E Project 1796473090916
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e383]
              - textbox "Dev command for E2E Project 1796473090916" [ref=e385]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e386]
            - cell "0 runs" [ref=e387]
            - cell "—" [ref=e388]
            - cell "quiet" [ref=e389]
            - cell [ref=e390]:
              - button "Unregister" [ref=e391] [cursor=pointer]
          - row [ref=e392]:
            - cell "E2E Project 1796476224941 again C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e393]:
              - strong [ref=e394]: E2E Project 1796476224941 again
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e395]
              - textbox "Dev command for E2E Project 1796476224941 again" [ref=e397]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e398]
            - cell "0 runs" [ref=e399]
            - cell "3 d ago" [ref=e400]
            - cell "1 in flight" [ref=e401]
            - cell [ref=e404]:
              - button "Unregister" [ref=e405] [cursor=pointer]
          - row [ref=e406]:
            - cell "Gauntlet Demo 1796744237589 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e407]:
              - strong [ref=e408]: Gauntlet Demo 1796744237589
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e409]
              - textbox "Dev command for Gauntlet Demo 1796744237589" [ref=e411]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e412]
            - cell "0 runs" [ref=e413]
            - cell "8 h ago" [ref=e414]
            - cell "2 in flight" [ref=e415]
            - cell [ref=e418]:
              - button "Unregister" [ref=e419] [cursor=pointer]
          - row [ref=e420]:
            - cell "Gauntlet Demo 1796744933457 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e421]:
              - strong [ref=e422]: Gauntlet Demo 1796744933457
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e423]
              - textbox "Dev command for Gauntlet Demo 1796744933457" [ref=e425]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e426]
            - cell "0 runs" [ref=e427]
            - cell "8 h ago" [ref=e428]
            - cell "2 in flight" [ref=e429]
            - cell [ref=e432]:
              - button "Unregister" [ref=e433] [cursor=pointer]
          - row [ref=e434]:
            - cell "Gauntlet Demo 1796744980793 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e435]:
              - strong [ref=e436]: Gauntlet Demo 1796744980793
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e437]
              - textbox "Dev command for Gauntlet Demo 1796744980793" [ref=e439]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e440]
            - cell "0 runs" [ref=e441]
            - cell "8 h ago" [ref=e442]
            - cell "2 in flight" [ref=e443]
            - cell [ref=e446]:
              - button "Unregister" [ref=e447] [cursor=pointer]
          - row [ref=e448]:
            - cell "Gauntlet Demo 1796745042032 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e449]:
              - strong [ref=e450]: Gauntlet Demo 1796745042032
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e451]
              - textbox "Dev command for Gauntlet Demo 1796745042032" [ref=e453]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e454]
            - cell "0 runs" [ref=e455]
            - cell "8 h ago" [ref=e456]
            - cell "2 in flight" [ref=e457]
            - cell [ref=e460]:
              - button "Unregister" [ref=e461] [cursor=pointer]
          - row [ref=e462]:
            - cell "Gauntlet Demo 1796752148414 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e463]:
              - strong [ref=e464]: Gauntlet Demo 1796752148414
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e465]
              - textbox "Dev command for Gauntlet Demo 1796752148414" [ref=e467]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e468]
            - cell "0 runs" [ref=e469]
            - cell "6 h ago" [ref=e470]
            - cell "2 in flight" [ref=e471]
            - cell [ref=e474]:
              - button "Unregister" [ref=e475] [cursor=pointer]
          - row [ref=e476]:
            - cell "Gauntlet Demo 1796752734724 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e477]:
              - strong [ref=e478]: Gauntlet Demo 1796752734724
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e479]
              - textbox "Dev command for Gauntlet Demo 1796752734724" [ref=e481]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e482]
            - cell "0 runs" [ref=e483]
            - cell "6 h ago" [ref=e484]
            - cell "2 in flight" [ref=e485]
            - cell [ref=e488]:
              - button "Unregister" [ref=e489] [cursor=pointer]
          - row [ref=e490]:
            - cell "Gauntlet Demo 1796753249794 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e491]:
              - strong [ref=e492]: Gauntlet Demo 1796753249794
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e493]
              - textbox "Dev command for Gauntlet Demo 1796753249794" [ref=e495]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e496]
            - cell "0 runs" [ref=e497]
            - cell "6 h ago" [ref=e498]
            - cell "2 in flight" [ref=e499]
            - cell [ref=e502]:
              - button "Unregister" [ref=e503] [cursor=pointer]
          - row [ref=e504]:
            - cell "Gauntlet Demo 1796753373446 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e505]:
              - strong [ref=e506]: Gauntlet Demo 1796753373446
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e507]
              - textbox "Dev command for Gauntlet Demo 1796753373446" [ref=e509]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e510]
            - cell "0 runs" [ref=e511]
            - cell "6 h ago" [ref=e512]
            - cell "2 in flight" [ref=e513]
            - cell [ref=e516]:
              - button "Unregister" [ref=e517] [cursor=pointer]
          - row [ref=e518]:
            - cell "Gauntlet Demo 1796753442423 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e519]:
              - strong [ref=e520]: Gauntlet Demo 1796753442423
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e521]
              - textbox "Dev command for Gauntlet Demo 1796753442423" [ref=e523]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e524]
            - cell "0 runs" [ref=e525]
            - cell "6 h ago" [ref=e526]
            - cell "2 in flight" [ref=e527]
            - cell [ref=e530]:
              - button "Unregister" [ref=e531] [cursor=pointer]
          - row [ref=e532]:
            - cell "Gauntlet Demo 1796753626918 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e533]:
              - strong [ref=e534]: Gauntlet Demo 1796753626918
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e535]
              - textbox "Dev command for Gauntlet Demo 1796753626918" [ref=e537]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e538]
            - cell "0 runs" [ref=e539]
            - cell "6 h ago" [ref=e540]
            - cell "2 in flight" [ref=e541]
            - cell [ref=e544]:
              - button "Unregister" [ref=e545] [cursor=pointer]
          - row [ref=e546]:
            - cell "Gauntlet Demo 1796755058267 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e547]:
              - strong [ref=e548]: Gauntlet Demo 1796755058267
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e549]
              - textbox "Dev command for Gauntlet Demo 1796755058267" [ref=e551]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e552]
            - cell "0 runs" [ref=e553]
            - cell "5 h ago" [ref=e554]
            - cell "2 in flight" [ref=e555]
            - cell [ref=e558]:
              - button "Unregister" [ref=e559] [cursor=pointer]
          - row [ref=e560]:
            - cell "Gauntlet Demo 1796755913687 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e561]:
              - strong [ref=e562]: Gauntlet Demo 1796755913687
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e563]
              - textbox "Dev command for Gauntlet Demo 1796755913687" [ref=e565]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e566]
            - cell "0 runs" [ref=e567]
            - cell "5 h ago" [ref=e568]
            - cell "2 in flight" [ref=e569]
            - cell [ref=e572]:
              - button "Unregister" [ref=e573] [cursor=pointer]
          - row [ref=e574]:
            - cell "Gauntlet Demo 1796757665190 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e575]:
              - strong [ref=e576]: Gauntlet Demo 1796757665190
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e577]
              - textbox "Dev command for Gauntlet Demo 1796757665190" [ref=e579]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e580]
            - cell "0 runs" [ref=e581]
            - cell "4 h ago" [ref=e582]
            - cell "2 in flight" [ref=e583]
            - cell [ref=e586]:
              - button "Unregister" [ref=e587] [cursor=pointer]
          - row [ref=e588]:
            - cell "Gauntlet Demo 1796760791411 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e589]:
              - strong [ref=e590]: Gauntlet Demo 1796760791411
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e591]
              - textbox "Dev command for Gauntlet Demo 1796760791411" [ref=e593]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e594]
            - cell "0 runs" [ref=e595]
            - cell "4 h ago" [ref=e596]
            - cell "2 in flight" [ref=e597]
            - cell [ref=e600]:
              - button "Unregister" [ref=e601] [cursor=pointer]
          - row [ref=e602]:
            - cell "Gauntlet Demo 1796763201273 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e603]:
              - strong [ref=e604]: Gauntlet Demo 1796763201273
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e605]
              - textbox "Dev command for Gauntlet Demo 1796763201273" [ref=e607]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e608]
            - cell "0 runs" [ref=e609]
            - cell "3 h ago" [ref=e610]
            - cell "2 in flight" [ref=e611]
            - cell [ref=e614]:
              - button "Unregister" [ref=e615] [cursor=pointer]
          - row [ref=e616]:
            - cell "Gauntlet Demo 1796767241993 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e617]:
              - strong [ref=e618]: Gauntlet Demo 1796767241993
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e619]
              - textbox "Dev command for Gauntlet Demo 1796767241993" [ref=e621]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e622]
            - cell "0 runs" [ref=e623]
            - cell "2 h ago" [ref=e624]
            - cell "2 in flight" [ref=e625]
            - cell [ref=e628]:
              - button "Unregister" [ref=e629] [cursor=pointer]
          - row [ref=e630]:
            - cell "Gauntlet Demo 1796769206232 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-kjsWd7" [ref=e631]:
              - strong [ref=e632]: Gauntlet Demo 1796769206232
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-kjsWd7" [ref=e633]
              - textbox "Dev command for Gauntlet Demo 1796769206232" [ref=e635]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e636]
            - cell "0 runs" [ref=e637]
            - cell "1 h ago" [ref=e638]
            - cell "2 in flight" [ref=e639]
            - cell [ref=e642]:
              - button "Unregister" [ref=e643] [cursor=pointer]
          - row [ref=e644]:
            - cell "Gauntlet Demo 1796770462411 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-2qkFZA" [ref=e645]:
              - strong [ref=e646]: Gauntlet Demo 1796770462411
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-2qkFZA" [ref=e647]
              - textbox "Dev command for Gauntlet Demo 1796770462411" [ref=e649]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e650]
            - cell "0 runs" [ref=e651]
            - cell "51 min ago" [ref=e652]
            - cell "2 in flight" [ref=e653]
            - cell [ref=e656]:
              - button "Unregister" [ref=e657] [cursor=pointer]
          - row [ref=e658]:
            - cell "Gauntlet Demo 1796771904837 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-yM37OF" [ref=e659]:
              - strong [ref=e660]: Gauntlet Demo 1796771904837
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-yM37OF" [ref=e661]
              - textbox "Dev command for Gauntlet Demo 1796771904837" [ref=e663]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e664]
            - cell "0 runs" [ref=e665]
            - cell "27 min ago" [ref=e666]
            - cell "2 in flight" [ref=e667]
            - cell [ref=e670]:
              - button "Unregister" [ref=e671] [cursor=pointer]
          - row [ref=e672]:
            - cell "Gauntlet Demo 1796772972486 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-oW1fjq" [ref=e673]:
              - strong [ref=e674]: Gauntlet Demo 1796772972486
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-oW1fjq" [ref=e675]
              - textbox "Dev command for Gauntlet Demo 1796772972486" [ref=e677]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e678]
            - cell "0 runs" [ref=e679]
            - cell "10 min ago" [ref=e680]
            - cell "2 in flight" [ref=e681]
            - cell [ref=e684]:
              - button "Unregister" [ref=e685] [cursor=pointer]
          - row [ref=e686]:
            - cell "Gauntlet Demo 1796773497898 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-erIOf3" [ref=e687]:
              - strong [ref=e688]: Gauntlet Demo 1796773497898
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-erIOf3" [ref=e689]
              - textbox "Dev command for Gauntlet Demo 1796773497898" [ref=e691]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e692]
            - cell "0 runs" [ref=e693]
            - cell "1 min ago" [ref=e694]
            - cell "2 in flight" [ref=e695]
            - cell [ref=e698]:
              - button "Unregister" [ref=e699] [cursor=pointer]
          - row [ref=e700]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e701]:
              - strong [ref=e702]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e703]
              - textbox "Dev command for Visual Demo" [ref=e705]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e706]
            - cell "0 runs" [ref=e707]
            - cell "3 d ago" [ref=e708]
            - cell "1 in flight" [ref=e709]
            - cell [ref=e712]:
              - button "Unregister" [ref=e713] [cursor=pointer]
          - row [ref=e714]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e715]:
              - strong [ref=e716]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e717]
              - textbox "Dev command for Visual Demo" [ref=e719]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e720]
            - cell "0 runs" [ref=e721]
            - cell "3 d ago" [ref=e722]
            - cell "1 in flight" [ref=e723]
            - cell [ref=e726]:
              - button "Unregister" [ref=e727] [cursor=pointer]
          - row [ref=e728]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e729]:
              - strong [ref=e730]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e731]
              - textbox "Dev command for Visual Demo" [ref=e733]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e734]
            - cell "0 runs" [ref=e735]
            - cell "3 d ago" [ref=e736]
            - cell "1 in flight" [ref=e737]
            - cell [ref=e740]:
              - button "Unregister" [ref=e741] [cursor=pointer]
          - row [ref=e742]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e743]:
              - strong [ref=e744]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e745]
              - textbox "Dev command for Visual Demo" [ref=e747]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e748]
            - cell "0 runs" [ref=e749]
            - cell "3 d ago" [ref=e750]
            - cell "1 in flight" [ref=e751]
            - cell [ref=e754]:
              - button "Unregister" [ref=e755] [cursor=pointer]
          - row [ref=e756]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e757]:
              - strong [ref=e758]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e759]
              - textbox "Dev command for Visual Demo" [ref=e761]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e762]
            - cell "0 runs" [ref=e763]
            - cell "3 d ago" [ref=e764]
            - cell "1 in flight" [ref=e765]
            - cell [ref=e768]:
              - button "Unregister" [ref=e769] [cursor=pointer]
          - row [ref=e770]:
            - cell "Visual Demo 1796474178224 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e771]:
              - strong [ref=e772]: Visual Demo 1796474178224
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e773]
              - textbox "Dev command for Visual Demo 1796474178224" [ref=e775]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e776]
            - cell "0 runs" [ref=e777]
            - cell "3 d ago" [ref=e778]
            - cell "1 in flight" [ref=e779]
            - cell [ref=e782]:
              - button "Unregister" [ref=e783] [cursor=pointer]
          - row [ref=e784]:
            - cell "Visual Demo 1796474235219 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e785]:
              - strong [ref=e786]: Visual Demo 1796474235219
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e787]
              - textbox "Dev command for Visual Demo 1796474235219" [ref=e789]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e790]
            - cell "0 runs" [ref=e791]
            - cell "3 d ago" [ref=e792]
            - cell "1 in flight" [ref=e793]
            - cell [ref=e796]:
              - button "Unregister" [ref=e797] [cursor=pointer]
          - row [ref=e798]:
            - cell "Visual Demo 1796474383537 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e799]:
              - strong [ref=e800]: Visual Demo 1796474383537
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e801]
              - textbox "Dev command for Visual Demo 1796474383537" [ref=e803]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e804]
            - cell "0 runs" [ref=e805]
            - cell "3 d ago" [ref=e806]
            - cell "1 in flight" [ref=e807]
            - cell [ref=e810]:
              - button "Unregister" [ref=e811] [cursor=pointer]
          - row [ref=e812]:
            - cell "Visual Demo 1796474428104 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e813]:
              - strong [ref=e814]: Visual Demo 1796474428104
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e815]
              - textbox "Dev command for Visual Demo 1796474428104" [ref=e817]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e818]
            - cell "0 runs" [ref=e819]
            - cell "3 d ago" [ref=e820]
            - cell "1 in flight" [ref=e821]
            - cell [ref=e824]:
              - button "Unregister" [ref=e825] [cursor=pointer]
          - row [ref=e826]:
            - cell "Visual Demo 1796474480972 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e827]:
              - strong [ref=e828]: Visual Demo 1796474480972
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e829]
              - textbox "Dev command for Visual Demo 1796474480972" [ref=e831]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e832]
            - cell "0 runs" [ref=e833]
            - cell "3 d ago" [ref=e834]
            - cell "1 in flight" [ref=e835]
            - cell [ref=e838]:
              - button "Unregister" [ref=e839] [cursor=pointer]
          - row [ref=e840]:
            - cell "Visual Demo 1796474519879 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e841]:
              - strong [ref=e842]: Visual Demo 1796474519879
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e843]
              - textbox "Dev command for Visual Demo 1796474519879" [ref=e845]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e846]
            - cell "0 runs" [ref=e847]
            - cell "3 d ago" [ref=e848]
            - cell "1 in flight" [ref=e849]
            - cell [ref=e852]:
              - button "Unregister" [ref=e853] [cursor=pointer]
          - row [ref=e854]:
            - cell "Visual Demo 1796475227314 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e855]:
              - strong [ref=e856]: Visual Demo 1796475227314
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e857]
              - textbox "Dev command for Visual Demo 1796475227314" [ref=e859]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e860]
            - cell "0 runs" [ref=e861]
            - cell "3 d ago" [ref=e862]
            - cell "1 in flight" [ref=e863]
            - cell [ref=e866]:
              - button "Unregister" [ref=e867] [cursor=pointer]
          - row [ref=e868]:
            - cell "Visual Demo 1796476107383 C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e869]:
              - strong [ref=e870]: Visual Demo 1796476107383
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e871]
              - textbox "Dev command for Visual Demo 1796476107383" [ref=e873]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e874]
            - cell "0 runs" [ref=e875]
            - cell "3 d ago" [ref=e876]
            - cell "1 in flight" [ref=e877]
            - cell [ref=e880]:
              - button "Unregister" [ref=e881] [cursor=pointer]
          - row [ref=e882]:
            - cell "Visual Demo 1796476264244 C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e883]:
              - strong [ref=e884]: Visual Demo 1796476264244
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e885]
              - textbox "Dev command for Visual Demo 1796476264244" [ref=e887]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e888]
            - cell "0 runs" [ref=e889]
            - cell "3 d ago" [ref=e890]
            - cell "1 in flight" [ref=e891]
            - cell [ref=e894]:
              - button "Unregister" [ref=e895] [cursor=pointer]
          - row [ref=e896]:
            - cell "Visual Demo 1796476659471 C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e897]:
              - strong [ref=e898]: Visual Demo 1796476659471
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e899]
              - textbox "Dev command for Visual Demo 1796476659471" [ref=e901]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e902]
            - cell "0 runs" [ref=e903]
            - cell "3 d ago" [ref=e904]
            - cell "1 in flight" [ref=e905]
            - cell [ref=e908]:
              - button "Unregister" [ref=e909] [cursor=pointer]
          - row [ref=e910]:
            - cell "Visual Demo 1796476696752 C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e911]:
              - strong [ref=e912]: Visual Demo 1796476696752
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e913]
              - textbox "Dev command for Visual Demo 1796476696752" [ref=e915]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e916]
            - cell "0 runs" [ref=e917]
            - cell "3 d ago" [ref=e918]
            - cell "1 in flight" [ref=e919]
            - cell [ref=e922]:
              - button "Unregister" [ref=e923] [cursor=pointer]
          - row [ref=e924]:
            - cell "Visual Demo 1796476717684 C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e925]:
              - strong [ref=e926]: Visual Demo 1796476717684
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e927]
              - textbox "Dev command for Visual Demo 1796476717684" [ref=e929]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e930]
            - cell "0 runs" [ref=e931]
            - cell "3 d ago" [ref=e932]
            - cell "1 in flight" [ref=e933]
            - cell [ref=e936]:
              - button "Unregister" [ref=e937] [cursor=pointer]
          - row [ref=e938]:
            - cell "Visual Demo 1796476762208 C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e939]:
              - strong [ref=e940]: Visual Demo 1796476762208
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e941]
              - textbox "Dev command for Visual Demo 1796476762208" [ref=e943]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e944]
            - cell "0 runs" [ref=e945]
            - cell "3 d ago" [ref=e946]
            - cell "1 in flight" [ref=e947]
            - cell [ref=e950]:
              - button "Unregister" [ref=e951] [cursor=pointer]
          - row [ref=e952]:
            - cell "Visual Demo 1796478430655 C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e953]:
              - strong [ref=e954]: Visual Demo 1796478430655
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e955]
              - textbox "Dev command for Visual Demo 1796478430655" [ref=e957]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e958]
            - cell "0 runs" [ref=e959]
            - cell "3 d ago" [ref=e960]
            - cell "1 in flight" [ref=e961]
            - cell [ref=e964]:
              - button "Unregister" [ref=e965] [cursor=pointer]
          - row [ref=e966]:
            - cell "Visual Demo 1796755150633 C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e967]:
              - strong [ref=e968]: Visual Demo 1796755150633
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e969]
              - textbox "Dev command for Visual Demo 1796755150633" [ref=e971]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e972]
            - cell "0 runs" [ref=e973]
            - cell "5 h ago" [ref=e974]
            - cell "1 in flight" [ref=e975]
            - cell [ref=e978]:
              - button "Unregister" [ref=e979] [cursor=pointer]
          - row [ref=e980]:
            - cell "Visual Demo 1796756004167 C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e981]:
              - strong [ref=e982]: Visual Demo 1796756004167
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e983]
              - textbox "Dev command for Visual Demo 1796756004167" [ref=e985]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e986]
            - cell "0 runs" [ref=e987]
            - cell "5 h ago" [ref=e988]
            - cell "1 in flight" [ref=e989]
            - cell [ref=e992]:
              - button "Unregister" [ref=e993] [cursor=pointer]
          - row [ref=e994]:
            - cell "Visual Demo 1796757753324 C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e995]:
              - strong [ref=e996]: Visual Demo 1796757753324
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e997]
              - textbox "Dev command for Visual Demo 1796757753324" [ref=e999]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1000]
            - cell "0 runs" [ref=e1001]
            - cell "4 h ago" [ref=e1002]
            - cell "1 in flight" [ref=e1003]
            - cell [ref=e1006]:
              - button "Unregister" [ref=e1007] [cursor=pointer]
          - row [ref=e1008]:
            - cell "Visual Demo 1796760880072 C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e1009]:
              - strong [ref=e1010]: Visual Demo 1796760880072
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e1011]
              - textbox "Dev command for Visual Demo 1796760880072" [ref=e1013]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1014]
            - cell "0 runs" [ref=e1015]
            - cell "4 h ago" [ref=e1016]
            - cell "1 in flight" [ref=e1017]
            - cell [ref=e1020]:
              - button "Unregister" [ref=e1021] [cursor=pointer]
          - row [ref=e1022]:
            - cell "Visual Demo 1796763289833 C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e1023]:
              - strong [ref=e1024]: Visual Demo 1796763289833
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e1025]
              - textbox "Dev command for Visual Demo 1796763289833" [ref=e1027]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1028]
            - cell "0 runs" [ref=e1029]
            - cell "3 h ago" [ref=e1030]
            - cell "1 in flight" [ref=e1031]
            - cell [ref=e1034]:
              - button "Unregister" [ref=e1035] [cursor=pointer]
          - row [ref=e1036]:
            - cell "Visual Demo 1796767333721 C:/Users/PTW/AppData/Local/Temp/mw-visual-PWFF7g" [ref=e1037]:
              - strong [ref=e1038]: Visual Demo 1796767333721
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PWFF7g" [ref=e1039]
              - textbox "Dev command for Visual Demo 1796767333721" [ref=e1041]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1042]
            - cell "0 runs" [ref=e1043]
            - cell "2 h ago" [ref=e1044]
            - cell "1 in flight" [ref=e1045]
            - cell [ref=e1048]:
              - button "Unregister" [ref=e1049] [cursor=pointer]
          - row [ref=e1050]:
            - cell "Visual Demo 1796769299091 C:/Users/PTW/AppData/Local/Temp/mw-visual-GxYAdU" [ref=e1051]:
              - strong [ref=e1052]: Visual Demo 1796769299091
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-GxYAdU" [ref=e1053]
              - textbox "Dev command for Visual Demo 1796769299091" [ref=e1055]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1056]
            - cell "0 runs" [ref=e1057]
            - cell "1 h ago" [ref=e1058]
            - cell "1 in flight" [ref=e1059]
            - cell [ref=e1062]:
              - button "Unregister" [ref=e1063] [cursor=pointer]
          - row [ref=e1064]:
            - cell "Visual Demo 1796770554302 C:/Users/PTW/AppData/Local/Temp/mw-visual-foUTWj" [ref=e1065]:
              - strong [ref=e1066]: Visual Demo 1796770554302
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-foUTWj" [ref=e1067]
              - textbox "Dev command for Visual Demo 1796770554302" [ref=e1069]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1070]
            - cell "0 runs" [ref=e1071]
            - cell "50 min ago" [ref=e1072]
            - cell "1 in flight" [ref=e1073]
            - cell [ref=e1076]:
              - button "Unregister" [ref=e1077] [cursor=pointer]
          - row [ref=e1078]:
            - cell "Visual Demo 1796771998711 C:/Users/PTW/AppData/Local/Temp/mw-visual-fdEQeO" [ref=e1079]:
              - strong [ref=e1080]: Visual Demo 1796771998711
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-fdEQeO" [ref=e1081]
              - textbox "Dev command for Visual Demo 1796771998711" [ref=e1083]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1084]
            - cell "0 runs" [ref=e1085]
            - cell "26 min ago" [ref=e1086]
            - cell "1 in flight" [ref=e1087]
            - cell [ref=e1090]:
              - button "Unregister" [ref=e1091] [cursor=pointer]
          - row [ref=e1092]:
            - cell "Visual Demo 1796773063551 C:/Users/PTW/AppData/Local/Temp/mw-visual-kPeo6N" [ref=e1093]:
              - strong [ref=e1094]: Visual Demo 1796773063551
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-kPeo6N" [ref=e1095]
              - textbox "Dev command for Visual Demo 1796773063551" [ref=e1097]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e1098]
            - cell "0 runs" [ref=e1099]
            - cell "8 min ago" [ref=e1100]
            - cell "1 in flight" [ref=e1101]
            - cell [ref=e1104]:
              - button "Unregister" [ref=e1105] [cursor=pointer]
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