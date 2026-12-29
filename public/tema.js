// Aplica o tema antes da primeira pintura. Fica em arquivo próprio porque a CSP proíbe script embutido.
(function () {
  var salvo = null
  try { salvo = localStorage.getItem('lore:tema') } catch (e) { /* armazenamento bloqueado */ }
  var escuro = salvo ? salvo === 'escuro' : matchMedia('(prefers-color-scheme: dark)').matches
  document.documentElement.dataset.tema = escuro ? 'escuro' : 'claro'
})()
