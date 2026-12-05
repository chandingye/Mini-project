# Rasa Open Source assistant (V2.4)

This is the local Rasa NLU model for the UTAR Campus Facilities & Student Life chatbot.
Rasa classifies intents and extracts `from_place` / `to_place` entities. The existing Node.js service remains responsible for trusted MySQL lookups, campus resolution, Google Maps URL creation and attributed Wikimedia Commons image search. No Gemini API is used.

## Compatibility

Use **Python 3.10 (64-bit)** and **Rasa Open Source 3.6.21**. Rasa 3.6.x does not support Python 3.13. Keep it in its own virtual environment. The Rasa project currently describes the classic Open Source repository as being in maintenance mode; this package pins that release because the requested implementation is based on Rasa Open Source.

## Windows PowerShell setup

From the project root:

```powershell
cd rasa_assistant
py -3.10 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
rasa train nlu
```

If PowerShell blocks activation, run this once in the current terminal:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.venv\Scripts\Activate.ps1
```

## Start Rasa

Keep this terminal open:

```powershell
rasa run --enable-api --model models --port 5005
```

Rasa NLU endpoint: `http://127.0.0.1:5005/model/parse`

## Start the Node.js chatbot

Open a second VS Code terminal in the project root, make sure `.env` contains `RASA_NLU_URL=http://127.0.0.1:5005/model/parse`, then run:

```powershell
npm install
npm run check
npm test
npm start
```

Open `http://localhost:3000`. The Rasa server must remain running while the chatbot uses it. If Rasa is unavailable, the app uses its small deterministic safety fallback; it never calls Gemini.

## Train again after adding examples

Edit `data/nlu.yml`, then run `rasa train nlu`. Use `rasa shell nlu` to interactively inspect the model. Run `rasa test nlu --nlu validation/nlu.yml` to evaluate on the separate synthetic held-out set. The examples are authored starter data, not real UTAR student messages. Record actual evaluation results; do not claim a score until you run the evaluation.

## Route extraction design

The training corpus includes 400 examples across 17 intents, including 159 route examples (150 with both endpoints and 9 destination-only), plus 124 separate validation examples. Routes train two distinct entities: `from_place` and `to_place`. The Node.js route resolver checks these against the supplied faculty directory, facilities and rooms. If a place is not mapped, the chatbot clearly labels it unverified and still builds a Google Maps directions/search URL.

## Image discovery

Rasa does not train itself to crawl or download pictures. Image discovery is a separate backend tool that remains enabled through `AUTO_IMAGE_SEARCH=true`: after Rasa classifies the request and Node.js retrieves a result, the server searches Wikimedia Commons and adds the image URL, source page, creator and licence metadata. This works without Gemini or a model-provider key. Images are related/illustrative unless verified against an official campus source.
