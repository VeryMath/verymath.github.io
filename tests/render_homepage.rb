# frozen_string_literal: true

require "json"
require "liquid"

root = File.expand_path("..", __dir__)
contributors = JSON.parse(File.read(File.join(root, "_data", "contributors.json")))
repositories = JSON.parse(File.read(File.join(root, "_data", "repositories.json")))
skill_sources = JSON.parse(File.read(File.join(root, "_data", "skill_sources.json")))
skill_topics = JSON.parse(File.read(File.join(root, "_data", "skill_topics.json")))
skill_catalogs = skill_sources.fetch("groups").to_h do |source|
  id = source.fetch("id")
  [id, JSON.parse(File.read(File.join(root, "_data", "skill_catalogs", "#{id}.json")))]
end
directory = ARGV.include?("--skills")
index_source = File.read(File.join(root, directory ? "skills/index.html" : "index.md"), encoding: "UTF-8")
front_matter = index_source[/\A---\s*\n(.*?)\n---\s*\n/m, 1]
layout_name = front_matter[/^layout:\s*(\S+)\s*$/, 1]
index_body = index_source.sub(/\A---\s*\n.*?\n---\s*\n/m, "")
layout_source = File.read(File.join(root, "_layouts", "#{layout_name}.html"), encoding: "UTF-8")

site = {
  "title" => "VeryMath",
  "description" => "AI for mathematical research. Reusable, verifiable, and collaborative workflows for open mathematics.",
  "data" => { "contributors" => contributors, "repositories" => repositories,
              "skill_sources" => skill_sources, "skill_topics" => skill_topics,
              "skill_checks" => JSON.parse(File.read(File.join(root, "_data", "skill_checks.json"))),
              "skill_catalogs" => skill_catalogs }
}
page = { "title" => directory ? "Skill Directory" : "VeryMath", "directory" => directory }
assigns = { "site" => site, "page" => page }

content = Liquid::Template.parse(index_body, error_mode: :strict).render!(
  assigns,
  strict_variables: true,
  strict_filters: true
)
html = Liquid::Template.parse(layout_source, error_mode: :strict).render!(
  assigns.merge("content" => content),
  strict_variables: true,
  strict_filters: true
)

$stdout.write(html)
