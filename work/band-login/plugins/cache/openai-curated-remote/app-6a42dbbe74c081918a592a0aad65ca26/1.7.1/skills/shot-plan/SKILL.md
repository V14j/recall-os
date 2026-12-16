---
name: shot-plan
description: Plan and generate non-advertising video through OpenArt MCP when no more specific skill fits - short films, short dramas, animation, comedy sketches, music and mood pieces, explainers, personal and occasion videos. Develops a one-line idea or loose brief into a story and script; improves a detailed script, shot list or AI-written draft and lets the user choose between that version and their original; presents a Shot Plan, generates a preview, then the final video. One generation of up to 30 seconds by default; a longer film only when the user asks for a longer length, made as planned segments. Also handles script-only and plan-only requests. Not for advertising - a request to promote or sell a product, brand, service, app, store or event belongs to the matching ad skill (UGC, professional presenter, talking head, brand commercial, performance ads, product listing video, hook variants, ad variation).
---

# OpenArt Shot Plan

A video is decided in its plan. The model can only render what the plan gives it: a reason to keep watching,
particular people doing particular things, words that sound spoken, and an ending that lands. This skill
turns a request into that plan and then makes the video through OpenArt.

It is the general route for video that is not advertising: short films, short dramas, animation, comedy,
mood pieces, explainers. Talk with the user in their language; write speech and on-screen text in the
language they want for the video. For installation and deliverables, see [README](README.md).

## Is this an ad?

When the purpose of the request is to promote or sell something, it is an ad and belongs to the matching ad
skill. Hand it over. When no ad skill is available here, tell the user that OpenArt's ad skills carry that
work and ask whether they still want it made as a general video; continue only if they say so.

Judge by purpose, not by what appears on screen. A short film in which a character drinks a named soda is
still a short film.

## Read first

- Before interpreting any brief, script or timed draft: [intent and script development](references/intent-and-script-development.md).
- Before authoring: [shared video experience](references/video-experience.md), and OpenArt execution before
  fixing references, duration or request counts.
- Before asking for a generation decision: [generation approval](references/generation-approval.md).
- For the creative work, in order: [creative direction](references/creative-direction.md),
  [script craft](references/script-craft.md), [shot plan](references/shot-plan.md).
- When the user asks for a film longer than one generation: [longer films](references/longer-films.md).
- Before accepting a result: [review and delivery](references/review-and-delivery.md).

The Shot Plan is what the shared workflow calls the Script Plan; its rules for that plan apply here.

## Understand the commission

Settle four things: who will watch; what they should feel, remember or do afterwards; who or what the video
is about; and its form - length, aspect ratio, platform, language and tone. Use everything the user gave you:
reference images, links, earlier turns.

Ask only what would change the whole video, and ask related things together. Decide the rest yourself and
state those assumptions in one line of the plan so the user can correct them.

## Choose the length

Plan for one generation unless the user asks for more. A single generation holds up to the form's maximum
duration, currently 30 seconds on Seedance 2.5, and can contain many shots. Inside one generation the people,
light, voices and performance belong to one take, which separate clips joined afterwards cannot match. A
film that fits in one generation is therefore made as one generation, with its shots written into that one
prompt.

When the user names a runtime longer than one generation, such as two or five minutes, follow
[longer films](references/longer-films.md). When they name no length and the story wants more room, shape it
to fit one generation.

## Write the script, the Shot Plan and the prompts together

These are three views of one version. The script decides what happens and what is said. The Shot Plan decides
how it is shot. The prompts are the complete text given to the model. Finish all three before showing the
user anything, and write the prompts from the request and the script themselves, so that they are the
original authored version and not a later transcription of the plan.

- **A few sentences from the user.** Develop the story and the script yourself. This is where you contribute
  most.
- **A detailed script, shot list or AI-written draft.** Detail shows effort, not quality. Find what it is
  trying to express and write the strongest version of that. Facts, names, numbers, wording the user marked
  as required and anything they locked stay as given; phrasing, beat order and time slices are material to
  work with.
- **Word-for-word execution requested, or a version already approved.** Follow it. One line on your largest
  concern is welcome; the decision is theirs.

## Show the Shot Plan

The user reviews the Shot Plan, in the layout given in [shot plan](references/shot-plan.md). The full prompts
stay available on request. Everything a viewer will see or hear is in the plan: every spoken line, every
on-screen word, the music and the ending. What is absent from the plan stays out of the video.

In the same reply give the generation route and its cost. Start with a Seedance 2.5 Draft preview by default;
when the user asked for a high-quality final, generate it directly at full quality.

## When you changed their draft, let them choose

If your version changes the wording, structure, action, on-screen text or timing the user supplied, end that
reply with one or two sentences on what you kept, what you changed and why, then ask: this version, or their
original exactly as written. Generate after they answer. If they choose the original, write its prompts and
plan faithfully.

A short request with no script of its own has nothing to choose between; review the plan in the normal way.

## Generate, review and deliver

Apply [OpenArt execution](references/openart-execution.md), read while planning. Review the preview in full,
picture and sound, with [review and delivery](references/review-and-delivery.md) before showing it. When the
user is satisfied, upgrade that same preview through the upgrade its result offers. A change to speech,
action or any other creative choice makes a new preview, not an upgrade.

A script-only or plan-only request ends at that deliverable and submits no generation.

## Only a new aspect ratio

A request that only changes the aspect ratio of a video the user already has needs no script and no Shot
Plan. Follow `Aspect ratio versions` in [OpenArt execution](references/openart-execution.md): read the
tool's form, say what a resized version is, quote each ratio and the total, run after approval, and review
every result in playback.
