# Connecting your module to the main chatbot

The team has one chatbot (Rasa). When a student asks something about your module, Rasa sends the question to
**your module's server**, and shows your answer in the chat. You do not need to install or learn Rasa: you only
run a small web service that answers one kind of request.

```
student → chat page → Rasa (port 5006) → action server (port 5055) → POST your URL → your reply → student
```

## 1. What your server must do

One route that takes JSON and returns JSON.

**Request** (Rasa sends this):

```http
POST http://127.0.0.1:5004/answer
Content-Type: application/json

{
  "question":  "where is the library",
  "intent":    "ask_facilities",
  "entities":  [],
  "sender_id": "web-k3j9x2"
}
```

| Field | Meaning |
|---|---|
| `question` | Exactly what the student typed. |
| `intent` | Which of your intents Rasa recognised (see step 3). Use it to pick the kind of answer. |
| `entities` | Values Rasa found in the sentence, e.g. `{"entity": "facility", "value": "library"}`. Often empty at first. |
| `sender_id` | Same value for every message from one chat, if you want to remember the conversation. |

**Reply** (your server returns this, HTTP 200):

```json
{
  "reply": "The library is open 8am to 10pm on weekdays.",
  "buttons": [
    { "title": "Opening hours on weekends", "payload": "library weekend hours" }
  ]
}
```

| Field | Meaning |
|---|---|
| `reply` | The text shown to the student. `**bold**` and new lines (`\n`) are shown as such. Required. |
| `buttons` | Optional. Each button sends its `payload` back to the chatbot as if the student had typed it. |

**When you have no answer**, return any non-200 status (for example 404). The chatbot then tells the student your
module cannot answer that, and the rest of the chatbot keeps working. The chatbot waits at most **6 seconds**.

Optional but useful: `GET /health` → `{"ok": true}` so the team can check your server is up.

## 2. Two ways to build it

**A. Start from the template** (no extra packages): copy `tools/module_server_template.py`, change `MODULE_NAME`
and the `answer()` function to use your module's data, then run

```powershell
python module_server_template.py          # http://127.0.0.1:5004/answer
python module_server_template.py 5007     # another port
```

**B. Add a route to your existing Flask app:**

```python
@app.route("/api/chatbot/answer", methods=["POST"])
def chatbot_answer():
    req = request.get_json(silent=True) or {}
    reply = my_module_answer(req.get("question", ""), req.get("intent", ""))   # your own function
    if not reply:
        return jsonify({"error": "no answer"}), 404
    return jsonify({"reply": reply})
```

**Test it yourself** before telling the chatbot owner:

```powershell
Invoke-RestMethod -Uri http://127.0.0.1:5004/answer -Method Post -ContentType "application/json" `
  -Body '{"question": "where is the library", "intent": "ask_facilities", "entities": [], "sender_id": "test"}'
```

## 3. Send the chatbot owner

1. **Your URL**, e.g. `http://127.0.0.1:5004/answer` (or your laptop's IP address if Rasa runs on another computer).
2. **Your intents**: the kinds of question your module answers, with a name each, e.g. `ask_facilities`,
   `ask_student_life`.
3. **10 to 20 example sentences per intent**, written the way students would ask, e.g.
   *"where is the library"*, *"is there a gym on campus"*, *"what time does the cafeteria close"*.
4. Optional: words worth picking out (entities), e.g. facility names.

## 4. What the chatbot owner does (for reference)

1. Adds your module to `actions/modules.json`:
   ```json
   "module5": {
     "label": "Module 5",
     "title": "hostel and accommodation",
     "url": "http://127.0.0.1:5006/answer",
     "intents": ["ask_hostel"]
   }
   ```
   This alone creates the action `action_module5_answer`. No Python is written.
2. Adds your intents to `domain.yml` (under `intents:`) and `action_module5_answer` under `actions:`.
3. Adds your example sentences to `data/nlu.yml` and a rule to `data/rules.yml`:
   ```yaml
   - rule: Module 5 hostel question
     steps:
       - intent: ask_hostel
       - action: action_module5_answer
   ```
4. Runs `rasa train`, restarts `rasa run actions` and `rasa run --enable-api --cors "*"`.
5. Adds a button for your module on `web/chat.html`.

A URL can also be changed without editing the file, with an environment variable set before
`rasa run actions`, e.g. `$env:MODULE5_URL = "http://192.168.1.20:5006/answer"`.

Ports already taken: 5000 (Module 3), 3000 (Module 4 website), 5005 (Module 4 Rasa NLU), 5006 (main chatbot Rasa), 5055 (Rasa actions). Pick another one, e.g. 5004, 5007, 5008.

## Module 3 (for comparison)

Module 3 (fees and scholarships) is connected more deeply, because a cost estimate needs several questions
(programme, student type, qualification, results, income). Its actions are in `actions/module3.py` and call
Module 3's own API: `GET /api/data` and `POST /api/module3/estimate` (documented in Module 3's `README.txt`).
If your module also needs to ask the student several questions, talk to the chatbot owner: that is done with a
Rasa form, like Module 3's estimate form.
