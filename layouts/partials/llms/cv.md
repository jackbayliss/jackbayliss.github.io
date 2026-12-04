# {{ .Title }}

> {{ .Description }}

{{ partial "llms/inline.html" .Params.intro }}

## Experience
{{ range .Params.experience }}
### {{ .role }}, {{ .company }} ({{ .dates }})
{{ range .points }}
- {{ partial "llms/inline.html" . }}
{{- end }}
{{ end }}
{{- with .Params.opensource }}
## Open source

{{ partial "llms/inline.html" . }}
{{ end }}
{{- with .Params.skills }}
## Skills

{{ partial "llms/inline.html" . }}
{{ end }}
## Education
{{ range .Params.education }}
- {{ .name }}{{ with .year }} ({{ . }}){{ end }}
{{- end }}
{{ with .Params.contact }}
## Say hello

{{ partial "llms/inline.html" . }}
{{- end }}
