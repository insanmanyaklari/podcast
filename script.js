// Mobile nav toggle
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Logo marquee — keep one source list in HTML, then build a measured looping
// sequence plus one exact copy. This stays seamless whether there are 7 logos
// or 50 because the animation distance is the real sequence width, not -50%.
const logoTrack = document.querySelector('.logo-track');
if (logoTrack) {
  const originalItems = Array.from(logoTrack.children);
  const pxPerSecond = 70;

  const appendSequence = (hidden = false) => {
    const sequence = [];
    originalItems.forEach((item) => {
      const clone = item.cloneNode(true);
      if (hidden) clone.setAttribute('aria-hidden', 'true');
      logoTrack.appendChild(clone);
      sequence.push(clone);
    });
    return sequence;
  };

  const getGap = () => {
    const styles = window.getComputedStyle(logoTrack);
    return Number.parseFloat(styles.columnGap || styles.gap) || 0;
  };

  const getSequenceWidth = (sequence) => {
    if (!sequence.length) return 0;

    const first = sequence[0];
    const last = sequence[sequence.length - 1];
    return last.offsetLeft + last.offsetWidth - first.offsetLeft + getGap();
  };

  const fillTrack = () => {
    logoTrack.classList.add('is-measuring');
    logoTrack.innerHTML = '';

    const containerWidth = logoTrack.parentElement.clientWidth || window.innerWidth;
    const sequence = [];
    let guard = 0;

    do {
      sequence.push(...appendSequence());
      guard++;
    } while (getSequenceWidth(sequence) < containerWidth && guard < 20);

    if (!sequence.length) return;

    const sequenceWidth = getSequenceWidth(sequence);
    for (let i = 0; i < guard; i++) appendSequence(true);

    logoTrack.style.setProperty('--logo-loop-width', `${sequenceWidth}px`);
    logoTrack.style.animationDuration = `${Math.max(sequenceWidth / pxPerSecond, 8)}s`;

    requestAnimationFrame(() => {
      logoTrack.classList.remove('is-measuring');
    });
  };

  // run once images have loaded so widths are accurate
  const images = logoTrack.querySelectorAll('img');
  let loaded = 0;
  const onImgReady = () => {
    loaded++;
    if (loaded >= images.length) fillTrack();
  };
  images.forEach((img) => {
    if (img.complete) onImgReady();
    else img.addEventListener('load', onImgReady);
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fillTrack, 200);
  });
}
