# Presenter references: recordings, photos and character sheets

How closely the result looks and moves like the real person depends mostly on what the model is given. A
recording of the person speaking carries their face from changing angles, their expressions and the way they
talk; a photo carries one moment. Choose the strongest reference available, and ask for a better one when
the user may have it.

## The user supplies a recording of the person

A video the user recorded of themselves, or of the presenter, speaking is the best reference and takes
priority over photos. Use it even when it is a casual selfie in poor light or a plain room: it supplies the
person, and the new setting, light and framing come from the prompt.

- Pass it as a video reference and name it by role and order: "the presenter in Video 1". State what it
  supplies (face, expressions, the way they speak and gesture) and what the prompt replaces (words, setting,
  light, wardrobe when it changes).
- It does not supply the new script. Their own words in it are reused only when the user asks.
- A voice comes from an audio reference, not from the video. When the user also sends a voice recording, or
  the video's sound is clean enough to use, bind it under [OpenArt execution](openart-execution.md).
- Choose a stretch where the face is clearly visible and the person is speaking. When the file is longer or
  larger than the upload accepts, ask for a shorter clip or trim it with a media tool where the agent runs.
- Photos sent alongside can add what the recording lacks, such as the wardrobe or product for this video.

Then plan, write and generate under the rest of this skill as usual.

## The user supplies only photos

Look at each photo before planning and decide whether it is good enough to carry the person.

Use it as it is when the face is sharp, evenly lit, unobstructed and large enough in the frame, at a front
or near-front angle. Several good photos from different angles are better than one.

Rebuild it as a character sheet when the picture would hold the result back: dim, harsh or backlit light, a
blurred or low-resolution face, a strong filter, an extreme angle, sunglasses or a mask, or a small face in
a wide or group shot. Generate the sheet from the photo with the newest GPT Image model OpenArt offers, in
`image2image` and a 16:9 frame, using this prompt:

```text
Create a photorealistic character sheet of the person in Image 1.
Character sheet layout:
LEFT:
One large front-facing close-up portrait, filling the full height of the left section, looking at camera.
CENTER:
Three small head-and-shoulders portraits stacked vertically:
Top: Front-facing view.
Middle: Side-profile view.
Bottom: Back view.
RIGHT:
Three body views side by side:
Left: Front-facing body view, cropped at the base of the neck so the entire head is outside the frame. Show everything from the shoulders to the feet, neutral pose, feet fully visible.
Middle: Three-quarter full-body view, neutral pose, entire head and feet visible.
Right: Full-body back view, facing directly away from camera, entire head and feet visible.
Section widths: approximately 34% left, 16% center, and 50% right. All three body views must use the same body scale, with feet aligned along the same baseline.
All seven views must show exactly the same person, with consistent facial features, hairstyle, body proportions, outfit and accessories wherever visible.
Pure white background. Narrow white spacing between panels. No borders. No text.
```

For an illustrated or animated character, replace "photorealistic" with the character's own style.

The sheet is a generated image the video depends on: list it in the Script Plan and the quote, and generate
it after approval. Compare it with the source photo before using it. It must be recognizably the same
person; a sheet whose face has drifted is regenerated or set aside in favor of the original photo, and the
user is told which was used. In the video prompt, say that the image is a character sheet showing one
person from several views, so the layout is read as reference and not reproduced as a scene.

## Ask for a recording when there is none

When the user gives no reference of the presenter, or only photos, carry on with the task: write the Script
Plan and offer the preview as usual. In the same response, also ask whether they have a video of themselves
or the presenter speaking to camera, and a voice recording if they want their own voice, and say why it helps.
The invitation sits beside the generation choice; it does not replace the plan and does not wait for an answer.

Standard wording, translated naturally into the user's language:

"One thing that would make this noticeably better: if you have a short video of yourself talking to the
camera, even a quick phone selfie, send it over, along with a voice recording if you want your own voice.
Real footage shows the model your actual face, expressions and way of speaking, so the result looks and
moves much more like you. If you don't have one, we can go ahead with the plan as it is."

- Ask once per commission. Do not repeat it after the user declines or does not respond to it.
- When the response must end with the revised-script choice, place the invitation just before that closing.
- When the user wants an invented presenter, keep the invitation to one sentence: a recording applies only
  if they would rather appear themselves.
- When the user then sends a recording, switch to it as the reference, update the references in the plan
  and prompt, and say what changed. A preview already made from photos is not upgraded with the recording;
  a new preview is a new generation within the user's authorization.
