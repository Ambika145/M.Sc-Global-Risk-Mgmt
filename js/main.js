/**
 * M.Sc. Global Risk Management landing page interactions (shared LP UI shell)
 * Kept minimal to avoid conflicts with NPF registration widgets.
 * Does not bind to form inputs / validation.
 */
(function () {
  'use strict';

  function initFeaturesSlider() {
    var viewport = document.getElementById('featuresSlider');
    var prevBtn = document.querySelector('.features-arrow.prev');
    var nextBtn = document.querySelector('.features-arrow.next');
    if (!viewport || !prevBtn || !nextBtn) return;

    var currentIndex = 0;

    function isMobileFeatures() {
      return window.matchMedia('(max-width: 767px)').matches;
    }

    function getItems() {
      if (isMobileFeatures()) {
        return Array.prototype.slice.call(viewport.querySelectorAll('.feature-card'));
      }
      return Array.prototype.slice.call(viewport.querySelectorAll('.features-slide'));
    }

    function updateArrows() {
      var items = getItems();
      prevBtn.disabled = currentIndex <= 0;
      nextBtn.disabled = currentIndex >= items.length - 1;
    }

    function goToSlide(index) {
      var items = getItems();
      if (!items.length) return;
      currentIndex = Math.max(0, Math.min(index, items.length - 1));
      var target = items[currentIndex];
      if (target) {
        viewport.scrollTo({ left: target.offsetLeft, behavior: 'smooth' });
      }
      updateArrows();
    }

    function syncIndexFromScroll() {
      var items = getItems();
      if (!items.length) return;
      var scrollLeft = viewport.scrollLeft;
      var closestIndex = 0;
      var smallestDiff = Infinity;
      items.forEach(function (item, index) {
        var diff = Math.abs(item.offsetLeft - scrollLeft);
        if (diff < smallestDiff) {
          smallestDiff = diff;
          closestIndex = index;
        }
      });
      currentIndex = closestIndex;
      updateArrows();
    }

    prevBtn.addEventListener('click', function () { goToSlide(currentIndex - 1); });
    nextBtn.addEventListener('click', function () { goToSlide(currentIndex + 1); });
    viewport.addEventListener('scroll', syncIndexFromScroll, { passive: true });
    window.addEventListener('resize', function () {
      currentIndex = 0;
      goToSlide(0);
    });
    goToSlide(0);
  }

  function initFacultySlider() {
    var track = document.getElementById('facultyTrack');
    var prevBtn = document.querySelector('.faculty-arrow.prev');
    var nextBtn = document.querySelector('.faculty-arrow.next');
    if (!track || !prevBtn || !nextBtn) return;

    function getScrollAmount() {
      var member = track.querySelector('.faculty-member');
      if (!member) return 256;
      var styles = window.getComputedStyle(track);
      var gap = parseFloat(styles.columnGap || styles.gap) || 0;
      return member.offsetWidth + gap;
    }

    function updateArrows() {
      var maxScroll = track.scrollWidth - track.clientWidth;
      prevBtn.disabled = track.scrollLeft <= 4;
      nextBtn.disabled = track.scrollLeft >= maxScroll - 4 || maxScroll <= 0;
    }

    function scrollFaculty(direction) {
      var amount = getScrollAmount();
      var nextLeft = Math.round(track.scrollLeft / amount) * amount + direction * amount;
      track.scrollTo({ left: Math.max(0, nextLeft), behavior: 'smooth' });
    }

    prevBtn.addEventListener('click', function () { scrollFaculty(-1); });
    nextBtn.addEventListener('click', function () { scrollFaculty(1); });
    track.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    updateArrows();
  }

  function initSkillsDots() {
    var viewport = document.querySelector('.skills-carousel-viewport');
    var track = document.getElementById('skillsCarouselTrack');
    var dotsContainer = document.getElementById('skillsDots');
    if (!viewport || !track || !dotsContainer) return;

    var slides = Array.prototype.slice.call(track.querySelectorAll('.skills-slide'));
    var dots = dotsContainer.querySelectorAll('.skills-dot');
    var currentIndex = 0;

    function getSlideWidth() {
      return slides[0] ? slides[0].getBoundingClientRect().width : viewport.clientWidth;
    }

    function goToSlide(index) {
      currentIndex = Math.max(0, Math.min(index, slides.length - 1));
      track.style.transform = 'translate3d(-' + (currentIndex * getSlideWidth()) + 'px, 0, 0)';
      Array.prototype.forEach.call(dots, function (dot, i) {
        var active = i === currentIndex;
        dot.classList.toggle('active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    Array.prototype.forEach.call(dots, function (dot) {
      dot.addEventListener('click', function () {
        goToSlide(parseInt(dot.getAttribute('data-index'), 10));
      });
    });

    window.addEventListener('resize', function () { goToSlide(currentIndex); });
    goToSlide(0);
  }

  function initRecognitionDots() {
    var grid = document.getElementById('recognitionGrid');
    var dotsContainer = document.getElementById('recognitionDots');
    if (!grid || !dotsContainer) return;

    var cards = grid.querySelectorAll('.rec-card');
    if (cards.length < 2) return;
    var scrollTimer = null;
    var pageCount = 0;
    var pageWidth = 0;

    function maxScroll() {
      return grid.scrollWidth - grid.clientWidth;
    }

    function currentPage() {
      if (grid.scrollLeft >= maxScroll() - 2) return pageCount - 1;
      return Math.min(Math.round(grid.scrollLeft / pageWidth), pageCount - 1);
    }

    function updateDots(index) {
      Array.prototype.forEach.call(dotsContainer.children, function (dot, i) {
        dot.classList.toggle('active', i === index);
        dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
      });
    }

    function goToPage(index) {
      grid.scrollTo({ left: Math.min(index * pageWidth, maxScroll()), behavior: 'smooth' });
      updateDots(index);
    }

    // Cards per page comes from the CSS card width (5 desktop / 3 tablet / 2 phone)
    function layout() {
      var step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
      if (step <= 0) return;
      var perPage = Math.max(1, Math.round(grid.clientWidth / step));
      var pages = Math.ceil(cards.length / perPage);
      pageWidth = step * perPage;
      if (pages !== pageCount) {
        pageCount = pages;
        dotsContainer.innerHTML = '';
        for (var i = 0; i < pages; i++) addDot(i);
        dotsContainer.hidden = pages < 2;
      }
      updateDots(currentPage());
    }

    function addDot(i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'recognition-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'Go to recognitions page ' + (i + 1));
      dot.addEventListener('click', function () { goToPage(i); });
      dotsContainer.appendChild(dot);
    }

    grid.addEventListener('scroll', function () {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () { updateDots(currentPage()); }, 80);
    }, { passive: true });
    window.addEventListener('resize', layout);
    window.addEventListener('load', layout);
    layout();
  }

  function initTuitionTabs() {
    var panel = document.getElementById('tuitionPanel');
    var panelBg = document.getElementById('tuitionPanelBg');
    var tabButtons = document.querySelectorAll('.tuition-tab');
    var tabPanels = document.querySelectorAll('.tuition-tab-panel');
    if (!tabButtons.length || !tabPanels.length) return;

    function switchTuitionTab(tabName) {
      var isFees = tabName === 'fees';
      if (panel) {
        panel.classList.toggle('tuition-panel--fees', isFees);
        panel.classList.toggle('tuition-panel--eligibility', !isFees);
      }
      if (panelBg) {
        panelBg.src = isFees ? 'images/tuition-fees-bg.png' : 'images/tuition-fees-bg.png';
      }
      Array.prototype.forEach.call(tabButtons, function (button) {
        var active = button.getAttribute('data-tab') === tabName;
        button.classList.toggle('active', active);
        button.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      Array.prototype.forEach.call(tabPanels, function (tabPanel) {
        var active = tabPanel.id === (isFees ? 'tuitionTabFees' : 'tuitionTabEligibility');
        tabPanel.classList.toggle('active', active);
        tabPanel.hidden = !active;
      });
    }

    Array.prototype.forEach.call(tabButtons, function (button) {
      button.addEventListener('click', function () {
        switchTuitionTab(button.getAttribute('data-tab'));
      });
    });
    switchTuitionTab('fees');
  }

  function initHeroApply() {
    var applyBtn = document.getElementById('heroApplyNowBtn');
    var npfTrigger = document.querySelector('.hero-npf-trigger.npfWidget-3ce176d6b60096269be0bf1dbdcfa31e');
    if (!applyBtn) return;
    applyBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (npfTrigger) {
        npfTrigger.click();
        return;
      }
      var fallback = document.querySelector('.npfWidgetButton.npfWidget-3ce176d6b60096269be0bf1dbdcfa31e');
      if (fallback) fallback.click();
    });
  }



  /* --- MSC Global Risk Management LP-specific --- */
  function initMscFaqLegacy() {
    /* BS4 FAQ uses Bootstrap collapse; no-op if .faq-question absent */
    document.querySelectorAll('.faq-question').forEach(function (question) {
      question.addEventListener('click', function () {
        var item = question.parentElement;
        var isActive = item.classList.contains('active');
        document.querySelectorAll('.faq-item').forEach(function (faq) {
          faq.classList.remove('active');
        });
        if (!isActive) item.classList.add('active');
      });
    });
  }

  function initProgrammeTermTabs() {
    document.querySelectorAll('.programme-term-tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var termNum = tab.getAttribute('data-term');
        document.querySelectorAll('.programme-term-tab').forEach(function (t) {
          t.classList.remove('active');
        });
        document.querySelectorAll('.programme-term-content').forEach(function (c) {
          c.classList.remove('active');
        });
        tab.classList.add('active');
        var panel = document.getElementById('programme-term-' + termNum);
        if (panel) panel.classList.add('active');
      });
    });
  }

  /* Arrows and swipe share the same native scroll; cards per view is set in CSS */
  function initMscCarousels() {
    var wrapper = document.querySelector('.standout-cards-wrapper');
    var cards = document.querySelectorAll('.standout-card');
    var prevBtn = document.querySelector('.carousel-prev');
    var nextBtn = document.querySelector('.carousel-next');
    if (!wrapper || cards.length < 2 || !prevBtn || !nextBtn) return;

    function move(direction) {
      var step = cards[1].offsetLeft - cards[0].offsetLeft;
      var index = Math.round(wrapper.scrollLeft / step) + direction;
      wrapper.scrollTo({ left: Math.max(0, index * step), behavior: 'smooth' });
    }

    function updateArrows() {
      prevBtn.disabled = wrapper.scrollLeft <= 4;
      nextBtn.disabled = wrapper.scrollLeft >= wrapper.scrollWidth - wrapper.clientWidth - 4;
    }

    prevBtn.addEventListener('click', function () { move(-1); });
    nextBtn.addEventListener('click', function () { move(1); });
    wrapper.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    updateArrows();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initFeaturesSlider();
    initFacultySlider();
    initSkillsDots();
    initRecognitionDots();
    initTuitionTabs();
    initHeroApply();
    initMscFaqLegacy();
    initProgrammeTermTabs();
    initMscCarousels();
  });
})();
