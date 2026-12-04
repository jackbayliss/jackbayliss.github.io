# {{ .Title }}

> {{ .Description }}

{{ partial "llms/inline.html" .Params.intro }}
{{ with .Params.currently }}
## Currently

{{ partial "llms/inline.html" . }}
{{ end }}
{{- with .Params.opensource }}
## Open source

{{ partial "llms/inline.html" . }}
{{ end }}
## Live
{{ range where .Params.projects "status" "live" }}
- [{{ .name }}]({{ .url }}): {{ .description }}{{ with .stack }} Built with {{ delimit . ", " }}.{{ end }}
{{- end }}

## Confidential

{{ partial "llms/inline.html" .Params.confidential }}
{{ range where .Params.projects "status" "confidential" }}
- {{ .name }}: {{ .description }}{{ with .stack }} Built with {{ delimit . ", " }}.{{ end }}
{{- end }}

## Archived

{{ partial "llms/inline.html" .Params.archived }}
{{ range where .Params.projects "status" "archived" }}
- [{{ .name }}]({{ .url }}): {{ .description }}
{{- end }}
