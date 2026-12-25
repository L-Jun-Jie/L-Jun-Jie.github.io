---
layout: page
title: Experience
permalink: /experience/
nav: true
nav_order: 4
page_class: experience-page
---

<ol class="experience-timeline">
  {% for item in site.data.experience %}
    <li class="experience-item{% if item.current %} is-current{% endif %}">
      <span class="experience-marker" aria-hidden="true"></span>
      <article class="experience-card">
        <div class="experience-card-meta">
          <div class="experience-period-group">
            <span class="experience-period">{{ item.period }}</span>
            {% if item.current %}
              <span class="experience-status">Current</span>
            {% endif %}
          </div>
          {% if item.location %}
            <span class="experience-location">
              <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
              {{ item.location }}
            </span>
          {% endif %}
        </div>

        <header class="experience-card-header">
          <h2 class="experience-institution">
            {% if item.institution_url %}
              <a href="{{ item.institution_url }}" target="_blank" rel="noopener noreferrer">{{ item.institution }}</a>
            {% else %}
              {{ item.institution }}
            {% endif %}
          </h2>
          {% if item.role %}
            <p class="experience-role">
              <i class="fa-solid fa-graduation-cap" aria-hidden="true"></i>
              <span>{{ item.role }}</span>
            </p>
          {% endif %}
        </header>

        {% if item.advisor %}
          <p class="experience-advisor">
            <span class="experience-advisor-label">Advisor:</span>
            {{ item.advisor }}
          </p>
        {% endif %}

        {% if item.topics and item.topics.size > 0 %}
          <ul class="experience-tags" aria-label="Research topics">
            {% for topic in item.topics %}
              <li>{{ topic }}</li>
            {% endfor %}
          </ul>
        {% endif %}
      </article>
    </li>

{% endfor %}

</ol>
