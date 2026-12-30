---
"robot3": patch
---

Report each state reached through `immediate()` in order. A transition from `one` through `two` to `three` now calls `onChange` for `two` and then `three`, instead of reporting `three` twice.
