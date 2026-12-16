# Shot plan

## Get the scene right, then break it into shots

The script answers what happens. The Shot Plan answers where the viewer watches from, what they see first
and what they see next. Shot design cannot rescue a scene that does not yet work on the page.

## What each shot states

- **Purpose.** What the viewer newly understands or feels in this shot. A shot with no purpose you can name
  comes out.
- **Start, action, end.** The picture as the shot begins, what happens in it, and where it comes to rest.
- **Size and angle, and one motivated camera move.** A move reveals, follows, closes in on or pulls away
  from something. The camera may hold still while a person, an object or the light moves.
- **Light and colour,** where they change or carry meaning.
- **Sound.** The exact spoken words in this shot, the sound of the place, and what the music is doing.
- **On-screen text,** in its exact wording, with roughly when it appears.

## Fit the action to the seconds

Four to five seconds holds one or two connected actions. Write actions a video model renders often and can
finish in the time. A shot packed with events loses some of them.

## Give the heaviest line to the listener

A line lands on the face of the person hearing it. At the moment it falls, show the reaction.

## Every cut brings something new

After a cut, at least one of these has changed: shot size, viewpoint, action, rhythm, or the feeling between
the people. A cut can be carried across by a shape, a movement, a look, the light or a sound, or made on a
deliberate contrast.

## One generation, many shots

Shots and generation requests are different units. One request can hold the whole film: write its shots in
order inside one prompt, with their times. Read the form of the chosen model for its duration range. A film
that fits within one request is made as one request.

## Order of a prompt

1. Runtime, aspect ratio, and the role of each reference, named by media type and order.
2. The identities that must hold: people, places, objects.
3. The visual world: photography, light, colour, material.
4. The shots in time order, with camera, action, transitions, exact speech, exact on-screen text and sound.
5. Where the music goes, and how picture and sound resolve at the end.
6. Only the exclusions this film needs.

Keep stage directions outside the spoken lines. Put pronunciation notes beside the line they belong to.

## Layout shown to the user

Scale it to the job: a ten-second film needs a few lines.

```markdown
# Title
Form: 30s, 9:16, English, Seedance 2.5 Draft preview
Core: one sentence.
People and voices: who appears, who speaks, and the traits that identify them.
Must appear: names, numbers and wording, exactly as they will be used.
Assumptions: the decisions made for you, in one line.

| Shot | Time | Picture (start, action, end) | Size and camera | Sound and speech | On-screen text |
| --- | --- | --- | --- | --- | --- |
| 1 | 0-4s | ... | Close-up, slow push in | She: "..." / rain | none |

Generation: 1 request, preview about N credits; the upgrade to 1080p is quoted with the preview.
```

For a story with several scenes, a short scene-by-scene outline can precede the table.
