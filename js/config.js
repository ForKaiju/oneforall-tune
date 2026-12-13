/* OneForAll Tune — project links. Update these after the repository is created. */
(function () {
  window.OT = window.OT || {};
  const slug = 'ForKaiju/oneforall-tune';
  const branch = 'main';
  window.OT.repo = {
    owner: slug.split('/')[0],
    name: slug.split('/')[1],
    slug,
    branch,
    url: `https://github.com/${slug}`,
    raw: `https://raw.githubusercontent.com/${slug}/${branch}`,
    install: `irm https://raw.githubusercontent.com/${slug}/${branch}/install.ps1 | iex`
  };
})();
