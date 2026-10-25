# frozen_string_literal: true

require "nokogiri"
require "uri"

module Jekyll
  module PeopleFilters
    include Jekyll::Filters::URLFilters

    EXCLUDED_ELEMENTS = %w[a pre code script style textarea title button svg math template].freeze

    # Explicit links and automatic links share the same registry and HTML builder.
    def person_link(id, text = nil)
      person = people_registry[id.to_s]
      unless person
        raise Jekyll::Errors::FatalException, "Unknown person '#{id}' in _data/people.yml"
      end

      document = Nokogiri::HTML5.fragment("").document
      person_anchor(document, id.to_s, person, text || person["name"]).to_html
    end

    # Run once on the rendered body so Markdown, news and bibliography text use
    # the same links. Work on text nodes to leave markup and existing links alone.
    def link_people(html)
      html = html.to_s
      names = {}
      people_registry.each do |id, person|
        [person["name"], *person["aliases"]].compact.each do |name|
          normalized = normalize_person_name(name)
          names[normalized] = id.to_s unless normalized.empty?
        end
      end
      return html if names.empty?

      alternatives = names.keys.sort_by { |name| -name.length }.map do |name|
        name.split(" ").map { |part| Regexp.escape(part) }.join("[[:space:]]+")
      end
      pattern = Regexp.new("(?<![\\p{L}\\p{M}\\p{N}_])(?:#{alternatives.join('|')})(?![\\p{L}\\p{M}\\p{N}_])")
      fragment = Nokogiri::HTML5.fragment(html)
      fragment.xpath(".//text()").each do |node|
        next if node.ancestors.any? { |ancestor| EXCLUDED_ELEMENTS.include?(ancestor.name) || ancestor.key?("data-no-person-links") }

        content = node.text
        offset = 0
        content.to_enum(:scan, pattern).each do
          match = Regexp.last_match
          node.add_previous_sibling(Nokogiri::XML::Text.new(content[offset...match.begin(0)], fragment.document))
          id = names.fetch(normalize_person_name(match[0]))
          node.add_previous_sibling(person_anchor(fragment.document, id, people_registry.fetch(id), match[0]))
          offset = match.end(0)
        end
        next if offset.zero?

        node.add_previous_sibling(Nokogiri::XML::Text.new(content[offset..], fragment.document))
        node.remove
      end
      fragment.to_html
    end

    private

    def people_registry
      @context.registers[:site].data["people"] || {}
    end

    def normalize_person_name(name)
      name.to_s.split(/[[:space:]]+/).join(" ")
    end

    def person_anchor(document, id, person, text)
      url = person["url"].to_s
      uri = URI.parse(url)
      internal = url.start_with?("/") && !url.start_with?("//") && !url.include?("\\")
      external = uri.is_a?(URI::HTTP) && !uri.host.to_s.empty?
      unless (internal || external) && !url.match?(/[[:cntrl:]]/)
        raise Jekyll::Errors::FatalException, "Invalid URL for person '#{id}' in _data/people.yml: use a root-relative path or an HTTP(S) URL"
      end

      anchor = Nokogiri::XML::Node.new("a", document)
      anchor["href"] = internal ? relative_url(url) : url
      anchor["class"] = "person-link"
      anchor["data-person"] = id
      if external
        anchor["target"] = "_blank"
        anchor["rel"] = "noopener noreferrer"
      end
      anchor.content = text.to_s
      anchor
    rescue URI::InvalidURIError
      raise Jekyll::Errors::FatalException, "Invalid URL for person '#{id}' in _data/people.yml"
    end
  end
end

Liquid::Template.register_filter(Jekyll::PeopleFilters)
