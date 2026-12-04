{{- range . }}
- [{{ .Title }}]({{ (.OutputFormats.Get "markdown").Permalink }}): {{ .Description }} ({{ .Date.Format "2006-01-02" }})
{{- end -}}
