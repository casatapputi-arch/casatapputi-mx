// El script se carga con defer. Un único evento click cubre ratón, tacto y teclado.
(() => {
  const link = document.querySelector('a.casa-whatsapp-global');
  if (!link || link.dataset.waTracked) return;

  link.dataset.waTracked = '1';
  link.addEventListener('click', (event) => {
    if (event.defaultPrevented || typeof window.plausible !== 'function') return;
    // No incluir el teléfono ni el texto precargado del enlace en las propiedades.
    window.plausible('WhatsApp', { props: { action: 'click_flotante' } });
  }, { passive: true });
})();
