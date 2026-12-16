# NaS Institute learning module protocol

Use [Where Your Next Breath Goes](https://nasresearch.bio/learn/respiratory) as the reference for new public NaS Institute modules. Keep the learning sequence, navigation and study controls familiar across subjects. Adapt the number of lessons, examples and media to what the topic requires.

## 1. Plan one learning path

- Start with a title, a short description, an estimated study time and a real-world question or situation that gives the topic a purpose.
- When a topic lends itself to a story, open with a concrete moment that gives the learner a question to answer. Return to that same situation as new concepts explain what the learner observed. In the applied case, ask the learner to use what they learned to interpret the outcome.
- Use a familiar analogy where it helps learners picture a mechanism. Connect each part of the analogy to the real structure or process and explain where the comparison ends. In the albuterol module the drawstring represents airway muscle. Swelling belongs to the lining, and mucus occupies the opening.
- Write one observable objective per lesson. Use verbs such as trace, predict, explain or interpret. Map each activity and quiz question to an objective.
- Move from the essential ideas to an applied case. The respiratory module uses four lessons: Airways, Ventilation, Gas exchange and Applied case. Add or remove lessons based on the objectives.
- Publish one path for learners. Explain prerequisite ideas where they are needed and place useful depth in the lesson or its further reading.

## 2. Use a consistent page structure

| Page | Order |
| --- | --- |
| Module overview | Title and cover → short introduction → Start learning or Continue learning → What you’ll learn → Related modules when available |
| Teaching lesson | Lesson navigation → title and objective → short explanation and observation prompt → teaching activity → on-site knowledge check → related resources and sources → previous/next lesson |
| Applied case | Scenario → questions that combine the earlier objectives → debrief that explains the reasoning → module review |
| Module review | Main takeaway → answers checked and correct on the last check → lesson-by-lesson links → continue practice or start a fresh set |

Keep lesson labels short and use meaningful anchor IDs so learners can link to and resume specific lessons. Use the existing site typography and dark surfaces. Reserve bronze and gold for emphasis, links and active states. Keep the heading and relevant action prominent. The respiratory module’s [journey](../src/app/learn/respiratory/Journey.jsx) and [practice and review](../src/app/learn/respiratory/Practice.jsx) show the intended flow.

### Choose media that serves the objective

- Introduce each film, figure, simulation or model with a prompt that tells learners what to look for or try. Use whichever format teaches the concept well. A clear static figure works when the task is to identify a structure.
- Reuse approved NaS assets. When a lesson and quiz show the same structure, use the same still, crop and visual treatment unless the question calls for a different view. Confirm that markers land on the intended structures.
- Give meaningful images descriptive alt text, provide text equivalents for interactive explanations, and keep transcripts accessible for instructional video. Show the video title, runtime and controls with minimal surrounding copy.
- Put optional film links, Anatomy Studio models, Drug Library profiles and sources below the knowledge check. Include a link only when it extends what the learner just studied.

## 3. Build the practice inside NaS

- Use the site’s existing question patterns. Multiple choice, true/false, short recall, sequencing and labeled images are available. Choose the format that fits the objective.
- Label items **Question 1**, **Question 2** and so on within each lesson. Write original questions grounded in that lesson’s content. Give immediate feedback that explains the reasoning and allow retries.
- Keep the case debrief focused on how the ideas connect. The review should report checked answers and recent performance with direct routes back to each lesson.
- Keep lesson anchors and question IDs stable after publication so bookmarks and saved answers continue to work. If the meaning or scoring of an item changes, use the existing progress compatibility rules or give the revised item a new ID.
- Keep practice on the website. For modules that follow the respiratory model, the review reports practice results without assigning a formal grade or credit.

## 4. Connect discovery and reading tools

- Supply a canonical path, title, short card description, subject, lesson count, update date, square cover, search terms and recommendation tags. Use a broad, reusable subject. For recommendations, assign stable concept tags to ideas the lesson teaches and reuse those tags across genuinely related modules. Keep alternate spellings, brand names and incidental mentions in search terms. For example, respiratory and albuterol share `airway-narrowing`, while a future bronchodilator lesson can share `bronchodilators` and a receptor lesson can share `receptor-signaling`.
- Register finished modules in the [public Learning Library catalog](../src/lib/publicLearningModules.mjs). Use the shared catalog controls and relevance-first search with alphabetical tie-breaking. Related modules should come from the published catalog, ranked by relevant shared tags.
- Provide a bookmark near the module header and a floating bookmark during reading. Reuse the research article scroll reveal for the bookmark and **Ask Nicole**, with both hidden at the top and available when the lesson body comes into view.
- Confirm that a saved module appears in the existing **Bookmarked modules** experience and opens the learner’s last lesson when that state is available. The respiratory reference stores bookmarks and progress on the current browser.

## 5. Check the module before release

- [ ] Each objective maps to the teaching content and practice. Reviewers have checked scientific claims, figures, answer keys and references.
- [ ] On desktop and mobile, a learner can start, navigate, check answers, retry and reach the case and review using the normal module controls. Keyboard focus, text alternatives and transcripts work where applicable.
- [ ] The module appears in the public library and matches the intended search terms. The latest lesson reopens correctly, and a bookmark appears in the saved list and can be removed.
- [ ] The floating bookmark and Ask Nicole reveal and hide at the expected scroll position. Spot-check the live module after publication.
