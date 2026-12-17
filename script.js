const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');
const menuLines = menuButton.querySelectorAll('span');
const menuLinks = navigation.querySelectorAll('a');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileMenuQuery = window.matchMedia('(max-width: 760px)');
let menuTimeline;

function buildMenuTimeline() {
  if (!window.gsap || prefersReducedMotion || menuTimeline) return menuTimeline;

  menuTimeline = window.gsap.timeline({
    paused: true,
    onReverseComplete: () => {
      navigation.classList.remove('is-open');
      window.gsap.set([navigation, ...menuLinks, ...menuLines], { clearProps: 'opacity,visibility,transform' });
    },
  });

  menuTimeline
    .fromTo(navigation, { autoAlpha: 0, y: -10, scaleY: .94 }, {
      autoAlpha: 1,
      y: 0,
      scaleY: 1,
      transformOrigin: 'top center',
      duration: .38,
      ease: 'power3.out',
      easeReverse: 'power2.out',
      immediateRender: false,
    }, 0)
    .fromTo(menuLinks, { autoAlpha: 0, y: -7 }, {
      autoAlpha: 1,
      y: 0,
      duration: .24,
      stagger: .045,
      ease: 'power2.out',
      easeReverse: 'power2.out',
      immediateRender: false,
    }, .08)
    .to(menuLines[0], {
      y: 3.5,
      rotation: 45,
      duration: .3,
      ease: 'power3.out',
      easeReverse: 'power2.out',
    }, 0)
    .to(menuLines[1], {
      y: -3.5,
      rotation: -45,
      duration: .3,
      ease: 'power3.out',
      easeReverse: 'power2.out',
    }, 0);

  return menuTimeline;
}

function setMenuOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');

  if (!mobileMenuQuery.matches) return;

  if (window.gsap && !prefersReducedMotion) {
    const timeline = buildMenuTimeline();
    if (open) {
      navigation.classList.add('is-open');
      timeline.play();
    } else if (timeline) {
      timeline.reverse();
    } else {
      navigation.classList.remove('is-open');
    }
    return;
  }

  navigation.classList.toggle('is-open', open);
  menuLines[0].style.transform = open ? 'translateY(3.5px) rotate(45deg)' : '';
  menuLines[1].style.transform = open ? 'translateY(-3.5px) rotate(-45deg)' : '';
}

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  setMenuOpen(!isOpen);
});

navigation.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  setMenuOpen(false);
});

mobileMenuQuery.addEventListener('change', (event) => {
  if (event.matches) return;
  navigation.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  menuTimeline?.pause(0);
  if (window.gsap) window.gsap.set([navigation, ...menuLinks, ...menuLines], { clearProps: 'opacity,visibility,transform' });
});

const introPill = document.querySelector('.intro-pill');
const introPillStage = document.querySelector('.intro-pill-stage');
const sparkleLayer = document.querySelector('.intro-pill__effects');
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (canHover && !prefersReducedMotion) {
  const sparkleGlyphs = ['✦', '✧', '·'];

  function addSparkle() {
    if (sparkleLayer.childElementCount >= 4) return;

    const sparkle = document.createElement('span');
    const edge = Math.floor(Math.random() * 4);
    const position = Math.random() * 100;
    const burst = 12 + Math.random() * 18;
    sparkle.className = 'intro-sparkle';
    sparkle.textContent = sparkleGlyphs[Math.floor(Math.random() * sparkleGlyphs.length)];
    sparkle.style.setProperty('--spark-x', edge < 2 ? `${position}%` : (edge === 2 ? '-2%' : '102%'));
    sparkle.style.setProperty('--spark-y', edge >= 2 ? `${position}%` : (edge === 0 ? '-18%' : '118%'));
    sparkle.style.setProperty('--spark-size', `${7 + Math.random() * 7}px`);
    sparkle.style.setProperty('--spark-dx', `${(Math.random() - .5) * burst}px`);
    sparkle.style.setProperty('--spark-dy', `${(Math.random() - .5) * burst - 7}px`);
    sparkle.style.setProperty('--spark-delay', `${Math.random() * .24}s`);
    sparkleLayer.append(sparkle);
    sparkle.addEventListener('animationend', () => sparkle.remove(), { once: true });
  }

  const movePillX = window.gsap?.quickTo(introPill, 'x', {
    duration: .42,
    ease: 'power2.out',
    overwrite: 'auto',
  });
  const movePillY = window.gsap?.quickTo(introPill, 'y', {
    duration: .42,
    ease: 'power2.out',
    overwrite: 'auto',
  });

  if (window.gsap) {
    window.gsap.fromTo(introPill, { rotation: -.45 }, {
      rotation: .45,
      duration: 2.8,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
      overwrite: 'auto',
    });
  }

  introPillStage.addEventListener('pointerenter', () => {
    introPill.classList.add('is-active');
    for (let index = 0; index < 4; index += 1) addSparkle();
  });

  introPillStage.addEventListener('pointermove', (event) => {
    const bounds = introPillStage.getBoundingClientRect();
    const offsetX = (event.clientX - bounds.left - bounds.width / 2) * .16;
    const offsetY = (event.clientY - bounds.top - bounds.height / 2) * .15;
    movePillX?.(offsetX);
    movePillY?.(offsetY);
  });

  introPillStage.addEventListener('pointerleave', () => {
    introPill.classList.remove('is-active');
    if (window.gsap) {
      window.gsap.to(introPill, {
        x: 0,
        y: 0,
        duration: .7,
        ease: 'elastic.out(1, 0.4)',
        overwrite: 'auto',
      });
    }
  });
}

const aboutSection = document.querySelector('.about');
const aboutCard = document.querySelector('.about__card');

if (aboutSection && aboutCard && window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
  window.gsap.registerPlugin(window.ScrollTrigger);

  window.gsap.to(aboutCard, {
    '--about-border-width': '3px',
    '--about-border-alpha': .86,
    '--about-glow': '32px',
    ease: 'none',
    scrollTrigger: {
      trigger: aboutSection,
      start: 'top 78%',
      end: 'center 43%',
      scrub: .7,
    },
  });

  window.gsap.from('.about__copy, .about__note', {
    y: 22,
    autoAlpha: 0,
    duration: .75,
    stagger: .14,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: aboutSection,
      start: 'top 76%',
      toggleActions: 'play none none reverse',
    },
  });
}

const projectsSection = document.querySelector('.projects');
const projectCards = document.querySelectorAll('.project-card');

if (projectsSection && projectCards.length && window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
  window.gsap.from(projectCards, {
    y: 24,
    autoAlpha: 0,
    duration: .6,
    stagger: .08,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: projectsSection,
      start: 'top 78%',
      toggleActions: 'play none none reverse',
    },
  });
}

const skillsSection = document.querySelector('.skills');
const skillRows = document.querySelectorAll('.skill-row');
if (skillsSection && skillRows.length && window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
  window.gsap.from(skillRows, {
    x: 24,
    autoAlpha: 0,
    duration: .55,
    stagger: .1,
    ease: 'power2.out',
    scrollTrigger: { trigger: skillsSection, start: 'top 78%', toggleActions: 'play none none reverse' },
  });
}

const journeySection = document.querySelector('.journey');
const journeySteps = document.querySelectorAll('.journey-step');
if (journeySection && journeySteps.length && window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
  window.gsap.from(journeySteps, {
    x: 20,
    autoAlpha: 0,
    duration: .58,
    stagger: .14,
    ease: 'power2.out',
    scrollTrigger: { trigger: journeySection, start: 'top 78%', toggleActions: 'play none none reverse' },
  });
}

const contactInner = document.querySelector('.contact__inner');
if (contactInner && window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
  window.gsap.from(contactInner, {
    y: 22,
    autoAlpha: 0,
    duration: .7,
    ease: 'power2.out',
    scrollTrigger: { trigger: contactInner, start: 'top 82%', toggleActions: 'play none none reverse' },
  });
}

document.querySelector('#current-year').textContent = String(new Date().getFullYear());
