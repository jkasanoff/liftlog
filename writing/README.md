# Writing side

Everything for the writing side lives in this folder. It keeps its own data and never touches workout data.

**To remove it**
1. Delete the `<script src="writing/places.js...">` and `<script src="writing/writing.js...">` lines near the end of `index.html`.
2. Delete this folder.

The `window.LL` line, the `ll:pill` event and the `#gside` wrapper in `index.html` do nothing without it and can stay.

**Where its data is**
- On each phone: localStorage keys starting with `llw`.
- In Firebase: next to the workout data, under the private sync code. Text is also encrypted with that code.
