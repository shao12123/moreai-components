(() => {
  const home = document.querySelector('.home');
  const stage = home.querySelector('.home-stage');
  const dock = stage.querySelector('.home-composer-mount');
  const shell = dock.querySelector('.home-composer');

  function position() {
    const {start, heading} = homeLayout(stage.clientWidth, stage.clientHeight, dock.offsetHeight);
    stage.style.setProperty('--progress', 0);
    stage.style.setProperty('--heading-y', heading + 'px');
    stage.style.setProperty('--dock-y', start + 'px');
    stage.style.setProperty('--shell-height', shell.offsetHeight + 'px');
    stage.style.setProperty('--suggest-opacity', 1);
    home.dispatchEvent(new CustomEvent('composer-motion', {
      detail: {offsetY: 0, visibility: 1}
    }));
  }

  const observer = new ResizeObserver(position);
  observer.observe(stage);
  observer.observe(dock);
  position();
})();
