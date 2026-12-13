# Version the saved data from day one

Everything is saved in the browser under one key, as
`{ version: 1, groups: [...] }`. On load, older versions are upgraded one step
at a time (1 to 2, 2 to 3) by small functions; data with a newer version than
the app knows is refused, not guessed at, and never overwritten. A version
cannot be added afterwards to data already saved without one, so it is there
from the first save.

## Considered Options

- No version: the first change to the format would have to guess which shape it
  is reading.
- One key per **Group**: smaller writes, but harder to keep every **Group**
  consistent, and a handful of **Groups** fits easily in one key.
