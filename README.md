# Trail Sign Arrow Index

Compare a trail intersection adjacency list with a proposed sign inventory and identify missing or conflicting directions.

![Sample run from Trail Sign Arrow Index](docs/demo.webp)

## Run

Install Node.js 22 or newer. Run these commands from the repository root.

```sh
node app.mjs sample.json
```

Replace `sample.json` with a JSON file following the same structure. The app prints a JSON report to standard output.

Supply the approved outgoing routes for each junction and one inventory entry per arrow. Use compass directions N, NE, E, SE, S, SW, W, or NW. Matching trims text and normalizes direction case. Destination names can be endpoints outside the junction list. The report distinguishes an unmarked route, an incorrect arrow, an unplanned destination, an unknown junction, and repeated inventory rows. Row numbers start at 1.

## Verify

Run `python check.py` with Python 3.11 or newer after the build step when applicable. The check verifies the bundled scenario and confirms that an invalid input returns an error.

## Report field `junctions_to_revisit`

Group missing, incorrect, duplicate and unplanned signs into a sorted list of junctions needing a visit. JSON input supports UTF-8 with or without a byte order mark.
