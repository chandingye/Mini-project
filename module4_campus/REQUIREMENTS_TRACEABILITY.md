# Requirements Traceability — V2.4 (Rasa)

| Requirement | V2.4 implementation | Notes |
|---|---|---|
| Intent classification | Rasa Open Source 3.6.21 DIETClassifier | Local trained NLU; no hosted LLM dependency |
| Origin and destination extraction | `from_place` and `to_place` entities | Annotated route corpus and separate validation set |
| Faculty/facility/room lookup | Node.js + MySQL handlers | Database remains source of truth |
| Faculty-to-faculty directions | Shared route resolver | Google Maps URL includes both endpoints |
| Faculty-to-facility and room-to-faculty directions | Shared route resolver | Supports any two resolvable named places |
| Internal route calculation | Dijkstra over verified `campus_path` edges | No unverified path is invented |
| Automatic pictures | Wikimedia Commons backend lookup | Includes source, creator and licence metadata where available |
| No Gemini usage | Gemini API code and dependency removed | Rasa is the NLU provider; rules are only an outage fallback |
| Module 4 price redirection | `MODULE4_URL` | Chatbot does not return price amounts |

## Training data statement
The Rasa corpus contains 400 author-created training examples across 17 intents and 124 separate synthetic validation examples. They are not real student conversations. No accuracy result is claimed until the user runs Rasa training and evaluation locally.
