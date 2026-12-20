# jobbot

Finds software jobs, writes a tailored note with Claude, and applies on Work at a Startup automatically.
Remotive / RemoteOK jobs are auto-applied on the company page with a best-effort form filler. Only confirmed submissions count as `applied`; captchas, logins and odd forms are logged as `manual:*` in `data/state.json` with the letter saved.

## Setup
    cd jobbot && npm install && npx playwright install --with-deps chromium
    cp config.example.json config.json   # edit profile, skills, limits
    export ANTHROPIC_API_KEY=...         # optional; template letter used without it
    npm run login                        # once, on a machine with a screen; copy data/browser to the server
    npm run dry                          # fills forms, sends nothing
    npm run run                          # real applications

## Oracle Cloud (Always Free ARM, Ubuntu)
Install Node 20+, clone, run the setup above, then `crontab -e`:

    0 9 * * * cd /home/ubuntu/weberslink.org/jobbot && /usr/bin/node src/run.js >> data/log.txt 2>&1

Re-run `npm run login` if the log shows SESSION_EXPIRED. The WaaS selectors in `src/waas.js` are untested against the live site; run `npm run dry` first and fix them there if needed.
