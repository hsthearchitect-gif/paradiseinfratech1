import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

document.addEventListener("DOMContentLoaded", (event) => {
  // 1. Reveal hidden hero root
  const heroRoot = document.querySelector('.hero_root__N0Loz');
  if (heroRoot) {
    heroRoot.style.visibility = 'visible';
    gsap.from(heroRoot, {
      opacity: 0,
      duration: 1.5,
      ease: "power2.out"
    });
  }

  // 2. Exact Mask and Outline Transition
  const heroComposite = document.querySelector('.hero_composite__3blHB');
  const compositeHouse = document.querySelector('.hero_composite__3blHB > .hero_house__aJy7p');
  const heroLogo = document.querySelector('.hero_logo__FxgRj');
  const mainHouse = document.querySelector('.hero_bg__S_r_n > .hero_house__aJy7p');
  const heroContent = document.querySelector('.hero_content__DK_Ny');
  const heroClouds = document.querySelectorAll('.hero_cloud__TvA3o');
  const heroSmoke = document.querySelectorAll('.hero_smoke__8za_R');

  // Parallax elements that just move up/down slightly on scroll
  if (heroClouds.length > 0) {
    heroClouds.forEach((cloud, index) => {
      gsap.to(cloud, {
        y: index % 2 === 0 ? '-10%' : '10%', 
        x: index % 2 === 0 ? '-2%' : '2%',
        ease: "none",
        scrollTrigger: {
          trigger: ".hero_root__N0Loz",
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });
    });
  }

  if (heroSmoke.length > 0) {
    heroSmoke.forEach((smoke) => {
      gsap.to(smoke, {
        y: '-10%', 
        opacity: 0.3,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero_root__N0Loz",
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });
    });
  }

  if (heroComposite && heroLogo && mainHouse && compositeHouse) {
    // Initial States
    gsap.set(heroComposite, { opacity: 0 }); // Masked house hidden
    gsap.set(heroLogo, { opacity: 0, scale: 1 }); // Outline hidden
    gsap.set(mainHouse, { opacity: 1 }); // Main house visible at bottom

    const isDesktop = window.innerWidth >= 768;
    const baseWidth = isDesktop ? 97.7 : 23.5;
    const baseHeight = isDesktop ? 42.3 : 10.2;
    
    const maskProxy = { scale: 1 };
    
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".hero_root__N0Loz",
        start: "top top",
        end: "bottom top", // Use the whole 500vh scroll space
        scrub: true
      }
    });

    // Phase 1: The Lift (0 - 30%)
    if (heroContent) {
      tl.to(heroContent, { y: '-80vh', opacity: 0, ease: "none", duration: 0.3 }, 0);
    }
    // Both houses (masked and unmasked) move up to center
    tl.to([mainHouse, compositeHouse], { y: '-40vh', ease: "power1.inOut", duration: 0.3 }, 0);

    // Phase 2: The Mask Appears (30% - 40%)
    // Fade in the masked version, fade out the unmasked version, fade in outline
    tl.to(heroComposite, { opacity: 1, ease: "none", duration: 0.1 }, 0.3)
      .to(mainHouse, { opacity: 0, ease: "none", duration: 0.1 }, 0.3)
      .to(heroLogo, { opacity: 1, ease: "none", duration: 0.1 }, 0.3);

    // Phase 3: The Zoom (40% - 90%)
    // Scale up the mask and the outline exponentially
    tl.to(maskProxy, {
      scale: 250, // Massive scale to ensure edges are cleared
      ease: "power3.in", // Starts slow, accelerates fast
      duration: 0.5,
      onUpdate: () => {
        const w = baseWidth * maskProxy.scale;
        const h = baseHeight * maskProxy.scale;
        heroComposite.style.webkitMaskSize = `${w}rem ${h}rem`;
        heroComposite.style.maskSize = `${w}rem ${h}rem`;
        heroLogo.style.transform = `scale(${maskProxy.scale})`;
      }
    }, 0.4);

    // Phase 4: The Reveal (80% - 100%)
    // Fade the main house back in so we see the full image without mask clipping edges
    tl.to(mainHouse, { opacity: 1, ease: "none", duration: 0.2 }, 0.8)
      // Fade out the outline as it becomes too large
      .to(heroLogo, { opacity: 0, ease: "none", duration: 0.2 }, 0.8);
  }

  // Handle burger menu
  const burgerBtn = document.querySelector('.burger-btn_btn__IvzqD');
  const burgerMenu = document.querySelector('.burger-menu_wrapper__gKR7D');
  if (burgerBtn && burgerMenu) {
    burgerBtn.addEventListener('click', () => {
      const isExpanded = burgerBtn.getAttribute('aria-expanded') === 'true';
      burgerBtn.setAttribute('aria-expanded', !isExpanded);
      if (!isExpanded) {
        burgerMenu.classList.add('open');
        gsap.to(burgerMenu, { autoAlpha: 1, duration: 0.3 });
      } else {
        burgerMenu.classList.remove('open');
        gsap.to(burgerMenu, { autoAlpha: 0, duration: 0.3 });
      }
    });
  }

  // Intersection observer for reveal elements
  const revealElements = document.querySelectorAll('.assymetric-image-split_small-img__199s0, .assymetric-image-split_image___yxAD, .services_action__21_Mi, .outro_actions__qfUxG');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.visibility = 'visible';
        gsap.fromTo(entry.target, 
          { y: 50, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, ease: "power3.out" }
        );
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealElements.forEach(el => {
    observer.observe(el);
  });
});
