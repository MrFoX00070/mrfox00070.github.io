document.querySelectorAll('[data-panorama-src]').forEach(function (element) {
  const button = element.querySelector('.panorama-load');
  const src = element.dataset.panoramaSrc;
  button.addEventListener('click', function () {
    if (!window.pannellum) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = element.dataset.panoramaTitle + ' panorama';
      element.replaceChildren(img);
      return;
    }
    button.remove();
    pannellum.viewer(element, {
      type: 'equirectangular',
      panorama: src,
      autoLoad: true,
      showControls: true,
      showFullscreenCtrl: true,
      showZoomCtrl: true,
      compass: false,
      ignoreGPanoXMP: true,
      hfov: 100,
      minHfov: 30,
      maxHfov: 120,
      hotSpots: [],
      title: element.dataset.panoramaTitle,
      author: element.dataset.panoramaSource
    });
  }, { once: true });
});
