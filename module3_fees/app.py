"""Flask backend for Module 3 (Tuition Fees & Scholarship Information).

It reads the programmes and scholarships tables from MySQL and sends them to the
web page as JSON, in the same shape as the team's shared JSON format.

Run:  python app.py      then open  http://127.0.0.1:5000
"""
import os
import pymysql
import json
from flask import Flask, jsonify, request, send_from_directory, Response
import module3_engine

app = Flask(__name__, static_folder="static", static_url_path="")

# Database settings. Change them here or set environment variables.
# XAMPP default: user "root" with an empty password.
DB_CONFIG = {
    "host": os.environ.get("DB_HOST", "localhost"),
    "user": os.environ.get("DB_USER", "root"),
    "password": os.environ.get("DB_PASSWORD", ""),
    "database": os.environ.get("DB_NAME", "admission_chatbot"),
    "charset": "utf8mb4",
}


def get_rows(sql):
    """Run a SELECT and return a list of dictionaries."""
    connection = pymysql.connect(cursorclass=pymysql.cursors.DictCursor, **DB_CONFIG)
    try:
        with connection.cursor() as cursor:
            cursor.execute(sql)
            return cursor.fetchall()
    finally:
        connection.close()


def run_sql(sql, params=()):
    """Run an INSERT / REPLACE / DELETE with parameters and save the change."""
    connection = pymysql.connect(**DB_CONFIG)
    try:
        with connection.cursor() as cursor:
            cursor.execute(sql, params)
        connection.commit()
    finally:
        connection.close()


def num(value):
    """MySQL DECIMAL comes back as Decimal. Turn it into a normal number for JSON."""
    if value is None:
        return None
    number = float(value)
    return int(number) if number == int(number) else number


def split_list(text):
    """'Feb/Jun/Nov' -> ['Feb', 'Jun', 'Nov'] (None stays None)."""
    return text.split("/") if text else None


def source_of(row):
    return {
        "url": row["source_url"],
        "dateAccessed": str(row["date_accessed"]) if row["date_accessed"] else None,
        "type": row["source_type"],
        "status": row["status"],
    }


def programme_to_json(row):
    return {
        "programmeId": row["programme_id"],
        "name": row["name"],
        "level": row["level"],
        "category": row.get("category"),
        "campus": split_list(row["campus"]),
        "durationYears": num(row["duration_years"]),
        "totalFeeLocalRm": num(row["total_fee_local_rm"]),
        "fixedFeesRm": num(row["fixed_fees_rm"]),
        "totalFeeIntl": num(row["total_fee_intl"]),
        "intlCurrency": row["intl_currency"],
        "intakes": split_list(row["intakes"]),
        "feeNote": row["fee_note"],
        "source": source_of(row),
    }


def scholarship_to_json(row):
    return {
        "ruleId": row["rule_id"],
        "name": row["name"],
        "appliesTo": row["applies_to"],
        "qualification": row["qualification"],
        "metric": row["metric"],
        "minValue": num(row["min_value"]),
        "maxValue": num(row["max_value"]),
        "incomeCapRm": num(row["income_cap_rm"]),
        "citizenship": row["citizenship"],
        "awardType": row["award_type"],
        "awardValue": num(row["award_value"]),
        "autoAwarded": bool(row.get("auto_awarded", 1)),
        "conditions": row.get("conditions"),
        "application": row.get("application"),
        "source": source_of(row),
    }


@app.route("/")
@app.route("/chat", strict_slashes=False)
@app.route("/estimate", strict_slashes=False)
@app.route("/fees", strict_slashes=False)
@app.route("/scholarships", strict_slashes=False)
@app.route("/aid", strict_slashes=False)
def home():
    """The student pages. Each section has its own address; the page shows the part that matches it."""
    return send_from_directory(app.static_folder, "index.html")


@app.route("/api/data")
def api_data():
    """Module 3 data in the team's shared JSON format."""
    try:
        programmes = get_rows("SELECT * FROM programmes ORDER BY programme_id")
        scholarships = get_rows("SELECT * FROM scholarships ORDER BY rule_id")
    except Exception as error:
        return jsonify({"error": "Could not read the database: " + str(error)}), 500
    return jsonify({
        "module3": {
            "programmes": [programme_to_json(r) for r in programmes],
            "scholarships": [scholarship_to_json(r) for r in scholarships],
        }
    })


# ---------------------------------------------------------------------------
# Data entry and file handling (Prototype 2)
# ---------------------------------------------------------------------------
PROGRAMME_LEVELS = ("Foundation", "Bachelor", "Postgraduate")


class BadData(Exception):
    """Raised when a record sent by the admin page or a JSON file is not valid."""


def need_text(record, key, label):
    value = record.get(key)
    if not isinstance(value, str) or not value.strip():
        raise BadData(label + " is required.")
    return value.strip()


def opt_number(record, key, label, minimum=0):
    value = record.get(key)
    if value is None or value == "":
        return None
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise BadData(label + " must be a number.")
    if value < minimum:
        raise BadData(label + " cannot be negative.")
    return value


def need_number(record, key, label):
    value = opt_number(record, key, label)
    if value is None:
        raise BadData(label + " is required.")
    return value


def join_list(value):
    """['Feb', 'Jun'] -> 'Feb/Jun' (a plain string is kept as it is)."""
    if isinstance(value, list):
        return "/".join(str(v).strip() for v in value if str(v).strip()) or None
    return value or None


def source_columns(record):
    source = record.get("source") or {}
    return (source.get("url") or None, source.get("dateAccessed") or None,
            source.get("type") or None, source.get("status") or None)


def programme_sql(record):
    """Check a programme record and return (sql, values). Raises BadData if it is not valid."""
    pid = need_text(record, "programmeId", "Programme ID")
    level = need_text(record, "level", "Level")
    if level not in PROGRAMME_LEVELS:
        raise BadData("Level must be Foundation, Bachelor or Postgraduate.")
    campus = join_list(record.get("campus"))
    if not campus:
        raise BadData("Campus is required.")
    category = record.get("category")
    category = category.strip() if isinstance(category, str) and category.strip() else None
    values = (
        pid, need_text(record, "name", "Programme name"), level, category, campus,
        need_number(record, "durationYears", "Length of study"),
        need_number(record, "totalFeeLocalRm", "Local fee"),
        need_number(record, "fixedFeesRm", "Fixed fees"),
        opt_number(record, "totalFeeIntl", "International fee"),
        record.get("intlCurrency") or None,
        join_list(record.get("intakes")),
        record.get("feeNote") or None,
    ) + source_columns(record)
    sql = ("REPLACE INTO programmes (programme_id, name, level, category, campus, duration_years, "
           "total_fee_local_rm, fixed_fees_rm, total_fee_intl, intl_currency, intakes, fee_note, "
           "source_url, date_accessed, source_type, status) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)")
    return sql, values


def scholarship_sql(record):
    """Check a scholarship record and return (sql, values). Raises BadData if it is not valid."""
    rid = need_text(record, "ruleId", "Rule ID")
    values = (
        rid, need_text(record, "name", "Scholarship name"),
        need_text(record, "appliesTo", "Applies to"),
        need_text(record, "qualification", "Qualification"),
        need_text(record, "metric", "Metric"),
        opt_number(record, "minValue", "Minimum value"),
        opt_number(record, "maxValue", "Maximum value"),
        opt_number(record, "incomeCapRm", "Income limit"),
        need_text(record, "citizenship", "Citizenship"),
        need_text(record, "awardType", "Award type"),
        opt_number(record, "awardValue", "Award value"),
        0 if record.get("autoAwarded") is False else 1,
        record.get("conditions") or None,
        record.get("application") or None,
    ) + source_columns(record)
    sql = ("REPLACE INTO scholarships (rule_id, name, applies_to, qualification, metric, min_value, "
           "max_value, income_cap_rm, citizenship, award_type, award_value, auto_awarded, conditions, "
           "application, source_url, date_accessed, source_type, status) "
           "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)")
    return sql, values


def error_reply(error):
    if isinstance(error, BadData):
        return jsonify({"error": str(error)}), 400
    return jsonify({"error": "Database problem: " + str(error)}), 500


@app.route("/admin")
def admin_page():
    return send_from_directory(app.static_folder, "admin.html")


@app.route("/api/programmes/<pid>", methods=["PUT"])
def put_programme(pid):
    record = request.get_json(silent=True) or {}
    record["programmeId"] = pid
    try:
        run_sql(*programme_sql(record))
    except Exception as error:
        return error_reply(error)
    return jsonify({"saved": pid})


@app.route("/api/programmes/<pid>", methods=["DELETE"])
def delete_programme(pid):
    try:
        run_sql("DELETE FROM programmes WHERE programme_id = %s", (pid,))
    except Exception as error:
        return error_reply(error)
    return jsonify({"deleted": pid})


@app.route("/api/scholarships/<rid>", methods=["PUT"])
def put_scholarship(rid):
    record = request.get_json(silent=True) or {}
    record["ruleId"] = rid
    try:
        run_sql(*scholarship_sql(record))
    except Exception as error:
        return error_reply(error)
    return jsonify({"saved": rid})


@app.route("/api/scholarships/<rid>", methods=["DELETE"])
def delete_scholarship(rid):
    try:
        run_sql("DELETE FROM scholarships WHERE rule_id = %s", (rid,))
    except Exception as error:
        return error_reply(error)
    return jsonify({"deleted": rid})


@app.route("/api/export")
def export_file():
    """Download the Module 3 data as a JSON file (the team's shared format)."""
    reply = api_data()
    if isinstance(reply, tuple):
        return reply
    text = json.dumps(reply.get_json(), indent=2, ensure_ascii=False)
    return Response(text, mimetype="application/json",
                    headers={"Content-Disposition": "attachment; filename=module3_data.json"})


@app.route("/api/import", methods=["POST"])
def import_file():
    """Read an uploaded JSON file and save its module3 records into MySQL.

    Existing records with the same ID are replaced. The whole file is checked
    first, so one bad record means nothing is saved.
    """
    upload = request.files.get("file")
    if upload is None:
        return jsonify({"error": "No file was uploaded."}), 400
    try:
        data = json.loads(upload.read().decode("utf-8-sig"))
    except (ValueError, UnicodeDecodeError):
        return jsonify({"error": "The file is not valid JSON."}), 400
    section = data.get("module3") if isinstance(data, dict) else None
    if not isinstance(section, dict):
        return jsonify({"error": 'The file must have a "module3" section.'}), 400
    programmes = section.get("programmes") or []
    scholarships = section.get("scholarships") or []
    if not isinstance(programmes, list) or not isinstance(scholarships, list):
        return jsonify({"error": "programmes and scholarships must be lists."}), 400
    # Check every record first, so one bad record means nothing is saved
    statements = []
    try:
        for number, record in enumerate(programmes, 1):
            try:
                statements.append(programme_sql(record))
            except BadData as error:
                raise BadData("Programme " + str(number) + ": " + str(error))
        for number, record in enumerate(scholarships, 1):
            try:
                statements.append(scholarship_sql(record))
            except BadData as error:
                raise BadData("Scholarship " + str(number) + ": " + str(error))
    except BadData as error:
        return jsonify({"error": str(error)}), 400
    try:
        for sql, params in statements:
            run_sql(sql, params)
    except Exception as error:
        return error_reply(error)
    return jsonify({"programmes": len(programmes), "scholarships": len(scholarships)})


# ---------------------------------------------------------------------------
# AI chatbot (Claude) that answers from the Module 3 data
# ---------------------------------------------------------------------------
# Needs an Anthropic API key:  set ANTHROPIC_API_KEY=sk-ant-...  before  python app.py
CHAT_MODEL = os.environ.get("CHAT_MODEL", "claude-opus-5-5")
MAX_HISTORY = 20          # only the last 20 messages are sent to the model
MAX_MESSAGE_CHARS = 2000  # one message from the student cannot be longer than this

CHAT_INSTRUCTIONS = """You are the UTAR admission assistant for tuition fees, scholarships and financial aid.
Students ask you questions on the university website. Answer them using ONLY the data below.

About the programme data:
- level is Foundation, Bachelor (undergraduate) or Postgraduate.
- category: for Foundation and Bachelor it is the faculty/centre that runs the programme; for
  Postgraduate it is the type of study (Postgraduate Diploma, Masters by Coursework, Masters by
  Mixed Mode, Masters by Research, Doctors of Philosophy).
- Some postgraduate programmes appear twice (one per campus) with different programmeIds.
- Postgraduate fees are total indicative fees for full-time study; part-time fees are in feeNote.
  The scholarship rules below are for Foundation and undergraduate students only - do not apply them
  to postgraduate programmes.

Rules:
- If the data does not contain the answer, say so and suggest the student check the source URL
  or contact UTAR. Never invent fees, scholarships, amounts or conditions.
- When you give a fee or scholarship, mention the source URL. If the record's status or note says
  it is outdated, third-party or needs to be verified, tell the student that.
- Fees "may vary by about 10%" - say the figures are estimates.
- Reply in the same language the student writes in (English, Malay or Chinese).
- Keep answers short and clear: a few sentences or a short list. Use plain text with simple
  "-" bullets; you may use **bold** for key numbers.

How to estimate a student's total cost (the website uses the same method, so follow it exactly):
1. Fee = totalFeeLocalRm for Malaysian (local) students, totalFeeIntl for international students.
2. Only use scholarships with autoAwarded = true and awardType "percent_tuition" in the total. A rule
   applies only if its qualification matches the student's, the student's result is >= minValue and
   <= maxValue (when set), and appliesTo fits the programme:
   "Foundation" -> Foundation programmes; "Undergraduate (except MK FMHS)" -> Bachelor programmes whose
   category is not M. Kandiah Faculty of Medicine and Health Science (MK FMHS); "Undergraduate (MK FMHS,
   except M.B.B.S.)" -> MK FMHS Bachelor programmes other than M.B.B.S. A_count = number of A grades:
   SPM counts A+, A and A-; STPM counts A only (A- is not an A); A-Level counts A* and A; UEC counts
   A1 and A2. CGPA is on a 4.0 scale. A metric "A_count (A+ and A only)" needs at least minValue
   subjects at A+ or A (A- does not count), e.g. SPM 5A+ 3A = 100%, but 5A+ 2A 1A- = 50%. If an SPM
   student has 8 or more As and you do not know how many are A+ or A, ask before estimating.
   Foundation Top Achievers rules are for Malaysian students.
   Postgraduate programmes (Postgraduate Diploma, Master's, PhD) need a Bachelor's degree. They have no
   scholarship given for results, so there is nothing to rank; ask only whether the student graduated
   from UTAR. A UTAR graduate gets the alumni rebate (qualification "UTAR alumni", fixed_rm): RM500 for
   Malaysians (S040), RM2,000 for international students (S039). Postgraduate total = fee - alumni
   rebate. Mention the scholarships they can apply for (e.g. Star Education Fund, external ones).
3. If several rules apply, use the one with the largest awardValue. Application-based scholarships
   (autoAwarded = false, e.g. M.B.B.S. 15%, Care, Sports, Talent, Lim Goh Tong) are NOT guaranteed: mention
   them as options the student can apply for, with conditions and application period, but do not
   subtract them.
4. Scholarship value = awardValue% x (fee - fixedFeesRm). Fixed fees are not covered by scholarships.
5. Family link: the UTAR Study Grant (RM1,000, Malaysian students) or the international Fee Rebate for
   Sibling / Parent Alumni (RM1,000) is taken off when the student has a sibling studying at /
   graduated from UTAR, or a parent who is a UTAR alumnus (only one of them).
   The UTAR Prihatin Grant (20% rebate, January 2027 intake, Foundation + 12 listed programmes) has no
   published eligibility terms - mention it when relevant but do not subtract it.
6. Total = fee - scholarship value - study grant (not below 0). Show each step.
If you need details to estimate (programme, local/international, qualification and result, family
link to UTAR), ask for the missing ones - at most two questions at a time.

Data (JSON, fields as in the website's shared format):
"""


def load_module3_data():
    """Module 3 data from MySQL, or from static/data.js if MySQL cannot be reached."""
    try:
        programmes = get_rows("SELECT * FROM programmes ORDER BY programme_id")
        scholarships = get_rows("SELECT * FROM scholarships ORDER BY rule_id")
        return {"module3": {
            "programmes": [programme_to_json(r) for r in programmes],
            "scholarships": [scholarship_to_json(r) for r in scholarships],
        }}
    except Exception:
        path = os.path.join(app.static_folder, "data.js")
        with open(path, encoding="utf-8") as f:
            text = f.read()
        return json.loads(text[text.index("{"):text.rindex("}") + 1])


# ---------------------------------------------------------------------------
# Module 3 estimate for other modules and interfaces (the team's chatbot).
# Same rules and numbers as static/module3.js. Input and output are described in README.txt.
# ---------------------------------------------------------------------------
@app.route("/api/module3/estimate", methods=["POST"])
def api_module3_estimate():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify({"ok": False, "errors": [{"field": "body", "message": "Send a JSON object."}]}), 400
    reply = module3_engine.estimate(load_module3_data(), body)
    return jsonify(reply), (200 if reply["ok"] else 400)


_claude = None


def claude_client():
    global _claude
    if _claude is None:
        import anthropic
        _claude = anthropic.Anthropic()
    return _claude


def clean_history(messages):
    """Keep only well-formed user/assistant text messages, newest last."""
    if not isinstance(messages, list):
        raise BadData("messages must be a list.")
    history = []
    for m in messages[-MAX_HISTORY:]:
        if not isinstance(m, dict) or m.get("role") not in ("user", "assistant"):
            continue
        content = m.get("content")
        if isinstance(content, str) and content.strip():
            history.append({"role": m["role"], "content": content.strip()[:MAX_MESSAGE_CHARS]})
    while history and history[0]["role"] != "user":
        history.pop(0)
    if not history or history[-1]["role"] != "user":
        raise BadData("The last message must be from the student.")
    return history


@app.route("/api/chat", methods=["POST"])
def api_chat():
    """Answer a student's question with Claude, using the Module 3 data.

    Body: {"messages": [{"role": "user" | "assistant", "content": "..."}, ...]}
    Reply: {"reply": "..."}
    """
    import anthropic
    body = request.get_json(silent=True) or {}
    try:
        history = clean_history(body.get("messages"))
    except BadData as error:
        return jsonify({"error": str(error)}), 400
    try:
        data = load_module3_data()
    except Exception as error:
        return jsonify({"error": "Could not load the data: " + str(error)}), 500
    # sort_keys keeps the text identical between requests, so prompt caching works
    system = CHAT_INSTRUCTIONS + json.dumps(data, ensure_ascii=False, sort_keys=True)
    try:
        response = claude_client().beta.messages.create(
            model=CHAT_MODEL,
            max_tokens=4000,
            output_config={"effort": "low"},
            cache_control={"type": "ephemeral"},
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",
            system=system,
            messages=history,
        )
    except anthropic.AuthenticationError:
        return jsonify({"error": "The AI is not set up: ANTHROPIC_API_KEY is missing or wrong."}), 503
    except anthropic.RateLimitError:
        return jsonify({"error": "The AI is busy. Please try again in a minute."}), 503
    except anthropic.APIConnectionError:
        return jsonify({"error": "Could not reach the AI service. Check the internet connection."}), 503
    except anthropic.APIStatusError as error:
        return jsonify({"error": "AI service error: " + str(error.message)}), 502
    except anthropic.AnthropicError as error:
        return jsonify({"error": "AI service error: " + str(error)}), 502
    except TypeError as error:  # the SDK raises this when no API key is configured at all
        if "authentication" not in str(error):
            raise
        return jsonify({"error": "The AI is not set up: set ANTHROPIC_API_KEY before starting app.py."}), 503
    if response.stop_reason == "refusal":
        return jsonify({"reply": "Sorry, I can't help with that. I can answer questions about "
                                 "tuition fees, scholarships and financial aid."})
    reply = "".join(b.text for b in response.content if b.type == "text").strip()
    return jsonify({"reply": reply or "Sorry, I could not find an answer."})


if __name__ == "__main__":
    # Debug mode (auto-reload and the in-browser error page) is off by default: that error page can run code.
    # Turn it on only while developing:  set FLASK_DEBUG=1  (PowerShell: $env:FLASK_DEBUG="1")  then python app.py
    app.run(debug=os.environ.get("FLASK_DEBUG", "").strip().lower() in ("1", "true", "yes"), port=5000)
