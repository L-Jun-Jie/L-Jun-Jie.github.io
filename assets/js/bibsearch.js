import { highlightSearchTerm } from "./highlight-search-term.js";

document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.getElementById("bibsearch");
  if (!searchInput) return;

  const emptyState = document.getElementById("bibsearch-empty");

  const filterItems = (rawTerm) => {
    const searchTerm = (rawTerm || "").trim().toLowerCase();
    document.querySelectorAll(".bibliography, .publications, .publications-section-heading, .unloaded").forEach((element) => {
      if (element !== emptyState) element.classList.remove("unloaded");
    });

    if (searchTerm) {
      if (CSS.highlights) {
        const nonMatchingElements = highlightSearchTerm({ search: searchTerm, selector: ".bibliography > li" });
        if (nonMatchingElements != null) {
          nonMatchingElements.forEach((element) => {
            element.classList.add("unloaded");
          });
        }
      } else {
        document.querySelectorAll(".bibliography > li").forEach((element) => {
          const text = element.innerText.toLowerCase();
          if (text.indexOf(searchTerm) === -1) {
            element.classList.add("unloaded");
          }
        });
      }
    } else if (CSS.highlights) {
      highlightSearchTerm({ search: "", selector: ".bibliography > li" });
    }

    document.querySelectorAll("h2.bibliography").forEach(function (element) {
      let iterator = element.nextElementSibling;
      let hideFirstGroupingElement = true;
      while (iterator && iterator.tagName !== "H2") {
        if (iterator.tagName === "OL") {
          const ol = iterator;
          const unloadedSiblings = ol.querySelectorAll(":scope > li.unloaded");
          const totalSiblings = ol.querySelectorAll(":scope > li");

          if (unloadedSiblings.length === totalSiblings.length) {
            if (ol.previousElementSibling) ol.previousElementSibling.classList.add("unloaded");
            ol.classList.add("unloaded");
          } else {
            hideFirstGroupingElement = false;
          }
        }
        iterator = iterator.nextElementSibling;
      }
      if (hideFirstGroupingElement) {
        element.classList.add("unloaded");
      }
    });

    let visibleCount = 0;
    document.querySelectorAll(".publications").forEach((section) => {
      const items = section.querySelectorAll(".bibliography > li");
      const hiddenItems = section.querySelectorAll(".bibliography > li.unloaded");
      const sectionVisible = items.length - hiddenItems.length;
      visibleCount += sectionVisible;

      if (items.length > 0 && sectionVisible === 0) {
        section.classList.add("unloaded");
        const prev = section.previousElementSibling;
        if (prev && prev.classList.contains("publications-section-heading")) {
          prev.classList.add("unloaded");
        }
      }
    });

    if (emptyState) {
      emptyState.classList.toggle("unloaded", !searchTerm || visibleCount > 0);
    }
  };

  const updateInputField = () => {
    const hashValue = decodeURIComponent(window.location.hash.substring(1));
    // Preserve direct BibTeX key anchor jumps (e.g., /publications/#lai2026smt).
    if (hashValue && document.getElementById(hashValue)) {
      searchInput.value = "";
      filterItems("");
      return;
    }
    searchInput.value = hashValue;
    filterItems(hashValue);
  };

  let timeoutId;
  searchInput.addEventListener("input", function () {
    clearTimeout(timeoutId);
    const searchTerm = this.value;
    timeoutId = setTimeout(() => filterItems(searchTerm), 180);
  });

  window.addEventListener("hashchange", updateInputField);
  updateInputField();
});
