source "https://rubygems.org"

# Build locally with `bundle exec jekyll serve --livereload`.
# GitHub Actions builds with this same Gemfile (see .github/workflows/).
gem "jekyll", "~> 4.4.1"

# Jekyll 4 no longer bundles a server on Ruby 3+.
gem "webrick", "~> 1.9"

# Windows and JRuby do not include zoneinfo files, so bundle the tzinfo-data gem.
platforms :mingw, :x64_mingw, :mswin, :jruby do
  gem "tzinfo", ">= 1", "< 3"
  gem "tzinfo-data"
end

# Performance-booster for watching directories on Windows
gem "wdm", "~> 0.1", :platforms => [:mingw, :x64_mingw, :mswin]
