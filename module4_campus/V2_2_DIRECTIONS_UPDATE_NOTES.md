# V2.2 – Google Maps Directions Update

## What changed

1. Facility result cards now open Google Maps directly instead of asking the chatbot to generate another message.
2. Google Maps directions include the facility name, recorded location/room context, UTAR campus, state and Malaysia.
3. Faculty directory cards now have an Open Directions button for every faculty/academic centre returned by the Module 3 directory.
4. Mapped faculties use their mapped campus building/location. Unmapped faculties use a Google Maps search based on the unit name and campus, with a warning that the destination must be confirmed.
5. A request for directions to a faculty with no mapped building now returns a Google Maps search card rather than stopping without a link.
6. Direction cards include a Google Maps link even when an internal verified route is shown.

## Install

- Extract this ZIP into a new project folder.
- Copy your previous `.env` file into the new project folder.
- Do not re-import the database if V2.1 is already installed successfully; V2.2 does not change the database schema.
- Run `npm install`, `npm run check`, then `npm start`.
- Open `http://localhost:3000`.

## Navigation limitation

The links open Google Maps walking directions to the mapped campus building or a faculty-name search. They do not provide indoor turn-by-turn navigation or prove the exact room-level route. Unmapped faculties are labelled so students can confirm the correct Google Maps result before travelling.

## Test status

- Node.js server syntax check: passed.
- Inline front-end JavaScript syntax check: passed.
- Google Maps URL construction checked for Gymnasium, Faculty of Science and a Sungai Long faculty example.
- Live MySQL queries and live Google Maps navigation were not tested in this environment.
