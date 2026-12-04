{{- $blog := site.GetPage "/blog" -}}
# {{ site.Title }}

> {{ site.Params.description }}

{{ partial "llms/intro.md" . }}
Every page and blog post on this site has a plain Markdown copy: add `index.md` to the end of its URL. Everything at once is in [llms-full.txt]({{ "llms-full.txt" | absURL }}).

## Pages
{{ range (where site.RegularPages "Section" "").ByTitle }}
- [{{ .Title }}]({{ (.OutputFormats.Get "markdown").Permalink }}): {{ .Description }}
{{- end }}

## Blog posts

All posts, newest first. The [blog index]({{ ($blog.OutputFormats.Get "markdown").Permalink }}) has them grouped by year.
{{ partial "llms/post-list.md" $blog.RegularPages.ByDate.Reverse }}

## Elsewhere

- [GitHub](https://github.com/jackbayliss)
- [X / Twitter](https://x.com/jackbayliss1996)
- Email: jack@jackbayliss.com

## Optional

- [Everything in one file]({{ "llms-full.txt" | absURL }}): every page and blog post on the site, in Markdown.
- [RSS feed]({{ "index.xml" | absURL }})
