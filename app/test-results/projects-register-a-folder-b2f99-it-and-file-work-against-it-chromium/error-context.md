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
            - cell "4 h ago" [ref=e279]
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
            - cell "3 h ago" [ref=e291]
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
            - cell "53 min ago" [ref=e315]
            - cell "quiet" [ref=e316]
            - cell [ref=e317]:
              - button "Unregister" [ref=e318] [cursor=pointer]
          - row [ref=e319]:
            - cell "E2E gate scratch C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-NChwuQ" [ref=e320]:
              - strong [ref=e321]: E2E gate scratch
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-repo-NChwuQ" [ref=e322]
              - textbox "Dev command for E2E gate scratch" [ref=e324]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 1 total" [ref=e325]
            - cell "1 run" [ref=e326]
            - cell "20 min ago" [ref=e327]
            - cell "quiet" [ref=e328]
            - cell [ref=e329]:
              - button "Unregister" [ref=e330] [cursor=pointer]
          - row [ref=e331]:
            - cell "E2E Project 1796473039917 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e332]:
              - strong [ref=e333]: E2E Project 1796473039917
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e334]
              - textbox "Dev command for E2E Project 1796473039917" [ref=e336]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e337]
            - cell "0 runs" [ref=e338]
            - cell "—" [ref=e339]
            - cell "quiet" [ref=e340]
            - cell [ref=e341]:
              - button "Unregister" [ref=e342] [cursor=pointer]
          - row [ref=e343]:
            - cell "E2E Project 1796473090916 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e344]:
              - strong [ref=e345]: E2E Project 1796473090916
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e346]
              - textbox "Dev command for E2E Project 1796473090916" [ref=e348]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e349]
            - cell "0 runs" [ref=e350]
            - cell "—" [ref=e351]
            - cell "quiet" [ref=e352]
            - cell [ref=e353]:
              - button "Unregister" [ref=e354] [cursor=pointer]
          - row [ref=e355]:
            - cell "E2E Project 1796476224941 again C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e356]:
              - strong [ref=e357]: E2E Project 1796476224941 again
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e358]
              - textbox "Dev command for E2E Project 1796476224941 again" [ref=e360]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e361]
            - cell "0 runs" [ref=e362]
            - cell "3 d ago" [ref=e363]
            - cell "1 in flight" [ref=e364]
            - cell [ref=e367]:
              - button "Unregister" [ref=e368] [cursor=pointer]
          - row [ref=e369]:
            - cell "Gauntlet Demo 1796744237589 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e370]:
              - strong [ref=e371]: Gauntlet Demo 1796744237589
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e372]
              - textbox "Dev command for Gauntlet Demo 1796744237589" [ref=e374]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e375]
            - cell "0 runs" [ref=e376]
            - cell "7 h ago" [ref=e377]
            - cell "2 in flight" [ref=e378]
            - cell [ref=e381]:
              - button "Unregister" [ref=e382] [cursor=pointer]
          - row [ref=e383]:
            - cell "Gauntlet Demo 1796744933457 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e384]:
              - strong [ref=e385]: Gauntlet Demo 1796744933457
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e386]
              - textbox "Dev command for Gauntlet Demo 1796744933457" [ref=e388]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e389]
            - cell "0 runs" [ref=e390]
            - cell "7 h ago" [ref=e391]
            - cell "2 in flight" [ref=e392]
            - cell [ref=e395]:
              - button "Unregister" [ref=e396] [cursor=pointer]
          - row [ref=e397]:
            - cell "Gauntlet Demo 1796744980793 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e398]:
              - strong [ref=e399]: Gauntlet Demo 1796744980793
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e400]
              - textbox "Dev command for Gauntlet Demo 1796744980793" [ref=e402]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e403]
            - cell "0 runs" [ref=e404]
            - cell "7 h ago" [ref=e405]
            - cell "2 in flight" [ref=e406]
            - cell [ref=e409]:
              - button "Unregister" [ref=e410] [cursor=pointer]
          - row [ref=e411]:
            - cell "Gauntlet Demo 1796745042032 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e412]:
              - strong [ref=e413]: Gauntlet Demo 1796745042032
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e414]
              - textbox "Dev command for Gauntlet Demo 1796745042032" [ref=e416]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e417]
            - cell "0 runs" [ref=e418]
            - cell "7 h ago" [ref=e419]
            - cell "2 in flight" [ref=e420]
            - cell [ref=e423]:
              - button "Unregister" [ref=e424] [cursor=pointer]
          - row [ref=e425]:
            - cell "Gauntlet Demo 1796752148414 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e426]:
              - strong [ref=e427]: Gauntlet Demo 1796752148414
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e428]
              - textbox "Dev command for Gauntlet Demo 1796752148414" [ref=e430]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e431]
            - cell "0 runs" [ref=e432]
            - cell "5 h ago" [ref=e433]
            - cell "2 in flight" [ref=e434]
            - cell [ref=e437]:
              - button "Unregister" [ref=e438] [cursor=pointer]
          - row [ref=e439]:
            - cell "Gauntlet Demo 1796752734724 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e440]:
              - strong [ref=e441]: Gauntlet Demo 1796752734724
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e442]
              - textbox "Dev command for Gauntlet Demo 1796752734724" [ref=e444]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e445]
            - cell "0 runs" [ref=e446]
            - cell "5 h ago" [ref=e447]
            - cell "2 in flight" [ref=e448]
            - cell [ref=e451]:
              - button "Unregister" [ref=e452] [cursor=pointer]
          - row [ref=e453]:
            - cell "Gauntlet Demo 1796753249794 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e454]:
              - strong [ref=e455]: Gauntlet Demo 1796753249794
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e456]
              - textbox "Dev command for Gauntlet Demo 1796753249794" [ref=e458]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e459]
            - cell "0 runs" [ref=e460]
            - cell "5 h ago" [ref=e461]
            - cell "2 in flight" [ref=e462]
            - cell [ref=e465]:
              - button "Unregister" [ref=e466] [cursor=pointer]
          - row [ref=e467]:
            - cell "Gauntlet Demo 1796753373446 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e468]:
              - strong [ref=e469]: Gauntlet Demo 1796753373446
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e470]
              - textbox "Dev command for Gauntlet Demo 1796753373446" [ref=e472]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e473]
            - cell "0 runs" [ref=e474]
            - cell "5 h ago" [ref=e475]
            - cell "2 in flight" [ref=e476]
            - cell [ref=e479]:
              - button "Unregister" [ref=e480] [cursor=pointer]
          - row [ref=e481]:
            - cell "Gauntlet Demo 1796753442423 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e482]:
              - strong [ref=e483]: Gauntlet Demo 1796753442423
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e484]
              - textbox "Dev command for Gauntlet Demo 1796753442423" [ref=e486]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e487]
            - cell "0 runs" [ref=e488]
            - cell "5 h ago" [ref=e489]
            - cell "2 in flight" [ref=e490]
            - cell [ref=e493]:
              - button "Unregister" [ref=e494] [cursor=pointer]
          - row [ref=e495]:
            - cell "Gauntlet Demo 1796753626918 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e496]:
              - strong [ref=e497]: Gauntlet Demo 1796753626918
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e498]
              - textbox "Dev command for Gauntlet Demo 1796753626918" [ref=e500]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e501]
            - cell "0 runs" [ref=e502]
            - cell "5 h ago" [ref=e503]
            - cell "2 in flight" [ref=e504]
            - cell [ref=e507]:
              - button "Unregister" [ref=e508] [cursor=pointer]
          - row [ref=e509]:
            - cell "Gauntlet Demo 1796755058267 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e510]:
              - strong [ref=e511]: Gauntlet Demo 1796755058267
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e512]
              - textbox "Dev command for Gauntlet Demo 1796755058267" [ref=e514]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e515]
            - cell "0 runs" [ref=e516]
            - cell "4 h ago" [ref=e517]
            - cell "2 in flight" [ref=e518]
            - cell [ref=e521]:
              - button "Unregister" [ref=e522] [cursor=pointer]
          - row [ref=e523]:
            - cell "Gauntlet Demo 1796755913687 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e524]:
              - strong [ref=e525]: Gauntlet Demo 1796755913687
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e526]
              - textbox "Dev command for Gauntlet Demo 1796755913687" [ref=e528]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e529]
            - cell "0 runs" [ref=e530]
            - cell "4 h ago" [ref=e531]
            - cell "2 in flight" [ref=e532]
            - cell [ref=e535]:
              - button "Unregister" [ref=e536] [cursor=pointer]
          - row [ref=e537]:
            - cell "Gauntlet Demo 1796757665190 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e538]:
              - strong [ref=e539]: Gauntlet Demo 1796757665190
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e540]
              - textbox "Dev command for Gauntlet Demo 1796757665190" [ref=e542]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e543]
            - cell "0 runs" [ref=e544]
            - cell "4 h ago" [ref=e545]
            - cell "2 in flight" [ref=e546]
            - cell [ref=e549]:
              - button "Unregister" [ref=e550] [cursor=pointer]
          - row [ref=e551]:
            - cell "Gauntlet Demo 1796760791411 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e552]:
              - strong [ref=e553]: Gauntlet Demo 1796760791411
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e554]
              - textbox "Dev command for Gauntlet Demo 1796760791411" [ref=e556]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e557]
            - cell "0 runs" [ref=e558]
            - cell "3 h ago" [ref=e559]
            - cell "2 in flight" [ref=e560]
            - cell [ref=e563]:
              - button "Unregister" [ref=e564] [cursor=pointer]
          - row [ref=e565]:
            - cell "Gauntlet Demo 1796763201273 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e566]:
              - strong [ref=e567]: Gauntlet Demo 1796763201273
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-UWxE1B" [ref=e568]
              - textbox "Dev command for Gauntlet Demo 1796763201273" [ref=e570]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e571]
            - cell "0 runs" [ref=e572]
            - cell "2 h ago" [ref=e573]
            - cell "2 in flight" [ref=e574]
            - cell [ref=e577]:
              - button "Unregister" [ref=e578] [cursor=pointer]
          - row [ref=e579]:
            - cell "Gauntlet Demo 1796767241993 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e580]:
              - strong [ref=e581]: Gauntlet Demo 1796767241993
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-eBWskH" [ref=e582]
              - textbox "Dev command for Gauntlet Demo 1796767241993" [ref=e584]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e585]
            - cell "0 runs" [ref=e586]
            - cell "55 min ago" [ref=e587]
            - cell "2 in flight" [ref=e588]
            - cell [ref=e591]:
              - button "Unregister" [ref=e592] [cursor=pointer]
          - row [ref=e593]:
            - cell "Gauntlet Demo 1796769206232 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-kjsWd7" [ref=e594]:
              - strong [ref=e595]: Gauntlet Demo 1796769206232
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-kjsWd7" [ref=e596]
              - textbox "Dev command for Gauntlet Demo 1796769206232" [ref=e598]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e599]
            - cell "0 runs" [ref=e600]
            - cell "22 min ago" [ref=e601]
            - cell "2 in flight" [ref=e602]
            - cell [ref=e605]:
              - button "Unregister" [ref=e606] [cursor=pointer]
          - row [ref=e607]:
            - cell "Gauntlet Demo 1796770462411 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-2qkFZA" [ref=e608]:
              - strong [ref=e609]: Gauntlet Demo 1796770462411
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-2qkFZA" [ref=e610]
              - textbox "Dev command for Gauntlet Demo 1796770462411" [ref=e612]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e613]
            - cell "0 runs" [ref=e614]
            - cell "1 min ago" [ref=e615]
            - cell "2 in flight" [ref=e616]
            - cell [ref=e619]:
              - button "Unregister" [ref=e620] [cursor=pointer]
          - row [ref=e621]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e622]:
              - strong [ref=e623]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e624]
              - textbox "Dev command for Visual Demo" [ref=e626]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e627]
            - cell "0 runs" [ref=e628]
            - cell "3 d ago" [ref=e629]
            - cell "1 in flight" [ref=e630]
            - cell [ref=e633]:
              - button "Unregister" [ref=e634] [cursor=pointer]
          - row [ref=e635]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e636]:
              - strong [ref=e637]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e638]
              - textbox "Dev command for Visual Demo" [ref=e640]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e641]
            - cell "0 runs" [ref=e642]
            - cell "3 d ago" [ref=e643]
            - cell "1 in flight" [ref=e644]
            - cell [ref=e647]:
              - button "Unregister" [ref=e648] [cursor=pointer]
          - row [ref=e649]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e650]:
              - strong [ref=e651]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e652]
              - textbox "Dev command for Visual Demo" [ref=e654]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e655]
            - cell "0 runs" [ref=e656]
            - cell "3 d ago" [ref=e657]
            - cell "1 in flight" [ref=e658]
            - cell [ref=e661]:
              - button "Unregister" [ref=e662] [cursor=pointer]
          - row [ref=e663]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e664]:
              - strong [ref=e665]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e666]
              - textbox "Dev command for Visual Demo" [ref=e668]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e669]
            - cell "0 runs" [ref=e670]
            - cell "3 d ago" [ref=e671]
            - cell "1 in flight" [ref=e672]
            - cell [ref=e675]:
              - button "Unregister" [ref=e676] [cursor=pointer]
          - row [ref=e677]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e678]:
              - strong [ref=e679]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e680]
              - textbox "Dev command for Visual Demo" [ref=e682]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e683]
            - cell "0 runs" [ref=e684]
            - cell "3 d ago" [ref=e685]
            - cell "1 in flight" [ref=e686]
            - cell [ref=e689]:
              - button "Unregister" [ref=e690] [cursor=pointer]
          - row [ref=e691]:
            - cell "Visual Demo 1796474178224 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e692]:
              - strong [ref=e693]: Visual Demo 1796474178224
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e694]
              - textbox "Dev command for Visual Demo 1796474178224" [ref=e696]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e697]
            - cell "0 runs" [ref=e698]
            - cell "3 d ago" [ref=e699]
            - cell "1 in flight" [ref=e700]
            - cell [ref=e703]:
              - button "Unregister" [ref=e704] [cursor=pointer]
          - row [ref=e705]:
            - cell "Visual Demo 1796474235219 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e706]:
              - strong [ref=e707]: Visual Demo 1796474235219
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e708]
              - textbox "Dev command for Visual Demo 1796474235219" [ref=e710]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e711]
            - cell "0 runs" [ref=e712]
            - cell "3 d ago" [ref=e713]
            - cell "1 in flight" [ref=e714]
            - cell [ref=e717]:
              - button "Unregister" [ref=e718] [cursor=pointer]
          - row [ref=e719]:
            - cell "Visual Demo 1796474383537 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e720]:
              - strong [ref=e721]: Visual Demo 1796474383537
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e722]
              - textbox "Dev command for Visual Demo 1796474383537" [ref=e724]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e725]
            - cell "0 runs" [ref=e726]
            - cell "3 d ago" [ref=e727]
            - cell "1 in flight" [ref=e728]
            - cell [ref=e731]:
              - button "Unregister" [ref=e732] [cursor=pointer]
          - row [ref=e733]:
            - cell "Visual Demo 1796474428104 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e734]:
              - strong [ref=e735]: Visual Demo 1796474428104
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e736]
              - textbox "Dev command for Visual Demo 1796474428104" [ref=e738]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e739]
            - cell "0 runs" [ref=e740]
            - cell "3 d ago" [ref=e741]
            - cell "1 in flight" [ref=e742]
            - cell [ref=e745]:
              - button "Unregister" [ref=e746] [cursor=pointer]
          - row [ref=e747]:
            - cell "Visual Demo 1796474480972 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e748]:
              - strong [ref=e749]: Visual Demo 1796474480972
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e750]
              - textbox "Dev command for Visual Demo 1796474480972" [ref=e752]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e753]
            - cell "0 runs" [ref=e754]
            - cell "3 d ago" [ref=e755]
            - cell "1 in flight" [ref=e756]
            - cell [ref=e759]:
              - button "Unregister" [ref=e760] [cursor=pointer]
          - row [ref=e761]:
            - cell "Visual Demo 1796474519879 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e762]:
              - strong [ref=e763]: Visual Demo 1796474519879
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e764]
              - textbox "Dev command for Visual Demo 1796474519879" [ref=e766]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e767]
            - cell "0 runs" [ref=e768]
            - cell "3 d ago" [ref=e769]
            - cell "1 in flight" [ref=e770]
            - cell [ref=e773]:
              - button "Unregister" [ref=e774] [cursor=pointer]
          - row [ref=e775]:
            - cell "Visual Demo 1796475227314 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e776]:
              - strong [ref=e777]: Visual Demo 1796475227314
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e778]
              - textbox "Dev command for Visual Demo 1796475227314" [ref=e780]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e781]
            - cell "0 runs" [ref=e782]
            - cell "3 d ago" [ref=e783]
            - cell "1 in flight" [ref=e784]
            - cell [ref=e787]:
              - button "Unregister" [ref=e788] [cursor=pointer]
          - row [ref=e789]:
            - cell "Visual Demo 1796476107383 C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e790]:
              - strong [ref=e791]: Visual Demo 1796476107383
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e792]
              - textbox "Dev command for Visual Demo 1796476107383" [ref=e794]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e795]
            - cell "0 runs" [ref=e796]
            - cell "3 d ago" [ref=e797]
            - cell "1 in flight" [ref=e798]
            - cell [ref=e801]:
              - button "Unregister" [ref=e802] [cursor=pointer]
          - row [ref=e803]:
            - cell "Visual Demo 1796476264244 C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e804]:
              - strong [ref=e805]: Visual Demo 1796476264244
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e806]
              - textbox "Dev command for Visual Demo 1796476264244" [ref=e808]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e809]
            - cell "0 runs" [ref=e810]
            - cell "3 d ago" [ref=e811]
            - cell "1 in flight" [ref=e812]
            - cell [ref=e815]:
              - button "Unregister" [ref=e816] [cursor=pointer]
          - row [ref=e817]:
            - cell "Visual Demo 1796476659471 C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e818]:
              - strong [ref=e819]: Visual Demo 1796476659471
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e820]
              - textbox "Dev command for Visual Demo 1796476659471" [ref=e822]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e823]
            - cell "0 runs" [ref=e824]
            - cell "3 d ago" [ref=e825]
            - cell "1 in flight" [ref=e826]
            - cell [ref=e829]:
              - button "Unregister" [ref=e830] [cursor=pointer]
          - row [ref=e831]:
            - cell "Visual Demo 1796476696752 C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e832]:
              - strong [ref=e833]: Visual Demo 1796476696752
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e834]
              - textbox "Dev command for Visual Demo 1796476696752" [ref=e836]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e837]
            - cell "0 runs" [ref=e838]
            - cell "3 d ago" [ref=e839]
            - cell "1 in flight" [ref=e840]
            - cell [ref=e843]:
              - button "Unregister" [ref=e844] [cursor=pointer]
          - row [ref=e845]:
            - cell "Visual Demo 1796476717684 C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e846]:
              - strong [ref=e847]: Visual Demo 1796476717684
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e848]
              - textbox "Dev command for Visual Demo 1796476717684" [ref=e850]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e851]
            - cell "0 runs" [ref=e852]
            - cell "3 d ago" [ref=e853]
            - cell "1 in flight" [ref=e854]
            - cell [ref=e857]:
              - button "Unregister" [ref=e858] [cursor=pointer]
          - row [ref=e859]:
            - cell "Visual Demo 1796476762208 C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e860]:
              - strong [ref=e861]: Visual Demo 1796476762208
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e862]
              - textbox "Dev command for Visual Demo 1796476762208" [ref=e864]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e865]
            - cell "0 runs" [ref=e866]
            - cell "3 d ago" [ref=e867]
            - cell "1 in flight" [ref=e868]
            - cell [ref=e871]:
              - button "Unregister" [ref=e872] [cursor=pointer]
          - row [ref=e873]:
            - cell "Visual Demo 1796478430655 C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e874]:
              - strong [ref=e875]: Visual Demo 1796478430655
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e876]
              - textbox "Dev command for Visual Demo 1796478430655" [ref=e878]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e879]
            - cell "0 runs" [ref=e880]
            - cell "3 d ago" [ref=e881]
            - cell "1 in flight" [ref=e882]
            - cell [ref=e885]:
              - button "Unregister" [ref=e886] [cursor=pointer]
          - row [ref=e887]:
            - cell "Visual Demo 1796755150633 C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e888]:
              - strong [ref=e889]: Visual Demo 1796755150633
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e890]
              - textbox "Dev command for Visual Demo 1796755150633" [ref=e892]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e893]
            - cell "0 runs" [ref=e894]
            - cell "4 h ago" [ref=e895]
            - cell "1 in flight" [ref=e896]
            - cell [ref=e899]:
              - button "Unregister" [ref=e900] [cursor=pointer]
          - row [ref=e901]:
            - cell "Visual Demo 1796756004167 C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e902]:
              - strong [ref=e903]: Visual Demo 1796756004167
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e904]
              - textbox "Dev command for Visual Demo 1796756004167" [ref=e906]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e907]
            - cell "0 runs" [ref=e908]
            - cell "4 h ago" [ref=e909]
            - cell "1 in flight" [ref=e910]
            - cell [ref=e913]:
              - button "Unregister" [ref=e914] [cursor=pointer]
          - row [ref=e915]:
            - cell "Visual Demo 1796757753324 C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e916]:
              - strong [ref=e917]: Visual Demo 1796757753324
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e918]
              - textbox "Dev command for Visual Demo 1796757753324" [ref=e920]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e921]
            - cell "0 runs" [ref=e922]
            - cell "4 h ago" [ref=e923]
            - cell "1 in flight" [ref=e924]
            - cell [ref=e927]:
              - button "Unregister" [ref=e928] [cursor=pointer]
          - row [ref=e929]:
            - cell "Visual Demo 1796760880072 C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e930]:
              - strong [ref=e931]: Visual Demo 1796760880072
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-zYXpaQ" [ref=e932]
              - textbox "Dev command for Visual Demo 1796760880072" [ref=e934]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e935]
            - cell "0 runs" [ref=e936]
            - cell "3 h ago" [ref=e937]
            - cell "1 in flight" [ref=e938]
            - cell [ref=e941]:
              - button "Unregister" [ref=e942] [cursor=pointer]
          - row [ref=e943]:
            - cell "Visual Demo 1796763289833 C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e944]:
              - strong [ref=e945]: Visual Demo 1796763289833
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-h4Z0QS" [ref=e946]
              - textbox "Dev command for Visual Demo 1796763289833" [ref=e948]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e949]
            - cell "0 runs" [ref=e950]
            - cell "2 h ago" [ref=e951]
            - cell "1 in flight" [ref=e952]
            - cell [ref=e955]:
              - button "Unregister" [ref=e956] [cursor=pointer]
          - row [ref=e957]:
            - cell "Visual Demo 1796767333721 C:/Users/PTW/AppData/Local/Temp/mw-visual-PWFF7g" [ref=e958]:
              - strong [ref=e959]: Visual Demo 1796767333721
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PWFF7g" [ref=e960]
              - textbox "Dev command for Visual Demo 1796767333721" [ref=e962]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e963]
            - cell "0 runs" [ref=e964]
            - cell "53 min ago" [ref=e965]
            - cell "1 in flight" [ref=e966]
            - cell [ref=e969]:
              - button "Unregister" [ref=e970] [cursor=pointer]
          - row [ref=e971]:
            - cell "Visual Demo 1796769299091 C:/Users/PTW/AppData/Local/Temp/mw-visual-GxYAdU" [ref=e972]:
              - strong [ref=e973]: Visual Demo 1796769299091
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-GxYAdU" [ref=e974]
              - textbox "Dev command for Visual Demo 1796769299091" [ref=e976]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e977]
            - cell "0 runs" [ref=e978]
            - cell "20 min ago" [ref=e979]
            - cell "1 in flight" [ref=e980]
            - cell [ref=e983]:
              - button "Unregister" [ref=e984] [cursor=pointer]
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