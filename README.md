# GATEArena

[Public hosting guide](PUBLIC.md) · [Local setup](FULLSTACK.md) · [Scoring audit](AUDIT.md)

## Full-stack version

See [FastAPI and React setup](FULLSTACK.md) for accounts, PostgreSQL, local launch and importing results. The instructions below cover the original offline version.

# GATE CSE practice simulator

Open index.html directly in Chrome or Edge. Keep app.js, keys.js and the questions folder beside it. No server, login or internet connection is required for tests. The answer key source links open online.

Use the same browser profile and file path to retain your attempts. Use Results → Export results to back up completed tests and Restore to merge them into another profile. In-progress timers continue in real time. An expired test is recorded on return if the tab was closed.

Save & Next and Mark for Review & Next commit responses. The score is a practice raw mark out of 100. The simulator uses exact thirds for MCQ penalties, exact sets for MSQ and inclusive numerical ranges for NAT. It does not estimate a normalized GATE score or rank.

The question images come from the supplied PDFs. Printed numbers can differ from the section palette. The 2015 key mappings are stored in keys.js. The 2017 paper has its GA block moved to the front. The 2026 scans omit worked solutions. Some older keys are hosted by third parties. For a disputed result, compare the paper with the linked source in the attempt report.

Developer checks run with node test.cjs on this PC using Chrome and the bundled Playwright package in a temporary profile. To regenerate question images with the original downloads in place, run scan.py then build.py from the tools directory using Python with pypdfium2, Pillow and NumPy.
