# frozen_string_literal: true

# Run inside the site container: bundle exec ruby test/people_test.rb
require "minitest/autorun"
require "jekyll"
require "nokogiri"

plugin = File.expand_path("../_plugins/people.rb", __dir__)
require plugin if File.exist?(plugin)

class PeopleTest < Minitest::Test
  def setup
    @site = Jekyll::Site.new(Jekyll.configuration("source" => File.expand_path("..", __dir__), "baseurl" => "/lab"))
    @site.data["people"] = {
      "junjie_li" => { "name" => "Junjie Li", "url" => "/", "aliases" => ["Li, Junjie"] },
      "yong_lai" => { "name" => "Yong Lai", "url" => "https://example.org/lai?lang=en&view=profile", "aliases" => ["Lai", "赖勇"] },
      "chuan_luo" => { "name" => "Chuan Luo", "url" => "https://example.org/luo", "aliases" => [] }
    }
  end

  def render(template, variables = {})
    Liquid::Template.parse(template).render!(variables, registers: { site: @site })
  end

  def link(html)
    render("{{ html | link_people }}", "html" => html)
  end

  def fragment(html)
    Nokogiri::HTML5.fragment(html)
  end

  def test_component_uses_registry_and_baseurl
    include_path = File.expand_path("../_includes/person.liquid", __dir__)
    assert File.exist?(include_path), "The person include must exist"
    html = render(File.read(include_path), "include" => { "id" => "junjie_li" })
    anchor = fragment(html).at_css("a.person-link")
    refute_nil anchor
    assert_equal "/lab/", anchor["href"]
    assert_equal "junjie_li", anchor["data-person"]
    assert_equal "Junjie Li", anchor.text
    assert_nil anchor["target"]
  end

  def test_custom_label_is_escaped_and_external_url_is_safe
    html = render("{{ id | person_link: label }}", "id" => "yong_lai", "label" => '<Yong & "Lai">')
    document = fragment(html)
    anchor = document.at_css("a.person-link")
    refute_nil anchor
    assert_equal '<Yong & "Lai">', anchor.text
    assert_empty anchor.element_children
    assert_equal "https://example.org/lai?lang=en&view=profile", anchor["href"]
    assert_equal "_blank", anchor["target"]
    assert_equal %w[noopener noreferrer], anchor["rel"].split
    assert_includes html, "&amp;view=profile"
  end

  def test_unknown_person_fails_with_registry_location
    error = assert_raises(Jekyll::Errors::FatalException) { render('{{ "missing" | person_link }}') }
    assert_includes error.message, "missing"
    assert_includes error.message, "_data/people.yml"
  end

  def test_registry_rejects_unsafe_urls
    ["javascript:alert(1)", "//untrusted.example/name", "data:text/html,test", "/\\untrusted.example"].each do |url|
      @site.data["people"]["yong_lai"]["url"] = url
      assert_raises(Jekyll::Errors::FatalException, url) { render('{{ "yong_lai" | person_link }}') }
    end
  end

  def test_links_multiple_names_and_aliases_with_original_whitespace
    html = "<p>Junjie\n  Li, <strong>Yong Lai</strong>, Lai, 赖勇, and Chuan Luo.</p>"
    document = fragment(link(html))
    assert_equal ["junjie_li", "yong_lai", "yong_lai", "yong_lai", "chuan_luo"], document.css("a").map { |a| a["data-person"] }
    assert_equal "Junjie\n  Li", document.at_css("a").text
    assert_equal "Yong Lai", document.at_css("strong > a").text
    assert_equal fragment(html).text, document.text
  end

  def test_unicode_boundaries_do_not_link_parts_of_other_names
    html = "<p>Junjie Liu; xJunjie Li; Junjie Lié; éJunjie Li; Junjie Li2; Junjie Li_foo; 赖勇者; (Junjie Li); Junjie Li’s; Li, Junjie</p>"
    document = fragment(link(html))
    assert_equal ["Junjie Li", "Junjie Li", "Li, Junjie"], document.css("a").map(&:text)
    assert_equal fragment(html).text, document.text
  end

  def test_html_entities_and_nonbreaking_spaces_preserve_visible_text
    html = '<p data-note="Junjie Li &amp; colleagues">Junjie&nbsp;Li &amp; Yong Lai&#39;s work.</p><!-- Chuan Luo -->'
    document = fragment(link(html))
    assert_equal ["Junjie\u00a0Li", "Yong Lai"], document.css("a").map(&:text)
    assert_equal fragment(html).text, document.text
    assert_equal "Junjie Li & colleagues", document.at_css("p")["data-note"]
    assert_equal " Chuan Luo ", document.xpath(".//comment()").first.content
  end

  def test_does_not_modify_existing_links_attributes_or_excluded_elements
    skipped = %w[a pre code script style textarea title button svg math template]
    skipped.each do |tag|
      document = fragment(link("<#{tag} data-label=\"Junjie Li\">Junjie Li</#{tag}><p>Junjie Li</p>"))
      assert_equal 1, document.css("a.person-link").size, tag
      assert_equal "Junjie Li", document.at_css(tag)["data-label"], tag
      assert_equal "Junjie Li", document.at_css(tag).text, tag
    end
    document = fragment(link('<div data-no-person-links><span>Junjie Li</span></div><p title="Junjie Li">Junjie Li</p>'))
    assert_empty document.css("[data-no-person-links] a")
    assert_equal "Junjie Li", document.at_css("p")["title"]
    assert_equal 1, document.css("a.person-link").size
  end

  def test_linking_twice_is_idempotent
    once = link('<p>Junjie Li and <a href="/existing/">Yong Lai</a></p>')
    assert_equal once, link(once)
    assert_equal 2, fragment(once).css("a").size
    assert_empty fragment(once).css("a a")
  end

  def test_registry_change_updates_automatic_and_explicit_links
    assert_equal "https://example.org/luo", fragment(link("Chuan Luo")).at_css("a")&.[]("href")
    @site.data["people"]["chuan_luo"]["url"] = "https://new.example.org/profile"
    automatic = fragment(link("Chuan Luo")).at_css("a")
    explicit = fragment(render('{{ "chuan_luo" | person_link }}')).at_css("a")
    assert_equal "https://new.example.org/profile", automatic["href"]
    assert_equal "https://new.example.org/profile", explicit["href"]
  end

  def test_empty_registry_leaves_html_untouched
    @site.data["people"] = {}
    html = '<p class="unchanged">An unknown person &amp; colleague.</p>'
    assert_equal html, link(html)
  end
end
