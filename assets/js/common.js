$(document).ready(function () {
  function syncPublicationButtons($container) {
    $container
      .find("a.abstract")
      .toggleClass("is-active", $container.find(".abstract.hidden").hasClass("open"))
      .attr("aria-expanded", $container.find(".abstract.hidden").hasClass("open"));
    $container
      .find("a.award")
      .toggleClass("is-active", $container.find(".award.hidden").hasClass("open"))
      .attr("aria-expanded", $container.find(".award.hidden").hasClass("open"));
    $container
      .find("a.bibtex")
      .toggleClass("is-active", $container.find(".bibtex.hidden").hasClass("open"))
      .attr("aria-expanded", $container.find(".bibtex.hidden").hasClass("open"));
  }

  // add toggle functionality to abstract, award and bibtex buttons
  $("a.abstract").click(function () {
    const $container = $(this).parent().parent();
    $container.find(".abstract.hidden").toggleClass("open");
    $container.find(".award.hidden.open").toggleClass("open");
    $container.find(".bibtex.hidden.open").toggleClass("open");
    syncPublicationButtons($container);
  });
  $("a.award").click(function () {
    const $container = $(this).parent().parent();
    $container.find(".abstract.hidden.open").toggleClass("open");
    $container.find(".award.hidden").toggleClass("open");
    $container.find(".bibtex.hidden.open").toggleClass("open");
    syncPublicationButtons($container);
  });
  $("a.bibtex").click(function () {
    const $container = $(this).parent().parent();
    $container.find(".abstract.hidden.open").toggleClass("open");
    $container.find(".award.hidden.open").toggleClass("open");
    $container.find(".bibtex.hidden").toggleClass("open");
    syncPublicationButtons($container);
  });
  $("a").removeClass("waves-effect waves-light");

  // one-click email copy button
  $("[data-copy-email]").on("click", function () {
    const button = this;
    const email = button.getAttribute("data-copy-email");
    if (!email || !navigator.clipboard) return;
    navigator.clipboard.writeText(email).then(function () {
      const icon = button.querySelector("i");
      const label = button.querySelector(".home-contact-copy-label");
      button.classList.add("is-copied");
      if (icon) icon.className = "fa-solid fa-clipboard-check";
      if (label) label.textContent = "Copied!";
      clearTimeout(button._copyTimer);
      button._copyTimer = setTimeout(function () {
        button.classList.remove("is-copied");
        if (icon) icon.className = "fa-solid fa-clipboard";
        if (label) label.textContent = "Copy";
      }, 2000);
    });
  });

  // bootstrap-toc
  if ($("#toc-sidebar").length) {
    // remove related publications years from the TOC
    $(".publications h2").each(function () {
      $(this).attr("data-toc-skip", "");
    });
    var navSelector = "#toc-sidebar";
    var $myNav = $(navSelector);
    Toc.init($myNav);
    $("body").scrollspy({
      target: navSelector,
      offset: 100,
    });
  }

  // add css to jupyter notebooks
  const cssLink = document.createElement("link");
  cssLink.href = "../css/jupyter.css";
  cssLink.rel = "stylesheet";
  cssLink.type = "text/css";

  let jupyterTheme = determineComputedTheme();

  $(".jupyter-notebook-iframe-container iframe").each(function () {
    $(this).contents().find("head").append(cssLink);

    if (jupyterTheme == "dark") {
      $(this).bind("load", function () {
        $(this).contents().find("body").attr({
          "data-jp-theme-light": "false",
          "data-jp-theme-name": "JupyterLab Dark",
        });
      });
    }
  });

  // trigger popovers
  $('[data-toggle="popover"]').popover({
    trigger: "hover",
  });
});
