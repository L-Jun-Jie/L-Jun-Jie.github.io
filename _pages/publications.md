---
layout: page
permalink: /publications/
title: Publications
nav: true
nav_order: 2
images:
  photoswipe: true
---

<!-- _pages/publications.md -->

{% include bib_search.liquid %}

<div class="publications" data-no-person-links>

{% bibliography --group_by none --query @*[keywords!~preprint] %}

</div>

<h2 class="publications-section-heading">Preprints</h2>

<div class="publications" data-no-person-links>

{% bibliography --group_by none --query @*[keywords~=preprint] %}

</div>
