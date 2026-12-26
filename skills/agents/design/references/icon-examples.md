# Icon examples

Worked examples for `references/icons.md`. Every icon is drawn on one 24 × 24 grid with one stroke width, round caps and joins, and `currentColor`, so it follows the text beside it. The `var(--…)` names stand for the project's own colour tokens. Copy the construction, not the object.

Source: own drawings that follow `references/icons.md`.

## 1. Outline, for toolbars, lists and text

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
  <path d="M13.5 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5Z"/>
  <path d="M13.5 3v4a1.5 1.5 0 0 0 1.5 1.5h4"/>
  <path d="M8.5 13h7M8.5 16.5h4.5"/>
</svg>
```

- The shape is the object's own outline with the two details people need to recognise it.
- Use a stroke of 1.5 beside regular text, 1.75 beside medium and 2 beside semibold.

## 2. Filled, for a tab bar or a selection

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
  <path fill-rule="evenodd" d="M7 2.5h5.5V7A2.5 2.5 0 0 0 15 9.5h4.5V19a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 19V5A2.5 2.5 0 0 1 7 2.5ZM8.5 12.25a.75 .75 0 0 0 0 1.5h7a.75 .75 0 0 0 0-1.5ZM8.5 15.75a.75 .75 0 0 0 0 1.5H13a.75 .75 0 0 0 0-1.5Z"/>
  <path d="M14 2.9V7a1 1 0 0 0 1 1h4.1Z"/>
</svg>
```

- The same silhouette as example 1, with the details cut out of one fill, never a second colour.

## 3. A state badge

Example 1 without its second text line, plus these last shapes in the fixed bottom-right slot:

```svg
  <circle cx="18" cy="18" r="6" fill="var(--surface)" stroke="none"/>
  <circle cx="18" cy="18" r="4.5" fill="var(--state-success)" stroke="none"/>
  <path d="M16.1 18.1l1.3 1.3 2.5-2.7" stroke="var(--surface)" stroke-width="1.4"/>
```

- The ring in the surface colour separates the badge from the object at small sizes.
- Every badge uses the same centre, radius and ring. Only its colour and mark change: a check for done, a cross for failed, a plus for new. The mark carries the state without the colour.

## 4. A derived type

A shared document is the base document plus one modifier in the same colour: example 1 without its second text line, plus these last shapes:

```svg
  <path d="M12 23a5.5 5.5 0 0 1 11 0Z" fill="currentColor" stroke="var(--surface)" stroke-width="1.5"/>
  <circle cx="17.5" cy="14.75" r="2.75" fill="currentColor" stroke="var(--surface)" stroke-width="1.5"/>
```

- The base keeps its outline, so the eye still reads "document".

## 5. What not to draw

- An icon with gradients, several tints and folded-paper shading. That belongs to an app icon or an illustration.
- One icon in a circle or square beside others without one.
