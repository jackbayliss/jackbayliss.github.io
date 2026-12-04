# {{ .Title }}

> {{ .Description }}

Mostly Laravel. Usually something I've PR'd, or a conference I've been to. Every post below links to its Markdown copy.
{{ range .RegularPages.GroupByDate "2006" }}
## {{ .Key }}
{{ partial "llms/post-list.md" .Pages }}
{{ end -}}
