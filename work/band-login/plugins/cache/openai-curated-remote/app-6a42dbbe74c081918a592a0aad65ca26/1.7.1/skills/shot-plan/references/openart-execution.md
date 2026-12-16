# Execute through OpenArt MCP

Read this while planning, before fixing references, duration, ratio or request counts: the live form decides
what the plan can promise. Use the tools the OpenArt connection lists; the host may show them under a
connector prefix. Their descriptions and the server instructions own host mechanics such as importing
attachments, result cards, waiting and submitting an offered upgrade.

| For | Use |
| --- | --- |
| Model and mode | `openart_model_list`. Draft or full quality selects the model: Seedance 2.5 Draft or Seedance 2.5. A subject in a new scene uses `element2video`; `image2video` animates a literal first frame (`startFrame`, optional `endFrame`) |
| Duration, ratio, count and audio | `openart_model_form_get` for that model and mode: `duration`, `aspectRatio` (absent on `image2video`, which keeps the frame's ratio), `videoCount` (outputs within one request) and `generateAudio` (one switch for speech, music and ambience, so separate them in the prompt) |
| Credits | `openart_model_cost` with the model, mode and params of each planned request; state the request count and total |
| Media attached to the chat | `openart_upload_import`; pass each accepted `visualReference` unchanged in the form's reference field |
| Media already saved in OpenArt | `openart_upload_list` |
| A missing product, person or scene still | `openart_generate_image`; after inspection, pass the result as a reference with its resource `id` and `url`, a `type` and a `label`, without uploading it again |
| Naming a reference in the prompt | Media type and order within `visualReferences`: the first image is Image 1, the first audio is Audio 1. Pair it with the role ("the creator in Image 1"). The returned `label` is a filename; it does not bind |
| The video | `openart_generate_video` |
| A different language, background, light or aspect ratio for an existing video | `openart_tool_form_get` for `dub-video`, `replace-background`, `relight-video` or `resize-video`, checked and quoted with `params`, then `openart_run_video_tool` |
| Earlier results | `openart_creation_get`, `openart_creation_list` and `openart_creation_show`, keyed by `historyId` and `projectId` |
| A project for the commission | `openart_project_list`, `openart_project_create`; pass its `projectId` on every request |
| Technical check of a result | The completed resource's `metadata`: `duration`, `width`, `height`, `hasAudio`. It is not a playback review |

A Draft result offers its upgrade as a `suggestedActions` entry of kind `draft_upgrade` with `credits` and,
when present, `expiresAt`. Quote those figures under [generation approval](generation-approval.md).
On failure, keep the `historyId` and the actual error, correct a cause before retrying, and stay within the
authorized retry scope. Do not silently switch model, drop planned speech or music, or substitute a silent video.

## Aspect ratio versions

`resize-video` gives a finished video another aspect ratio. It keeps the whole original picture and fills the
added area with generated picture, so nothing is cropped or letterboxed. Each target ratio is one more video
of the same length and one more charge.

- When the user wants the ad in more than one ratio, generate it once, in the ratio of the placement that
  matters most to them, and plan the other ratios as resized versions of the accepted result. Ask which
  placement leads when the brief does not say. Mark every version as generated or resized in the plan, the
  quote and the delivery.
- Before quoting, say what a resized version is and let the user choose, for each extra ratio, between a
  resize and a new generation in that ratio. Ask in the same plan review. A resize keeps the same take, and
  everything it adds is invented: about a quarter of the frame between 16:9 and 4:3, a little under half from
  16:9 or 9:16 to 1:1, and about two thirds between 16:9 and 9:16. The larger that share, the smaller the
  subject sits in the frame and the more the added surroundings can drift from the real scene; captions and
  on-screen text keep their original size and position. A new generation is composed for the ratio, costs a
  full generation and is a different take.
- Resize a result the user has accepted at its final quality. Upgrade a Draft preview first.
- Read `openart_tool_form_get` for `resize-video`: the ratios it offers, the limits on the source, and
  `resolution`, which stays at the form's default unless the user asks; say so when that is lower than the
  source. When a wanted ratio such as 4:5 is not offered, name the nearest one and ask. Leave `prompt` empty
  unless the user describes what should fill the new area. Check the call with `params`, state the price per
  ratio and the total, and run `openart_run_video_tool` after approval under
  [generation approval](generation-approval.md).
- Review every resized video in playback: the join between original and added picture, anything that moves
  across it, text and logos near the old edges, and that speech and sound are intact.

## Film bindings

- Pass people, places and objects as `element2video` references and name each by role and order. When a
  recurring person or place has no image, make one with `openart_generate_image`, inspect it, reuse it in
  every request that includes them, and count it in the plan and the quote.
- A film within the form's `duration` range is one request with its shots written into that prompt; Seedance
  2.5 currently allows 4 to 30 seconds per request.
- When the film must open on an exact picture, use `image2video` with it as `startFrame`; add `endFrame`
  to land on an exact picture. `image2video` keeps the frame's ratio.
- A longer film is several requests. A frame taken from an earlier segment is an image reference like any
  other: bring it in through the route this host provides for media, then pass it in `visualReferences`
  beside the base references. To continue one unbroken action, use `image2video` with the earlier segment's
  final frame as `startFrame`. No tool extends an existing video.
- OpenArt has no tool that trims, joins, adds titles or subtitles, mixes sound or lays music under a film.
  Joining segments uses this environment's editing tools; without them the delivery is the segments in
  order. Say which before quoting.
- For an accepted shot of up to 8 seconds (240 frames), `relight-video` changes its light or mood and
  `replace-background` its scene, keeping the motion. A different action or a longer shot is a new generation.
- A video the user already has can be given another ratio without a script or a Shot Plan: bring it in
  through the route this host provides for media and follow `Aspect ratio versions` above. Their own file
  counts as the accepted source.
- A language version of an accepted film can use `dub-video`. It translates speech only; subtitles and
  on-screen text stay in the source language. Ask which languages, and quote per language.
