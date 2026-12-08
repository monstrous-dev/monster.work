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
      - link "Inbox, 37 unread" [ref=e14] [cursor=pointer]:
        - /url: /inbox
        - generic [aria-hidden] [ref=e18]: "37"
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
            - cell "2 h ago" [ref=e255]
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
            - cell "1 h ago" [ref=e267]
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
            - cell "51 min ago" [ref=e279]
            - cell "quiet" [ref=e280]
            - cell [ref=e281]:
              - button "Unregister" [ref=e282] [cursor=pointer]
          - row [ref=e283]:
            - cell "E2E Project 1796473039917 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e284]:
              - strong [ref=e285]: E2E Project 1796473039917
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e286]
              - textbox "Dev command for E2E Project 1796473039917" [ref=e288]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e289]
            - cell "0 runs" [ref=e290]
            - cell "—" [ref=e291]
            - cell "quiet" [ref=e292]
            - cell [ref=e293]:
              - button "Unregister" [ref=e294] [cursor=pointer]
          - row [ref=e295]:
            - cell "E2E Project 1796473090916 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e296]:
              - strong [ref=e297]: E2E Project 1796473090916
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e298]
              - textbox "Dev command for E2E Project 1796473090916" [ref=e300]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e301]
            - cell "0 runs" [ref=e302]
            - cell "—" [ref=e303]
            - cell "quiet" [ref=e304]
            - cell [ref=e305]:
              - button "Unregister" [ref=e306] [cursor=pointer]
          - row [ref=e307]:
            - cell "E2E Project 1796476224941 again C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e308]:
              - strong [ref=e309]: E2E Project 1796476224941 again
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e310]
              - textbox "Dev command for E2E Project 1796476224941 again" [ref=e312]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e313]
            - cell "0 runs" [ref=e314]
            - cell "3 d ago" [ref=e315]
            - cell "1 in flight" [ref=e316]
            - cell [ref=e319]:
              - button "Unregister" [ref=e320] [cursor=pointer]
          - row [ref=e321]:
            - cell "Gauntlet Demo 1796744237589 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e322]:
              - strong [ref=e323]: Gauntlet Demo 1796744237589
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e324]
              - textbox "Dev command for Gauntlet Demo 1796744237589" [ref=e326]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e327]
            - cell "0 runs" [ref=e328]
            - cell "5 h ago" [ref=e329]
            - cell "2 in flight" [ref=e330]
            - cell [ref=e333]:
              - button "Unregister" [ref=e334] [cursor=pointer]
          - row [ref=e335]:
            - cell "Gauntlet Demo 1796744933457 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e336]:
              - strong [ref=e337]: Gauntlet Demo 1796744933457
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e338]
              - textbox "Dev command for Gauntlet Demo 1796744933457" [ref=e340]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e341]
            - cell "0 runs" [ref=e342]
            - cell "4 h ago" [ref=e343]
            - cell "2 in flight" [ref=e344]
            - cell [ref=e347]:
              - button "Unregister" [ref=e348] [cursor=pointer]
          - row [ref=e349]:
            - cell "Gauntlet Demo 1796744980793 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e350]:
              - strong [ref=e351]: Gauntlet Demo 1796744980793
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e352]
              - textbox "Dev command for Gauntlet Demo 1796744980793" [ref=e354]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e355]
            - cell "0 runs" [ref=e356]
            - cell "4 h ago" [ref=e357]
            - cell "2 in flight" [ref=e358]
            - cell [ref=e361]:
              - button "Unregister" [ref=e362] [cursor=pointer]
          - row [ref=e363]:
            - cell "Gauntlet Demo 1796745042032 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e364]:
              - strong [ref=e365]: Gauntlet Demo 1796745042032
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e366]
              - textbox "Dev command for Gauntlet Demo 1796745042032" [ref=e368]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e369]
            - cell "0 runs" [ref=e370]
            - cell "4 h ago" [ref=e371]
            - cell "2 in flight" [ref=e372]
            - cell [ref=e375]:
              - button "Unregister" [ref=e376] [cursor=pointer]
          - row [ref=e377]:
            - cell "Gauntlet Demo 1796752148414 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e378]:
              - strong [ref=e379]: Gauntlet Demo 1796752148414
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e380]
              - textbox "Dev command for Gauntlet Demo 1796752148414" [ref=e382]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e383]
            - cell "0 runs" [ref=e384]
            - cell "2 h ago" [ref=e385]
            - cell "2 in flight" [ref=e386]
            - cell [ref=e389]:
              - button "Unregister" [ref=e390] [cursor=pointer]
          - row [ref=e391]:
            - cell "Gauntlet Demo 1796752734724 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e392]:
              - strong [ref=e393]: Gauntlet Demo 1796752734724
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e394]
              - textbox "Dev command for Gauntlet Demo 1796752734724" [ref=e396]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e397]
            - cell "0 runs" [ref=e398]
            - cell "2 h ago" [ref=e399]
            - cell "2 in flight" [ref=e400]
            - cell [ref=e403]:
              - button "Unregister" [ref=e404] [cursor=pointer]
          - row [ref=e405]:
            - cell "Gauntlet Demo 1796753249794 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e406]:
              - strong [ref=e407]: Gauntlet Demo 1796753249794
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e408]
              - textbox "Dev command for Gauntlet Demo 1796753249794" [ref=e410]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e411]
            - cell "0 runs" [ref=e412]
            - cell "2 h ago" [ref=e413]
            - cell "2 in flight" [ref=e414]
            - cell [ref=e417]:
              - button "Unregister" [ref=e418] [cursor=pointer]
          - row [ref=e419]:
            - cell "Gauntlet Demo 1796753373446 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e420]:
              - strong [ref=e421]: Gauntlet Demo 1796753373446
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e422]
              - textbox "Dev command for Gauntlet Demo 1796753373446" [ref=e424]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e425]
            - cell "0 runs" [ref=e426]
            - cell "2 h ago" [ref=e427]
            - cell "2 in flight" [ref=e428]
            - cell [ref=e431]:
              - button "Unregister" [ref=e432] [cursor=pointer]
          - row [ref=e433]:
            - cell "Gauntlet Demo 1796753442423 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e434]:
              - strong [ref=e435]: Gauntlet Demo 1796753442423
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e436]
              - textbox "Dev command for Gauntlet Demo 1796753442423" [ref=e438]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e439]
            - cell "0 runs" [ref=e440]
            - cell "2 h ago" [ref=e441]
            - cell "2 in flight" [ref=e442]
            - cell [ref=e445]:
              - button "Unregister" [ref=e446] [cursor=pointer]
          - row [ref=e447]:
            - cell "Gauntlet Demo 1796753626918 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e448]:
              - strong [ref=e449]: Gauntlet Demo 1796753626918
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e450]
              - textbox "Dev command for Gauntlet Demo 1796753626918" [ref=e452]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e453]
            - cell "0 runs" [ref=e454]
            - cell "2 h ago" [ref=e455]
            - cell "2 in flight" [ref=e456]
            - cell [ref=e459]:
              - button "Unregister" [ref=e460] [cursor=pointer]
          - row [ref=e461]:
            - cell "Gauntlet Demo 1796755058267 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e462]:
              - strong [ref=e463]: Gauntlet Demo 1796755058267
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e464]
              - textbox "Dev command for Gauntlet Demo 1796755058267" [ref=e466]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e467]
            - cell "0 runs" [ref=e468]
            - cell "2 h ago" [ref=e469]
            - cell "2 in flight" [ref=e470]
            - cell [ref=e473]:
              - button "Unregister" [ref=e474] [cursor=pointer]
          - row [ref=e475]:
            - cell "Gauntlet Demo 1796755913687 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e476]:
              - strong [ref=e477]: Gauntlet Demo 1796755913687
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e478]
              - textbox "Dev command for Gauntlet Demo 1796755913687" [ref=e480]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e481]
            - cell "0 runs" [ref=e482]
            - cell "1 h ago" [ref=e483]
            - cell "2 in flight" [ref=e484]
            - cell [ref=e487]:
              - button "Unregister" [ref=e488] [cursor=pointer]
          - row [ref=e489]:
            - cell "Gauntlet Demo 1796757665190 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e490]:
              - strong [ref=e491]: Gauntlet Demo 1796757665190
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e492]
              - textbox "Dev command for Gauntlet Demo 1796757665190" [ref=e494]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e495]
            - cell "0 runs" [ref=e496]
            - cell "53 min ago" [ref=e497]
            - cell "2 in flight" [ref=e498]
            - cell [ref=e501]:
              - button "Unregister" [ref=e502] [cursor=pointer]
          - row [ref=e503]:
            - cell "Gauntlet Demo 1796760791411 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e504]:
              - strong [ref=e505]: Gauntlet Demo 1796760791411
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-k3CT0Y" [ref=e506]
              - textbox "Dev command for Gauntlet Demo 1796760791411" [ref=e508]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e509]
            - cell "0 runs" [ref=e510]
            - cell "1 min ago" [ref=e511]
            - cell "2 in flight" [ref=e512]
            - cell [ref=e515]:
              - button "Unregister" [ref=e516] [cursor=pointer]
          - row [ref=e517]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e518]:
              - strong [ref=e519]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e520]
              - textbox "Dev command for Visual Demo" [ref=e522]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e523]
            - cell "0 runs" [ref=e524]
            - cell "3 d ago" [ref=e525]
            - cell "1 in flight" [ref=e526]
            - cell [ref=e529]:
              - button "Unregister" [ref=e530] [cursor=pointer]
          - row [ref=e531]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e532]:
              - strong [ref=e533]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e534]
              - textbox "Dev command for Visual Demo" [ref=e536]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e537]
            - cell "0 runs" [ref=e538]
            - cell "3 d ago" [ref=e539]
            - cell "1 in flight" [ref=e540]
            - cell [ref=e543]:
              - button "Unregister" [ref=e544] [cursor=pointer]
          - row [ref=e545]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e546]:
              - strong [ref=e547]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e548]
              - textbox "Dev command for Visual Demo" [ref=e550]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e551]
            - cell "0 runs" [ref=e552]
            - cell "3 d ago" [ref=e553]
            - cell "1 in flight" [ref=e554]
            - cell [ref=e557]:
              - button "Unregister" [ref=e558] [cursor=pointer]
          - row [ref=e559]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e560]:
              - strong [ref=e561]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e562]
              - textbox "Dev command for Visual Demo" [ref=e564]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e565]
            - cell "0 runs" [ref=e566]
            - cell "3 d ago" [ref=e567]
            - cell "1 in flight" [ref=e568]
            - cell [ref=e571]:
              - button "Unregister" [ref=e572] [cursor=pointer]
          - row [ref=e573]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e574]:
              - strong [ref=e575]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e576]
              - textbox "Dev command for Visual Demo" [ref=e578]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e579]
            - cell "0 runs" [ref=e580]
            - cell "3 d ago" [ref=e581]
            - cell "1 in flight" [ref=e582]
            - cell [ref=e585]:
              - button "Unregister" [ref=e586] [cursor=pointer]
          - row [ref=e587]:
            - cell "Visual Demo 1796474178224 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e588]:
              - strong [ref=e589]: Visual Demo 1796474178224
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e590]
              - textbox "Dev command for Visual Demo 1796474178224" [ref=e592]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e593]
            - cell "0 runs" [ref=e594]
            - cell "3 d ago" [ref=e595]
            - cell "1 in flight" [ref=e596]
            - cell [ref=e599]:
              - button "Unregister" [ref=e600] [cursor=pointer]
          - row [ref=e601]:
            - cell "Visual Demo 1796474235219 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e602]:
              - strong [ref=e603]: Visual Demo 1796474235219
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e604]
              - textbox "Dev command for Visual Demo 1796474235219" [ref=e606]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e607]
            - cell "0 runs" [ref=e608]
            - cell "3 d ago" [ref=e609]
            - cell "1 in flight" [ref=e610]
            - cell [ref=e613]:
              - button "Unregister" [ref=e614] [cursor=pointer]
          - row [ref=e615]:
            - cell "Visual Demo 1796474383537 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e616]:
              - strong [ref=e617]: Visual Demo 1796474383537
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e618]
              - textbox "Dev command for Visual Demo 1796474383537" [ref=e620]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e621]
            - cell "0 runs" [ref=e622]
            - cell "3 d ago" [ref=e623]
            - cell "1 in flight" [ref=e624]
            - cell [ref=e627]:
              - button "Unregister" [ref=e628] [cursor=pointer]
          - row [ref=e629]:
            - cell "Visual Demo 1796474428104 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e630]:
              - strong [ref=e631]: Visual Demo 1796474428104
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e632]
              - textbox "Dev command for Visual Demo 1796474428104" [ref=e634]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e635]
            - cell "0 runs" [ref=e636]
            - cell "3 d ago" [ref=e637]
            - cell "1 in flight" [ref=e638]
            - cell [ref=e641]:
              - button "Unregister" [ref=e642] [cursor=pointer]
          - row [ref=e643]:
            - cell "Visual Demo 1796474480972 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e644]:
              - strong [ref=e645]: Visual Demo 1796474480972
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e646]
              - textbox "Dev command for Visual Demo 1796474480972" [ref=e648]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e649]
            - cell "0 runs" [ref=e650]
            - cell "3 d ago" [ref=e651]
            - cell "1 in flight" [ref=e652]
            - cell [ref=e655]:
              - button "Unregister" [ref=e656] [cursor=pointer]
          - row [ref=e657]:
            - cell "Visual Demo 1796474519879 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e658]:
              - strong [ref=e659]: Visual Demo 1796474519879
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e660]
              - textbox "Dev command for Visual Demo 1796474519879" [ref=e662]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e663]
            - cell "0 runs" [ref=e664]
            - cell "3 d ago" [ref=e665]
            - cell "1 in flight" [ref=e666]
            - cell [ref=e669]:
              - button "Unregister" [ref=e670] [cursor=pointer]
          - row [ref=e671]:
            - cell "Visual Demo 1796475227314 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e672]:
              - strong [ref=e673]: Visual Demo 1796475227314
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e674]
              - textbox "Dev command for Visual Demo 1796475227314" [ref=e676]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e677]
            - cell "0 runs" [ref=e678]
            - cell "3 d ago" [ref=e679]
            - cell "1 in flight" [ref=e680]
            - cell [ref=e683]:
              - button "Unregister" [ref=e684] [cursor=pointer]
          - row [ref=e685]:
            - cell "Visual Demo 1796476107383 C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e686]:
              - strong [ref=e687]: Visual Demo 1796476107383
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e688]
              - textbox "Dev command for Visual Demo 1796476107383" [ref=e690]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e691]
            - cell "0 runs" [ref=e692]
            - cell "3 d ago" [ref=e693]
            - cell "1 in flight" [ref=e694]
            - cell [ref=e697]:
              - button "Unregister" [ref=e698] [cursor=pointer]
          - row [ref=e699]:
            - cell "Visual Demo 1796476264244 C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e700]:
              - strong [ref=e701]: Visual Demo 1796476264244
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e702]
              - textbox "Dev command for Visual Demo 1796476264244" [ref=e704]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e705]
            - cell "0 runs" [ref=e706]
            - cell "3 d ago" [ref=e707]
            - cell "1 in flight" [ref=e708]
            - cell [ref=e711]:
              - button "Unregister" [ref=e712] [cursor=pointer]
          - row [ref=e713]:
            - cell "Visual Demo 1796476659471 C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e714]:
              - strong [ref=e715]: Visual Demo 1796476659471
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e716]
              - textbox "Dev command for Visual Demo 1796476659471" [ref=e718]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e719]
            - cell "0 runs" [ref=e720]
            - cell "3 d ago" [ref=e721]
            - cell "1 in flight" [ref=e722]
            - cell [ref=e725]:
              - button "Unregister" [ref=e726] [cursor=pointer]
          - row [ref=e727]:
            - cell "Visual Demo 1796476696752 C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e728]:
              - strong [ref=e729]: Visual Demo 1796476696752
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e730]
              - textbox "Dev command for Visual Demo 1796476696752" [ref=e732]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e733]
            - cell "0 runs" [ref=e734]
            - cell "3 d ago" [ref=e735]
            - cell "1 in flight" [ref=e736]
            - cell [ref=e739]:
              - button "Unregister" [ref=e740] [cursor=pointer]
          - row [ref=e741]:
            - cell "Visual Demo 1796476717684 C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e742]:
              - strong [ref=e743]: Visual Demo 1796476717684
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e744]
              - textbox "Dev command for Visual Demo 1796476717684" [ref=e746]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e747]
            - cell "0 runs" [ref=e748]
            - cell "3 d ago" [ref=e749]
            - cell "1 in flight" [ref=e750]
            - cell [ref=e753]:
              - button "Unregister" [ref=e754] [cursor=pointer]
          - row [ref=e755]:
            - cell "Visual Demo 1796476762208 C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e756]:
              - strong [ref=e757]: Visual Demo 1796476762208
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e758]
              - textbox "Dev command for Visual Demo 1796476762208" [ref=e760]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e761]
            - cell "0 runs" [ref=e762]
            - cell "3 d ago" [ref=e763]
            - cell "1 in flight" [ref=e764]
            - cell [ref=e767]:
              - button "Unregister" [ref=e768] [cursor=pointer]
          - row [ref=e769]:
            - cell "Visual Demo 1796478430655 C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e770]:
              - strong [ref=e771]: Visual Demo 1796478430655
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e772]
              - textbox "Dev command for Visual Demo 1796478430655" [ref=e774]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e775]
            - cell "0 runs" [ref=e776]
            - cell "3 d ago" [ref=e777]
            - cell "1 in flight" [ref=e778]
            - cell [ref=e781]:
              - button "Unregister" [ref=e782] [cursor=pointer]
          - row [ref=e783]:
            - cell "Visual Demo 1796755150633 C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e784]:
              - strong [ref=e785]: Visual Demo 1796755150633
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e786]
              - textbox "Dev command for Visual Demo 1796755150633" [ref=e788]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e789]
            - cell "0 runs" [ref=e790]
            - cell "2 h ago" [ref=e791]
            - cell "1 in flight" [ref=e792]
            - cell [ref=e795]:
              - button "Unregister" [ref=e796] [cursor=pointer]
          - row [ref=e797]:
            - cell "Visual Demo 1796756004167 C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e798]:
              - strong [ref=e799]: Visual Demo 1796756004167
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e800]
              - textbox "Dev command for Visual Demo 1796756004167" [ref=e802]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e803]
            - cell "0 runs" [ref=e804]
            - cell "1 h ago" [ref=e805]
            - cell "1 in flight" [ref=e806]
            - cell [ref=e809]:
              - button "Unregister" [ref=e810] [cursor=pointer]
          - row [ref=e811]:
            - cell "Visual Demo 1796757753324 C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e812]:
              - strong [ref=e813]: Visual Demo 1796757753324
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-YD36fr" [ref=e814]
              - textbox "Dev command for Visual Demo 1796757753324" [ref=e816]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e817]
            - cell "0 runs" [ref=e818]
            - cell "51 min ago" [ref=e819]
            - cell "1 in flight" [ref=e820]
            - cell [ref=e823]:
              - button "Unregister" [ref=e824] [cursor=pointer]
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