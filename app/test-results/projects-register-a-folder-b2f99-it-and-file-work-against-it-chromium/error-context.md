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
      - link "Inbox, 35 unread" [ref=e14] [cursor=pointer]:
        - /url: /inbox
        - generic [aria-hidden] [ref=e18]: "35"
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
            - cell "42 min ago" [ref=e255]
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
            - cell "28 min ago" [ref=e267]
            - cell "quiet" [ref=e268]
            - cell [ref=e269]:
              - button "Unregister" [ref=e270] [cursor=pointer]
          - row [ref=e271]:
            - cell "E2E Project 1796473039917 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e272]:
              - strong [ref=e273]: E2E Project 1796473039917
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-UeyrZM" [ref=e274]
              - textbox "Dev command for E2E Project 1796473039917" [ref=e276]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e277]
            - cell "0 runs" [ref=e278]
            - cell "—" [ref=e279]
            - cell "quiet" [ref=e280]
            - cell [ref=e281]:
              - button "Unregister" [ref=e282] [cursor=pointer]
          - row [ref=e283]:
            - cell "E2E Project 1796473090916 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e284]:
              - strong [ref=e285]: E2E Project 1796473090916
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-e2e-project-ETlCuQ" [ref=e286]
              - textbox "Dev command for E2E Project 1796473090916" [ref=e288]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "0 active · 0 total" [ref=e289]
            - cell "0 runs" [ref=e290]
            - cell "—" [ref=e291]
            - cell "quiet" [ref=e292]
            - cell [ref=e293]:
              - button "Unregister" [ref=e294] [cursor=pointer]
          - row [ref=e295]:
            - cell "E2E Project 1796476224941 again C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e296]:
              - strong [ref=e297]: E2E Project 1796476224941 again
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-e2e-project-WjEgtF" [ref=e298]
              - textbox "Dev command for E2E Project 1796476224941 again" [ref=e300]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e301]
            - cell "0 runs" [ref=e302]
            - cell "3 d ago" [ref=e303]
            - cell "1 in flight" [ref=e304]
            - cell [ref=e307]:
              - button "Unregister" [ref=e308] [cursor=pointer]
          - row [ref=e309]:
            - cell "Gauntlet Demo 1796744237589 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e310]:
              - strong [ref=e311]: Gauntlet Demo 1796744237589
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-AnYxVG" [ref=e312]
              - textbox "Dev command for Gauntlet Demo 1796744237589" [ref=e314]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e315]
            - cell "0 runs" [ref=e316]
            - cell "4 h ago" [ref=e317]
            - cell "2 in flight" [ref=e318]
            - cell [ref=e321]:
              - button "Unregister" [ref=e322] [cursor=pointer]
          - row [ref=e323]:
            - cell "Gauntlet Demo 1796744933457 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e324]:
              - strong [ref=e325]: Gauntlet Demo 1796744933457
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-6B2vAf" [ref=e326]
              - textbox "Dev command for Gauntlet Demo 1796744933457" [ref=e328]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e329]
            - cell "0 runs" [ref=e330]
            - cell "4 h ago" [ref=e331]
            - cell "2 in flight" [ref=e332]
            - cell [ref=e335]:
              - button "Unregister" [ref=e336] [cursor=pointer]
          - row [ref=e337]:
            - cell "Gauntlet Demo 1796744980793 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e338]:
              - strong [ref=e339]: Gauntlet Demo 1796744980793
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-vADrgT" [ref=e340]
              - textbox "Dev command for Gauntlet Demo 1796744980793" [ref=e342]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e343]
            - cell "0 runs" [ref=e344]
            - cell "4 h ago" [ref=e345]
            - cell "2 in flight" [ref=e346]
            - cell [ref=e349]:
              - button "Unregister" [ref=e350] [cursor=pointer]
          - row [ref=e351]:
            - cell "Gauntlet Demo 1796745042032 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e352]:
              - strong [ref=e353]: Gauntlet Demo 1796745042032
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-bz5Xct" [ref=e354]
              - textbox "Dev command for Gauntlet Demo 1796745042032" [ref=e356]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e357]
            - cell "0 runs" [ref=e358]
            - cell "4 h ago" [ref=e359]
            - cell "2 in flight" [ref=e360]
            - cell [ref=e363]:
              - button "Unregister" [ref=e364] [cursor=pointer]
          - row [ref=e365]:
            - cell "Gauntlet Demo 1796752148414 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e366]:
              - strong [ref=e367]: Gauntlet Demo 1796752148414
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-lcTYLS" [ref=e368]
              - textbox "Dev command for Gauntlet Demo 1796752148414" [ref=e370]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e371]
            - cell "0 runs" [ref=e372]
            - cell "2 h ago" [ref=e373]
            - cell "2 in flight" [ref=e374]
            - cell [ref=e377]:
              - button "Unregister" [ref=e378] [cursor=pointer]
          - row [ref=e379]:
            - cell "Gauntlet Demo 1796752734724 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e380]:
              - strong [ref=e381]: Gauntlet Demo 1796752734724
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-MPRcmz" [ref=e382]
              - textbox "Dev command for Gauntlet Demo 1796752734724" [ref=e384]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e385]
            - cell "0 runs" [ref=e386]
            - cell "1 h ago" [ref=e387]
            - cell "2 in flight" [ref=e388]
            - cell [ref=e391]:
              - button "Unregister" [ref=e392] [cursor=pointer]
          - row [ref=e393]:
            - cell "Gauntlet Demo 1796753249794 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e394]:
              - strong [ref=e395]: Gauntlet Demo 1796753249794
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-goMkAs" [ref=e396]
              - textbox "Dev command for Gauntlet Demo 1796753249794" [ref=e398]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e399]
            - cell "0 runs" [ref=e400]
            - cell "1 h ago" [ref=e401]
            - cell "2 in flight" [ref=e402]
            - cell [ref=e405]:
              - button "Unregister" [ref=e406] [cursor=pointer]
          - row [ref=e407]:
            - cell "Gauntlet Demo 1796753373446 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e408]:
              - strong [ref=e409]: Gauntlet Demo 1796753373446
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XV3RJq" [ref=e410]
              - textbox "Dev command for Gauntlet Demo 1796753373446" [ref=e412]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e413]
            - cell "0 runs" [ref=e414]
            - cell "1 h ago" [ref=e415]
            - cell "2 in flight" [ref=e416]
            - cell [ref=e419]:
              - button "Unregister" [ref=e420] [cursor=pointer]
          - row [ref=e421]:
            - cell "Gauntlet Demo 1796753442423 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e422]:
              - strong [ref=e423]: Gauntlet Demo 1796753442423
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-QZ46eN" [ref=e424]
              - textbox "Dev command for Gauntlet Demo 1796753442423" [ref=e426]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e427]
            - cell "0 runs" [ref=e428]
            - cell "1 h ago" [ref=e429]
            - cell "2 in flight" [ref=e430]
            - cell [ref=e433]:
              - button "Unregister" [ref=e434] [cursor=pointer]
          - row [ref=e435]:
            - cell "Gauntlet Demo 1796753626918 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e436]:
              - strong [ref=e437]: Gauntlet Demo 1796753626918
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-88IgLh" [ref=e438]
              - textbox "Dev command for Gauntlet Demo 1796753626918" [ref=e440]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e441]
            - cell "0 runs" [ref=e442]
            - cell "1 h ago" [ref=e443]
            - cell "2 in flight" [ref=e444]
            - cell [ref=e447]:
              - button "Unregister" [ref=e448] [cursor=pointer]
          - row [ref=e449]:
            - cell "Gauntlet Demo 1796755058267 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e450]:
              - strong [ref=e451]: Gauntlet Demo 1796755058267
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-K9rSfJ" [ref=e452]
              - textbox "Dev command for Gauntlet Demo 1796755058267" [ref=e454]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e455]
            - cell "0 runs" [ref=e456]
            - cell "44 min ago" [ref=e457]
            - cell "2 in flight" [ref=e458]
            - cell [ref=e461]:
              - button "Unregister" [ref=e462] [cursor=pointer]
          - row [ref=e463]:
            - cell "Gauntlet Demo 1796755913687 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e464]:
              - strong [ref=e465]: Gauntlet Demo 1796755913687
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-Y9DR2Y" [ref=e466]
              - textbox "Dev command for Gauntlet Demo 1796755913687" [ref=e468]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e469]
            - cell "0 runs" [ref=e470]
            - cell "30 min ago" [ref=e471]
            - cell "2 in flight" [ref=e472]
            - cell [ref=e475]:
              - button "Unregister" [ref=e476] [cursor=pointer]
          - row [ref=e477]:
            - cell "Gauntlet Demo 1796757665190 C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e478]:
              - strong [ref=e479]: Gauntlet Demo 1796757665190
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-gauntlet-XJ5c74" [ref=e480]
              - textbox "Dev command for Gauntlet Demo 1796757665190" [ref=e482]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "2 active · 2 total" [ref=e483]
            - cell "0 runs" [ref=e484]
            - cell "1 min ago" [ref=e485]
            - cell "2 in flight" [ref=e486]
            - cell [ref=e489]:
              - button "Unregister" [ref=e490] [cursor=pointer]
          - row [ref=e491]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e492]:
              - strong [ref=e493]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-7qRdiR" [ref=e494]
              - textbox "Dev command for Visual Demo" [ref=e496]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e497]
            - cell "0 runs" [ref=e498]
            - cell "3 d ago" [ref=e499]
            - cell "1 in flight" [ref=e500]
            - cell [ref=e503]:
              - button "Unregister" [ref=e504] [cursor=pointer]
          - row [ref=e505]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e506]:
              - strong [ref=e507]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-o7H0Zm" [ref=e508]
              - textbox "Dev command for Visual Demo" [ref=e510]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e511]
            - cell "0 runs" [ref=e512]
            - cell "3 d ago" [ref=e513]
            - cell "1 in flight" [ref=e514]
            - cell [ref=e517]:
              - button "Unregister" [ref=e518] [cursor=pointer]
          - row [ref=e519]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e520]:
              - strong [ref=e521]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-cz0aVt" [ref=e522]
              - textbox "Dev command for Visual Demo" [ref=e524]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e525]
            - cell "0 runs" [ref=e526]
            - cell "3 d ago" [ref=e527]
            - cell "1 in flight" [ref=e528]
            - cell [ref=e531]:
              - button "Unregister" [ref=e532] [cursor=pointer]
          - row [ref=e533]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e534]:
              - strong [ref=e535]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HbEopz" [ref=e536]
              - textbox "Dev command for Visual Demo" [ref=e538]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e539]
            - cell "0 runs" [ref=e540]
            - cell "3 d ago" [ref=e541]
            - cell "1 in flight" [ref=e542]
            - cell [ref=e545]:
              - button "Unregister" [ref=e546] [cursor=pointer]
          - row [ref=e547]:
            - cell "Visual Demo C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e548]:
              - strong [ref=e549]: Visual Demo
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-DUsqcn" [ref=e550]
              - textbox "Dev command for Visual Demo" [ref=e552]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e553]
            - cell "0 runs" [ref=e554]
            - cell "3 d ago" [ref=e555]
            - cell "1 in flight" [ref=e556]
            - cell [ref=e559]:
              - button "Unregister" [ref=e560] [cursor=pointer]
          - row [ref=e561]:
            - cell "Visual Demo 1796474178224 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e562]:
              - strong [ref=e563]: Visual Demo 1796474178224
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-ZpxAzy" [ref=e564]
              - textbox "Dev command for Visual Demo 1796474178224" [ref=e566]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e567]
            - cell "0 runs" [ref=e568]
            - cell "3 d ago" [ref=e569]
            - cell "1 in flight" [ref=e570]
            - cell [ref=e573]:
              - button "Unregister" [ref=e574] [cursor=pointer]
          - row [ref=e575]:
            - cell "Visual Demo 1796474235219 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e576]:
              - strong [ref=e577]: Visual Demo 1796474235219
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-8WrzVI" [ref=e578]
              - textbox "Dev command for Visual Demo 1796474235219" [ref=e580]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e581]
            - cell "0 runs" [ref=e582]
            - cell "3 d ago" [ref=e583]
            - cell "1 in flight" [ref=e584]
            - cell [ref=e587]:
              - button "Unregister" [ref=e588] [cursor=pointer]
          - row [ref=e589]:
            - cell "Visual Demo 1796474383537 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e590]:
              - strong [ref=e591]: Visual Demo 1796474383537
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-HX4l5b" [ref=e592]
              - textbox "Dev command for Visual Demo 1796474383537" [ref=e594]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e595]
            - cell "0 runs" [ref=e596]
            - cell "3 d ago" [ref=e597]
            - cell "1 in flight" [ref=e598]
            - cell [ref=e601]:
              - button "Unregister" [ref=e602] [cursor=pointer]
          - row [ref=e603]:
            - cell "Visual Demo 1796474428104 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e604]:
              - strong [ref=e605]: Visual Demo 1796474428104
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-hgWsrc" [ref=e606]
              - textbox "Dev command for Visual Demo 1796474428104" [ref=e608]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e609]
            - cell "0 runs" [ref=e610]
            - cell "3 d ago" [ref=e611]
            - cell "1 in flight" [ref=e612]
            - cell [ref=e615]:
              - button "Unregister" [ref=e616] [cursor=pointer]
          - row [ref=e617]:
            - cell "Visual Demo 1796474480972 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e618]:
              - strong [ref=e619]: Visual Demo 1796474480972
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-r1i9Sn" [ref=e620]
              - textbox "Dev command for Visual Demo 1796474480972" [ref=e622]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e623]
            - cell "0 runs" [ref=e624]
            - cell "3 d ago" [ref=e625]
            - cell "1 in flight" [ref=e626]
            - cell [ref=e629]:
              - button "Unregister" [ref=e630] [cursor=pointer]
          - row [ref=e631]:
            - cell "Visual Demo 1796474519879 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e632]:
              - strong [ref=e633]: Visual Demo 1796474519879
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-CS1uUn" [ref=e634]
              - textbox "Dev command for Visual Demo 1796474519879" [ref=e636]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e637]
            - cell "0 runs" [ref=e638]
            - cell "3 d ago" [ref=e639]
            - cell "1 in flight" [ref=e640]
            - cell [ref=e643]:
              - button "Unregister" [ref=e644] [cursor=pointer]
          - row [ref=e645]:
            - cell "Visual Demo 1796475227314 C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e646]:
              - strong [ref=e647]: Visual Demo 1796475227314
              - generic "C:\\Users\\PTW\\AppData\\Local\\Temp\\mw-visual-dhSrVg" [ref=e648]
              - textbox "Dev command for Visual Demo 1796475227314" [ref=e650]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e651]
            - cell "0 runs" [ref=e652]
            - cell "3 d ago" [ref=e653]
            - cell "1 in flight" [ref=e654]
            - cell [ref=e657]:
              - button "Unregister" [ref=e658] [cursor=pointer]
          - row [ref=e659]:
            - cell "Visual Demo 1796476107383 C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e660]:
              - strong [ref=e661]: Visual Demo 1796476107383
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-9uq1F2" [ref=e662]
              - textbox "Dev command for Visual Demo 1796476107383" [ref=e664]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e665]
            - cell "0 runs" [ref=e666]
            - cell "3 d ago" [ref=e667]
            - cell "1 in flight" [ref=e668]
            - cell [ref=e671]:
              - button "Unregister" [ref=e672] [cursor=pointer]
          - row [ref=e673]:
            - cell "Visual Demo 1796476264244 C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e674]:
              - strong [ref=e675]: Visual Demo 1796476264244
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-hMGOzF" [ref=e676]
              - textbox "Dev command for Visual Demo 1796476264244" [ref=e678]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e679]
            - cell "0 runs" [ref=e680]
            - cell "3 d ago" [ref=e681]
            - cell "1 in flight" [ref=e682]
            - cell [ref=e685]:
              - button "Unregister" [ref=e686] [cursor=pointer]
          - row [ref=e687]:
            - cell "Visual Demo 1796476659471 C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e688]:
              - strong [ref=e689]: Visual Demo 1796476659471
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-QOJT8t" [ref=e690]
              - textbox "Dev command for Visual Demo 1796476659471" [ref=e692]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e693]
            - cell "0 runs" [ref=e694]
            - cell "3 d ago" [ref=e695]
            - cell "1 in flight" [ref=e696]
            - cell [ref=e699]:
              - button "Unregister" [ref=e700] [cursor=pointer]
          - row [ref=e701]:
            - cell "Visual Demo 1796476696752 C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e702]:
              - strong [ref=e703]: Visual Demo 1796476696752
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-tsQAEK" [ref=e704]
              - textbox "Dev command for Visual Demo 1796476696752" [ref=e706]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e707]
            - cell "0 runs" [ref=e708]
            - cell "3 d ago" [ref=e709]
            - cell "1 in flight" [ref=e710]
            - cell [ref=e713]:
              - button "Unregister" [ref=e714] [cursor=pointer]
          - row [ref=e715]:
            - cell "Visual Demo 1796476717684 C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e716]:
              - strong [ref=e717]: Visual Demo 1796476717684
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-PGh1WQ" [ref=e718]
              - textbox "Dev command for Visual Demo 1796476717684" [ref=e720]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e721]
            - cell "0 runs" [ref=e722]
            - cell "3 d ago" [ref=e723]
            - cell "1 in flight" [ref=e724]
            - cell [ref=e727]:
              - button "Unregister" [ref=e728] [cursor=pointer]
          - row [ref=e729]:
            - cell "Visual Demo 1796476762208 C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e730]:
              - strong [ref=e731]: Visual Demo 1796476762208
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-Gsu8kX" [ref=e732]
              - textbox "Dev command for Visual Demo 1796476762208" [ref=e734]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e735]
            - cell "0 runs" [ref=e736]
            - cell "3 d ago" [ref=e737]
            - cell "1 in flight" [ref=e738]
            - cell [ref=e741]:
              - button "Unregister" [ref=e742] [cursor=pointer]
          - row [ref=e743]:
            - cell "Visual Demo 1796478430655 C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e744]:
              - strong [ref=e745]: Visual Demo 1796478430655
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-E9bLgh" [ref=e746]
              - textbox "Dev command for Visual Demo 1796478430655" [ref=e748]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e749]
            - cell "0 runs" [ref=e750]
            - cell "3 d ago" [ref=e751]
            - cell "1 in flight" [ref=e752]
            - cell [ref=e755]:
              - button "Unregister" [ref=e756] [cursor=pointer]
          - row [ref=e757]:
            - cell "Visual Demo 1796755150633 C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e758]:
              - strong [ref=e759]: Visual Demo 1796755150633
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-TI2ie2" [ref=e760]
              - textbox "Dev command for Visual Demo 1796755150633" [ref=e762]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e763]
            - cell "0 runs" [ref=e764]
            - cell "43 min ago" [ref=e765]
            - cell "1 in flight" [ref=e766]
            - cell [ref=e769]:
              - button "Unregister" [ref=e770] [cursor=pointer]
          - row [ref=e771]:
            - cell "Visual Demo 1796756004167 C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e772]:
              - strong [ref=e773]: Visual Demo 1796756004167
              - generic "C:/Users/PTW/AppData/Local/Temp/mw-visual-A7r6qB" [ref=e774]
              - textbox "Dev command for Visual Demo 1796756004167" [ref=e776]:
                - /placeholder: "npm run dev -- --port {{port}}"
            - cell "1 active · 1 total" [ref=e777]
            - cell "0 runs" [ref=e778]
            - cell "29 min ago" [ref=e779]
            - cell "1 in flight" [ref=e780]
            - cell [ref=e783]:
              - button "Unregister" [ref=e784] [cursor=pointer]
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