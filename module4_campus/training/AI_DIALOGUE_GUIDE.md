# Rasa dialogue and training guide (V2.4)

## What is implemented
- Rasa Open Source 3.6.21 is the machine-learning NLU provider.
- The Rasa DIETClassifier learns intent labels and extracts `from_place` / `to_place` route entities from annotated examples.
- Node.js executes the corresponding trusted MySQL handler, prepares the Google Maps URL and calls the image-search tool.
- If Rasa is offline, a small deterministic rules fallback keeps common intents available. No external LLM is called.

## Training material
- `rasa_assistant/data/nlu.yml` contains the current Rasa training examples.
- `rasa_assistant/validation/nlu.yml` is a separate held-out validation file.
- `directions_training_144.json` and `directions_validation_24.json` preserve the author-created route examples from the earlier project version.
- `intent_training_150.json` and `intent_test_100.json` preserve the earlier intent examples.

The Rasa YAML includes 400 authored examples across 17 intents and a separate 124-example validation set. These examples are synthetic starter material, not collected from UTAR students. They do not establish model accuracy until training and evaluation have been run on the target computer.

## Add more training examples
1. Add 15–30 varied phrasings for each important intent over time.
2. Include short phrases, spelling variations and natural Malaysian-English expressions, while retaining the correct intent.
3. Add Chinese and Malay examples only after preparing and reviewing examples in those languages. The current model is configured for English.
4. Keep price/rent/tuition questions under `price_redirect`, even if a facility is mentioned.
5. Keep “Where is the Faculty of ICT?” under `facility_search`; use `directions` when the user names a starting point and destination.
6. Keep training and validation utterances separate.
7. Review failure cases and remove personal data before using any real student message as a training example. Obtain appropriate permission before collecting messages.

## Two-place route entity annotation

Use `from_place` for the starting point and `to_place` for the destination:

```yaml
- intent: directions
  examples: |
    - How do I get from [Library](from_place) to [Sports Complex](to_place)?
    - How do I get to [Sports Complex](to_place) from [Library](from_place)?
    - Give directions from [Faculty of Science](from_place) to [Faculty of ICT](to_place).
```

Vary the order of origin and destination in examples. Do not label the endpoints in reverse. For destination-only questions, the route resolver can use the device location or let the user enter an origin.

## Route handling policy

- Resolve names against the faculty directory, `campus_facility` and `campus_room`.
- Generate a Google Maps URL containing both origin and destination when both are supplied.
- Use walking mode for same-campus routes and driving mode for different-campus routes.
- If no verified internal path exists, explain that and open Google Maps; do not invent distance or indoor steps.
- If a place is unmapped or ambiguous, show a warning so the student can confirm the correct result.

## Automatic image discovery

Image search is a backend tool, not a model-training task. The app first uses a supplied project photo. If none is available, Node.js searches Wikimedia Commons for the result name and attaches the source page, contributor and licence metadata when available. For a route card, it searches the origin and destination separately. The NLU model does not crawl the internet; it classifies the request, while the backend retrieves images at response time. Treat search hits as related/illustrative until their exact campus location is verified.

## Train and evaluate

From the `rasa_assistant` folder, with the Python 3.10 virtual environment activated:

```powershell
rasa train nlu
rasa shell nlu
rasa test nlu --nlu validation/nlu.yml
```

After changing `nlu.yml`, retrain and restart the Rasa server so the app uses the new model. Report evaluation results only after reviewing the actual output.
