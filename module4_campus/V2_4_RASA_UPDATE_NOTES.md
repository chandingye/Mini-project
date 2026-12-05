# V2.4 update notes — Rasa NLU, general route extraction and automatic images

## Changes
1. Removed the prior Gemini API / Vertex parsing code and its Google authentication dependency.
2. Added Rasa Open Source 3.6.21 NLU integration through `POST /model/parse`.
3. Added a DIETClassifier pipeline and 17 intent classes.
4. Added 400 authored Rasa NLU examples across 17 intents, including 159 route examples (150 with both endpoints and 9 destination-only) annotated as `from_place` and `to_place`.
5. Added 124 separate synthetic validation examples.
6. Kept the existing Node.js + MySQL execution layer, Google Maps directions and Wikimedia Commons image retrieval.
7. Added `/api/ai/status` to check whether the local Rasa server is reachable.
8. Added Windows installation/start scripts in `rasa_assistant`.

## Important setup note
Use Python 3.10 (64-bit) and Rasa Open Source 3.6.21 in the `rasa_assistant/.venv` virtual environment. The system Python in the build environment was Python 3.13, which is outside Rasa 3.6's supported Python range; therefore the Rasa model has not been trained in this build environment. The project contains the training data and commands for the user to train it locally.

## Run
1. In `rasa_assistant`: `py -3.10 -m venv .venv`, activate it, `pip install rasa==3.6.21`, then `rasa train nlu`.
2. Start Rasa: `rasa run --enable-api --model models --port 5005`.
3. In a second terminal at the project root: `npm install`, `npm run check`, `npm test`, `npm start`.
4. Open `http://localhost:3000`.

The image lookup is not part of model training. It remains an independent backend feature: when a result has no supplied image, Node.js searches Wikimedia Commons and attaches attribution metadata. Images found this way are illustrative unless verified as official UTAR images.
