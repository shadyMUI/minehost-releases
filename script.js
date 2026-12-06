// Points every download button at the installer of the latest GitHub release.
// Without JavaScript (or if the API is unreachable) the buttons keep linking to the
// release page, where the installer is listed as well.
;(async () => {
  const info = document.getElementById('version-info')
  try {
    const res = await fetch('https://api.github.com/repos/shadyMUI/minehost-releases/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' }
    })
    if (!res.ok) throw new Error(String(res.status))
    const release = await res.json()
    const exe = release.assets.find((a) => a.name.endsWith('.exe'))
    if (!exe) throw new Error('no installer')
    for (const a of document.querySelectorAll('[data-download]')) a.href = exe.browser_download_url
    const mb = (exe.size / 1024 / 1024).toFixed(0)
    const date = new Date(release.published_at).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })
    info.textContent = `Versione ${release.tag_name.replace(/^v/, '')} · ${mb} MB · ${date}`
  } catch {
    info.textContent = 'Ultima versione su GitHub'
  }
})()
