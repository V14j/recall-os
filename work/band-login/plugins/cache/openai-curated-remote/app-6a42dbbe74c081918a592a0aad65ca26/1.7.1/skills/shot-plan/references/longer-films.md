# Longer films

Use this when the user asks for a runtime longer than one generation can hold, such as two or five minutes.
Such a film is made as several generations, called segments here, and its quality depends on how well each
segment continues the ones before it.

## Plan the whole film once

Write the complete script first, then divide it into scenes and each scene into one or more segments. A
segment stays within the form's duration range, does one job in the story, and ends on a completed state. A
cut between segments falls between lines of speech and between actions, not inside one.

Give the user the whole plan in one review: the scene outline, the shots of every segment, the number of
segments, and the preview total and full-quality total.

## Build the reference set

A person or place that recurs needs one fixed picture to return to. Use the user's images where they gave
them. Where they did not, generate a character image and a place image, inspect them, and include them in
the plan and the quote. Keep one written description of each person and place and repeat it word for word
in every prompt that includes them.

## Carry each segment into the next with frames

The model remembers nothing between generations. What segment B knows about segment A is what you hand it.
Before writing B, take frames from A, and from any earlier segment B depends on, for two reasons.

**To see what was actually made.** The result may differ from the plan: a jacket came out a different
colour, the door is on the other wall, the lamp was never switched on. Find that before it spreads. Write B
from what the frames show, not from what the plan said.

**To give B something to follow.** A frame carries what a base reference cannot: this room as it was
actually rendered, this person as they looked a moment ago, the state things were left in.

Choose frames for a purpose. Each kind of continuity asks for its own:

- **Identity.** A clear frame of each person's face and build, alongside their base reference.
- **Space.** A wide frame that shows the layout: where the door, window and furniture are, and where each
  person stands in relation to them.
- **Cause and consequence.** Whatever A changed stays changed. If a basket of apples was knocked over in A,
  the basket lies on its side and the apples are on the floor in B, in the same place. Take the frame that
  shows the state A left behind.
- **State of people.** Clothing, hair, anything worn or carried, dirt, wetness, an injury, and how tired or
  shaken or elated they were.
- **Time and light.** Time of day, weather, where the light comes from, its colour and hardness.
- **Position and direction.** Who is on which side of the frame, which way each person faces and looks,
  and which way a movement was travelling.
- **Motion at the join.** When B continues the same action, the last frame of A.
- **The surrounding world.** Background people, signs, vehicles, the dressing of the set.

Use frames and base references together. Base references hold the designed identity of a person or place;
frames hold what has happened since. Decide for each segment what it needs:

| The next segment | Give it |
| --- | --- |
| Continues in the same place and time | Frames from the previous segment for space, state and light, plus the base references of the people |
| Returns to a place seen earlier | A frame from the segment that last showed it, so its current state carries over, plus its base reference |
| Opens somewhere new, or after a jump in time | The base references; a frame of a person only if their state carries across the jump |
| Continues one unbroken action | The final frame of the previous segment as the opening frame, for one or two segments in a row at most |

When a frame and a base reference disagree, the base reference decides who a person is and the frame decides
the state they are in. If an earlier segment drifted far enough that later ones cannot follow it, say so and
propose redoing that segment within the authorized scope.

Check the form for how many references a request accepts and spend them where this segment is most at risk.
Name every reference in the prompt by media type and order, with its role, and state in words the
consequence it carries: "the basket from Image 3 is still on its side by the table leg".

If this environment cannot take frames from a video, say so in the plan. Continuity then rests on the base
references and the written state, and an unbroken handoff between segments is not available.

## Order of work and approval

Segments that depend on an earlier one are generated after it, in story order. Scenes that share nothing
with each other can be generated together.

After the plan is approved, generate the Draft preview of the first scene only. It settles the people, the
look and the sound of the whole film for the least spend. When the user accepts it, generate the previews
of the remaining segments, then review the film in order. Upgrade to full quality after the whole preview
is accepted; an upgrade keeps the same take, so the continuity you built holds. Redoing one segment redoes
only that segment and any segment that continued directly from it.

## Sound

Each segment carries its own speech, the sound of its place and its effects. A longer film is planned
without a music score: music generated inside separate segments stops and restarts at every join, and
OpenArt has no tool that lays one score across the film. Say this in the plan. Keep each voice consistent
by repeating the same description of it, word for word, in every segment where that person speaks.

## Assembly

OpenArt does not join segments. Where this environment has an editing tool, bring the segments to one frame
rate and resolution, join them in order with straight cuts, and check every join. Where it has none, deliver
the segments numbered in order with a cut list. Tell the user which of the two they will receive before
quoting.

## Review the joins

Compare the last frame of each segment with the first frame of the next: identity, layout, the state of
objects, light, and which way people face. Listen across each join for a change in voice or room sound.
Report every join that does not hold.
