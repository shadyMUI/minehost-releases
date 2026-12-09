// Picks a splash text like the Minecraft title screen.
const SPLASHES = ['No queues!', 'Java included!', 'Works behind CGNAT!', 'Automatic backups!', 'Ready in minutes!', 'Your world stays yours!']
const splash = document.querySelector('[data-splash]')
if (splash) splash.textContent = SPLASHES[Math.floor(Math.random() * SPLASHES.length)]

// Download buttons: the main button follows the visitor's system, the arrow opens the other
// options. Without JavaScript, or if the GitHub API is unreachable, everything links to the
// release page, where all the files are listed.
const ua = navigator.userAgent
const OS = /Android/i.test(ua)
  ? 'android'
  : /iPhone|iPad/i.test(ua)
    ? 'windows'
    : /Macintosh|Mac OS X/i.test(ua)
      ? 'mac'
      : /Linux|X11/i.test(ua) && !/Windows/i.test(ua)
        ? 'linux'
        : 'windows'

const splits = [...document.querySelectorAll('[data-dl]')]
const closeMenus = () => {
  for (const box of splits) {
    box.querySelector('.dl-menu').hidden = true
    box.querySelector('[data-dl-toggle]').setAttribute('aria-expanded', 'false')
  }
}
for (const box of splits) {
  const toggle = box.querySelector('[data-dl-toggle]')
  const menu = box.querySelector('.dl-menu')
  toggle.addEventListener('click', (e) => {
    e.stopPropagation()
    const open = menu.hidden
    closeMenus()
    menu.hidden = !open
    toggle.setAttribute('aria-expanded', String(open))
  })
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) closeMenus()
  })
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-dl]')) closeMenus()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenus()
})

;(async () => {
  const labels = [...document.querySelectorAll('[data-version-info]')]
  for (const el of document.querySelectorAll('[data-dl-label]')) {
    el.textContent =
      OS === 'linux'
        ? 'Download for Linux'
        : OS === 'android'
          ? 'Download for Android (beta)'
          : OS === 'mac'
            ? 'Download for macOS'
            : 'Download for Windows'
  }
  const current = OS === 'linux' ? 'appimage' : OS === 'android' ? 'android' : OS === 'mac' ? 'mac' : 'windows'
  for (const link of document.querySelectorAll(`[data-os-link="${current}"]`)) link.setAttribute('data-current', '')
  try {
    const res = await fetch('https://api.github.com/repos/shadyMUI/minehost-releases/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' }
    })
    if (!res.ok) throw new Error(String(res.status))
    const release = await res.json()
    const find = (re) => (release.assets ?? []).find((a) => re.test(a.name.toLowerCase()))
    const files = { windows: find(/\.exe$/), appimage: find(/\.appimage$/), deb: find(/\.deb$/), android: find(/\.apk$/), mac: find(/\.dmg$/) }
    if (!files.windows) throw new Error('installer not found')
    for (const [key, file] of Object.entries(files)) {
      if (!file) continue
      for (const link of document.querySelectorAll(`[data-os-link="${key}"]`)) link.href = file.browser_download_url
    }
    // Main button: the file for this system, or the release page if that file is not published yet.
    const mine = files[current]
    if (mine) for (const link of document.querySelectorAll('[data-download-main]')) link.href = mine.browser_download_url
    const date = new Date(release.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    const size = mine
      ? `${(mine.size / 1024 / 1024).toFixed(0)} MB`
      : current === 'android'
        ? 'Android build coming soon'
        : current === 'mac'
          ? 'macOS build coming soon'
          : 'Linux build coming soon'
    const text = `Version ${release.tag_name.replace(/^v/, '')} · ${size} · ${date}`
    for (const label of labels) label.textContent = text
  } catch {
    for (const label of labels) label.textContent = 'Latest version on GitHub'
  }
})()
