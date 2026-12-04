{{- /* The Markdown version of a page: its own partial when its layout has one, otherwise its raw content. */ -}}
{{- $layout := printf "llms/%s.md" .Layout -}}
{{- if templates.Exists (printf "partials/%s" $layout) -}}
{{ partial $layout . }}
{{- else -}}
# {{ .Title }}
{{ with .Description }}
> {{ . }}
{{ end }}
{{- if eq .Section "blog" }}
- Author: {{ site.Params.author }}
- Published: {{ .Date.Format "2006-01-02" }}
{{- if ne (.Lastmod.Format "2006-01-02") (.Date.Format "2006-01-02") }}
- Updated: {{ .Lastmod.Format "2006-01-02" }}
{{- end }}
{{- with .Params.tags }}
- Tags: {{ delimit . ", " }}
{{- end }}
- URL: {{ .Permalink }}
{{ end }}
{{ partial "llms/absolute-urls.html" .RawContent | strings.TrimSpace }}
{{- end -}}
