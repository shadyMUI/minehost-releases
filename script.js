// Picks a splash text like the Minecraft title screen.
const SPLASHES = ['Niente code!', 'Java incluso!', 'Anche con CGNAT!', 'Backup automatici!', 'Pronto in pochi minuti!', 'Il mondo resta tuo!']
const splash = document.querySelector('[data-splash]')
if (splash) splash.textContent = SPLASHES[Math.floor(Math.random() * SPLASHES.length)]

// Points every download button at the installer of the latest GitHub release.
// Without JavaScript, or if the GitHub API is unreachable, the buttons keep
// linking to the release page, where the installer is listed as well.
;(async () => {
  const labels = [...document.querySelectorAll('[data-version-info]')]
  try {
    const res = await fetch('https://api.github.com/repos/shadyMUI/minehost-releases/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' }
    })
    if (!res.ok) throw new Error(String(res.status))
    const release = await res.json()
    const exe = (release.assets ?? []).find((asset) => asset.name.toLowerCase().endsWith('.exe'))
    if (!exe) throw new Error('installer non trovato')
    for (const link of document.querySelectorAll('[data-download]')) link.href = exe.browser_download_url
    const mb = (exe.size / 1024 / 1024).toFixed(0)
    const date = new Date(release.published_at).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })
    const text = `Versione ${release.tag_name.replace(/^v/, '')} · ${mb} MB · ${date}`
    for (const label of labels) label.textContent = text
  } catch {
    for (const label of labels) label.textContent = 'Ultima versione su GitHub'
  }
})()
