/** Listen and Find: the few engine pieces that Papermorph's paper kit (vendor/papermorph, MIT) expects, so it runs without its player. */
const SW = 1600, SH = 900;
const mk = (tag, attrs = {}, parent = null) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (parent) parent.appendChild(e); return e; };
const bookSetting = () => ''; const translate = () => ''; const clockRun = () => {};
