# UTAR Campus Facilities & Student Life Chatbot — V2.4 (Rasa)

V2.4 uses a locally trained **Rasa Open Source NLU model**. The chatbot does not require a hosted language-model API key.

> **Where students ask questions.** Module 4 has no chat page of its own any more. Every campus question is asked in
> the team chatbot, **MP Chatbot** (Module 6, `http://localhost:8006/chat.html`). It forwards the question to this
> server's `POST /api/chat` (and uses `GET /api/match`), so the Rasa NLU model on port 5005 and all the answers below
> still come from Module 4. MP Chatbot shows Module 4's cards with photos, live facility status (refreshed from
> `GET /api/status`, which allows reads from other ports) and link buttons (Google Maps, directions, virtual tour,
> event registration, official source). The "Ask" buttons on the Student Life page send their question to MP Chatbot.
> Module 4's own pages are: `/student-life.html` (facilities, hostels, clubs, international support, FAQ, and in its top
> bar sign in / create account and announcements, from `public/account.js`) and `/admin.html` (staff status). `/` opens
> the Student Life page.

## 1. Main features

| Feature | Implementation |
|---|---|
| Natural-language intent recognition | Rasa Open Source 3.6.21 with DIETClassifier |
| Place extraction | Rasa extracts `from_place` and `to_place` for route requests |
| Campus information | Node.js + MySQL; only supplied campus records are used |
| Faculty-to-faculty directions | Resolves both endpoints and creates a Google Maps directions URL |
| Faculty-to-facility / room-to-faculty directions | Same two-endpoint route handling |
| Verified internal routes | Dijkstra over staff-verified `campus_path` edges only |
| External navigation | Google Maps walking route; driving for different campuses |
| Automatic pictures | Server-side Wikimedia Commons search with source, creator and licence metadata |
| Price requests | Redirect to Module 3 using `MODULE3_URL`; no price amounts are returned |
| Questions and answers | Asked in MP Chatbot (Module 6), answered by this server's `/api/chat` |
| Announcements | One announcement button in the top navigation |

Rasa classifies and extracts entities. Node.js remains the controlled action/execution layer: it performs SQL lookups, checks place mappings, creates map URLs and searches for images. The NLU model never writes or executes SQL.

## 2. Requirements

- Windows 10/11
- Node.js 20 or later
- Python **3.10 (64-bit)** for Rasa Open Source 3.6.21
- XAMPP/MySQL
- Visual Studio Code

**Important:** Rasa Open Source 3.6.x supports Python 3.7–3.10; do not install it into Python 3.13. Use a separate virtual environment inside `rasa_assistant`. The Rasa project currently describes its earlier Open Source repository as being in maintenance mode; this package pins the classic 3.6.21 OSS release because you requested the open-source Rasa workflow. See the Rasa installation documentation: https://github.com/RasaHQ/rasa/blob/3.6.x/docs/docs/installation/environment-set-up.mdx

## 3. Database setup

If the corrected V2.1/V2.2/V2.3 database is already installed and working, keep it; V2.4 does not change the database schema.

For a fresh installation:
1. Start MySQL in XAMPP.
2. Open `http://localhost/phpmyadmin`.
3. Back up any existing `campus_life_module` data.
4. Import `database/install_all.sql` once.

The combined installer recreates project tables. Do not run it over data you need to keep. Do not separately re-import `schema.sql`, `upgrade.sql` or `module3_faculty_extract.sql` after the combined installer.

## 4. Configure Node.js

1. Copy `.env.example` to `.env` in the project root.
2. Set your MySQL credentials.
3. Set the Module 3 (fees) URL: `MODULE3_URL=http://127.0.0.1:5000/`.
4. Change `ADMIN_API_KEY` to a long private value.
5. Keep these Rasa and image settings:

```env
RASA_NLU_URL=http://127.0.0.1:5005/model/parse
RASA_STATUS_URL=http://127.0.0.1:5005/status
RASA_TIMEOUT_MS=4500
AUTO_IMAGE_SEARCH=true
MAX_AUTO_IMAGES=10
WIKIMEDIA_USER_AGENT=UTARCampusChatbot/2.4 (student project)
```

No model-provider API key is needed.

## 5. Install and train Rasa (first time)

Install Python 3.10 (64-bit) from https://www.python.org/downloads/release/python-31011/ and make sure the Python launcher `py -3.10` works.

From the project root, open a VS Code terminal and run:

```powershell
cd rasa_assistant
py -3.10 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
rasa train nlu
```

If PowerShell blocks virtual-environment activation, run:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.venv\Scripts\Activate.ps1
```

The trained model is saved in `rasa_assistant/models/` when you run the training command. The project includes 400 author-created training examples across 17 intents, including 159 route examples (150 with both endpoints and 9 destination-only). It also includes a separate validation file with 124 synthetic examples. These are starter examples, not real student conversations or measured accuracy results.

## 6. Start Rasa and the chatbot

**Terminal 1 — Rasa NLU server** (stay in `rasa_assistant` and keep the virtual environment activated):

```powershell
rasa run --enable-api --model models --port 5005
```

Rasa exposes the NLU parse endpoint at `http://127.0.0.1:5005/model/parse`. Rasa's official NLU-only guide documents this workflow: https://legacy-docs-oss.rasa.com/docs/rasa/nlu-only/

**Terminal 2 — Node.js application** (open a second terminal at the main project root):

```powershell
npm install
npm run check
npm test
npm start
```

Open `http://localhost:3000` (it opens the Student Life page, which also has sign in / create account and announcements in its top bar), and ask questions in MP Chatbot (`http://localhost:8006/chat.html`, see `module6_chatbot/README_RASA.txt`).

Check Rasa connection at `http://localhost:3000/api/ai/status` and database connection at `http://localhost:3000/api/health`.

If Rasa is temporarily unavailable, Node.js uses its limited deterministic safety fallback. It never calls an external LLM.

## 7. How to train and improve the Rasa model

1. Add more examples to `rasa_assistant/data/nlu.yml` under the correct intent.
2. For a route, annotate both endpoints, for example:

```yaml
- intent: directions
  examples: |
    - How do I get from [Library](from_place) to [Sports Complex](to_place)?
    - Take me from [Faculty of Science](from_place) to [Faculty of ICT](to_place).
    - How can I reach [Gymnasium](to_place) from [Student Pavilion I](from_place)?
```

3. Save the file.
4. In the Rasa terminal, stop the server with `Ctrl+C`.
5. Run `rasa train nlu` again.
6. Restart the Rasa server.
7. Test new phrasings using `rasa shell nlu`.

Evaluate separately with:

```powershell
rasa test nlu --nlu validation/nlu.yml
```

Do not report an accuracy percentage until you have actually run the test and reviewed the confusion report. Do not put the same utterance in both training and validation data.

## 8. Two-place directions

The model is trained to recognise routes between any two named campus places, not just a fixed example. Supported combinations include:
- Faculty to faculty
- Faculty to facility
- Facility to faculty
- Library to faculty
- Room to faculty
- Building to building
- Faculty to room

Examples:
- “How do I get to the Sports Complex from the Library?”
- “Directions from Faculty of Science to Faculty of ICT.”
- “I am at FAM. How do I go to FICT?”
- “How can I get from Room C113 to the Sports Complex?”

Rasa extracts the origin as `from_place` and destination as `to_place`. Node.js resolves those names against the Module 3 faculty directory, campus facility table and campus room table. It then creates a Google Maps route with both endpoints. For an unmapped or ambiguous place, the chatbot uses a Google Maps search destination and clearly warns the student to confirm the result. It does not invent an indoor route, distance or classroom location.

## 9. Automatic picture discovery

Picture discovery is a separate backend tool, not something the NLU model learns to do. With `AUTO_IMAGE_SEARCH=true`, Node.js:
1. Uses a project-supplied photo first, if available.
2. Otherwise searches Wikimedia Commons using the faculty/facility/room/event/club name.
3. Attaches the image URL, source page, contributor and licence metadata when available.
4. Displays a source/credit link with the image.

Route cards search for the origin and destination separately. A search result can be related or illustrative; do not treat it as an official photograph of the exact UTAR building unless verified. No image model training or API key is needed for this search. The Node.js server needs internet access.

## 10. Important data limitations

- No verified internal walking path is supplied by default. Google Maps is the fallback until staff enter verified `campus_path` records.
- Room-level indoor navigation is not guaranteed by Google Maps.
- Faculty records without a confirmed building remain searchable in Maps but are labelled unverified.
- Facility status is UNKNOWN until authorised staff add a verified status update.
- The database must be populated with current and accurate event, club, contact and accommodation information before a live demonstration.
- Price/rent/tuition questions redirect to Module 3; configure `MODULE3_URL`.

## 11. Main project files

- `server.js` — Node.js routes, database handlers, Google Maps URL creation and image discovery.
- `lib/directions.js` — route parsing and Google Maps URL helper.
- `rasa_assistant/config.yml` — Rasa ML pipeline.
- `rasa_assistant/data/nlu.yml` — labelled training examples.
- `rasa_assistant/validation/nlu.yml` — separate validation examples.
- `rasa_assistant/README.md` — focused Rasa setup guide.
- `training/AI_DIALOGUE_GUIDE.md` — dialogue and training-data maintenance notes.
