// One-time: opens a visible browser so you log in to Work at a Startup. Session is saved.
const { open } = require('./waas');
(async () => {
  const ctx = await open(false);
  const page = await ctx.newPage();
  await page.goto('https://www.workatstartup.com/');
  console.log('Log in in the browser window, then close the window.');
  await new Promise((r) => ctx.on('close', r));
})();
