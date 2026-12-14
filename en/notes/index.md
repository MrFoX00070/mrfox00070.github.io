---
layout: default
lang: en
section: notes
title: Security Notes
translation_url: /ja/notes/
permalink: /en/notes/
---
<div class="breadcrumbs"><a href="{{ '/en/' | relative_url }}">Home</a><span>/</span><span>Security Notes</span></div>
<section class="page-hero">
  <div class="eyebrow"><span class="eyebrow-line"></span> CTF WRITE-UPS</div>
  <h1>Security <em>Notes.</em></h1>
  <p class="page-intro">My CTF write-ups and what I learned from each challenge.</p>
</section>
{% assign lang_posts = site.posts | where: 'lang', page.lang | where: 'note_type', 'ctf' %}
{% assign mbsd = site.pages | where: 'lang', page.lang | where: 'layout', 'writeup' | first %}
<div class="note-controls">
  <label class="note-search" aria-label="Search notes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg><input type="search" data-note-search placeholder="Search notes…"></label>
  <span class="note-count"><span data-visible-count>{{ lang_posts.size | plus: 1 }}</span> posts (English)</span>
</div>
<section class="note-list" aria-label="Articles">
  {% for post in lang_posts %}
  <a class="note-item" data-note-type="ctf" href="{{ post.url | relative_url }}">
    <div class="note-item-meta"><span class="chip">CTF</span><time datetime="{{ post.date | date: '%Y-%m-%d' }}">{{ post.date | date: '%Y.%m.%d' }}</time></div>
    <h2>{{ post.title }}</h2><p>{{ post.description | escape }}</p>
  </a>
  {% endfor %}
  <a class="note-item" data-note-type="ctf" href="{{ '/en/experience/mbsdcc-2026/' | relative_url }}">
    <div class="note-item-meta"><span class="chip">WEB SECURITY</span><span>2026</span></div>
    <h2>MBSD Cybersecurity Challenges 2026</h2><p>Web security assessment and technical reporting.</p>
  </a>
  <div class="empty-state" data-filter-empty hidden><h2>No matching articles.</h2></div>
</section>
