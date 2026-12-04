# {{ .Title }}

> {{ .Description }}

Born in 1996, grew up in [Rowley Regis](https://en.wikipedia.org/wiki/Rowley_Regis), better known as the [Black Country](https://en.wikipedia.org/wiki/Black_Country). Because of that, [some people don't understand what I'm saying](https://www.youtube.com/watch?v=wJHa5aN1Uus).

## Code

Programming since 2015, mainly in PHP. I've dabbled with Ionic, React Native, Vue and Python, to name a few.

## Off the clock

Cars, the gym and games.

## Cars I've owned
{{ range $index, $car := .Params.cars }}
{{ add $index 1 }}. {{ $car.name }}{{ with $car.note }} ({{ . }}){{ end }}
{{- end }}

## Swift

This is Swift, my cat. He doesn't care about programming or cars.

## So far
{{ range site.Data.timeline }}
- {{ .year }}: {{ .text }}
{{- end }}
