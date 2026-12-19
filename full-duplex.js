(() => {
  const root = document.getElementById('duplex-shot');
  if (!root) return;
  const zh = document.documentElement.lang.startsWith('zh');
  const t = (cn, en) => zh ? cn : en;
  const byId = name => document.getElementById('ds-' + name);
  const sea = root.querySelector('.sea');
  const slider = byId('x'), play = byId('play'), note = byId('note');
  const modes = [...root.querySelectorAll('[data-mode]')];
  let live = true, seconds = 0, aim = .5, framing = .5, running = false;
  let last = 0, raf, drag = null;
  function draw() {
    const progress = seconds / 10;
    const zoom = 1 + .82 * progress * progress * (3 - 2 * progress);
    byId('world').setAttribute('transform', 'translate(' + framing * 680 + ' 165) scale(' + zoom + ')');
    for (const id of ['far', 'reflection']) {
      byId(id).setAttribute('transform', 'translate(' + (-11 * progress) + ' 0)');
    }
    byId('light').setAttribute('transform', 'translate(' + (220 - 22 * progress) + ' 0)');
    byId('boat').setAttribute('transform', 'translate(0 ' + (52 + Math.sin(seconds * 2.4) * 1.15) + ') rotate(' + (1.15 * Math.sin(seconds * 2)) + ')');
    byId('ripples').setAttribute('transform', 'translate(' + (-55 * progress) + ' 0)');
    const pending = aim !== framing;
    byId('guide').setAttribute('d', pending ? 'M' + aim * 680 + ' 8V298' : '');
    byId('time').textContent = seconds.toFixed(1) + ' / 10 s';
    byId('value').textContent = Math.round(100 * aim) + '%';
    const status = pending ? t('虚线标记新位置，镜头结束后生效', 'Dashed target applies at the end')
      : seconds >= 10 ? t('镜头结束，已应用构图', 'Take complete · framing applied')
      : framing === .5 ? t('帆船居中，自动跟拍', 'Tracking at center') : t('按新构图跟拍', 'Tracking with your framing');
    if (note.textContent !== status) note.textContent = status;
    const label = running ? t('暂停', 'Pause') : seconds >= 10 ? t('重新推镜', 'Replay')
      : seconds > 0 ? t('继续推镜', 'Resume') : t('开始推镜', 'Start shot');
    if (play.textContent !== label) play.textContent = label;
  }
  function tick(now) {
    if (!running) return;
    seconds = Math.min(10, seconds + Math.max(0, now - last) / 1000);
    last = now;
    if (seconds === 10) {
      running = false;
      framing = aim;
    } else raf = requestAnimationFrame(tick);
    draw();
  }
  function adjust() {
    aim = Number(slider.value) / 100;
    if (live || (seconds === 0 && !running) || seconds === 10) framing = aim;
    draw();
  }
  function pause() {
    running = false;
    cancelAnimationFrame(raf);
    draw();
  }
  play.addEventListener('click', () => {
    if (running) return pause();
    if (seconds === 10) {
      seconds = 0;
      aim = framing = .5;
      slider.value = '50';
    }
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(tick);
    draw();
  });
  for (const button of modes) button.addEventListener('click', () => {
    live = button.dataset.mode === 'live';
    modes.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    if (live) framing = aim;
    draw();
  });
  function move(e) {
    if (drag !== e.pointerId) return;
    const bounds = sea.getBoundingClientRect();
    slider.value = String(Math.round((e.clientX - bounds.left) * 100 / bounds.width));
    adjust();
  }
  slider.addEventListener('input', adjust);
  sea.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = e.pointerId;
    sea.setPointerCapture(drag);
    move(e);
  });
  sea.addEventListener('pointermove', move);
  sea.addEventListener('lostpointercapture', () => { drag = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden && running) pause(); });
  slider.value = '50';
  draw();
  root.querySelectorAll('[hidden]').forEach(el => { el.hidden = false; });
})();
